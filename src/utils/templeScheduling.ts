import { ceremonyTypes, CeremonyType } from '../types';

export interface TimeSlot {
  time: string;
  available: boolean;
  ceremony?: 'krstenje' | 'vencanje';
}

export interface ScheduleConflict {
  hasConflict: boolean;
  conflictType?: 'same_time' | 'overlapping' | 'invalid_time' | 'priest_conflict';
  conflictingCeremony?: any;
  message?: string;
}

// Мапа удаљености између места (у минутима вожње)
const travelTimes: Record<string, Record<string, number>> = {
  'Бор': {
    'Борско гробље': 10,
    'Злот': 25,
    'Лука': 35,
    'Д.Б.Река': 20,
    'Слатина': 8,
    'Бучје': 30,
    'Бањско Поље': 5,
    'Брезоник': 15,
    'Брестовац': 12,
    'Горњане': 18,
    'Кривељ': 8,
    'Метовница': 22,
    'Оштрељ': 15,
    'Танда': 12,
    'Топла': 20,
    'Шарбановац': 25,
    'Бор 2': 3
  },
  'Борско гробље': { 
    'Бор': 10,
    'Злот': 30,
    'Лука': 40,
    'Д.Б.Река': 25,
    'Слатина': 12,
    'Бучје': 35,
    'Бањско Поље': 8,
    'Брезоник': 20,
    'Брестовац': 18,
    'Горњане': 22,
    'Кривељ': 12,
    'Метовница': 28,
    'Оштрељ': 20,
    'Танда': 18,
    'Топла': 25,
    'Шарбановац': 30,
    'Бор 2': 8
  },
  // Остала места - време се рачуна симетрично
  'Злот': { 'Бор': 25 },
  'Лука': { 'Бор': 35 },
  'Д.Б.Река': { 'Бор': 20 },
  'Слатина': { 'Бор': 8 },
  'Бучје': { 'Бор': 30 },
  'Бањско Поље': { 'Бор': 5 },
  'Брезоник': { 'Бор': 15 },
  'Брестовац': { 'Бор': 12 },
  'Горњане': { 'Бор': 18 },
  'Кривељ': { 'Бор': 8 },
  'Метовница': { 'Бор': 22 },
  'Оштрељ': { 'Бор': 15 },
  'Танда': { 'Бор': 12 },
  'Топла': { 'Бор': 20 },
  'Шарбановац': { 'Бор': 25 },
  'Бор 2': { 'Бор': 3 }
};

