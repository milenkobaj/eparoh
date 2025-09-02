import { Ceremony, ceremonyTypes, priests } from '../types';
import { checkScheduleConflict, getAvailablePriests, getCeremonyDuration } from './templeScheduling';

export interface ConflictAnalysis {
  date: string;
  totalCeremonies: number;
  conflicts: ConflictDetail[];
  suggestions: ConflictSuggestion[];
  priestWorkload: PriestWorkload[];
}

export interface ConflictDetail {
  ceremonyId: string;
  ceremonyInfo: string;
  conflictType: 'priest_conflict' | 'temple_conflict' | 'travel_time';
  conflictWith: string;
  severity: 'high' | 'medium' | 'low';
  description: string;
}

export interface ConflictSuggestion {
  ceremonyId: string;
  ceremonyInfo: string;
  suggestions: {
    type: 'change_priest' | 'change_time' | 'reschedule';
    description: string;
    availablePriests?: string[];
    suggestedTimes?: string[];
    newDate?: string;
  }[];
}

export interface PriestWorkload {
  priest: string;
  ceremonies: {
    id: string;
    time: string;
    type: string;
    location: string;
    duration: number;
  }[];
  totalMinutes: number;
  conflicts: number;
  availability: 'overloaded' | 'busy' | 'available';
}

// Добија трајање обреда у минутима
const getCeremonyDurationLocal = (ceremonyType: string): number => {
  switch (ceremonyType) {
    case 'krstenje': return 30;
    case 'krstenje-x2': return 30;
    case 'krstenje-x3': return 30;
    case 'krstenje-x4': return 30;
    case 'krstenje-x5': return 30;
    case 'vencanje': return 60;
    case 'opelo': return 45;
    case 'parastos': return 30;
    case 'osvecenje-doma': return 20;
    case 'osvecenje-lokala': return 20;
    default: return 30;
  }
};

// Анализира конфликте за одређени дан
export const analyzeDayConflicts = (ceremonies: Ceremony[], targetDate: string): ConflictAnalysis => {
  // Филтрирај обреде за циљни дан
  const dayCeremonies = ceremonies.filter(c => c.datum === targetDate);
  
  const conflicts: ConflictDetail[] = [];
  const suggestions: ConflictSuggestion[] = [];
  
  // Анализирај сваки обред за конфликте
  dayCeremonies.forEach(ceremony => {
    const conflict = checkScheduleConflict(ceremonies, {
      id: ceremony.id,
      mesto: ceremony.mesto,
      datum: ceremony.datum,
      vreme: ceremony.vreme,
      tip: ceremony.tip,
      svestenik: ceremony.svestenik,
      adresa: ceremony.adresa
    });
    
    if (conflict.hasConflict) {
      const ceremonyInfo = `${ceremony.vreme} - ${ceremonyTypes[ceremony.tip as keyof typeof ceremonyTypes]} у ${ceremony.mesto} (${ceremony.svestenik})`;
      
      let conflictWith = '';
      let severity: 'high' | 'medium' | 'low' = 'medium';
      
      if (conflict.conflictingCeremony) {
        const conflictingInfo = conflict.conflictingCeremony;
        conflictWith = `${conflictingInfo.vreme} - ${ceremonyTypes[conflictingInfo.tip as keyof typeof ceremonyTypes]} у ${conflictingInfo.mesto} (${conflictingInfo.svestenik})`;
        severity = conflict.conflictType === 'priest_conflict' ? 'high' : 'medium';
      }
      
      conflicts.push({
        ceremonyId: ceremony.id,
        ceremonyInfo,
        conflictType: conflict.conflictType as 'priest_conflict' | 'temple_conflict' | 'travel_time',
        conflictWith,
        severity,
        description: conflict.message || 'Непознат конфликт'
      });
      
      // Генериши предлоге за решавање
      const ceremonySuggestions = generateSuggestions(ceremony, ceremonies, targetDate);
      if (ceremonySuggestions.suggestions.length > 0) {
        suggestions.push(ceremonySuggestions);
      }
    }
  });
  
  // Анализирај оптерећеност свештеника
  const priestWorkload = analyzePriestWorkload(dayCeremonies);
  
  return {
    date: targetDate,
    totalCeremonies: dayCeremonies.length,
    conflicts,
    suggestions,
    priestWorkload
  };
};

