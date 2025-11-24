'use client';

import React, { useState, useEffect } from 'react';
import { X, Clock, MapPin, Users, Repeat, Bell, Trash2 } from 'lucide-react';
import { formatters, eventColors, createDefaultEvent } from '@/lib/calendar-utils';

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  color: string;
  description?: string;
  location?: string;
}

interface EventModalProps {
  isOpen: boolean;
  event?: CalendarEvent | null;
  initialDate?: Date | null;
  onSave: (eventData: Partial<CalendarEvent>) => void;
  onDelete?: () => void;
  onClose: () => void;
}

export default function EventModal({
  isOpen,
  event,
  initialDate,
  onSave,
  onDelete,
  onClose,
}: EventModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    start: new Date(),
    end: new Date(),
    allDay: false,
    color: '#4285F4',
    description: '',
    location: '',
  });

  const [showMoreOptions, setShowMoreOptions] = useState(false);

  useEffect(() => {
    if (event) {
      // Edit existing event
      setFormData({
        title: event.title,
        start: event.start,
        end: event.end,
        allDay: event.allDay,
        color: event.color,
        description: event.description || '',
        location: event.location || '',
      });
    } else if (initialDate) {
      // Create new event
      const defaultEvent = createDefaultEvent(initialDate, false);
      setFormData({
        title: '',
        start: defaultEvent.start!,
        end: defaultEvent.end!,
        allDay: defaultEvent.allDay!,
        color: defaultEvent.color!,
        description: '',
        location: '',
      });
    }
  }, [event, initialDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert('Please enter a title for the event');
      return;
    }

    if (formData.start >= formData.end) {
      alert('End time must be after start time');
      return;
    }

    onSave(formData);
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDateTimeChange = (field: 'start' | 'end', type: 'date' | 'time', value: string) => {
    const currentDateTime = formData[field];
    let newDateTime = new Date(currentDateTime);

    if (type === 'date') {
      const [year, month, day] = value.split('-').map(Number);
      newDateTime.setFullYear(year, month - 1, day);
    } else {
      const [hours, minutes] = value.split(':').map(Number);
      newDateTime.setHours(hours, minutes);
    }

    // If changing start time and it's after end time, adjust end time
    if (field === 'start' && newDateTime >= formData.end) {
      const newEnd = new Date(newDateTime);
      newEnd.setHours(newEnd.getHours() + 1);
      setFormData(prev => ({
        ...prev,
        start: newDateTime,
        end: newEnd,
      }));
    } else {
      handleInputChange(field, newDateTime);
    }
  };

  const handleAllDayChange = (allDay: boolean) => {
    handleInputChange('allDay', allDay);
    
    if (allDay) {
      // Set to full day
      const start = new Date(formData.start);
      start.setHours(0, 0, 0, 0);
      const end = new Date(formData.start);
      end.setHours(23, 59, 59, 999);
      
      setFormData(prev => ({
        ...prev,
        start,
        end,
        allDay: true,
      }));
    }
  };

  const formatDateForInput = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const formatTimeForInput = (date: Date) => {
    return date.toTimeString().slice(0, 5);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-google-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-medium text-gray-900">
            {event ? 'Edit Event' : 'New Event'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title */}
          <div>
            <input
              type="text"
              placeholder="Add title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              className="w-full text-2xl font-normal border-none outline-none placeholder-gray-400"
              autoFocus
            />
          </div>

          {/* All day toggle */}
          <div className="flex items-center space-x-3">
            <Clock className="h-5 w-5 text-gray-400" />
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={formData.allDay}
                onChange={(e) => handleAllDayChange(e.target.checked)}
                className="rounded border-gray-300 text-google-blue focus:ring-google-blue"
              />
              <span className="text-sm text-gray-700">All day</span>
            </label>
          </div>

          {/* Date and time */}
          <div className="space-y-4">
            {/* Start */}
            <div className="flex items-center space-x-4">
              <div className="w-16 text-sm text-gray-600">Start</div>
              <input
                type="date"
                value={formatDateForInput(formData.start)}
                onChange={(e) => handleDateTimeChange('start', 'date', e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-google-blue focus:border-transparent"
              />
              {!formData.allDay && (
                <input
                  type="time"
                  value={formatTimeForInput(formData.start)}
                  onChange={(e) => handleDateTimeChange('start', 'time', e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-google-blue focus:border-transparent"
                />
              )}
            </div>

            {/* End */}
            <div className="flex items-center space-x-4">
              <div className="w-16 text-sm text-gray-600">End</div>
              <input
                type="date"
                value={formatDateForInput(formData.end)}
                onChange={(e) => handleDateTimeChange('end', 'date', e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-google-blue focus:border-transparent"
              />
              {!formData.allDay && (
                <input
                  type="time"
                  value={formatTimeForInput(formData.end)}
                  onChange={(e) => handleDateTimeChange('end', 'time', e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-google-blue focus:border-transparent"
                />
              )}
            </div>
          </div>

          {/* Location */}
          <div className="flex items-start space-x-3">
            <MapPin className="h-5 w-5 text-gray-400 mt-2" />
            <input
              type="text"
              placeholder="Add location"
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              className="w-full border-b border-gray-200 py-2 text-sm focus:outline-none focus:border-google-blue"
            />
          </div>

          {/* Description */}
          <div>
            <textarea
              placeholder="Add description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-google-blue focus:border-transparent"
              rows={3}
            />
          </div>

          {/* Color picker */}
          <div>
            <div className="text-sm text-gray-600 mb-2">Color</div>
            <div className="flex space-x-2">
              {eventColors.map((colorOption) => (
                <button
                  key={colorOption.value}
                  type="button"
                  onClick={() => handleInputChange('color', colorOption.value)}
                  className={`w-6 h-6 rounded-full border-2 ${
                    formData.color === colorOption.value
                      ? 'border-gray-800'
                      : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: colorOption.value }}
                  title={colorOption.name}
                />
              ))}
            </div>
          </div>

          {/* Additional options (collapsed by default) */}
          <div>
            <button
              type="button"
              onClick={() => setShowMoreOptions(!showMoreOptions)}
              className="text-sm text-google-blue hover:underline"
            >
              {showMoreOptions ? 'Fewer options' : 'More options'}
            </button>

            {showMoreOptions && (
              <div className="mt-4 space-y-4 pl-4 border-l-2 border-gray-100">
                {/* These would be implemented with full Google Calendar feature set */}
                <div className="flex items-center space-x-3 text-sm text-gray-500">
                  <Repeat className="h-4 w-4" />
                  <span>Does not repeat</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-500">
                  <Bell className="h-4 w-4" />
                  <span>10 minutes before</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-500">
                  <Users className="h-4 w-4" />
                  <span>Add guests</span>
                </div>
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200">
          <div>
            {event && onDelete && (
              <button
                onClick={onDelete}
                className="flex items-center space-x-2 text-red-600 hover:text-red-700 text-sm"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            )}
          </div>
          
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="btn-primary"
            >
              {event ? 'Save' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}