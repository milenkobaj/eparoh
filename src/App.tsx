import React, { useState, useMemo } from 'react';
import { Plus, Calendar, List, Church, BarChart3, AlertTriangle } from 'lucide-react';
import { Ceremony } from './types';
import { useAuth } from './hooks/useAuth';
import { AuthForm } from './components/AuthForm';
import { UserProfile } from './components/UserProfile';
import { CeremonyForm } from './components/CeremonyForm';
import { CeremonyCard } from './components/CeremonyCard';
import { FilterBar } from './components/FilterBar';
import { CalendarView } from './components/CalendarView';
import { Analytics } from './components/Analytics';
import { ConflictAnalyzer } from './components/ConflictAnalyzer';
import { DailyPrintList } from './components/DailyPrintList';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { useLocalStorage } from './hooks/useLocalStorage';

function App() {
  const { user, isLoading } = useAuth();
  const [ceremonies, setCeremonies] = useLocalStorage<Ceremony[]>('ceremonies', []);
  const [showForm, setShowForm] = useState(false);
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [editingCeremony, setEditingCeremony] = useState<Ceremony | null>(null);
  const [view, setView] = useState<'list' | 'calendar' | 'analytics' | 'conflicts'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());

  // Move useMemo hooks to the top, before any conditional returns
  const filteredCeremonies = useMemo(() => {
    return ceremonies.filter(ceremony => {
      const matchesSearch = 
        ceremony.mesto.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ceremony.adresa.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ceremony.parohija.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = !selectedType || ceremony.tip === selectedType;

      const matchesMonth = !selectedMonth || ceremony.datum.includes(`-${selectedMonth}-`);

      return matchesSearch && matchesType && matchesMonth;
    });
  }, [ceremonies, searchTerm, selectedType, selectedMonth]);

  const sortedCeremonies = useMemo(() => {
    return [...filteredCeremonies].sort((a, b) => {
      const dateA = new Date(`${a.datum}T${a.vreme}`);
      const dateB = new Date(`${b.datum}T${b.vreme}`);
      return dateA.getTime() - dateB.getTime();
    });
  }, [filteredCeremonies]);

  // Приказ loading екрана док се учитава аутентификација
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Church className="mx-auto text-blue-600 mb-4" size={48} />
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Учитавање...</p>
        </div>
      </div>
    );
  }

  console.log('Тренутни корисник:', user);
  console.log('Је ли учитавање:', isLoading);

  // Ако корисник није пријављен, прикажи почетну страницу
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
                <Church className="text-white" size={48} />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              Црквена општина Бор
            </h1>
            <h2 className="text-2xl font-semibold text-blue-600 mb-4">
              Храм Светог Георгија
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Систем за управљање обредима
            </p>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <Calendar className="mx-auto text-blue-600 mb-4" size={32} />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Заказивање обреда
              </h3>
              <p className="text-gray-600">
                Лако заказивање крштења, венчања, опела и других обреда
              </p>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <BarChart3 className="mx-auto text-green-600 mb-4" size={32} />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Аналитика
              </h3>
              <p className="text-gray-600">
                Детаљни извештаји и статистике по парохијама
              </p>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <AlertTriangle className="mx-auto text-orange-600 mb-4" size={32} />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Управљање конфликтима
              </h3>
              <p className="text-gray-600">
                Аутоматска провера и решавање конфликата у распореду
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">
                Добродошли, свештеници!
              </h3>
              <p className="text-gray-600 mb-6">
                Региструјте се са вашом @pobedonosac.rs email адресом да бисте приступили систему
              </p>
              <button
                onClick={() => setShowAuthForm(true)}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors shadow-md"
              >
                Регистрација / Пријава
              </button>
            </div>
            
            <div className="text-sm text-gray-500">
              <p className="mb-2">
                <strong>Напомена:</strong> Апликација ће бити хостована на домену
              </p>
              <p className="font-mono text-blue-600 text-base">pobedonosac.rs</p>
              <p className="mt-2">
                Email адресе за свештенике ће бити креиране на том домену
              </p>
            </div>
          </div>
        </div>

        {/* Auth Form Modal */}
        {showAuthForm && (
          <AuthForm onClose={() => {
            setShowAuthForm(false);
            // Форсирај поновно рендеровање да би се проверио статус корисника
            window.location.reload();
          }} />
        )}
      </div>
    );
  }

  const handleAddCeremony = (ceremony: Ceremony) => {
    setCeremonies(prev => [...prev, ceremony]);
  };

  const handleEditCeremony = (ceremony: Ceremony) => {
    setEditingCeremony(ceremony);
    setShowForm(true);
  };

  const handleUpdateCeremony = (updatedCeremony: Ceremony) => {
    setCeremonies(prev => 
      prev.map(ceremony => 
        ceremony.id === updatedCeremony.id ? updatedCeremony : ceremony
      )
    );
    setEditingCeremony(null);
  };

  const handleDeleteCeremony = (id: string) => {
    if (window.confirm('Да ли сте сигурни да желите да обришете ову обавезу?')) {
      setCeremonies(prev => prev.filter(ceremony => ceremony.id !== id));
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingCeremony(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Church className="text-blue-600" size={28} />
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Црквена општина Бор</h1>
                <p className="text-gray-600"><strong>Храм Светог Георгија</strong></p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <UserProfile />
              <button
                onClick={() => setShowForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus size={20} />
                Додај обред
              </button>
            </div>
          </div>
          
          {/* Напомена о будућој функционалности */}
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-blue-800">
              <strong>Напомена:</strong> Ускоро ће бити доступна функционалност за истовремени приступ више свештеника са real-time синхронизацијом података.
              Молимо кликните на "Connect to Supabase\" дугме у горњем десном углу да започнемо подешавање.
            </p>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setView('list')}
            className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${
              view === 'list' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <List size={20} />
            Листа
          </button>
          <button
            onClick={() => setView('calendar')}
            className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${
              view === 'calendar' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Calendar size={20} />
            Календар
          </button>
          <button
            onClick={() => setView('analytics')}
            className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${
              view === 'analytics' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <BarChart3 size={20} />
            Аналитика
          </button>
          <button
            onClick={() => setView('conflicts')}
            className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${
              view === 'conflicts' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <AlertTriangle size={20} />
            Конфликти
          </button>
        </div>

        {/* Filters - only show for list and calendar views */}
        {(view === 'list' || view === 'calendar') && (
          <FilterBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            selectedMonth={selectedMonth}
            onMonthChange={setSelectedMonth}
          />
        )}

        {/* Content */}
        {view === 'list' ? (
          <div className="space-y-4">
            {/* Daily Lists Section */}
            {sortedCeremonies.length > 0 && (
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Дневне листе обреда</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {(() => {
                    // Групиши обреде по датумима
                    const ceremoniesByDate = sortedCeremonies.reduce((acc, ceremony) => {
                      const date = ceremony.datum;
                      if (!acc[date]) {
                        acc[date] = [];
                      }
                      acc[date].push(ceremony);
                      return acc;
                    }, {} as Record<string, Ceremony[]>);

                    // Сортирај датуме
                    const sortedDates = Object.keys(ceremoniesByDate).sort();

                    return sortedDates.map(dateString => {
                      const date = new Date(dateString + 'T00:00:00');
                      const dayCeremonies = ceremoniesByDate[dateString];
                      
                      const formatDateShort = (date: Date) => {
                        const dayNames = ['Нед', 'Пон', 'Уто', 'Сре', 'Чет', 'Пет', 'Суб'];
                        const monthNames = [
                          'јан', 'феб', 'мар', 'апр', 'мај', 'јун',
                          'јул', 'авг', 'сеп', 'окт', 'нов', 'дец'
                        ];
                        
                        const dayName = dayNames[date.getDay()];
                        const day = date.getDate();
                        const month = monthNames[date.getMonth()];
                        
                        return `${dayName}, ${day}. ${month}`;
                      };

                      const isToday = date.toDateString() === new Date().toDateString();
                      const isPast = date < new Date(new Date().toDateString());
                      
                      return (
                        <div 
                          key={dateString}
                          className={`border rounded-lg p-4 ${
                            isToday ? 'border-blue-500 bg-blue-50' : 
                            isPast ? 'border-gray-300 bg-gray-50' : 
                            'border-green-500 bg-green-50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <h4 className={`font-semibold ${
                              isToday ? 'text-blue-800' : 
                              isPast ? 'text-gray-700' : 
                              'text-green-800'
                            }`}>
                              {formatDateShort(date)}
                            </h4>
                            {isToday && (
                              <span className="px-2 py-1 bg-blue-600 text-white text-xs rounded-full font-medium">
                                Данас
                              </span>
                            )}
                          </div>
                          
                          <div className="mt-3">
                          <DailyPrintList 
                            ceremonies={ceremonies} 
                            selectedDate={date} 
                          />
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {sortedCeremonies.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-8 text-center">
                <Church className="mx-auto text-gray-400 mb-4" size={48} />
                <h3 className="text-lg font-medium text-gray-800 mb-2">
                  Нема обавеза
                </h3>
                <p className="text-gray-600">
                  {searchTerm || selectedType || selectedMonth 
                    ? 'Нема обавеза које одговарају вашим филтерима.'
                    : 'Додајте своју прву обавезу помоћу дугмета изнад.'
                  }
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {sortedCeremonies.map(ceremony => (
                  <CeremonyCard
                    key={ceremony.id}
                    ceremony={ceremony}
                    onEdit={handleEditCeremony}
                    onDelete={handleDeleteCeremony}
                  />
                ))}
              </div>
            )}
          </div>
        ) : view === 'calendar' ? (
          <CalendarView
            ceremonies={filteredCeremonies}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
            onCeremonyClick={handleEditCeremony}
          />
        ) : view === 'conflicts' ? (
          <ConflictAnalyzer
            ceremonies={ceremonies}
            onUpdateCeremony={handleUpdateCeremony}
          />
        ) : (
          <Analytics ceremonies={ceremonies} />
        )}

        {/* Statistics - only show for list and calendar views */}
        {(view === 'list' || view === 'calendar') && (
          <div className="mt-6 bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Статистике</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {ceremonies.length + ceremonies.filter(c => c.tip === 'vencanje-krstenje').length}
                </div>
                <div className="text-sm text-gray-600">Укупно обавеза</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {ceremonies.filter(c => new Date(c.datum) >= new Date()).length + 
                   ceremonies.filter(c => c.tip === 'vencanje-krstenje' && new Date(c.datum) >= new Date()).length}
                </div>
                <div className="text-sm text-gray-600">Предстојеће</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {new Set(ceremonies.map(c => c.parohija)).size}
                </div>
                <div className="text-sm text-gray-600">Парохије</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {ceremonies.filter(c => c.datum.includes(new Date().toISOString().slice(0, 7))).length +
                   ceremonies.filter(c => c.datum.includes(new Date().toISOString().slice(0, 7))).reduce((sum, c) => {
                     if (c.tip === 'vencanje-krstenje') return sum + 1;
                     if (c.tip.startsWith('krstenje-x')) {
                       const multiplier = parseInt(c.tip.split('x')[1]) || 1;
                       return sum + (multiplier - 1);
                     }
                     return sum;
                   }, 0)}
                </div>
                <div className="text-sm text-gray-600">Овај месец</div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* PWA Install Prompt */}
      <PWAInstallPrompt />

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />

      {/* Form Modal */}
      {showForm && (
        <CeremonyForm
          currentUser={user}
          onAddCeremony={handleAddCeremony}
          onClose={handleCloseForm}
          editingCeremony={editingCeremony}
          onUpdateCeremony={handleUpdateCeremony}
          ceremonies={ceremonies}
        />
      )}
    </div>
  );
}

export default App;