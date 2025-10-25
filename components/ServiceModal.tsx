
import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { Item, CartItem, Language, Currency } from '../types';

interface ServiceModalProps {
  item: Item;
  onClose: () => void;
  onAddToCart: (item: CartItem, imageElement: HTMLImageElement | null) => void;
  language: Language;
  currency: Currency;
  locale: string;
  t: any;
}

const formatCurrency = (amount: number, currency: Currency, locale: string) => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount);
};

const formatTimeForDisplay = (time: string, language: Language): string => {
  if (language === 'sv') {
    return time;
  }
  const [hourStr] = time.split(':');
  let hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12;
  hour = hour || 12; // Handle midnight
  return `${hour} ${ampm}`;
};


const CloseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const ChevronLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
);

const ChevronRightIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
);


export const ServiceModal: React.FC<ServiceModalProps> = ({ item, onClose, onAddToCart, language, currency, locale, t }) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [focusedDate, setFocusedDate] = useState<Date | null>(null);
  const dateButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const imageRef = useRef<HTMLImageElement>(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const handleAddToCart = () => {
    if (item.type === 'service' && (!selectedDate || !selectedTime)) {
      setError(t.selectDateTime);
      return;
    }

    setError(null);

    const cartItem: CartItem = { 
      ...item, 
      cartId: '', // Will be set in App.tsx
      bookingDate: (item.type === 'service' && selectedDate) ? selectedDate.toISOString() : undefined,
      bookingTime: (item.type === 'service' && selectedTime) ? selectedTime : undefined
    };

    onAddToCart(cartItem, imageRef.current);
    setShowConfirmation(true);
    setTimeout(() => {
        onClose();
    }, 1500);
  };

  const localeCode = useMemo(() => (language === 'sv' ? 'sv-SE' : 'en-US'), [language]);

  const daysOfWeek = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(localeCode, { weekday: 'short' });
    const days = [];
    // Start with Monday (day 1), end with Sunday (day 0)
    const week = [1, 2, 3, 4, 5, 6, 0];
    for (const day of week) {
        const date = new Date(Date.UTC(2023, 0, 2 + day)); // A known week that starts with Monday
        days.push(formatter.format(date).slice(0, 2));
    }
    return days;
  }, [localeCode]);

  const daysOfWeekLong = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(localeCode, { weekday: 'long' });
    const days = [];
    const week = [1, 2, 3, 4, 5, 6, 0];
    for (const day of week) {
        const date = new Date(Date.UTC(2023, 0, 2 + day));
        days.push(formatter.format(date));
    }
    return days;
  }, [localeCode]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfMonth = (new Date(year, month, 1).getDay() + 6) % 7; 
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
        const date = new Date(year, month, i);
        days.push(date);
    }
    return days;
  }, [currentMonth]);

  const changeMonth = (offset: number) => {
    setCurrentMonth(prev => {
        const newMonth = new Date(prev);
        newMonth.setDate(1);
        newMonth.setMonth(prev.getMonth() + offset);
        return newMonth;
    });
  };

  const isMonthInPast = useMemo(() => {
    const firstOfCurrentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const firstOfTodayMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    return firstOfCurrentMonth < firstOfTodayMonth;
  }, [currentMonth, today]);

  useEffect(() => {
    const dateToFocus = selectedDate || calendarDays.find(d => d && d >= today);
    if (dateToFocus) {
      setFocusedDate(dateToFocus);
    }
  }, [currentMonth, calendarDays, selectedDate, today]);

  useEffect(() => {
    if (focusedDate) {
      const key = focusedDate.toISOString().split('T')[0];
      const button = dateButtonRefs.current.get(key);
      button?.focus();
    }
  }, [focusedDate]);

  useEffect(() => {
    if (selectedDate && selectedTime) {
      setError(null);
    }
  }, [selectedDate, selectedTime]);

  const handleCalendarKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!focusedDate) return;
      event.preventDefault();

      let newDate = new Date(focusedDate);

      switch (event.key) {
          case 'ArrowRight':
              newDate.setDate(newDate.getDate() + 1);
              break;
          case 'ArrowLeft':
              newDate.setDate(newDate.getDate() - 1);
              break;
          case 'ArrowUp':
              newDate.setDate(newDate.getDate() - 7);
              break;
          case 'ArrowDown':
              newDate.setDate(newDate.getDate() + 7);
              break;
          case 'PageUp':
              changeMonth(-1);
              newDate.setMonth(newDate.getMonth() - 1);
              break;
          case 'PageDown':
              changeMonth(1);
              newDate.setMonth(newDate.getMonth() + 1);
              break;
          case 'Home':
              newDate.setDate(newDate.getDate() - ((newDate.getDay() + 6) % 7));
              break;
          case 'End':
              newDate.setDate(newDate.getDate() + (6 - ((newDate.getDay() + 6) % 7)));
              break;
          case 'Enter':
          case ' ':
              if (focusedDate >= today) {
                  handleDateSelect(focusedDate);
              }
              return;
          default:
              return;
      }
      
      if (newDate.getMonth() !== currentMonth.getMonth()) {
          changeMonth(newDate > currentMonth ? 1 : -1);
      }
      if (newDate >= today) {
        setFocusedDate(newDate);
      }
  };

  const timeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null);
  }

  const handleTimeGroupKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const radios = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
    const focusedIndex = radios.findIndex(r => r === document.activeElement);

    if (focusedIndex === -1) return;

    let nextIndex = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        nextIndex = (focusedIndex + 1) % radios.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        nextIndex = (focusedIndex - 1 + radios.length) % radios.length;
    }

    if (nextIndex !== -1) {
        (radios[nextIndex] as HTMLElement).focus();
    }
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg relative animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 z-10" aria-label={t.close}>
          <CloseIcon className="w-8 h-8"/>
        </button>

        <img ref={imageRef} src={item.imageUrl} alt={item.name[language]} className="w-full h-64 object-cover rounded-t-xl" />
        
        <div className="p-8 max-h-[70vh] overflow-y-auto">
          <h2 className="text-3xl font-bold text-dark mb-2">{item.name[language]}</h2>
          <p className="text-gray-600 mb-6">{item.description[language]}</p>

          {item.type === 'service' && (
             <div className="mb-6">
             <p className="block text-sm font-medium text-gray-700 mb-2">{t.bookingDateTime}</p>
             
             <div className="bg-gray-50 p-4 rounded-lg border">
               <div className="flex justify-between items-center mb-3">
                 <button 
                    onClick={() => changeMonth(-1)} 
                    disabled={isMonthInPast} 
                    className="p-1 rounded-full hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Previous month"
                    >
                   <ChevronLeftIcon className="w-5 h-5 text-gray-600" />
                 </button>
                 <span id="month-year-heading" className="font-semibold text-gray-800" aria-live="polite">
                   {currentMonth.toLocaleString(localeCode, { month: 'long', year: 'numeric' })}
                 </span>
                 <button 
                    onClick={() => changeMonth(1)} 
                    className="p-1 rounded-full hover:bg-gray-200"
                    aria-label="Next month"
                    >
                   <ChevronRightIcon className="w-5 h-5 text-gray-600" />
                 </button>
               </div>
               <div onKeyDown={handleCalendarKeyDown} role="grid" aria-labelledby="month-year-heading">
                <div role="row" className="grid grid-cols-7 gap-1 text-center text-xs text-gray-500 font-medium">
                  {daysOfWeek.map((day, i) => <div role="columnheader" aria-label={daysOfWeekLong[i]} key={i}>{day}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1 mt-2">
                  {calendarDays.map((day, index) => {
                    if (!day) return <div key={`empty-${index}`} role="gridcell" />;
                    
                    const isPast = day < today;
                    const isSelected = selectedDate && day.getTime() === selectedDate.getTime();
                    const isToday = day.getTime() === today.getTime();
                    const key = day.toISOString().split('T')[0];

                    const dayClasses = ['w-full', 'aspect-square', 'text-sm', 'rounded-full', 'transition-colors'];

                    if (isPast) {
                      dayClasses.push('text-gray-300', 'cursor-not-allowed');
                    } else {
                      dayClasses.push('hover:bg-accent', 'focus:outline-none', 'focus:ring-2', 'focus:ring-primary');
                      if (isSelected) {
                        dayClasses.push('bg-primary', 'text-white', 'shadow-md');
                      } else if (isToday) {
                        dayClasses.push('bg-accent', 'text-primary', 'font-semibold');
                      } else {
                        dayClasses.push('text-gray-800');
                      }
                    }

                    return (
                      <div role="gridcell" key={key}>
                        <button
                          ref={node => {
                              if (node) dateButtonRefs.current.set(key, node);
                              else dateButtonRefs.current.delete(key);
                          }}
                          onClick={() => handleDateSelect(day)}
                          disabled={isPast}
                          className={dayClasses.join(' ')}
                          aria-label={day.toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          aria-pressed={isSelected}
                          tabIndex={focusedDate && day.getTime() === focusedDate.getTime() ? 0 : -1}
                        >
                          {day.getDate()}
                        </button>
                      </div>
                    );
                  })}
                </div>
               </div>
             </div>
             
             {selectedDate && (
               <div className="mt-4 transition-all duration-300 animate-fade-in-up">
                 <p className="text-sm font-medium text-gray-700 mb-2" id="time-select-label">Select a time for {selectedDate.toLocaleDateString(localeCode)}:</p>
                 <div role="radiogroup" aria-labelledby="time-select-label" className="grid grid-cols-3 sm:grid-cols-4 gap-2" onKeyDown={handleTimeGroupKeyDown}>
                   {timeSlots.map((time, index) => {
                       const isSelected = selectedTime === time;
                       return (
                           <button
                               key={time}
                               onClick={() => setSelectedTime(time)}
                               role="radio"
                               aria-checked={isSelected}
                               tabIndex={isSelected || (selectedTime === null && index === 0) ? 0 : -1}
                               className={`px-3 py-2 text-sm rounded-md transition-colors border focus:outline-none focus:ring-2 focus:ring-primary
                                   ${isSelected ? 'bg-primary text-white border-primary font-semibold' : 'bg-white text-gray-700 border-gray-300 hover:bg-accent'}
                               `}
                           >
                               {formatTimeForDisplay(time, language)}
                           </button>
                       )
                   })}
                 </div>
               </div>
             )}
           </div>
          )}
          
          {error && <p className="text-red-500 text-sm text-center my-2 animate-fade-in-up">{error}</p>}

          <div className="flex justify-between items-center mt-4">
            <p className="text-2xl font-bold text-primary">
              {formatCurrency(item.price[currency], currency, locale)}
            </p>
            <button
              onClick={handleAddToCart}
              disabled={showConfirmation}
              className={`px-8 py-3 font-semibold text-white rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary ${showConfirmation ? 'bg-green-500' : 'bg-primary hover:bg-secondary'}`}
            >
              {showConfirmation ? t.addedToCart : t.addToCart}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
