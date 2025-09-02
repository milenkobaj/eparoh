import React, { useState, useMemo } from 'react';
import { AlertTriangle, CheckCircle, Clock, Users, Calendar, ArrowRight, RefreshCw } from 'lucide-react';
import { Ceremony } from '../types';
import { analyzeDayConflicts, formatAnalysisDate, ConflictAnalysis } from '../utils/conflictAnalysis';

interface ConflictAnalyzerProps {
  ceremonies: Ceremony[];
  onUpdateCeremony: (ceremony: Ceremony) => void;
}

export const ConflictAnalyzer: React.FC<ConflictAnalyzerProps> = ({
  ceremonies,
  onUpdateCeremony
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [showDetails, setShowDetails] = useState<string | null>(null);

  const analysis = useMemo(() => {
    return analyzeDayConflicts(ceremonies, selectedDate);
  }, [ceremonies, selectedDate]);

  const handleApplySuggestion = (ceremonyId: string, suggestionType: string, value: string) => {
    const ceremony = ceremonies.find(c => c.id === ceremonyId);
    if (!ceremony) return;

    const updatedCeremony = { ...ceremony };

    switch (suggestionType) {
      case 'change_priest':
        updatedCeremony.svestenik = value;
        break;
      case 'change_time':
        updatedCeremony.vreme = value;
        break;
      case 'reschedule':
        updatedCeremony.datum = value;
        break;
    }

    onUpdateCeremony(updatedCeremony);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'overloaded': return 'text-red-600 bg-red-50';
      case 'busy': return 'text-orange-600 bg-orange-50';
      case 'available': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-orange-600" size={28} />
            <h2 className="text-2xl font-bold text-gray-800">Анализа конфликата</h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-gray-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="text-sm text-gray-600">
            {formatAnalysisDate(selectedDate)}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Укупно обреда</p>
              <p className="text-2xl font-bold text-blue-600">{analysis.totalCeremonies}</p>
            </div>
            <Calendar className="text-blue-600" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Конфликти</p>
              <p className="text-2xl font-bold text-red-600">{analysis.conflicts.length}</p>
            </div>
            <AlertTriangle className="text-red-600" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Предлози</p>
              <p className="text-2xl font-bold text-green-600">{analysis.suggestions.length}</p>
            </div>
            <RefreshCw className="text-green-600" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Активни свештеници</p>
              <p className="text-2xl font-bold text-purple-600">{analysis.priestWorkload.length}</p>
            </div>
            <Users className="text-purple-600" size={24} />
          </div>
        </div>
      </div>

      {/* Conflicts */}
      {analysis.conflicts.length > 0 && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="text-red-600" size={20} />
            Пронађени конфликти
          </h3>
          <div className="space-y-4">
            {analysis.conflicts.map((conflict, index) => (
              <div key={index} className={`border rounded-lg p-4 ${getSeverityColor(conflict.severity)}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">{conflict.ceremonyInfo}</h4>
                    <p className="text-sm mb-2">{conflict.description}</p>
                    {conflict.conflictWith && (
                      <p className="text-sm">
                        <strong>Конфликт са:</strong> {conflict.conflictWith}
                      </p>
                    )}
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    conflict.severity === 'high' ? 'bg-red-100 text-red-800' :
                    conflict.severity === 'medium' ? 'bg-orange-100 text-orange-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {conflict.severity === 'high' ? 'Висок' :
                     conflict.severity === 'medium' ? 'Средњи' : 'Низак'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {analysis.suggestions.length > 0 && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <RefreshCw className="text-green-600" size={20} />
            Предлози за решавање
          </h3>
          <div className="space-y-6">
            {analysis.suggestions.map((suggestion, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-800 mb-3">{suggestion.ceremonyInfo}</h4>
                <div className="space-y-3">
                  {suggestion.suggestions.map((sug, sugIndex) => (
                    <div key={sugIndex} className="bg-gray-50 rounded-md p-3">
                      <p className="text-sm text-gray-700 mb-2">{sug.description}</p>
                      
                      {sug.type === 'change_priest' && sug.availablePriests && (
                        <div className="flex flex-wrap gap-2">
                          {sug.availablePriests.map(priest => (
                            <button
                              key={priest}
                              onClick={() => handleApplySuggestion(suggestion.ceremonyId, 'change_priest', priest)}
                              className="px-3 py-1 bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors text-sm flex items-center gap-1"
                            >
                              <ArrowRight size={12} />
                              {priest}
                            </button>
                          ))}
                        </div>
                      )}
                      
                      {sug.type === 'change_time' && sug.suggestedTimes && (
                        <div className="flex flex-wrap gap-2">
                          {sug.suggestedTimes.map(time => (
                            <button
                              key={time}
                              onClick={() => handleApplySuggestion(suggestion.ceremonyId, 'change_time', time)}
                              className="px-3 py-1 bg-green-100 text-green-800 rounded-md hover:bg-green-200 transition-colors text-sm flex items-center gap-1"
                            >
                              <Clock size={12} />
                              {time}
                            </button>
                          ))}
                        </div>
                      )}
                      
                      {sug.type === 'reschedule' && sug.newDate && (
                        <button
                          onClick={() => handleApplySuggestion(suggestion.ceremonyId, 'reschedule', sug.newDate!)}
                          className="px-3 py-1 bg-purple-100 text-purple-800 rounded-md hover:bg-purple-200 transition-colors text-sm flex items-center gap-1"
                        >
                          <Calendar size={12} />
                          {formatAnalysisDate(sug.newDate)}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Priest Workload */}
      {analysis.priestWorkload.length > 0 && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Users className="text-blue-600" size={20} />
            Оптерećеност свештеника
          </h3>
          <div className="space-y-4">
            {analysis.priestWorkload.map((workload, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-800">{workload.priest}</h4>
                  <div className="flex items-center gap-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getAvailabilityColor(workload.availability)}`}>
                      {workload.availability === 'overloaded' ? 'Преоптерећен' :
                       workload.availability === 'busy' ? 'Заузет' : 'Доступан'}
                    </span>
                    <span className="text-sm text-gray-600">
                      {Math.floor(workload.totalMinutes / 60)}ч {workload.totalMinutes % 60}мин
                    </span>
                  </div>
                </div>
                
                {workload.conflicts > 0 && (
                  <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                    ⚠️ {workload.conflicts} конфликт(а) у распореду
                  </div>
                )}
                
                <div className="space-y-2">
                  {workload.ceremonies.map((ceremony, ceremonyIndex) => (
                    <div key={ceremonyIndex} className="flex items-center justify-between text-sm bg-gray-50 rounded p-2">
                      <span>{ceremony.time} - {ceremony.type} у {ceremony.location}</span>
                      <span className="text-gray-600">{ceremony.duration}мин</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No conflicts message */}
      {analysis.conflicts.length === 0 && analysis.totalCeremonies > 0 && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 text-center">
          <CheckCircle className="mx-auto text-green-600 mb-4" size={48} />
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            Нема конфликата! 🎉
          </h3>
          <p className="text-gray-600">
            Сви обреди за {formatAnalysisDate(selectedDate)} су правилно заказани без преклапања.
          </p>
        </div>
      )}

      {/* No ceremonies message */}
      {analysis.totalCeremonies === 0 && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 text-center">
          <Calendar className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            Нема заказаних обреда
          </h3>
          <p className="text-gray-600">
            За {formatAnalysisDate(selectedDate)} нема заказаних обреда.
          </p>
        </div>
      )}
    </div>
  );
};