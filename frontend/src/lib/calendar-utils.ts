import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  parseISO,
  startOfDay,
  endOfDay,
  startOfWeek as startOfWeekFns,
  endOfWeek as endOfWeekFns,
  addHours,
  setHours,
  setMinutes
} from 'date-fns';

export type CalendarView = 'month' | 'week' | 'day';

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  color: string;
}

export const formatters = {
  monthYear: (date: Date) => format(date, 'MMMM yyyy'),
  dayOfMonth: (date: Date) => format(date, 'd'),
  weekdayShort: (date: Date) => format(date, 'EEE'),
  weekdayLong: (date: Date) => format(date, 'EEEE'),
  time: (date: Date) => format(date, 'h:mm a'),
  dateTime: (date: Date) => format(date, 'MMM d, yyyy h:mm a'),
  isoDateTime: (date: Date) => date.toISOString(),
};

export const getMonthCalendarDays = (date: Date): Date[] => {
  const start = startOfWeek(startOfMonth(date));
  const end = endOfWeek(endOfMonth(date));
  
  return eachDayOfInterval({ start, end });
};

export const getWeekCalendarDays = (date: Date): Date[] => {
  const start = startOfWeekFns(date);
  const end = endOfWeekFns(date);
  
  return eachDayOfInterval({ start, end });
};

export const getTimeSlots = () => {
  const slots = [];
  for (let hour = 0; hour < 24; hour++) {
    const time = setMinutes(setHours(new Date(), hour), 0);
    slots.push({
      time,
      label: format(time, 'h a'),
      isHour: true,
    });
    
    // Add half-hour slot
    const halfHourTime = setMinutes(setHours(new Date(), hour), 30);
    slots.push({
      time: halfHourTime,
      label: '',
      isHour: false,
    });
  }
  return slots;
};

export const isDayInCurrentMonth = (day: Date, currentDate: Date): boolean => {
  return isSameMonth(day, currentDate);
};

export const isDayToday = (day: Date): boolean => {
  return isToday(day);
};

export const isDaySame = (day1: Date, day2: Date): boolean => {
  return isSameDay(day1, day2);
};

export const navigateCalendar = (currentDate: Date, direction: 'prev' | 'next', view: CalendarView): Date => {
  switch (view) {
    case 'month':
      return direction === 'next' ? addMonths(currentDate, 1) : subMonths(currentDate, 1);
    case 'week':
      return direction === 'next' ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1);
    case 'day':
      return direction === 'next' ? addDays(currentDate, 1) : subDays(currentDate, 1);
    default:
      return currentDate;
  }
};

export const getEventPosition = (
  event: CalendarEvent,
  containerStart: Date,
  containerEnd: Date,
  totalHeight: number
): { top: number; height: number } => {
  const eventStart = event.start < containerStart ? containerStart : event.start;
  const eventEnd = event.end > containerEnd ? containerEnd : event.end;
  
  const totalMinutes = (containerEnd.getTime() - containerStart.getTime()) / (1000 * 60);
  const startMinutes = (eventStart.getTime() - containerStart.getTime()) / (1000 * 60);
  const durationMinutes = (eventEnd.getTime() - eventStart.getTime()) / (1000 * 60);
  
  const top = (startMinutes / totalMinutes) * totalHeight;
  const height = (durationMinutes / totalMinutes) * totalHeight;
  
  return { top, height: Math.max(height, 20) }; // Minimum height of 20px
};

export const getEventsForDay = (events: CalendarEvent[], day: Date): CalendarEvent[] => {
  const dayStart = startOfDay(day);
  const dayEnd = endOfDay(day);
  
  return events.filter(event => {
    return (event.start <= dayEnd && event.end >= dayStart);
  });
};

export const parseEventDateTime = (dateTimeString: string): Date => {
  return parseISO(dateTimeString);
};

export const createDefaultEvent = (start: Date, allDay: boolean = false): Partial<CalendarEvent> => {
  const end = allDay ? start : addHours(start, 1);
  
  return {
    title: '',
    start,
    end,
    allDay,
    color: '#4285F4',
  };
};

export const eventColors = [
  { name: 'Blue', value: '#4285F4' },
  { name: 'Green', value: '#0F9D58' },
  { name: 'Purple', value: '#9C27B0' },
  { name: 'Red', value: '#EA4335' },
  { name: 'Orange', value: '#FF9800' },
  { name: 'Teal', value: '#009688' },
  { name: 'Pink', value: '#E91E63' },
  { name: 'Indigo', value: '#3F51B5' },
  { name: 'Brown', value: '#795548' },
  { name: 'Gray', value: '#607D8B' },
];