// Добија време путовања између два места (у минутима)
const getTravelTime = (from: string, to: string): number => {
  if (from === to) return 0;
  
  // Проверавамо директну везу
  if (travelTimes[from] && travelTimes[from][to]) {
    return travelTimes[from][to];
  }
  
  // Проверавамо обрнуту везу
  if (travelTimes[to] && travelTimes[to][from]) {
    return travelTimes[to][from];
  }
  
  // Специјални случајеви за Бор као централно место
  if (from === 'Бор' || to === 'Бор') {
    // Ако је један од места Бор, користи подразумевана времена
    const otherPlace = from === 'Бор' ? to : from;
    
    // Близа места (15 минута)
    const closeLocations = ['Бањско Поље', 'Бор 2', 'Слатина', 'Кривељ'];
    if (closeLocations.includes(otherPlace)) {
      return otherPlace === 'Бањско Поље' ? 5 : 
             otherPlace === 'Бор 2' ? 3 :
             otherPlace === 'Слатина' ? 8 : 8; // Кривељ
    }
    
    // Гробље (25 минута)
    if (otherPlace === 'Борско гробље') {
      return 10;
    }
    
    // Средња удаљеност (12-20 минута)
    const mediumLocations = ['Брезоник', 'Брестовац', 'Горњане', 'Оштрељ', 'Танда', 'Топла', 'Д.Б.Река'];
    if (mediumLocations.includes(otherPlace)) {
      return otherPlace === 'Брезоник' ? 15 :
             otherPlace === 'Брестовац' ? 12 :
             otherPlace === 'Горњане' ? 18 :
             otherPlace === 'Оштрељ' ? 15 :
             otherPlace === 'Танда' ? 12 :
             otherPlace === 'Топла' ? 20 : 20; // Д.Б.Река
    }
    
    // Даља места (22-30 минута)
    const farLocations = ['Злот', 'Метовница', 'Бучје', 'Шарбановац'];
    if (farLocations.includes(otherPlace)) {
      return otherPlace === 'Злот' ? 25 :
             otherPlace === 'Метовница' ? 22 :
             otherPlace === 'Бучје' ? 30 : 25; // Шарбановац
    }
    
    // Најдаља места (35 минута)
    const veryFarLocations = ['Лука'];
    if (veryFarLocations.includes(otherPlace)) {
      return 35;
    }
  }
  
  // Специјални случајеви за Борско гробље
  if (from === 'Борско гробље' || to === 'Борско гробље') {
    const otherPlace = from === 'Борско гробље' ? to : from;
    
    // Близа места од гробља (8-12 минута)
    const closeToGraveyard = ['Бањско Поље', 'Слатина'];
    if (closeToGraveyard.includes(otherPlace)) {
      return otherPlace === 'Бањско Поље' ? 8 : 12; // Слатина
    }
    
    // Средња удаљеност од гробља (12-25 минута)
    const mediumFromGraveyard = ['Брезоник', 'Брестовац', 'Горњане', 'Оштрељ', 'Кривељ', 'Танда', 'Топла', 'Д.Б.Река'];
    if (mediumFromGraveyard.includes(otherPlace)) {
      return otherPlace === 'Кривељ' ? 12 :
             otherPlace === 'Танда' ? 18 :
             otherPlace === 'Брестовац' ? 18 :
             otherPlace === 'Брезоник' ? 20 :
             otherPlace === 'Оштрељ' ? 20 :
             otherPlace === 'Горњане' ? 22 :
             otherPlace === 'Топла' ? 25 : 25; // Д.Б.Река
    }
    
    // Даља места од гробља (28-35 минута)
    const farFromGraveyard = ['Злот', 'Метовница', 'Бучје', 'Шарбановац'];
    if (farFromGraveyard.includes(otherPlace)) {
      return otherPlace === 'Метовница' ? 28 :
             otherPlace === 'Злот' ? 30 :
             otherPlace === 'Шарбановац' ? 30 : 35; // Бучје
    }
    
    // Најдаља места од гробља (40 минута)
    const veryFarFromGraveyard = ['Лука'];
    if (veryFarFromGraveyard.includes(otherPlace)) {
      return 40;
    }
  }
  
  // За путовања између села (без Бора)
  return 25; // Подразумевано време село→село
};

// Проверава да ли свештеник има довољно времена за путовање између места
const hasEnoughTravelTime = (
  ceremony1: { mesto: string; datum: string; vreme: string; tip: string },
  ceremony2: { mesto: string; datum: string; vreme: string; tip: string },
  address1?: string,
  address2?: string
): boolean => {
  // Ако су различити датуми, нема проблема
  if (ceremony1.datum !== ceremony2.datum) {
    return true;
  }
  
  // Специјални случај: Храм Светог Георгија - серијски обреди
  if (ceremony1.mesto === 'Бор' && ceremony2.mesto === 'Бор') {
    const joyfulTypes = ['krstenje', 'vencanje', 'vencanje-krstenje'];
    const combinedTypes = ['vencanje-krstenje'];
    
    // Дозволи серијске обреде у храму (крштења, венчања, венчање+крштење)
    if (joyfulTypes.includes(ceremony1.tip) && joyfulTypes.includes(ceremony2.tip)) {
      return true; // Дозволи серијске обреде у храму
    }
    
    // Посебно дозволи ако су са исте адресе
    if (address1 && address2 && address1 === address2) {
      return true;
    }
  }
  
  const [hours1, minutes1] = ceremony1.vreme.split(':').map(Number);
  const [hours2, minutes2] = ceremony2.vreme.split(':').map(Number);
  
  const time1 = hours1 * 60 + minutes1;
  const time2 = hours2 * 60 + minutes2;
  
  const duration1 = getCeremonyDuration(ceremony1.tip);
  const duration2 = getCeremonyDuration(ceremony2.tip);
  
  const end1 = time1 + duration1;
  const end2 = time2 + duration2;
  
  if (ceremony1.mesto === ceremony2.mesto) {
    // За остала места - потребно је 10 минута између обреда
    const minGap = 10;
    if (time1 < time2) {
      return (time2 - end1) >= minGap;
    } else if (time2 < time1) {
      return (time1 - end2) >= minGap;
    } else {
      return false; // Исто време
    }
  }
  
  // Време путовања између места
  const travelTime = getTravelTime(ceremony1.mesto, ceremony2.mesto);
  
  // Проверавамо који обред је раније
  if (time1 < time2) {
    // ceremony1 је пре ceremony2
    const availableTime = time2 - end1;
    return availableTime >= travelTime;
  } else if (time2 < time1) {
    // ceremony2 је пре ceremony1
    const availableTime = time1 - end2;
    return availableTime >= travelTime;
  } else {
    // Исто време - конфликт
    return false;
  }
};

