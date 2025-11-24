import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();
const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
const allowedOrigins = [
  "http://localhost:3000",
  process.env.CLIENT_URL,
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, Postman)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));

// JSON parsing with error handling
app.use(express.json({
  verify: (req, res, buf, encoding) => {
    try {
      JSON.parse(buf);
    } catch (e) {
      res.status(400).json({ error: 'Invalid JSON in request body' });
      throw new Error('Invalid JSON');
    }
  }
}));

// JSON parsing error handler
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  if (error.message === 'Invalid JSON') {
    return; // Already handled in verify function
  }
  next();
});

// Helper function to validate event data
const validateEventData = (eventData) => {
  const errors = [];
  
  if (!eventData.title || eventData.title.trim().length === 0) {
    errors.push('Title is required');
  }
  
  if (!eventData.start) {
    errors.push('Start time is required');
  }
  
  if (!eventData.end) {
    errors.push('End time is required');
  }
  
  if (eventData.start && eventData.end && new Date(eventData.start) >= new Date(eventData.end)) {
    errors.push('End time must be after start time');
  }
  
  return errors;
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Calendar API is running' });
});

// Get all events with optional date range filtering
app.get('/api/events', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let whereClause = {};
    if (startDate && endDate) {
      whereClause = {
        OR: [
          {
            start: {
              gte: new Date(startDate),
              lte: new Date(endDate)
            }
          },
          {
            end: {
              gte: new Date(startDate),
              lte: new Date(endDate)
            }
          },
          {
            AND: [
              { start: { lte: new Date(startDate) } },
              { end: { gte: new Date(endDate) } }
            ]
          }
        ]
      };
    }
    
    const events = await prisma.event.findMany({
      where: whereClause,
      orderBy: { start: 'asc' }
    });
    
    // Parse JSON fields
    const parsedEvents = events.map(event => ({
      ...event,
      reminders: event.reminders ? JSON.parse(event.reminders) : null,
      attendees: event.attendees ? JSON.parse(event.attendees) : null,
    }));
    
    res.json(parsedEvents);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get single event by ID
app.get('/api/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const event = await prisma.event.findUnique({
      where: { id }
    });
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    // Parse JSON fields
    const parsedEvent = {
      ...event,
      reminders: event.reminders ? JSON.parse(event.reminders) : null,
      attendees: event.attendees ? JSON.parse(event.attendees) : null,
    };
    
    res.json(parsedEvent);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Create new event
app.post('/api/events', async (req, res) => {
  try {
    const eventData = req.body;
    
    // Validate input data
    const validationErrors = validateEventData(eventData);
    if (validationErrors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: validationErrors });
    }
    
    const newEvent = await prisma.event.create({
      data: {
        title: eventData.title,
        description: eventData.description || null,
        start: new Date(eventData.start),
        end: new Date(eventData.end),
        allDay: eventData.allDay || false,
        color: eventData.color || '#4285F4',
        location: eventData.location || null,
        recurrenceRule: eventData.recurrenceRule || null,
        recurrenceId: eventData.recurrenceId || null,
        parentId: eventData.parentId || null,
        visibility: eventData.visibility || 'public',
        status: eventData.status || 'confirmed',
        transparency: eventData.transparency || 'opaque',
        reminders: eventData.reminders ? JSON.stringify(eventData.reminders) : null,
        attendees: eventData.attendees ? JSON.stringify(eventData.attendees) : null,
        guestsCanModify: eventData.guestsCanModify || false,
        guestsCanInviteOthers: eventData.guestsCanInviteOthers || true,
        guestsCanSeeOtherGuests: eventData.guestsCanSeeOtherGuests || true,
        creator: eventData.creator || null,
        organizer: eventData.organizer || null,
        htmlLink: eventData.htmlLink || null,
      }
    });
    
    // Parse JSON fields
    const parsedNewEvent = {
      ...newEvent,
      reminders: newEvent.reminders ? JSON.parse(newEvent.reminders) : null,
      attendees: newEvent.attendees ? JSON.parse(newEvent.attendees) : null,
    };
    
    res.status(201).json(parsedNewEvent);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update event
app.put('/api/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const eventData = req.body;
    
    // Check if event exists
    const existingEvent = await prisma.event.findUnique({ where: { id } });
    if (!existingEvent) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    // Validate input data if updating key fields
    const updatedData = { ...existingEvent, ...eventData };
    const validationErrors = validateEventData(updatedData);
    if (validationErrors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: validationErrors });
    }
    
    const updatePayload = {};
    
    // Only include fields that are being updated
    if (eventData.title !== undefined) updatePayload.title = eventData.title;
    if (eventData.description !== undefined) updatePayload.description = eventData.description;
    if (eventData.start !== undefined) updatePayload.start = new Date(eventData.start);
    if (eventData.end !== undefined) updatePayload.end = new Date(eventData.end);
    if (eventData.allDay !== undefined) updatePayload.allDay = eventData.allDay;
    if (eventData.color !== undefined) updatePayload.color = eventData.color;
    if (eventData.location !== undefined) updatePayload.location = eventData.location;
    if (eventData.recurrenceRule !== undefined) updatePayload.recurrenceRule = eventData.recurrenceRule;
    if (eventData.visibility !== undefined) updatePayload.visibility = eventData.visibility;
    if (eventData.status !== undefined) updatePayload.status = eventData.status;
    if (eventData.transparency !== undefined) updatePayload.transparency = eventData.transparency;
    if (eventData.reminders !== undefined) updatePayload.reminders = eventData.reminders ? JSON.stringify(eventData.reminders) : null;
    if (eventData.attendees !== undefined) updatePayload.attendees = eventData.attendees ? JSON.stringify(eventData.attendees) : null;
    if (eventData.guestsCanModify !== undefined) updatePayload.guestsCanModify = eventData.guestsCanModify;
    if (eventData.guestsCanInviteOthers !== undefined) updatePayload.guestsCanInviteOthers = eventData.guestsCanInviteOthers;
    if (eventData.guestsCanSeeOtherGuests !== undefined) updatePayload.guestsCanSeeOtherGuests = eventData.guestsCanSeeOtherGuests;
    
    const updatedEvent = await prisma.event.update({
      where: { id },
      data: updatePayload
    });
    
    // Parse JSON fields
    const parsedUpdatedEvent = {
      ...updatedEvent,
      reminders: updatedEvent.reminders ? JSON.parse(updatedEvent.reminders) : null,
      attendees: updatedEvent.attendees ? JSON.parse(updatedEvent.attendees) : null,
    };
    
    res.json(parsedUpdatedEvent);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete event
app.delete('/api/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if event exists
    const existingEvent = await prisma.event.findUnique({ where: { id } });
    if (!existingEvent) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    // Delete the event
    await prisma.event.delete({
      where: { id }
    });
    
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Bulk operations for recurring events
app.post('/api/events/:id/instances', async (req, res) => {
  try {
    const { id } = req.params;
    const { startDate, endDate } = req.body;
    
    // Find the parent recurring event
    const parentEvent = await prisma.event.findUnique({ where: { id } });
    if (!parentEvent || !parentEvent.recurrenceRule) {
      return res.status(400).json({ error: 'Event is not a recurring event' });
    }
    
    // Generate instances (this would need a proper RRULE parser in production)
    // For now, return the parent event as a placeholder
    res.json([parentEvent]);
  } catch (error) {
    console.error('Error generating event instances:', error);
    res.status(500).json({ error: 'Failed to generate event instances' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Calendar API server running on port ${PORT}`);
  console.log(`Health check available at http://localhost:${PORT}/api/health`);
});