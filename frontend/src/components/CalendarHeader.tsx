'use client';

import React from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon,
  Menu
} from 'lucide-react';
import { CalendarView, formatters, navigateCalendar } from '@/lib/calendar-utils';

interface CalendarHeaderProps {
  currentDate: Date;
  view: CalendarView;
  onDateChange: (date: Date) => void;
  onViewChange: (view: CalendarView) => void;
  onCreateEvent: () => void;
}

export default function CalendarHeader({
  currentDate,
  view,
  onDateChange,
  onViewChange,
  onCreateEvent,
}: CalendarHeaderProps) {
  const handleNavigation = (direction: 'prev' | 'next') => {
    const newDate = navigateCalendar(currentDate, direction, view);
    onDateChange(newDate);
  };

  const handleToday = () => {
    onDateChange(new Date());
  };

  const getViewTitle = () => {
    switch (view) {
      case 'month':
        return formatters.monthYear(currentDate);
      case 'week':
        // For week view, show the range
        const weekStart = new Date(currentDate);
        weekStart.setDate(currentDate.getDate() - currentDate.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        
        if (weekStart.getMonth() === weekEnd.getMonth()) {
          return `${formatters.monthYear(weekStart)}`;
        } else {
          return `${formatters.monthYear(weekStart)} - ${formatters.monthYear(weekEnd)}`;
        }
      case 'day':
        return `${formatters.weekdayLong(currentDate)}, ${formatters.monthYear(currentDate).replace(' ', ' ')} ${currentDate.getDate()}`;
      default:
        return formatters.monthYear(currentDate);
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left section */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => {}} // Menu toggle for sidebar
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 lg:hidden"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </button>

          <div className="flex items-center space-x-1">
            <CalendarIcon className="h-6 w-6 text-google-blue mr-2" />
            <h1 className="text-xl font-normal text-gray-800 hidden sm:block">Calendar</h1>
          </div>

          <button
            onClick={handleToday}
            className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
          >
            Today
          </button>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => handleNavigation('prev')}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            </button>
            <button
              onClick={() => handleNavigation('next')}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              <ChevronRight className="h-5 w-5 text-gray-600" />
            </button>
          </div>

          <h2 className="text-xl font-normal text-gray-800 min-w-0">
            {getViewTitle()}
          </h2>
        </div>

        {/* Right section */}
        <div className="flex items-center space-x-4">
          {/* View switcher */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['month', 'week', 'day'] as CalendarView[]).map((viewOption) => (
              <button
                key={viewOption}
                onClick={() => onViewChange(viewOption)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-200 ${
                  view === viewOption
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {viewOption.charAt(0).toUpperCase() + viewOption.slice(1)}
              </button>
            ))}
          </div>

          {/* Create event button */}
          <button
            onClick={onCreateEvent}
            className="flex items-center space-x-2 bg-google-blue text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors duration-200 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Create</span>
          </button>
        </div>
      </div>
    </header>
  );
}