// Генерише доступне термине за крштења (09:30-12:00, на пола сата)
export const generateBaptismSlots = (): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const startHour = 9;
  const startMinute = 0;
  const endHour = 18;
  const endMinute = 0;
  
  let currentHour = startHour;
  let currentMinute = startMinute;
  
  while (currentHour <= endHour) {
    const timeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
    slots.push({
      time: timeString,
      available: true,
      ceremony: 'krstenje'
    });
    
    currentMinute += 30;
    if (currentMinute >= 60) {
      currentMinute = 0;
      currentHour += 1;
    }
    
    // Прекини ако смо прешли крајње време
    if (currentHour > endHour) {
      break;
    }
  }
  
  return slots;
};

// Генерише доступне термине за венчања (09:00-18:00, на цео сат)
export const generateWeddingSlots = (): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  
  for (let hour = 9; hour <= 18; hour++) {
    const timeString = `${hour.toString().padStart(2, '0')}:00`;
    slots.push({
      time: timeString,
      available: true,
      ceremony: 'vencanje'
    });
  }
  
  return slots;
};

// Проверава да ли је термин валидан за дати тип обреда
export const isValidTimeForCeremony = (time: string, ceremonyType: string): boolean => {
  const baptismTypes = ['krstenje', 'krstenje-x2', 'krstenje-x3', 'krstenje-x4', 'krstenje-x5'];
  const weddingTypes = ['vencanje', 'vencanje-krstenje'];
  
  if (!baptismTypes.includes(ceremonyType) && !weddingTypes.includes(ceremonyType)) {
    return true; // Остали обреди немају ограничења
  }
  
  const [hours, minutes] = time.split(':').map(Number);
  const timeInMinutes = hours * 60 + minutes;
  
  if (baptismTypes.includes(ceremonyType)) {
    // Крштења: 09:00-18:00 (на пола сата)
    const startTime = 9 * 60;  // 09:00
    const endTime = 18 * 60;   // 18:00
    
    return timeInMinutes >= startTime && 
           timeInMinutes <= endTime && 
           minutes % 30 === 0; // На пола сата
  }
  
  if (weddingTypes.includes(ceremonyType)) {
    // Венчања: 09:00-18:00 (на цео сат)
    const startTime = 9 * 60;  // 09:00
    const endTime = 18 * 60;   // 18:00
    
    return timeInMinutes >= startTime && 
           timeInMinutes <= endTime && 
           minutes === 0; // Мора бити на цео сат
  }
  
  return false;
};

// Рачуна трајање обреда у минутима
export const getCeremonyDuration = (ceremonyType: string): number => {
  switch (ceremonyType) {
    case 'krstenje': return 30;
    case 'krstenje-x2': return 30;
    case 'krstenje-x3': return 30;
    case 'krstenje-x4': return 30;
    case 'krstenje-x5': return 30;
    case 'vencanje': return 60;
    case 'vencanje-krstenje': return 90;
    case 'opelo': return 45;
    case 'parastos': return 30;
    case 'osvecenje-doma': return 20;
    case 'osvecenje-lokala': return 20;
    default: return 30;
  }
};

// Проверава да ли се два обреда временски преклапају
const doTimesOverlap = (
  time1: string, duration1: number,
  time2: string, duration2: number,
  address1?: string, address2?: string,
  type1?: string, type2?: string,
  priest1?: string, priest2?: string
): boolean => {
  // За све остале случајеве, проверавај временско преклапање
  const [hours1, minutes1] = time1.split(':').map(Number);
  const [hours2, minutes2] = time2.split(':').map(Number);
  
  const start1 = hours1 * 60 + minutes1;
  const end1 = start1 + duration1;
  const start2 = hours2 * 60 + minutes2;
  const end2 = start2 + duration2;
  
  return start1 < end2 && end1 > start2;
};

