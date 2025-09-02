import React from 'react';
import { Calendar, Clock, MapPin, Phone, Building, Edit2, Trash2, User } from 'lucide-react';
import { Ceremony, ceremonyTypes, ceremonyColors, CeremonyType } from '../types';

interface CeremonyCardProps {
  ceremony: Ceremony;
  onEdit: (ceremony: Ceremony) => void;
  onDelete: (id: string) => void;
}

export const CeremonyCard: React.FC<CeremonyCardProps> = ({
  ceremony,
  onEdit,
  onDelete
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const dayNames = ['недеља', 'понедељак', 'уторак', 'среда', 'четвртак', 'петак', 'субота'];
    const monthNames = [
      'јануар', 'фебруар', 'март', 'април', 'мај', 'јун',
      'јул', 'август', 'септембар', 'октобар', 'новембар', 'децембар'
    ];
    
    const dayName = dayNames[date.getDay()];
    const day = date.getDate();
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    
    return `${dayName}, ${day}. ${month} ${year}.`;
  };

  const formatTime = (timeString: string) => {
    return timeString.slice(0, 5); // Remove seconds
  };

  const ceremonyTypeColor = ceremonyColors[ceremony.tip as CeremonyType];

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={`px-3 py-1 rounded-full text-sm font-medium border ${ceremonyTypeColor}`}>
            {ceremonyTypes[ceremony.tip as CeremonyType]}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(ceremony)}
              className="text-blue-600 hover:text-blue-800 transition-colors p-1"
            >
              <Edit2 size={16} />
            </button>
            <button
              onClick={() => onDelete(ceremony.id)}
              className="text-red-600 hover:text-red-800 transition-colors p-1"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <h3 className="text-lg font-semibold text-gray-800 mb-4">{ceremony.mesto}</h3>

        <div className="space-y-3">
          <div className="flex items-center gap-3 text-gray-600">
            <Calendar size={16} />
            <span className="text-sm">{formatDate(ceremony.datum)}</span>
          </div>

          <div className="flex items-center gap-3 text-gray-600">
            <Clock size={16} />
            <span className="text-sm">{formatTime(ceremony.vreme)}</span>
          </div>

          <div className="flex items-center gap-3 text-gray-600">
            <MapPin size={16} />
            <span className="text-sm">{ceremony.adresa} {ceremony.kucniBroj}</span>
          </div>

          <div className="flex items-center gap-3 text-gray-600">
            <Phone size={16} />
            <span className="text-sm">{ceremony.telefon}</span>
          </div>

          <div className="flex items-center gap-3 text-gray-600">
            <Building size={16} />
            <span className="text-sm">{ceremony.parohija}</span>
          </div>

          <div className="flex items-center gap-3 text-gray-600">
            <User size={16} />
            <span className="text-sm font-medium text-blue-700">{ceremony.svestenik}</span>
          </div>

          {ceremony.napomene && (
            <div className="mt-4 p-3 bg-gray-50 rounded-md">
              <p className="text-sm text-gray-700">{ceremony.napomene}</p>
            </div>
          )}

          {ceremony.zakazaoSvestenik && (
            <div className="mt-4 pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <User size={12} />
                <span>Заказао: {ceremony.zakazaoSvestenik}</span>
                {ceremony.datumKreiranja && (
                  <span>• {new Date(ceremony.datumKreiranja).toLocaleDateString('sr-RS')}</span>
                )}
                {ceremony.vremeKreiranja && (
                  <span>у {ceremony.vremeKreiranja}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};