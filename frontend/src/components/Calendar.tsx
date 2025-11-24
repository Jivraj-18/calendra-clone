'use client';

import React, { useState, useEffect } from 'react';
import { CalendarView } from '@/lib/calendar-utils';
import { Event, eventAPI } from '@/lib/api';
import CalendarHeader from './CalendarHeader';
import MonthView from './MonthView';
import WeekView from './WeekView';
import DayView from './DayView';
import EventModal from './EventModal';
import { EventQuickEdit, useEventQuickEdit, useKeyboardShortcuts } from './CalendarInteractions';
import { parseEventDateTime } from '@/lib/calendar-utils';

interface CalendarEvent extends Omit<Event, 'start' | 'end'> {
  start: Date;
  end: Date;
}

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [view, setView] = useState<CalendarView>('month');
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [newEventDate, setNewEventDate] = useState<Date | null>(null);

  // Quick edit functionality
  const { quickEdit, showQuickEdit, hideQuickEdit } = useEventQuickEdit();

  // Load events from API
  useEffect(() => {
    loadEvents();
  }, [currentDate, view]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const apiEvents = await eventAPI.getEvents();
      
      // Convert string dates to Date objects
      const parsedEvents: CalendarEvent[] = apiEvents.map(event => ({
        ...event,
        start: parseEventDateTime(event.start),
        end: parseEventDateTime(event.end),
      }));
      
      setEvents(parsedEvents);
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = (date: Date, allDay: boolean = false) => {
    setNewEventDate(date);
    setSelectedEvent(null);
    setIsEventModalOpen(true);
  };

  const handleEditEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setNewEventDate(null);
    setIsEventModalOpen(true);
    hideQuickEdit();
  };

  const handleDeleteEvent = async (eventId: string) => {
    try {
      await eventAPI.deleteEvent(eventId);
      setEvents(prevEvents => prevEvents.filter(event => event.id !== eventId));
      setIsEventModalOpen(false);
      setSelectedEvent(null);
      hideQuickEdit();
    } catch (error) {
      console.error('Failed to delete event:', error);
      alert('Failed to delete event. Please try again.');
    }
  };

  const handleSaveEvent = async (eventData: Partial<CalendarEvent>) => {
    try {
      // Convert dates to ISO strings for API
      const apiEventData = {
        ...eventData,
        start: eventData.start?.toISOString(),
        end: eventData.end?.toISOString(),
      };

      if (selectedEvent) {
        // Update existing event
        const updatedEvent = await eventAPI.updateEvent(selectedEvent.id, apiEventData);
        const parsedUpdatedEvent: CalendarEvent = {
          ...updatedEvent,
          start: parseEventDateTime(updatedEvent.start),
          end: parseEventDateTime(updatedEvent.end),
        };
        
        setEvents(prevEvents =>
          prevEvents.map(event =>
            event.id === selectedEvent.id ? parsedUpdatedEvent : event
          )
        );
      } else {
        // Create new event
        const newEvent = await eventAPI.createEvent(apiEventData as any);
        const parsedNewEvent: CalendarEvent = {
          ...newEvent,
          start: parseEventDateTime(newEvent.start),
          end: parseEventDateTime(newEvent.end),
        };
        
        setEvents(prevEvents => [...prevEvents, parsedNewEvent]);
      }
      
      setIsEventModalOpen(false);
      setSelectedEvent(null);
      setNewEventDate(null);
    } catch (error) {
      console.error('Failed to save event:', error);
      alert('Failed to save event. Please try again.');
    }
  };

  const handleEventMove = async (eventId: string, newDate: Date) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    // Calculate the time difference
    const timeDiff = newDate.getTime() - event.start.getTime();
    const newStart = new Date(event.start.getTime() + timeDiff);
    const newEnd = new Date(event.end.getTime() + timeDiff);

    try {
      await eventAPI.updateEvent(eventId, {
        start: newStart.toISOString(),
        end: newEnd.toISOString(),
      });

      // Update local state
      setEvents(prevEvents =>
        prevEvents.map(e =>
          e.id === eventId
            ? { ...e, start: newStart, end: newEnd }
            : e
        )
      );
    } catch (error) {
      console.error('Failed to move event:', error);
      alert('Failed to move event. Please try again.');
    }
  };

  const handleEventRightClick = (event: CalendarEvent, mouseEvent: React.MouseEvent) => {
    mouseEvent.preventDefault();
    showQuickEdit(event.id, mouseEvent);
  };

  const closeModal = () => {
    setIsEventModalOpen(false);
    setSelectedEvent(null);
    setNewEventDate(null);
  };

  // Keyboard shortcuts
  useKeyboardShortcuts(
    () => handleCreateEvent(new Date()),
    () => {
      if (selectedEvent) {
        handleDeleteEvent(selectedEvent.id);
      }
    },
    closeModal,
    view,
    (newView) => setView(newView as CalendarView)
  );

  const renderCalendarView = () => {
    const commonProps = {
      currentDate,
      events,
      onEventClick: handleEditEvent,
      onEventRightClick: handleEventRightClick,
      onDateClick: handleCreateEvent,
      onEventMove: handleEventMove,
    };

    switch (view) {
      case 'month':
        return <MonthView {...commonProps} />;
      case 'week':
        return <WeekView {...commonProps} />;
      case 'day':
        return <DayView {...commonProps} />;
      default:
        return <MonthView {...commonProps} />;
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-google-blue"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white">
      <CalendarHeader
        currentDate={currentDate}
        view={view}
        onDateChange={setCurrentDate}
        onViewChange={setView}
        onCreateEvent={() => handleCreateEvent(new Date())}
      />
      
      <div className="flex-1 overflow-hidden">
        {renderCalendarView()}
      </div>

      {/* Event Modal */}
      {isEventModalOpen && (
        <EventModal
          isOpen={isEventModalOpen}
          event={selectedEvent}
          initialDate={newEventDate}
          onSave={handleSaveEvent}
          onDelete={selectedEvent ? () => handleDeleteEvent(selectedEvent.id) : undefined}
          onClose={closeModal}
        />
      )}

      {/* Quick Edit Context Menu */}
      <EventQuickEdit
        isVisible={quickEdit.isVisible}
        position={quickEdit.position}
        onEdit={() => {
          const event = events.find(e => e.id === quickEdit.eventId);
          if (event) handleEditEvent(event);
        }}
        onDelete={() => handleDeleteEvent(quickEdit.eventId)}
        onClose={hideQuickEdit}
      />

      {/* Keyboard shortcuts help (could be shown with ?) */}
      <div className="hidden">
        {/* 
        Keyboard shortcuts:
        - Cmd/Ctrl + C: Create event
        - T: Go to today  
        - 1: Day view
        - 2: Week view  
        - 3: Month view
        - Escape: Close modal
        - Delete/Backspace: Delete selected event
        */}
      </div>
    </div>
  );
}