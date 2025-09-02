import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Ceremony, ceremonyTypes, CeremonyType } from '../types';
import { DailyPrintList } from './DailyPrintList';

interface CalendarViewProps {
  ceremonies: Ceremony[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onCeremonyClick: (ceremony: Ceremony) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  ceremonies,
  currentDate,
  onDateChange,
  onCeremonyClick
}) => {
  const [selectedPrintDate, setSelectedPrintDate] = useState<Date | null>(null);

  const monthNames = [
    'Јануар', 'Фебруар', 'Март', 'Април', 'Мај', 'Јун',
    'Јул', 'Август', 'Септембар', 'Октобар', 'Новембар', 'Децембар'
  ];

  const dayNames = ['Нед', 'Пон', 'Уто', 'Сре', 'Чет', 'Пет', 'Суб'];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days = [];
    for (let i = 0; i < 42; i++) {
      const day = new Date(startDate);
      day.setDate(startDate.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const getCeremoniesForDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;
    return ceremonies.filter(ceremony => ceremony.datum === dateString);
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    onDateChange(newDate);
  };

  const handleDayClick = (date: Date) => {
    const dayCeremonies = getCeremoniesForDate(date);
    if (dayCeremonies.length > 0) {
      setSelectedPrintDate(date);
    }
  };

  const days = getDaysInMonth(currentDate);
  const isCurrentMonth = (date: Date) => date.getMonth() === currentDate.getMonth();
  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const ceremonyTypeColors = {
    'opelo': 'bg-gray-200',
    'krstenje': 'bg-blue-200',
    'vencanje': 'bg-pink-200',
    'parastos': 'bg-purple-200',
    'osvecenje-doma': 'bg-green-200',
    'osvecenje-lokala': 'bg-yellow-200'
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h2>
        <div className="flex items-center gap-4">
          {selectedPrintDate && (
            <DailyPrintList 
              ceremonies={ceremonies} 
              selectedDate={selectedPrintDate} 
            />
          )}
          <div className="flex gap-2">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="mb-4 text-sm text-gray-600 bg-blue-50 p-3 rounded-md">
        <strong>Напомена:</strong> Кликните на дан са обредима да бисте приказали дугме за принт превју и дељење.
      </div>

      <div className="grid grid-cols-7 gap-1">
        {dayNames.map(day => (
          <div key={day} className="p-2 text-center text-sm font-medium text-gray-600">
            {day}
          </div>
        ))}

        {days.map((day, index) => {
          const dayCeremonies = getCeremoniesForDate(day);
          const isCurrentMonthDay = isCurrentMonth(day);
          const isTodayDay = isToday(day);
          const hasEvents = dayCeremonies.length > 0;

          return (
            <div
              key={index}
              onClick={() => handleDayClick(day)}
              className={`min-h-[200px] p-1 border border-gray-100 ${
                isCurrentMonthDay ? 'bg-white' : 'bg-gray-50'
              } ${isTodayDay ? 'bg-blue-50 border-blue-200' : ''} ${
                hasEvents ? 'cursor-pointer hover:bg-gray-50' : ''
              } ${selectedPrintDate?.toDateString() === day.toDateString() ? 'ring-2 ring-green-500' : ''}`}
            >
              <div className={`text-sm font-medium mb-1 ${
                isCurrentMonthDay ? 'text-gray-800' : 'text-gray-400'
              } ${isTodayDay ? 'text-blue-600' : ''}`}>
                {day.getDate()}
                {hasEvents && (
                  <span className="ml-1 text-xs bg-red-500 text-white rounded-full px-1">
                    {dayCeremonies.length}
                  </span>
                )}
              </div>
              
              <div className="space-y-1 max-h-[170px] overflow-y-auto">
                {dayCeremonies.slice(0, 20).map(ceremony => (
                  <div
                    key={ceremony.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onCeremonyClick(ceremony);
                    }}
                    className={`text-xs p-1 rounded cursor-pointer hover:opacity-80 ${
                      ceremonyTypeColors[ceremony.tip as CeremonyType]
                    }`}
                    title={`${ceremony.vreme} - ${ceremony.mesto}, ${ceremony.adresa} ${ceremony.kucniBroj}`}
                  >
                    <div className="font-medium">{ceremony.vreme.slice(0, 5)}</div>
                    <div className="truncate">{ceremonyTypes[ceremony.tip as CeremonyType]}</div>
                    <div className="truncate text-gray-600">{ceremony.mesto}</div>
                  </div>
                ))}
                {dayCeremonies.length > 20 && (
                  <div className="text-xs text-gray-500 text-center">
                    +{dayCeremonies.length - 20} још
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};