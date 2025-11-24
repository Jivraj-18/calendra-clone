'use client';

import React, { useRef, useEffect } from 'react';
import { 
  getWeekCalendarDays,
  formatters,
  isDayToday,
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

interface WeekViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onEventRightClick?: (event: CalendarEvent, mouseEvent: React.MouseEvent) => void;
  onDateClick: (date: Date) => void;
  onEventMove?: (eventId: string, newDate: Date) => void;
}

export default function WeekView({
  currentDate,
  events,
  onEventClick,
  onEventRightClick,
  onDateClick,
  onEventMove
}: WeekViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const weekDays = getWeekCalendarDays(currentDate);
  const timeSlots = getTimeSlots();

  useEffect(() => {
    // Scroll to 8 AM on initial load
    if (containerRef.current) {
      const hourHeight = 48; // 48px per hour (2 slots of 24px each)
      containerRef.current.scrollTop = hourHeight * 8;
    }
  }, []);

  const handleTimeSlotClick = (day: Date, hour: number) => {
    const clickTime = new Date(day);
    clickTime.setHours(hour, 0, 0, 0);
    onDateClick(clickTime);
  };

  const renderAllDayEvents = (day: Date) => {
    const dayEvents = getEventsForDay(events, day).filter(event => event.allDay);
    
    return dayEvents.slice(0, 3).map((event) => (
      <div
        key={event.id}
        className="calendar-event text-white text-xs rounded px-2 py-1 mb-1 cursor-pointer"
        style={{ backgroundColor: event.color }}
        onClick={() => onEventClick(event)}
      >
        {event.title}
      </div>
    ));
  };

  const renderTimedEvents = (day: Date) => {
    const dayEvents = getEventsForDay(events, day).filter(event => !event.allDay);
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);
    
    return dayEvents.map((event) => {
      const { top, height } = getEventPosition(event, dayStart, dayEnd, 24 * 48); // 48px per hour
      
      return (
        <div
          key={event.id}
          className="absolute left-1 right-1 calendar-event text-white text-xs rounded px-2 py-1 cursor-pointer z-10"
          style={{
            top: `${top}px`,
            height: `${height}px`,
            backgroundColor: event.color,
            minHeight: '20px'
          }}
          onClick={() => onEventClick(event)}
          title={`${event.title}\n${formatters.time(event.start)} - ${formatters.time(event.end)}`}
        >
          <div className="font-medium truncate">{event.title}</div>
          <div className="text-xs opacity-90">
            {formatters.time(event.start)}
          </div>
        </div>
      );
    });
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header with day names */}
      <div className="bg-white border-b border-gray-200">
        <div className="grid grid-cols-8">
          {/* Time column header */}
          <div className="border-r border-gray-200 p-3"></div>
          
          {/* Day headers */}
          {weekDays.map((day) => (
            <div key={day.toDateString()} className="p-3 text-center border-r border-gray-200">
              <div className="text-sm text-gray-600 uppercase tracking-wide">
                {formatters.weekdayShort(day)}
              </div>
              <div className={`text-2xl font-light mt-1 ${
                isDayToday(day) 
                  ? 'bg-google-blue text-white rounded-full w-8 h-8 flex items-center justify-center mx-auto'
                  : 'text-gray-900'
              }`}>
                {formatters.dayOfMonth(day)}
              </div>
            </div>
          ))}
        </div>

        {/* All-day events section */}
        <div className="grid grid-cols-8 border-b border-gray-200">
          <div className="border-r border-gray-200 p-2 text-xs text-gray-500 text-center">
            All day
          </div>
          {weekDays.map((day) => (
            <div
              key={`allday-${day.toDateString()}`}
              className="min-h-[60px] p-2 border-r border-gray-200 cursor-pointer hover:bg-gray-50"
              onClick={() => onDateClick(day)}
            >
              {renderAllDayEvents(day)}
            </div>
          ))}
        </div>
      </div>

      {/* Time grid */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-auto"
      >
        <div className="grid grid-cols-8">
          {/* Time labels */}
          <div className="border-r border-gray-200">
            {timeSlots.map((slot, index) => (
              <div
                key={index}
                className={`time-slot border-b border-gray-100 text-xs text-gray-500 pr-2 text-right ${
                  slot.isHour ? 'hour' : ''
                }`}
                style={{ height: '24px' }}
              >
                {slot.isHour && (
                  <span className="-mt-2 block">{slot.label}</span>
                )}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDays.map((day) => (
            <div key={day.toDateString()} className="relative border-r border-gray-200">
              {timeSlots.map((slot, slotIndex) => (
                <div
                  key={slotIndex}
                  className={`time-slot border-b border-gray-100 cursor-pointer hover:bg-blue-50 ${
                    slot.isHour ? 'hour' : ''
                  }`}
                  style={{ height: '24px' }}
                  onClick={() => slot.isHour && handleTimeSlotClick(day, slot.time.getHours())}
                />
              ))}
              
              {/* Timed events overlay */}
              {renderTimedEvents(day)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}