// Проверава конфликте при заказивању
export const checkScheduleConflict = (
  ceremonies: any[],
  newCeremony: {
    mesto: string;
    datum: string;
    vreme: string;
    tip: string;
    svestenik: string;
    adresa: string;
    id?: string;
  }
): ScheduleConflict => {
  // Прво проверавамо конфликте свештеника (за све обреде)
  const priestConflicts = ceremonies.filter(ceremony => {
    // Прескачемо исти обред ако се уређује
    if (newCeremony.id && ceremony.id === newCeremony.id) {
      return false;
    }
    
    // Проверавамо исти свештеник на исти дан
    return ceremony.svestenik === newCeremony.svestenik && 
           ceremony.datum === newCeremony.datum;
  });
  
  // Проверавамо временско преклапање за истог свештеника
  const newDuration = getCeremonyDuration(newCeremony.tip);
  
  const priestTimeConflict = priestConflicts.find(ceremony => {
    const existingDuration = getCeremonyDuration(ceremony.tip);
    
    // СПЕЦИЈАЛНИ СЛУЧАЈЕВИ ЗА ХРАМ - НЕМА КОНФЛИКАТА (за све свештенике):
    
    // 1. Серијска крштења и венчања у храму (било који свештеник)
    if (newCeremony.mesto === 'Бор' && ceremony.mesto === 'Бор') {
      const joyfulTypes = ['krstenje', 'krstenje-x2', 'krstenje-x3', 'krstenje-x4', 'krstenje-x5', 'vencanje', 'vencanje-krstenje'];
      if (joyfulTypes.includes(newCeremony.tip) && joyfulTypes.includes(ceremony.tip)) {
        return false; // Нема конфликта за серијска крштења/венчања у храму
      }
      
      // 2. Венчање и крштење са исте адресе у храму (преклапање дозвољено)
      const isWeddingBaptismCombo = (newCeremony.tip === 'vencanje' && ceremony.tip === 'krstenje') || 
                                    (newCeremony.tip === 'krstenje' && ceremony.tip === 'vencanje') ||
                                    (newCeremony.tip === 'vencanje-krstenje') ||
                                    (ceremony.tip === 'vencanje-krstenje');
      
      if (isWeddingBaptismCombo && newCeremony.adresa && ceremony.adresa && 
          newCeremony.adresa === ceremony.adresa) {
        return false; // Нема конфликта за венчање и крштење са исте адресе
      }
    }
    
    // Проверавамо временско преклапање
    const hasTimeOverlap = doTimesOverlap(
      newCeremony.vreme, newDuration,
      ceremony.vreme, existingDuration,
      newCeremony.adresa, ceremony.adresa,
      newCeremony.tip, ceremony.tip,
      newCeremony.svestenik, ceremony.svestenik
    );
    
    // Проверавамо време путовања
    const hasEnoughTime = hasEnoughTravelTime(
      { mesto: newCeremony.mesto, datum: newCeremony.datum, vreme: newCeremony.vreme, tip: newCeremony.tip },
      { mesto: ceremony.mesto, datum: ceremony.datum, vreme: ceremony.vreme, tip: ceremony.tip },
      newCeremony.adresa,
      ceremony.adresa
    );
    
    return hasTimeOverlap || !hasEnoughTime;
  });
  
  if (priestTimeConflict) {
    // Проверавамо да ли је проблем време путовања или преклапање
    const hasTimeOverlap = doTimesOverlap(
      newCeremony.vreme, newDuration,
      priestTimeConflict.vreme, getCeremonyDuration(priestTimeConflict.tip),
      newCeremony.adresa, priestTimeConflict.adresa,
      newCeremony.tip, priestTimeConflict.tip,
      newCeremony.svestenik, priestTimeConflict.svestenik
    );
    
    const ceremonyName = priestTimeConflict.tip === 'krstenje' ? 'крштење' : 
                         priestTimeConflict.tip === 'vencanje' ? 'венчање' :
                         priestTimeConflict.tip === 'opelo' ? 'опело' :
                         priestTimeConflict.tip === 'parastos' ? 'парастос' :
                         priestTimeConflict.tip === 'osvecenje-doma' ? 'освећење дома' :
                         'освећење локала';
    
    let message;
    if (hasTimeOverlap) {
      message = `${newCeremony.svestenik} већ има заказан обред у то време! У ${priestTimeConflict.vreme} је заказано ${ceremonyName} у ${priestTimeConflict.mesto}.`;
    } else {
      const travelTime = getTravelTime(newCeremony.mesto, priestTimeConflict.mesto);
      message = `${newCeremony.svestenik} нема довољно времена за путовање! Потребно је ${travelTime} минута за пут од ${priestTimeConflict.mesto} до ${newCeremony.mesto}. Обред у ${priestTimeConflict.vreme} (${ceremonyTypes[priestTimeConflict.tip as CeremonyType] || priestTimeConflict.tip}) се завршава прекасно.`;
    }
    
    return {
      hasConflict: true,
      conflictType: 'priest_conflict',
      conflictingCeremony: priestTimeConflict,
      message
    };
  }
  
  // Затим проверавамо храмске конфликте (само за Храм Светог Георгија)
  if (newCeremony.mesto !== 'Бор') {
    return { hasConflict: false };
  }
  
  // Проверавамо само за крштења и венчања у храму
  const baptismTypes = ['krstenje', 'krstenje-x2', 'krstenje-x3', 'krstenje-x4', 'krstenje-x5'];
  const weddingTypes = ['vencanje', 'vencanje-krstenje'];
  
  if (!baptismTypes.includes(newCeremony.tip) && !weddingTypes.includes(newCeremony.tip)) {
    return { hasConflict: false };
  }
  
  // Провера валидности времена за храм
  if (!isValidTimeForCeremony(newCeremony.vreme, newCeremony.tip)) {
    const ceremonyName = newCeremony.tip === 'krstenje' ? 'крштења' : 'венчања';
    const timeRange = newCeremony.tip === 'krstenje' 
      ? '09:00-18:00 (на пола сата)' 
      : '09:00-18:00 (на цео сат)';
    
    return {
      hasConflict: true,
      conflictType: 'invalid_time',
      message: `Време није валидно за ${ceremonyName}. Дозвољени термини: ${timeRange}`
    };
  }
  
  // Проверавамо конфликте са постојећим обредима у храму
  const templeConflicts = ceremonies.filter(ceremony => {
    // Прескачемо исти обред ако се уређује
    if (newCeremony.id && ceremony.id === newCeremony.id) {
      return false;
    }
    
    // Проверавамо само обреде у Храму на исти дан
    const allTempleTypes = [...baptismTypes, ...weddingTypes];
    return ceremony.mesto === 'Бор' && 
           ceremony.datum === newCeremony.datum &&
           allTempleTypes.includes(ceremony.tip);
  });
  
  // Проверавамо директно преклапање времена у храму
  const exactTimeConflict = templeConflicts.find(ceremony => 
    ceremony.vreme === newCeremony.vreme
  );
  
  if (exactTimeConflict) {
    const ceremonyName = exactTimeConflict.tip === 'krstenje' ? 'крштење' : 'венчање';
    return {
      hasConflict: true,
      conflictType: 'same_time',
      conflictingCeremony: exactTimeConflict,
      message: `Термин је већ заузет у храму! У ${newCeremony.vreme} је заказано ${ceremonyTypes[exactTimeConflict.tip as CeremonyType] || exactTimeConflict.tip}.`
    };
  }
  
  // Проверавамо преклапања у храму (крштења трају ~30 мин, венчања ~60 мин)
  const [newHours, newMinutes] = newCeremony.vreme.split(':').map(Number);
  const newTimeInMinutes = newHours * 60 + newMinutes;
  
  const overlappingCeremony = templeConflicts.find(ceremony => {
    const [existingHours, existingMinutes] = ceremony.vreme.split(':').map(Number);
    const existingTimeInMinutes = existingHours * 60 + existingMinutes;
    
    // Процењујемо трајање обреда
    const newDuration = newCeremony.tip === 'krstenje' ? 30 : 60;
    const existingDuration = ceremony.tip === 'krstenje' ? 30 : 60;
    
    // За серијске обреде у храму - дозволи ако се не преклапају потпуно
    // Ово значи да ако један завршава када други почиње, то је ОК
    const newStart = newTimeInMinutes;
    const newEnd = newTimeInMinutes + newDuration;
    const existingStart = existingTimeInMinutes;
    const existingEnd = existingTimeInMinutes + existingDuration;
    
    // Дозволи ако један завршава тачно када други почиње
    if (newStart === existingEnd || existingStart === newEnd) {
      return false; // Није конфликт
    }
    
    // Проверавамо да ли се периоди преклапају
    return (newStart < existingEnd && newEnd > existingStart);
  });
  
  if (overlappingCeremony) {
    const ceremonyName = ceremonyTypes[overlappingCeremony.tip as CeremonyType] || overlappingCeremony.tip;
    
    // Специјална провера за крштења - дозволи ако се један завршава тачно када други почиње
    const baptismTypes = ['krstenje', 'krstenje-x2', 'krstenje-x3', 'krstenje-x4', 'krstenje-x5'];
    if (baptismTypes.includes(newCeremony.tip) && baptismTypes.includes(overlappingCeremony.tip)) {
      const [newHours, newMinutes] = newCeremony.vreme.split(':').map(Number);
      const [existingHours, existingMinutes] = overlappingCeremony.vreme.split(':').map(Number);
      
      const newStart = newHours * 60 + newMinutes;
      const newEnd = newStart + 30; // Сва крштења трају 30 минута
      const existingStart = existingHours * 60 + existingMinutes;
      const existingEnd = existingStart + 30; // Сва крштења трају 30 минута
      
      // Ако се један завршава тачно када други почиње, то је ОК
      if (newStart === existingEnd || existingStart === newEnd) {
        // Нема конфликта - дозволи заказивање
      } else if (newStart < existingEnd && newEnd > existingStart) {
        // Има стварно преклапање
        return {
          hasConflict: true,
          conflictType: 'overlapping',
          conflictingCeremony: overlappingCeremony,
          message: `Термин се преклапа са постојећим обредом у храму! У ${overlappingCeremony.vreme} је заказано ${ceremonyName}.`
        };
      }
    } else {
      // За остале обреде користи стару логику
      return {
        hasConflict: true,
        conflictType: 'overlapping',
        conflictingCeremony: overlappingCeremony,
        message: `Термин се преклапа са постојећим обредом у храму! У ${overlappingCeremony.vreme} је заказано ${ceremonyName}.`
      };
    }
  }
  
  return { hasConflict: false };
};

