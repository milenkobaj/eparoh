import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, CheckCircle, Clock, MapPin, User } from 'lucide-react';
import { Ceremony, ceremonyTypes, priests, CeremonyType } from '../types';
import { 
  checkScheduleConflict, 
  getAvailablePriests, 
  suggestNextAvailableSlot,
  isValidTimeForCeremony,
  getAvailableSlots
} from '../utils/templeScheduling';

interface CeremonyFormProps {
  onAddCeremony: (ceremony: Ceremony) => void;
  onClose: () => void;
  editingCeremony?: Ceremony | null;
  onUpdateCeremony?: (ceremony: Ceremony) => void;
  ceremonies: Ceremony[];
  currentUser?: { ime: string };
}

export const CeremonyForm: React.FC<CeremonyFormProps> = ({
  onAddCeremony,
  onClose,
  editingCeremony,
  onUpdateCeremony,
  ceremonies,
  currentUser
}) => {
  const [formData, setFormData] = useState({
    tip: 'krstenje',
    mesto: 'Бор',
    datum: '',
    vreme: '10:00',
    vremeKrstenja: '10:30',
    adresa: '',
    kucniBroj: '',
    telefon: '',
    parohija: '1.',
    svestenik: 'о. Миленко',
    napomene: ''
  });

  const [conflict, setConflict] = useState<any>(null);
  const [availablePriests, setAvailablePriests] = useState<string[]>([]);
  const [phoneError, setPhoneError] = useState<string>('');
  const [showAvailableSlots, setShowAvailableSlots] = useState(false);

  useEffect(() => {
    if (editingCeremony) {
      setFormData({
        tip: editingCeremony.tip,
        mesto: editingCeremony.mesto,
        datum: editingCeremony.datum,
        vreme: editingCeremony.vreme,
        vremeKrstenja: editingCeremony.vremeKrstenja || '',
        adresa: editingCeremony.adresa,
        kucniBroj: editingCeremony.kucniBroj || '',
        telefon: editingCeremony.telefon,
        parohija: editingCeremony.parohija,
        svestenik: editingCeremony.svestenik,
        napomene: editingCeremony.napomene || ''
      });
    }
  }, [editingCeremony]);

  useEffect(() => {
    if (formData.datum && formData.vreme) {
      const available = getAvailablePriests(
        ceremonies,
        formData.datum,
        formData.vreme,
        formData.tip,
        formData.adresa,
        formData.adresa,
        editingCeremony?.id
      );
      setAvailablePriests(available);

      const conflictCheck = checkScheduleConflict(ceremonies, {
        ...formData,
        id: editingCeremony?.id
      });
      setConflict(conflictCheck.hasConflict ? conflictCheck : null);
    }
  }, [formData, ceremonies, editingCeremony]);

  const formatPhoneNumber = (value: string): string => {
    // Уклони све што није цифра
    const digits = value.replace(/\D/g, '');
    
    // Ако почиње са 381, уклони то
    const cleanDigits = digits.startsWith('381') ? digits.slice(3) : digits;
    
    // Форматирај као 06x xxx xxx x
    if (cleanDigits.length >= 9) {
      return `${cleanDigits.slice(0, 3)} ${cleanDigits.slice(3, 6)} ${cleanDigits.slice(6, 9)} ${cleanDigits.slice(9, 10)}`.trim();
    } else if (cleanDigits.length >= 6) {
      return `${cleanDigits.slice(0, 3)} ${cleanDigits.slice(3, 6)} ${cleanDigits.slice(6)}`;
    } else if (cleanDigits.length >= 3) {
      return `${cleanDigits.slice(0, 3)} ${cleanDigits.slice(3)}`;
    }
    return cleanDigits;
  };

  const validatePhoneNumber = (phone: string): boolean => {
    // Уклони размаке и провери формат
    const digits = phone.replace(/\s/g, '').replace(/\D/g, '');
    
    // Мора да почиње са 06 и има тачно 9 или 10 цифара
    return digits.startsWith('06') && (digits.length === 9 || digits.length === 10);
  };

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhoneNumber(value);
    setFormData(prev => ({ ...prev, telefon: formatted }));
    
    if (formatted && !validatePhoneNumber(formatted)) {
      setPhoneError('Телефон мора бити у формату: 06x xxx xxx x');
    } else {
      setPhoneError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (conflict || phoneError) {
      return;
    }

    const ceremony: Ceremony = {
      id: editingCeremony?.id || Date.now().toString(),
      ...formData,
      zakazaoSvestenik: currentUser?.ime || 'Систем',
      datumKreiranja: new Date().toISOString(),
      vremeKreiranja: new Date().toLocaleTimeString('sr-RS', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
      })
    };

    if (editingCeremony && onUpdateCeremony) {
      onUpdateCeremony(ceremony);
    } else {
      onAddCeremony(ceremony);
    }
    
    onClose();
  };

  const handleSuggestTime = () => {
    if (formData.datum && (formData.tip === 'krstenje' || formData.tip === 'vencanje')) {
      const suggested = suggestNextAvailableSlot(ceremonies, formData.datum, formData.tip as 'krstenje' | 'vencanje');
      if (suggested) {
        setFormData(prev => ({ ...prev, vreme: suggested }));
      } else {
        setConflict(null);
      }
    }
  };

  const parishes = ['1.', '2.', '3.', '4.', '5.', '6.', 'лучка', 'злотска'];

  const locations = [
    'Бор',
    'Бањско Поље',
    'Бор 2',
    'Борско гробље',
    'Брезоник',
    'Брестовац',
    'Бучје',
    'Горњане',
    'Д.Б.Река',
    'Злот',
    'Кривељ',
    'Лука',
    'Метовница',
    'Оштрељ',
    'Слатина',
    'Танда',
    'Топла',
    'Шарбановац'
  ];

  const addresses = [
    '1. Маја',
    '28. Марта',
    '3. Октобра',
    '7. Јула',
    '9 Југовића',
    '9. Бригаде',
    'Авалска',
    'Алб. Споменице',
    'Барска',
    'Београдска',
    'Боре Станковића',
    'Бошка Бухе',
    'Бошка Југовића',
    'Б. М. Срђе',
    'Б. Нушића',
    'Б. Радичевића',
    'Бранка Ћопића',
    'Брковића Црног',
    'Васе Дрецуна',
    'Васе Пелагића',
    'В. Маслеше',
    'Владимира Назора',
    'Војислава Илића',
    'Војске Југославије',
    'Вука Караџића',
    'Гаврила Принципа',
    'Г. П. Илића',
    'Данила Киша',
    'Д. Туцовића',
    'Д. Р. Бобија',
    'Д. Обрадовића',
    'Др Мишовића',
    'Др Миловановића',
    'Дринска',
    'Ђердапска',
    'Ђ. А. Куна',
    'Ђ. Вајферта',
    'Ђ. Симеуновића',
    'Ђ. Ђаковића',
    'Ђ. Јакшића',
    'Зајечарска',
    'Зелени булевар',
    'Иве Андрића',
    'И.Л. Рибара',
    'Инж. Шистека',
    'Ј. Вучковића',
    'Ј. Дучића',
    'Ј. Ј. Змаја',
    'Ј. Цвијића',
    'Карађорђева',
    'Кестенова (Б. Јовановића)',
    'Колубарска',
    'К.Абрашевића',
    'Краља Петра I',
    'Ласла Лукача',
    'Љ.Јован. Топионичара',
    'Љубе Нешића',
    'Мајданпечка',
    'М. Миљанова',
    'М. Орешковића',
    'М.Усеиновића',
    'Миклош Раднотија',
    'М. Васића Перице',
    'Мишарска',
    'Моше Пијаде',
    'Наде Димић',
    'Неготинска',
    'Н. Коперника',
    'Н. Пашића',
    'Н. Тесле',
    'Његошева',
    'Омл. Бригада',
    'Орловића Павла',
    'Партизанска',
    'Пензионерска',
    'П. Радовановића',
    'Петра Кочића',
    'Петра Лубарде',
    'Пионирска',
    'Пиротска',
    'Р. Јовановића Чочета',
    'Радничка',
    'Рударска',
    'С. Ковачевића',
    'С. Марковића',
    'Слатинска',
    'Солунска',
    'Ст. Миљковића',
    'Старине Новака',
    'С. Мокрањца',
    'Танаска Рајића',
    'Тимочка',
    'Тим. Дивизије',
    'Т. Миловановића',
    'Т. Б. Ике',
    'Топлице Милана',
    'Топличка',
    'Ф. Кљајића',
    'Ф. Филиповића',
    'Х. Вељкова',
    'Хомољска',
    'Цара Лазара',
    'Церска',
    'Црновр. Бригаде',
    'Чеде Кецмана'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              {editingCeremony ? 'Уреди обред' : 'Додај нови обред'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Available Slots Display */}
          {formData.mesto === 'Бор' && (formData.tip === 'krstenje' || formData.tip.startsWith('krstenje-x') || formData.tip === 'vencanje' || formData.tip === 'vencanje-krstenje') && formData.datum && (
            <div className="mb-6">
              <button
                type="button"
                onClick={() => setShowAvailableSlots(!showAvailableSlots)}
                className="mb-3 text-sm bg-green-100 text-green-800 px-3 py-1 rounded hover:bg-green-200 transition-colors"
              >
                {showAvailableSlots ? 'Сакриј' : 'Прикажи'} слободне термине
              </button>
              
              {showAvailableSlots && (
                <div className="bg-green-50 border border-green-200 rounded-md p-4">
                  <h4 className="font-semibold text-green-800 mb-3">
                    Слободни термини за {formData.datum} у храму:
                  </h4>
                  <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                    {(() => {
                      const baptismTypes = ['krstenje', 'krstenje-x2', 'krstenje-x3', 'krstenje-x4', 'krstenje-x5'];
                      const ceremonyTypeForSlots = baptismTypes.includes(formData.tip) ? 'krstenje' : 'vencanje';
                      const availableSlots = getAvailableSlots(
                        ceremonies,
                        formData.datum,
                        ceremonyTypeForSlots as 'krstenje' | 'vencanje',
                        formData.adresa,
                        formData.svestenik
                      );
                      
                      return availableSlots.map(slot => (
                        <button
                          key={slot.time}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, vreme: slot.time }))}
                          className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                            slot.available
                              ? 'bg-green-200 text-green-800 hover:bg-green-300 cursor-pointer'
                              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          } ${formData.vreme === slot.time ? 'ring-2 ring-green-600' : ''}`}
                          disabled={!slot.available}
                          title={slot.available ? 'Кликни да изабереш овај термин' : 'Термин је заузет'}
                        >
                          {slot.time.slice(0, 5)}
                        </button>
                      ));
                    })()}
                  </div>
                  <p className="text-xs text-green-700 mt-2">
                    💡 Кликните на зелени термин да га изаберете
                  </p>
                </div>
              )}
            </div>
          )}
          {conflict && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-start gap-3">
                <AlertTriangle className="text-red-600 mt-0.5" size={20} />
                <div>
                  <h4 className="font-semibold text-red-800 mb-1">Конфликт у распореду!</h4>
                  <p className="text-red-700 text-sm">{conflict.message}</p>
                  {(formData.tip === 'krstenje' || formData.tip === 'vencanje') && (
                    <button
                      type="button"
                      onClick={handleSuggestTime}
                      className="mt-2 text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition-colors"
                    >
                      Предложи слободан термин
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {!conflict && formData.datum && formData.vreme && availablePriests.length > 0 && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
              <div className="flex items-start gap-3">
                <CheckCircle className="text-green-600 mt-0.5" size={20} />
                <div>
                  <h4 className="font-semibold text-green-800 mb-1">Термин је доступан! ✅</h4>
                  <p className="text-green-700 text-sm">
                    {formData.datum} у {formData.vreme} - {ceremonyTypes[formData.tip as CeremonyType]} у {formData.mesto}
                  </p>
                  <p className="text-green-600 text-sm mt-1">
                    Доступни свештеници: {availablePriests.join(', ')}
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Тип обреда
                </label>
                <select
                  value={formData.tip}
                  onChange={(e) => setFormData(prev => ({ ...prev, tip: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {Object.entries(ceremonyTypes).map(([key, value]) => (
                    <option key={key} value={key}>{value}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Место
                </label>
                <select
                  value={formData.mesto}
                  onChange={(e) => setFormData(prev => ({ ...prev, mesto: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {locations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Датум
                </label>
                <input
                  type="date"
                  value={formData.datum}
                  onChange={(e) => setFormData(prev => ({ ...prev, datum: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Време
                </label>
                <input
                  type="time"
                  value={formData.vreme}
                  onChange={(e) => setFormData(prev => ({ ...prev, vreme: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {formData.mesto === 'Бор' && !isValidTimeForCeremony(formData.vreme, formData.tip) && (
                  <p className="text-sm text-amber-600 mt-1">
                    {formData.tip === 'krstenje' 
                      ? 'Крштења: 09:00-18:00 (на пола сата)'
                      : formData.tip === 'vencanje' || formData.tip === 'vencanje-krstenje'
                      ? 'Венчања: 09:00-18:00 (на цео сат)'
                      : ''
                    }
                  </p>
                )}
              </div>

              {formData.tip === 'vencanje-krstenje' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Време крштења
                  </label>
                  <input
                    type="time"
                    value={formData.vremeKrstenja}
                    onChange={(e) => setFormData(prev => ({ ...prev, vremeKrstenja: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Аутоматски се рачуна 30 минута после венчања
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Адреса
                </label>
                <select
                  value={formData.adresa}
                  onChange={(e) => setFormData(prev => ({ ...prev, adresa: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Изаберите адресу...</option>
                  {addresses.map(address => (
                    <option key={address} value={address}>{address}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Кућни број
                </label>
                <input
                  type="text"
                  value={formData.kucniBroj}
                  onChange={(e) => setFormData(prev => ({ ...prev, kucniBroj: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="нпр. 15, 23А, 7/1..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Телефон
                </label>
                <input
                  type="tel"
                  value={formData.telefon}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    phoneError 
                      ? 'border-red-300 focus:ring-red-500' 
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Унесите телефон..."
                  maxLength={13}
                  required
                />
                {phoneError && (
                  <p className="text-sm text-red-600 mt-1">{phoneError}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Формат: 06x xxx xxx x (нпр. 064 123 456 7)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Парохија
                </label>
                <select
                  value={formData.parohija}
                  onChange={(e) => setFormData(prev => ({ ...prev, parohija: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {parishes.map(parish => (
                    <option key={parish} value={parish}>Парохија {parish}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Свештеник
                </label>
                <select
                  value={formData.svestenik}
                  onChange={(e) => setFormData(prev => ({ ...prev, svestenik: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {priests.map(priest => (
                    <option 
                      key={priest} 
                      value={priest}
                      disabled={availablePriests.length > 0 && !availablePriests.includes(priest)}
                    >
                      {priest} {availablePriests.length > 0 && !availablePriests.includes(priest) ? '(заузет)' : ''}
                    </option>
                  ))}
                </select>
                {availablePriests.length > 0 && (
                  <p className="text-sm text-green-600 mt-1">
                    <CheckCircle size={14} className="inline mr-1" />
                    Доступни свештеници: {availablePriests.join(', ')}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Напомене
              </label>
              <textarea
                value={formData.napomene}
                onChange={(e) => setFormData(prev => ({ ...prev, napomene: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Додатне напомене..."
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={!!conflict || !!phoneError}
                className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
                  conflict || phoneError
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {editingCeremony ? 'Сачувај измене' : 'Додај обред'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md font-medium hover:bg-gray-400 transition-colors"
              >
                Откажи
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};