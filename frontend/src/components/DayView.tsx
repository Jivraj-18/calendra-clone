'use client';

import React, { useRef, useEffect } from 'react';
import { 
  formatters,
  getEventsForDay,
  getTimeSlots,
  getEventPosition
} from '@/lib/calendar-utils';

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  color: string;
}

interface DayViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onEventRightClick?: (event: CalendarEvent, mouseEvent: React.MouseEvent) => void;
  onDateClick: (date: Date) => void;
  onEventMove?: (eventId: string, newDate: Date) => void;
}

export default function DayView({
  currentDate,
  events,
  onEventClick,
  onEventRightClick,
  onDateClick,
  onEventMove
}: DayViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const timeSlots = getTimeSlots();

  useEffect(() => {
    // Scroll to 8 AM on initial load
    if (containerRef.current) {
      const hourHeight = 48; // 48px per hour (2 slots of 24px each)
      containerRef.current.scrollTop = hourHeight * 8;
    }
  }, []);

  const handleTimeSlotClick = (hour: number) => {
    const clickTime = new Date(currentDate);
    clickTime.setHours(hour, 0, 0, 0);
    onDateClick(clickTime);
  };

  const renderAllDayEvents = () => {
    const dayEvents = getEventsForDay(events, currentDate).filter(event => event.allDay);
    
    return dayEvents.map((event) => (
      <div
        key={event.id}
        className="calendar-event text-white text-sm rounded px-3 py-2 mb-2 cursor-pointer"
        style={{ backgroundColor: event.color }}
        onClick={() => onEventClick(event)}
      >
        {event.title}
      </div>
    ));
  };

  const renderTimedEvents = () => {
    const dayEvents = getEventsForDay(events, currentDate).filter(event => !event.allDay);
    const dayStart = new Date(currentDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(currentDate);
    dayEnd.setHours(23, 59, 59, 999);
    
    return dayEvents.map((event) => {
      const { top, height } = getEventPosition(event, dayStart, dayEnd, 24 * 48); // 48px per hour
      
      return (
        <div
          key={event.id}
          className="absolute left-16 right-4 calendar-event text-white text-sm rounded px-3 py-2 cursor-pointer z-10"
          style={{
            top: `${top}px`,
            height: `${height}px`,
            backgroundColor: event.color,
            minHeight: '24px'
          }}
          onClick={() => onEventClick(event)}
          title={`${event.title}\n${formatters.time(event.start)} - ${formatters.time(event.end)}`}
        >
          <div className="font-medium truncate">{event.title}</div>
          <div className="text-xs opacity-90">
            {formatters.time(event.start)} - {formatters.time(event.end)}
          </div>
        </div>
      );
    });
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-normal text-gray-900">
              {formatters.weekdayLong(currentDate)}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {currentDate.toLocaleDateString('en-US', { 
                month: 'long', 
                day: 'numeric', 
                year: 'numeric' 
              })}
            </p>
          </div>
        </div>

        {/* All-day events section */}
        <div className="mt-4">
          <div 
            className="min-h-[80px] p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors duration-200"
            onClick={() => onDateClick(currentDate)}
          >
            <div className="text-sm text-gray-600 mb-2">All day</div>
            {renderAllDayEvents()}
          </div>
        </div>
      </div>

      {/* Time grid */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-auto relative"
      >
        {timeSlots.map((slot, index) => (
          <div
            key={index}
            className={`flex time-slot border-b border-gray-100 cursor-pointer hover:bg-blue-50 transition-colors duration-200 ${
              slot.isHour ? 'hour' : ''
            }`}
            style={{ height: '24px' }}
            onClick={() => slot.isHour && handleTimeSlotClick(slot.time.getHours())}
          >
            {/* Time label */}
            <div className="w-16 flex-shrink-0 pr-2 text-right">
              {slot.isHour && (
                <span className="text-xs text-gray-500 -mt-2 block">
                  {slot.label}
                </span>
              )}
            </div>

            {/* Time slot content */}
            <div className="flex-1 relative">
              {/* Visual separator for hour boundaries */}
              {slot.isHour && (
                <div className="absolute top-0 left-0 right-0 border-t border-gray-200" />
              )}
            </div>
          </div>
        ))}
        
        {/* Timed events overlay */}
        {renderTimedEvents()}

        {/* Current time indicator */}
        {(() => {
          const now = new Date();
          const isToday = now.toDateString() === currentDate.toDateString();
          
          if (!isToday) return null;

          const minutes = now.getHours() * 60 + now.getMinutes();
          const topPosition = (minutes / (24 * 60)) * (24 * 48); // 48px per hour

          return (
            <div
              className="absolute left-0 right-0 z-20 pointer-events-none"
              style={{ top: `${topPosition}px` }}
            >
              <div className="flex items-center">
                <div className="w-16 flex-shrink-0 pr-2 text-right">
                  <span className="text-xs text-red-600 font-medium">
                    {formatters.time(now)}
                  </span>
                </div>
                <div className="flex-1 h-0.5 bg-red-500" />
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}