// Добија доступне термине за дати дан и тип обреда
export const getAvailableSlots = (
  ceremonies: any[],
  date: string,
  ceremonyType: 'krstenje' | 'krstenje-x2' | 'krstenje-x3' | 'krstenje-x4' | 'krstenje-x5' | 'vencanje',
  currentAddress?: string,
  currentPriest?: string
): TimeSlot[] => {
  const baptismTypes = ['krstenje', 'krstenje-x2', 'krstenje-x3', 'krstenje-x4', 'krstenje-x5'];
  const baseSlots = baptismTypes.includes(ceremonyType)
    ? generateBaptismSlots() 
    : generateWeddingSlots();
  
  // Проверавамо који термини су заузети или блокирани
  const templeCeremonies = ceremonies
    .filter(ceremony => 
      ceremony.mesto === 'Бор' && 
      ceremony.datum === date &&
      (baptismTypes.includes(ceremony.tip) || ceremony.tip === 'vencanje' || ceremony.tip === 'vencanje-krstenje')
    );
  
  return baseSlots.map(slot => {
    // За крштења користи фиксно трајање од 30 минута
    const slotDuration = baptismTypes.includes(ceremonyType) ? 30 : getCeremonyDuration(ceremonyType);
    
    // Проверавамо конфликте са постојећим обредима
    const hasConflict = templeCeremonies.some(existingCeremony => {
      // За крштења користи фиксно трајање од 30 минута
      const existingDuration = baptismTypes.includes(existingCeremony.tip) ? 30 : getCeremonyDuration(existingCeremony.tip);
      
      // Специјална логика за крштења
      if (baptismTypes.includes(ceremonyType) && baptismTypes.includes(existingCeremony.tip)) {
        const [slotHours, slotMinutes] = slot.time.split(':').map(Number);
        const [existingHours, existingMinutes] = existingCeremony.vreme.split(':').map(Number);
        
        const slotStart = slotHours * 60 + slotMinutes;
        const slotEnd = slotStart + 30;
        const existingStart = existingHours * 60 + existingMinutes;
        const existingEnd = existingStart + 30;
        
        // Дозволи ако се један завршава тачно када други почиње
        if (slotStart === existingEnd || existingStart === slotEnd) {
          return false; // Нема конфликта
        }
        
        // Провери стварно преклапање
        return slotStart < existingEnd && slotEnd > existingStart;
      }
      
      // За остале обреде користи стару логику
      const overlaps = doTimesOverlap(
        slot.time, slotDuration,
        existingCeremony.vreme, existingDuration,
        currentAddress, existingCeremony.adresa,
        ceremonyType, existingCeremony.tip,
        currentPriest, existingCeremony.svestenik
      );
      
      return overlaps;
    });
    
    return { ...slot, available: !hasConflict };
  });
};