// Генерише предлоге за решавање конфликата
const generateSuggestions = (ceremony: Ceremony, allCeremonies: Ceremony[], targetDate: string): ConflictSuggestion => {
  const suggestions: ConflictSuggestion['suggestions'] = [];
  const ceremonyInfo = `${ceremony.vreme} - ${ceremonyTypes[ceremony.tip as keyof typeof ceremonyTypes]} у ${ceremony.mesto}`;
  
  // Предлог 1: Промена свештеника
  const availablePriests = getAvailablePriests(
    allCeremonies,
    ceremony.datum,
    ceremony.vreme,
    ceremony.tip,
    ceremony.adresa,
    ceremony.id
  );
  
  if (availablePriests.length > 0 && !availablePriests.includes(ceremony.svestenik)) {
    suggestions.push({
      type: 'change_priest',
      description: `Промени свештеника за овај обред`,
      availablePriests: availablePriests.filter(p => p !== ceremony.svestenik)
    });
  }
  
  // Предлог 2: Промена времена
  const suggestedTimes = findAlternativeTimes(ceremony, allCeremonies);
  if (suggestedTimes.length > 0) {
    suggestions.push({
      type: 'change_time',
      description: `Помери обред на други термин истог дана`,
      suggestedTimes
    });
  }
  
  // Предлог 3: Пребацивање на други дан
  const nextAvailableDate = findNextAvailableDate(ceremony, allCeremonies);
  if (nextAvailableDate) {
    suggestions.push({
      type: 'reschedule',
      description: `Пребаци обред на други дан`,
      newDate: nextAvailableDate
    });
  }
  
  return {
    ceremonyId: ceremony.id,
    ceremonyInfo,
    suggestions
  };
};

// Проналази алтернативна времена за исти дан
const findAlternativeTimes = (ceremony: Ceremony, allCeremonies: Ceremony[]): string[] => {
  const alternatives: string[] = [];
  
  // Генериши могуће термине (сваких 30 минута од 8:00 до 20:00)
  for (let hour = 8; hour <= 20; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      
      // Прескочи тренутно време
      if (timeString === ceremony.vreme) continue;
      
      // Тестирај да ли је време доступно
      const testConflict = checkScheduleConflict(allCeremonies, {
        ...ceremony,
        vreme: timeString
      });
      
      if (!testConflict.hasConflict) {
        alternatives.push(timeString);
      }
      
      // Ограничи на првих 5 предлога
      if (alternatives.length >= 5) break;
    }
    if (alternatives.length >= 5) break;
  }
  
  return alternatives;
};

// Проналази следећи доступан дан
const findNextAvailableDate = (ceremony: Ceremony, allCeremonies: Ceremony[]): string | null => {
  const currentDate = new Date(ceremony.datum);
  
  // Тестирај следећих 14 дана
  for (let i = 1; i <= 14; i++) {
    const testDate = new Date(currentDate);
    testDate.setDate(testDate.getDate() + i);
    const dateString = testDate.toISOString().split('T')[0];
    
    // Тестирај да ли је дан доступан
    const testConflict = checkScheduleConflict(allCeremonies, {
      ...ceremony,
      datum: dateString
    });
    
    if (!testConflict.hasConflict) {
      return dateString;
    }
  }
  
  return null;
};

// Анализира оптерећеност свештеника
const analyzePriestWorkload = (dayCeremonies: Ceremony[]): PriestWorkload[] => {
  const workloadMap = new Map<string, PriestWorkload>();
  
  // Иницијализуј све свештенике
  priests.forEach(priest => {
    workloadMap.set(priest, {
      priest,
      ceremonies: [],
      totalMinutes: 0,
      conflicts: 0,
      availability: 'available'
    });
  });
  
  // Додај обреде за сваког свештеника
  dayCeremonies.forEach(ceremony => {
    const workload = workloadMap.get(ceremony.svestenik);
    if (workload) {
      const duration = getCeremonyDurationLocal(ceremony.tip);
      
      workload.ceremonies.push({
        id: ceremony.id,
        time: ceremony.vreme,
        type: ceremony.tip,
        location: ceremony.mesto,
        duration
      });
      
      workload.totalMinutes += duration;
    }
  });
  
  // Анализирај конфликте и доступност
  workloadMap.forEach(workload => {
    // Сортирај обреде по времену
    workload.ceremonies.sort((a, b) => a.time.localeCompare(b.time));
    
    // Броји конфликте (преклапања)
    for (let i = 0; i < workload.ceremonies.length - 1; i++) {
      const current = workload.ceremonies[i];
      const next = workload.ceremonies[i + 1];
      
      const [currentHour, currentMinute] = current.time.split(':').map(Number);
      const [nextHour, nextMinute] = next.time.split(':').map(Number);
      
      const currentEnd = currentHour * 60 + currentMinute + current.duration;
      const nextStart = nextHour * 60 + nextMinute;
      
      if (currentEnd > nextStart) {
        workload.conflicts++;
      }
    }
    
    // Одреди доступност
    if (workload.conflicts > 0) {
      workload.availability = 'overloaded';
    } else if (workload.totalMinutes > 240) { // Више од 4 сата
      workload.availability = 'busy';
    } else {
      workload.availability = 'available';
    }
  });
  
  return Array.from(workloadMap.values())
    .filter(w => w.ceremonies.length > 0 || w.availability !== 'available')
    .sort((a, b) => b.totalMinutes - a.totalMinutes);
};

// Форматира дан за приказ
export const formatAnalysisDate = (dateString: string): string => {
  const date = new Date(dateString + 'T00:00:00');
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