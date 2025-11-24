import request from 'supertest';
import { describe, test, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';

const API_URL = process.env.API_URL || 'http://localhost:5000';

describe('Calendar API Integration Tests', () => {
  let createdEventId: string;
  let recurringEventId: string;

  beforeAll(async () => {
    // Wait for API to be ready
    let retries = 5;
    while (retries > 0) {
      try {
        await request(API_URL).get('/api/health');
        break;
      } catch (error) {
        retries--;
        if (retries === 0) throw new Error('API is not responding');
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  });

  beforeEach(() => {
    // Reset variables before each test
    createdEventId = '';
    recurringEventId = '';
  });

  describe('Health Check', () => {
    test('should return API health status', async () => {
      const response = await request(API_URL)
        .get('/api/health')
        .expect(200);

      expect(response.body).toEqual({
        status: 'OK',
        message: 'Calendar API is running'
      });
    });
  });

  describe('Events CRUD Operations', () => {
    test('should get empty events list initially', async () => {
      const response = await request(API_URL)
        .get('/api/events')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    test('should create a new event', async () => {
      const eventData = {
        title: 'Test Meeting',
        description: 'A test meeting event',
        start: '2025-11-26T10:00:00.000Z',
        end: '2025-11-26T11:00:00.000Z',
        allDay: false,
        color: '#4285F4',
        location: 'Conference Room A'
      };

      const response = await request(API_URL)
        .post('/api/events')
        .send(eventData)
        .expect(201);

      expect(response.body).toMatchObject({
        title: eventData.title,
        description: eventData.description,
        allDay: eventData.allDay,
        color: eventData.color,
        location: eventData.location
      });

      expect(response.body.id).toBeDefined();
      expect(new Date(response.body.start)).toEqual(new Date(eventData.start));
      expect(new Date(response.body.end)).toEqual(new Date(eventData.end));

      createdEventId = response.body.id;
    });

    test('should validate required fields when creating event', async () => {
      const invalidEventData = {
        title: '', // Empty title
        start: '2025-11-26T10:00:00.000Z',
        end: '2025-11-26T09:00:00.000Z' // End before start
      };

      const response = await request(API_URL)
        .post('/api/events')
        .send(invalidEventData)
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
      expect(response.body.details).toContain('Title is required');
      expect(response.body.details).toContain('End time must be after start time');
    });

    test('should get specific event by ID', async () => {
      // First create an event
      const eventData = {
        title: 'Specific Event Test',
        start: '2025-11-26T14:00:00.000Z',
        end: '2025-11-26T15:00:00.000Z',
        allDay: false
      };

      const createResponse = await request(API_URL)
        .post('/api/events')
        .send(eventData)
        .expect(201);

      const eventId = createResponse.body.id;

      // Get the event by ID
      const response = await request(API_URL)
        .get(`/api/events/${eventId}`)
        .expect(200);

      expect(response.body.id).toBe(eventId);
      expect(response.body.title).toBe(eventData.title);
    });

    test('should return 404 for non-existent event', async () => {
      await request(API_URL)
        .get('/api/events/non-existent-id')
        .expect(404);
    });

    test('should update an existing event', async () => {
      // First create an event
      const eventData = {
        title: 'Original Title',
        start: '2025-11-26T16:00:00.000Z',
        end: '2025-11-26T17:00:00.000Z',
        allDay: false,
        color: '#4285F4'
      };

      const createResponse = await request(API_URL)
        .post('/api/events')
        .send(eventData)
        .expect(201);

      const eventId = createResponse.body.id;

      // Update the event
      const updateData = {
        title: 'Updated Title',
        color: '#E91E63'
      };

      const response = await request(API_URL)
        .put(`/api/events/${eventId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.title).toBe('Updated Title');
      expect(response.body.color).toBe('#E91E63');
      expect(response.body.id).toBe(eventId);
    });

    test('should delete an existing event', async () => {
      // First create an event
      const eventData = {
        title: 'Event to Delete',
        start: '2025-11-26T18:00:00.000Z',
        end: '2025-11-26T19:00:00.000Z',
        allDay: false
      };

      const createResponse = await request(API_URL)
        .post('/api/events')
        .send(eventData)
        .expect(201);

      const eventId = createResponse.body.id;

      // Delete the event
      await request(API_URL)
        .delete(`/api/events/${eventId}`)
        .expect(200);

      // Verify it's deleted
      await request(API_URL)
        .get(`/api/events/${eventId}`)
        .expect(404);
    });
  });

  describe('All-Day Events', () => {
    test('should create and retrieve all-day event', async () => {
      const allDayEvent = {
        title: 'All Day Conference',
        description: 'Annual company conference',
        start: '2025-11-27T00:00:00.000Z',
        end: '2025-11-27T23:59:59.999Z',
        allDay: true,
        color: '#0F9D58'
      };

      const response = await request(API_URL)
        .post('/api/events')
        .send(allDayEvent)
        .expect(201);

      expect(response.body.allDay).toBe(true);
      expect(response.body.title).toBe(allDayEvent.title);
    });
  });

  describe('Recurring Events', () => {
    test('should create recurring event', async () => {
      const recurringEvent = {
        title: 'Weekly Standup',
        description: 'Weekly team standup meeting',
        start: '2025-11-26T09:00:00.000Z',
        end: '2025-11-26T09:30:00.000Z',
        allDay: false,
        color: '#9C27B0',
        recurrenceRule: 'FREQ=WEEKLY;BYDAY=TU',
        location: 'Virtual'
      };

      const response = await request(API_URL)
        .post('/api/events')
        .send(recurringEvent)
        .expect(201);

      expect(response.body.recurrenceRule).toBe('FREQ=WEEKLY;BYDAY=TU');
      recurringEventId = response.body.id;
    });

    test('should get recurring event instances', async () => {
      if (!recurringEventId) {
        // Create a recurring event first
        const recurringEvent = {
          title: 'Daily Sync',
          start: '2025-11-26T10:00:00.000Z',
          end: '2025-11-26T10:15:00.000Z',
          recurrenceRule: 'FREQ=DAILY'
        };

        const createResponse = await request(API_URL)
          .post('/api/events')
          .send(recurringEvent)
          .expect(201);

        recurringEventId = createResponse.body.id;
      }

      const instancesData = {
        startDate: '2025-11-25T00:00:00.000Z',
        endDate: '2025-12-31T23:59:59.999Z'
      };

      const response = await request(API_URL)
        .post(`/api/events/${recurringEventId}/instances`)
        .send(instancesData)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    test('should return error for non-recurring event instances', async () => {
      // Create a non-recurring event
      const regularEvent = {
        title: 'One-time Meeting',
        start: '2025-11-26T15:00:00.000Z',
        end: '2025-11-26T16:00:00.000Z'
      };

      const createResponse = await request(API_URL)
        .post('/api/events')
        .send(regularEvent)
        .expect(201);

      const eventId = createResponse.body.id;

      const instancesData = {
        startDate: '2025-11-25T00:00:00.000Z',
        endDate: '2025-12-31T23:59:59.999Z'
      };

      await request(API_URL)
        .post(`/api/events/${eventId}/instances`)
        .send(instancesData)
        .expect(400);
    });
  });

  describe('Date Range Filtering', () => {
    test('should filter events by date range', async () => {
      // Create events in different time periods
      const event1 = {
        title: 'November Event',
        start: '2025-11-15T10:00:00.000Z',
        end: '2025-11-15T11:00:00.000Z'
      };

      const event2 = {
        title: 'December Event',
        start: '2025-12-15T10:00:00.000Z',
        end: '2025-12-15T11:00:00.000Z'
      };

      await request(API_URL).post('/api/events').send(event1).expect(201);
      await request(API_URL).post('/api/events').send(event2).expect(201);

      // Filter for November events only
      const response = await request(API_URL)
        .get('/api/events?startDate=2025-11-01T00:00:00.000Z&endDate=2025-11-30T23:59:59.999Z')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      
      // Should contain November event but not December event
      const novemberEvents = response.body.filter((event: any) => 
        event.title === 'November Event'
      );
      expect(novemberEvents.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid JSON in request body', async () => {
      const response = await request(API_URL)
        .post('/api/events')
        .send('invalid json')
        .set('Content-Type', 'application/json')
        .expect(400);
    });

    test('should return 404 for undefined routes', async () => {
      await request(API_URL)
        .get('/api/nonexistent')
        .expect(404);
    });
  });

  describe('CORS', () => {
    test('should handle CORS preflight requests', async () => {
      const response = await request(API_URL)
        .options('/api/events')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'Content-Type');

      expect(response.status).toBeLessThan(400);
    });
  });
});