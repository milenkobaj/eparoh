import React from 'react';
import { Search, Filter } from 'lucide-react';
import { CeremonyType, ceremonyTypes } from '../types';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  selectedType: string;
  onTypeChange: (type: string) => void;
  selectedMonth: string;
  onMonthChange: (month: string) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchTerm,
  onSearchChange,
  selectedType,
  onTypeChange,
  selectedMonth,
  onMonthChange
}) => {
  const months = [
    { value: '', label: 'Сви месеци' },
    { value: '01', label: 'Јануар' },
    { value: '02', label: 'Фебруар' },
    { value: '03', label: 'Март' },
    { value: '04', label: 'Април' },
    { value: '05', label: 'Мај' },
    { value: '06', label: 'Јун' },
    { value: '07', label: 'Јул' },
    { value: '08', label: 'Август' },
    { value: '09', label: 'Септембар' },
    { value: '10', label: 'Октобар' },
    { value: '11', label: 'Новембар' },
    { value: '12', label: 'Децембар' }
  ];

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 mb-6">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Претражи по месту, адреси, парохији..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-400" />
            <select
              value={selectedType}
              onChange={(e) => onTypeChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Сви обреди</option>
              {Object.entries(ceremonyTypes).map(([key, value]) => (
                <option key={key} value={key}>{value}</option>
              ))}
            </select>
          </div>

          <select
            value={selectedMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {months.map(month => (
              <option key={month.value} value={month.value}>{month.label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};