// Предлаже следећи доступан термин
export const suggestNextAvailableSlot = (
  ceremonies: any[],
  date: string,
  ceremonyType: 'krstenje' | 'krstenje-x2' | 'krstenje-x3' | 'krstenje-x4' | 'krstenje-x5' | 'vencanje'
): string | null => {
  const availableSlots = getAvailableSlots(ceremonies, date, ceremonyType);
  const nextAvailable = availableSlots.find(slot => slot.available);
  
  return nextAvailable ? nextAvailable.time : null;
};

// Добија доступне свештенике за дати дан и време
export const getAvailablePriests = (
  ceremonies: any[],
  date: string,
  time: string,
  ceremonyType: string,
  currentAddress?: string,
  excludeCeremonyId?: string
): string[] => {
  const allPriests = [
    'о. Радоје',
    'о. Миленко', 
    'о. Дарјан',
    'о. Саша',
    'о. Милорад',
    'о. Душан',
    'о. Урош',
    'о. Самоило'
  ];
  
  // Проверавамо сваког свештеника појединачно
  return allPriests.filter(priest => {
    // Проналазимо све обреде тог свештеника на тај дан
    const priestCeremonies = ceremonies.filter(ceremony => {
      return ceremony.svestenik === priest && 
             ceremony.datum === date &&
             (!excludeCeremonyId || ceremony.id !== excludeCeremonyId);
    });
    
    // Ако нема обреде тај дан, доступан је
    if (priestCeremonies.length === 0) {
      return true;
    }
    
    // Проверавамо да ли има конфликте са било којим од његових обреда
    const hasConflict = priestCeremonies.some(ceremony => {
      // СПЕЦИЈАЛНИ СЛУЧАЈЕВИ ЗА ХРАМ - НЕМА КОНФЛИКАТА:
      
      // 1. Серијска крштења и венчања у храму
      if ((currentAddress === 'Бор' || !currentAddress) && ceremony.mesto === 'Бор') {
        const templeTypes = ['krstenje', 'krstenje-x2', 'krstenje-x3', 'krstenje-x4', 'krstenje-x5', 'vencanje', 'vencanje-krstenje'];
        if (templeTypes.includes(ceremonyType) && templeTypes.includes(ceremony.tip)) {
          return false; // Нема конфликта за серијска крштења/венчања у храму
        }
        
        // 2. Венчање и крштење са исте адресе
        const isWeddingBaptismCombo = templeTypes.includes(ceremonyType) || templeTypes.includes(ceremony.tip);
        if (isWeddingBaptismCombo) {
          return false; // Нема конфликта за венчање и крштење са исте адресе
        }
      }
      
      // Користимо исту логику као у checkScheduleConflict
      return !hasEnoughTravelTime(
        { mesto: currentAddress || 'Бор', datum: date, vreme: time, tip: ceremonyType },
        { mesto: ceremony.mesto, datum: ceremony.datum, vreme: ceremony.vreme, tip: ceremony.tip },
        currentAddress,
        ceremony.adresa
      );
    });
    
    // Доступан је ако нема конфликте
    return !hasConflict;
  });
};