'use client';

import React, { useState } from 'react';

interface DragEvent {
  eventId: string;
  originalDate: Date;
}

export function useDragAndDrop(
  onEventMove: (eventId: string, newDate: Date) => void,
  onEventResize: (eventId: string, newStart: Date, newEnd: Date) => void
) {
  const [draggedEvent, setDraggedEvent] = useState<DragEvent | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = (eventId: string, originalDate: Date) => {
    setDraggedEvent({ eventId, originalDate });
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setDraggedEvent(null);
    setIsDragging(false);
  };

  const handleDrop = (targetDate: Date) => {
    if (draggedEvent) {
      onEventMove(draggedEvent.eventId, targetDate);
      handleDragEnd();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return {
    draggedEvent,
    isDragging,
    handleDragStart,
    handleDragEnd,
    handleDrop,
    handleDragOver,
  };
}

interface EventQuickEditProps {
  isVisible: boolean;
  position: { x: number; y: number };
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function EventQuickEdit({ isVisible, position, onEdit, onDelete, onClose }: EventQuickEditProps) {
  if (!isVisible) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />
      
      {/* Popup */}
      <div
        className="fixed z-50 bg-white rounded-lg shadow-google border border-gray-200 min-w-[120px]"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
        }}
      >
        <div className="py-1">
          <button
            onClick={() => { onEdit(); onClose(); }}
            className="dropdown-item w-full text-left"
          >
            Edit
          </button>
          <button
            onClick={() => { onDelete(); onClose(); }}
            className="dropdown-item w-full text-left text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>
    </>
  );
}

export function useEventQuickEdit() {
  const [quickEdit, setQuickEdit] = useState({
    isVisible: false,
    eventId: '',
    position: { x: 0, y: 0 },
  });

  const showQuickEdit = (eventId: string, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    setQuickEdit({
      isVisible: true,
      eventId,
      position: {
        x: event.clientX,
        y: rect.bottom + window.scrollY,
      },
    });
  };

  const hideQuickEdit = () => {
    setQuickEdit(prev => ({ ...prev, isVisible: false }));
  };

  return {
    quickEdit,
    showQuickEdit,
    hideQuickEdit,
  };
}

// Hook for keyboard shortcuts
export function useKeyboardShortcuts(
  onCreateEvent: () => void,
  onDeleteEvent: () => void,
  onCloseModal: () => void,
  currentView: string,
  onViewChange: (view: string) => void
) {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Global shortcuts (when no input is focused)
      if (!['input', 'textarea', 'select'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) {
        switch (e.key) {
          case 'c':
            if (e.metaKey || e.ctrlKey) {
              e.preventDefault();
              onCreateEvent();
            }
            break;
          case 't':
            e.preventDefault();
            window.location.reload(); // Go to today
            break;
          case '1':
            e.preventDefault();
            onViewChange('day');
            break;
          case '2':
            e.preventDefault();
            onViewChange('week');
            break;
          case '3':
            e.preventDefault();
            onViewChange('month');
            break;
        }
      }

      // Modal shortcuts
      switch (e.key) {
        case 'Escape':
          onCloseModal();
          break;
        case 'Delete':
        case 'Backspace':
          if (e.metaKey || e.ctrlKey) {
            e.preventDefault();
            onDeleteEvent();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCreateEvent, onDeleteEvent, onCloseModal, onViewChange]);
}