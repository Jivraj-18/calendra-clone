'use client';

import React from 'react';
import { 
  getMonthCalendarDays, 
  formatters, 
  isDayInCurrentMonth,
  isDayToday,
  getEventsForDay 
} from '@/lib/calendar-utils';

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  color: string;
}

interface MonthViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onEventRightClick?: (event: CalendarEvent, mouseEvent: React.MouseEvent) => void;
  onDateClick: (date: Date) => void;
  onEventMove?: (eventId: string, newDate: Date) => void;
}

export default function MonthView({ 
  currentDate, 
  events, 
  onEventClick, 
  onEventRightClick,
  onDateClick,
  onEventMove
}: MonthViewProps) {
  const calendarDays = getMonthCalendarDays(currentDate);
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const handleCellClick = (day: Date, event: React.MouseEvent) => {
    // Check if click is on an event
    const target = event.target as HTMLElement;
    if (target.closest('.calendar-event')) {
      return; // Event click is handled separately
    }
    onDateClick(day);
  };

  const renderEvent = (event: CalendarEvent, day: Date) => {
    // For multi-day events, only show the title on the first day
    const isFirstDay = event.start.toDateString() === day.toDateString();
    const isLastDay = event.end.toDateString() === day.toDateString();
    const isMiddleDay = !isFirstDay && !isLastDay && 
      event.start < day && event.end > day;

    let eventClass = 'calendar-event';
    let title = event.title;

    if (event.allDay) {
      if (isFirstDay) {
        eventClass += ' rounded-l-md';
      }
      if (isLastDay) {
        eventClass += ' rounded-r-md';
      }
      if (isMiddleDay) {
        title = ''; // Hide title on middle days
      }
    }

    return (
      <div
        key={`${event.id}-${day.toDateString()}`}
        className={`${eventClass} transition-all duration-200 hover:shadow-md`}
        style={{ backgroundColor: event.color }}
        draggable={true}
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', event.id);
          e.dataTransfer.effectAllowed = 'move';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onEventClick(event);
        }}
        onContextMenu={(e) => {
          e.stopPropagation();
          onEventRightClick?.(event, e);
        }}
        title={event.title}
      >
        {title}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
        {weekdays.map((day) => (
          <div key={day} className="py-3 text-center text-sm font-medium text-gray-700">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="flex-1 calendar-grid">
        {calendarDays.map((day, index) => {
          const dayEvents = getEventsForDay(events, day);
          const isCurrentMonth = isDayInCurrentMonth(day, currentDate);
          const isToday = isDayToday(day);

          return (
            <div
              key={day.toDateString()}
              className={`calendar-cell cursor-pointer hover:bg-blue-50 transition-colors duration-200 ${
                !isCurrentMonth ? 'other-month' : ''
              } ${isToday ? 'today' : ''}`}
              onClick={(e) => handleCellClick(day, e)}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
              }}
              onDrop={(e) => {
                e.preventDefault();
                const eventId = e.dataTransfer.getData('text/plain');
                if (eventId && onEventMove) {
                  onEventMove(eventId, day);
                }
              }}
            >
              <div className="h-full flex flex-col">
                {/* Day number */}
                <div className="flex justify-between items-start p-1">
                  <span
                    className={`text-sm font-medium ${
                      isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                    } ${
                      isToday 
                        ? 'bg-google-blue text-white rounded-full w-6 h-6 flex items-center justify-center text-xs'
                        : ''
                    }`}
                  >
                    {formatters.dayOfMonth(day)}
                  </span>
                </div>

                {/* Events */}
                <div className="flex-1 space-y-1">
                  {dayEvents.slice(0, 3).map((event) => renderEvent(event, day))}
                  
                  {dayEvents.length > 3 && (
                    <div 
                      className="text-xs text-gray-500 px-1 cursor-pointer hover:text-gray-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDateClick(day);
                      }}
                    >
                      +{dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}