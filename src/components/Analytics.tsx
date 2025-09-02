import React, { useState, useMemo } from 'react';
import { BarChart3, Calendar, FileText, Download, TrendingUp, Users, Church, Eye, Printer, X } from 'lucide-react';
import { Ceremony, ceremonyTypes, CeremonyType } from '../types';

interface AnalyticsProps {
  ceremonies: Ceremony[];
}

interface ParishStats {
  parohija: string;
  krstenje: number;
  vencanje: number;
  opelo: number;
  total: number;
}

export const Analytics: React.FC<AnalyticsProps> = ({ ceremonies }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'monthly' | 'quarterly' | '6months' | '12months'>('12months');
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedQuarter, setSelectedQuarter] = useState<number>(Math.ceil((new Date().getMonth() + 1) / 3));
  const [showReportPreview, setShowReportPreview] = useState(false);

  // Динамички добијамо све парохије из података
  const parishes = useMemo(() => {
    // Почетне парохије које увек треба да се прикажу
    const defaultParishes = ['1.', '2.', '3.', '4.', '5.', '6.'];
    const allParishes = new Set<string>(defaultParishes);
    
    // Додај све парохије из података
    ceremonies.forEach(ceremony => {
      if (ceremony.parohija) {
        allParishes.add(ceremony.parohija);
      }
    });
    return Array.from(allParishes).sort();
  }, [ceremonies]);

  const getFilteredCeremonies = () => {
    const now = new Date();
    let startDate = new Date();
    let endDate = new Date();
    
    if (selectedPeriod === 'monthly') {
      startDate = new Date(selectedYear, selectedMonth - 1, 1);
      endDate = new Date(selectedYear, selectedMonth - 1 + 1, 0, 23, 59, 59, 999);
    } else if (selectedPeriod === 'quarterly') {
      const quarterStartMonth = (selectedQuarter - 1) * 3;
      startDate = new Date(selectedYear, quarterStartMonth, 1);
      endDate = new Date(selectedYear, quarterStartMonth + 3, 0, 23, 59, 59, 999);
    } else if (selectedPeriod === '6months') {
      startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    } else {
      startDate = new Date(selectedYear, 0, 1);
      endDate = new Date(selectedYear, 11, 31, 23, 59, 59, 999);
    }
    
    return ceremonies.filter(ceremony => {
      const ceremonyDate = new Date(ceremony.datum + 'T00:00:00');
      return ceremonyDate >= startDate && ceremonyDate <= endDate;
    });
  };

  // Функција за добијање броја крштења из типа обреда
  const getBaptismCount = (ceremonyType: string): number => {
    switch (ceremonyType) {
      case 'krstenje': return 1;
      case 'krstenje-x2': return 2;
      case 'krstenje-x3': return 3;
      case 'krstenje-x4': return 4;
      case 'krstenje-x5': return 5;
      case 'vencanje-krstenje': return 1;
      default: return 0;
    }
  };

  const parishStats = useMemo(() => {
    const filtered = getFilteredCeremonies();
    
    return parishes.map(parish => {
      const parishCeremonies = filtered.filter(c => c.parohija === parish);
      
      const krstenjeCount = parishCeremonies.reduce((sum, c) => sum + getBaptismCount(c.tip), 0);
      const vencanjeCount = parishCeremonies.filter(c => c.tip === 'vencanje').length + 
                           parishCeremonies.filter(c => c.tip === 'vencanje-krstenje').length;
      const opeloCount = parishCeremonies.filter(c => c.tip === 'opelo').length;
      const parastosCount = parishCeremonies.filter(c => c.tip === 'parastos').length;
      
      // Рачунамо укупно: сваки обред + додатна крштења за x2, x3, итд.
      const totalCount = parishCeremonies.length + 
                        parishCeremonies.reduce((sum, c) => {
                          if (c.tip === 'vencanje-krstenje') return sum + 1; // +1 за комбиновани
                          if (c.tip.startsWith('krstenje-x')) {
                            const multiplier = parseInt(c.tip.split('x')[1]) || 1;
                            return sum + (multiplier - 1); // -1 јер се основни већ рачуна
                          }
                          return sum;
                        }, 0);
      
      return {
        parohija: parish,
        krstenje: krstenjeCount,
        vencanje: vencanjeCount,
        opelo: opeloCount,
        parastos: parastosCount,
        total: totalCount
      };
    }).filter(p => p.total > 0 || ['1.', '2.', '3.', '4.', '5.', '6.'].includes(p.parohija));
  }, [ceremonies, selectedPeriod, selectedYear]);

  const totalStats = useMemo(() => {
    const filtered = getFilteredCeremonies();
    
    const krstenjeCount = filtered.reduce((sum, c) => sum + getBaptismCount(c.tip), 0);
    const vencanjeCount = filtered.filter(c => c.tip === 'vencanje').length + 
                         filtered.filter(c => c.tip === 'vencanje-krstenje').length;
    
    // Рачунамо укупно: сваки обред + додатна крштења за x2, x3, итд.
    const totalCount = filtered.length + 
                      filtered.reduce((sum, c) => {
                        if (c.tip === 'vencanje-krstenje') return sum + 1; // +1 за комбиновани
                        if (c.tip.startsWith('krstenje-x')) {
                          const multiplier = parseInt(c.tip.split('x')[1]) || 1;
                          return sum + (multiplier - 1); // -1 јер се основни већ рачуна
                        }
                        return sum;
                      }, 0);
    
    return {
      krstenje: krstenjeCount,
      vencanje: vencanjeCount,
      opelo: filtered.filter(c => c.tip === 'opelo').length,
      parastos: filtered.filter(c => c.tip === 'parastos').length,
      osvecenjeDoma: filtered.filter(c => c.tip === 'osvecenje-doma').length,
      osvecentjeLokala: filtered.filter(c => c.tip === 'osvecenje-lokala').length,
      total: totalCount
    };
  }, [ceremonies, selectedPeriod, selectedYear]);

  const priestStats = useMemo(() => {
    const filtered = getFilteredCeremonies();
    const stats: Record<string, number> = {};
    
    filtered.forEach(ceremony => {
      let count = 1;
      if (ceremony.tip === 'vencanje-krstenje') {
        count = 2;
      } else if (ceremony.tip.startsWith('krstenje-x')) {
        const multiplier = parseInt(ceremony.tip.split('x')[1]) || 1;
        count = multiplier;
      }
      stats[ceremony.svestenik] = (stats[ceremony.svestenik] || 0) + count;
    });
    
    return Object.entries(stats)
      .map(([priest, count]) => ({ priest, count }))
      .sort((a, b) => b.count - a.count);
  }, [ceremonies, selectedPeriod, selectedYear]);

  const monthlyStats = useMemo(() => {
    if (selectedPeriod !== '12months' && selectedPeriod !== 'quarterly') return [];
    
    const filtered = getFilteredCeremonies();
    
    let months: string[] = [];
    let monthIndices: number[] = [];
    
    if (selectedPeriod === '12months') {
      months = [
        'Јануар', 'Фебруар', 'Март', 'Април', 'Мај', 'Јун',
        'Јул', 'Август', 'Септембар', 'Октобар', 'Новембар', 'Децембар'
      ];
      monthIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    } else if (selectedPeriod === 'quarterly') {
      const quarterStartMonth = (selectedQuarter - 1) * 3;
      const quarterMonths = [
        'Јануар', 'Фебруар', 'Март', 'Април', 'Мај', 'Јун',
        'Јул', 'Август', 'Септембар', 'Октобар', 'Новембар', 'Децембар'
      ];
      months = quarterMonths.slice(quarterStartMonth, quarterStartMonth + 3);
      monthIndices = [quarterStartMonth, quarterStartMonth + 1, quarterStartMonth + 2];
    }
    
    return months.map((month, index) => {
      const actualMonthIndex = monthIndices[index];
      const monthCeremonies = filtered.filter(c => {
        const date = new Date(c.datum + 'T00:00:00');
        return date.getMonth() === actualMonthIndex;
      });
      
      const monthKrstenjeCount = monthCeremonies.reduce((sum, c) => sum + getBaptismCount(c.tip), 0);
      const monthVencanjeCount = monthCeremonies.filter(c => c.tip === 'vencanje').length + 
                                 monthCeremonies.filter(c => c.tip === 'vencanje-krstenje').length;
      const monthOpeloCount = monthCeremonies.filter(c => c.tip === 'opelo').length;
      const monthParastosCount = monthCeremonies.filter(c => c.tip === 'parastos').length;
      
      // Рачунамо укупно за месец
      const monthTotalCount = monthCeremonies.length + 
                             monthCeremonies.reduce((sum, c) => {
                               if (c.tip === 'vencanje-krstenje') return sum + 1;
                               if (c.tip.startsWith('krstenje-x')) {
                                 const multiplier = parseInt(c.tip.split('x')[1]) || 1;
                                 return sum + (multiplier - 1);
                               }
                               return sum;
                             }, 0);
      
      return {
        month,
        count: monthTotalCount,
        krstenje: monthKrstenjeCount,
        vencanje: monthVencanjeCount,
        opelo: monthOpeloCount,
        parastos: monthParastosCount
      };
    });
  }, [ceremonies, selectedPeriod, selectedYear, selectedQuarter]);

  const generateReport = () => {
    let periodText = '';
    if (selectedPeriod === 'monthly') {
      const monthNames = [
        'јануар', 'фебруар', 'март', 'април', 'мај', 'јун',
        'јул', 'август', 'септембар', 'октобар', 'новембар', 'децембар'
      ];
      periodText = `Месечни извештај за ${monthNames[selectedMonth - 1]} ${selectedYear}. године`;
    } else if (selectedPeriod === 'quarterly') {
      const quarterNames = ['први', 'други', 'трећи', 'четврти'];
      periodText = `Квартални извештај за ${quarterNames[selectedQuarter - 1]} квартал ${selectedYear}. године`;
    } else if (selectedPeriod === '6months') {
      periodText = 'Полугодишњи извештај (последњих 6 месеци)';
    } else {
      periodText = `Годишњи извештај за ${selectedYear}. годину`;
    }
    
    return `
ЦРКВЕНА ОПШТИНА БОР - ХРАМ СВЕТОГ ГЕОРГИЈА
${periodText}

УКУПНА СТАТИСТИКА:
- Крштења: ${totalStats.krstenje}
- Венчања: ${totalStats.vencanje}
- Опела: ${totalStats.opelo}
- Парастоси: ${totalStats.parastos}
- Освећења домова: ${totalStats.osvecenjeDoma}
- Освећења локала: ${totalStats.osvecentjeLokala}
- УКУПНО: ${totalStats.total}

СТАТИСТИКА ПО ПАРОХИЈАМА:
${parishStats.map(p => 
  `${p.parohija}: Крштења: ${p.krstenje}, Венчања: ${p.vencanje}, Опела: ${p.opelo}, Парастоси: ${p.parastos}, Укупно: ${p.total}`
).join('\n')}

СТАТИСТИКА ПО СВЕШТЕНИЦИМА:
${priestStats.map(p => `${p.priest}: ${p.count} обреда`).join('\n')}

${(selectedPeriod === '12months' || selectedPeriod === 'quarterly') ? `
МЕСЕЧНА СТАТИСТИКА:
${monthlyStats.map(m => 
  `${m.month}: ${m.count} (Крштења: ${m.krstenje}, Венчања: ${m.vencanje}, Опела: ${m.opelo}, Парастоси: ${m.parastos})`
).join('\n')}
` : ''}

Извештај генерисан: ${new Date().toLocaleDateString('sr-RS')}
    `;
  };

  const downloadReport = () => {
    const reportContent = generateReport();

    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    let fileName = 'Извештај_';
    if (selectedPeriod === 'monthly') {
      fileName += `месечни_${selectedMonth}_${selectedYear}`;
    } else if (selectedPeriod === 'quarterly') {
      fileName += `квартални_Q${selectedQuarter}_${selectedYear}`;
    } else if (selectedPeriod === '6months') {
      fileName += 'полугодишњи';
    } else {
      fileName += selectedYear;
    }
    link.download = `${fileName}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    const reportContent = generateReport();
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="sr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Извештај - Црквена општина Бор</title>
        <style>
          @page {
            size: A4;
            margin: 20mm;
          }
          
          body {
            font-family: 'Times New Roman', serif;
            font-size: 12px;
            line-height: 1.6;
            color: #000;
            background: white;
            margin: 0;
            padding: 20px;
          }
          
          h1 {
            text-align: center;
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 10px;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
          }
          
          h2 {
            font-size: 14px;
            font-weight: bold;
            margin-top: 20px;
            margin-bottom: 10px;
            text-decoration: underline;
          }
          
          pre {
            font-family: 'Times New Roman', serif;
            font-size: 12px;
            white-space: pre-wrap;
            margin: 0;
          }
          
          @media print {
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }
        </style>
      </head>
      <body>
        <pre>${reportContent}</pre>
      </body>
      </html>
    `);

    printWindow.document.close();
    
    printWindow.onload = () => {
      printWindow.print();
      printWindow.close();
    };
  };
  const availableYears = useMemo(() => {
    const years = new Set<number>();
    ceremonies.forEach(ceremony => {
      years.add(new Date(ceremony.datum).getFullYear());
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [ceremonies]);

  const monthNames = [
    'Јануар', 'Фебруар', 'Март', 'Април', 'Мај', 'Јун',
    'Јул', 'Август', 'Септембар', 'Октобар', 'Новембар', 'Децембар'
  ];

  const quarterNames = ['I квартал', 'II квартал', 'III квартал', 'IV квартал'];

  const maxCount = Math.max(...parishStats.map(p => p.total), 1);

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <BarChart3 className="text-blue-600" size={28} />
            <h2 className="text-2xl font-bold text-gray-800">Аналитика и извештаји</h2>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowReportPreview(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Eye size={20} />
              Прикажи извештај
            </button>
            <button
              onClick={downloadReport}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors flex items-center gap-2"
            >
              <Download size={20} />
              Преузми
            </button>
            <button
              onClick={printReport}
              className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors flex items-center gap-2"
            >
              <Printer size={20} />
              Штампај
            </button>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-gray-400" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as 'monthly' | 'quarterly' | '6months' | '12months')}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="monthly">Месечни извештај</option>
              <option value="quarterly">Квартални извештај</option>
              <option value="6months">Последњих 6 месеци</option>
              <option value="12months">Годишњи извештај</option>
            </select>
          </div>

          {(selectedPeriod === '12months' || selectedPeriod === 'quarterly' || selectedPeriod === 'monthly') && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {availableYears.map(year => (
                <option key={year} value={year}>{year}. година</option>
              ))}
            </select>
          )}

          {selectedPeriod === 'monthly' && (
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {monthNames.map((month, index) => (
                <option key={index + 1} value={index + 1}>{month}</option>
              ))}
            </select>
          )}

          {selectedPeriod === 'quarterly' && (
            <select
              value={selectedQuarter}
              onChange={(e) => setSelectedQuarter(Number(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {quarterNames.map((quarter, index) => (
                <option key={index + 1} value={index + 1}>{quarter}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Крштења</p>
              <p className="text-2xl font-bold text-blue-600">{totalStats.krstenje}</p>
            </div>
            <Users className="text-blue-600" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Венчања</p>
              <p className="text-2xl font-bold text-pink-600">{totalStats.vencanje}</p>
            </div>
            <Church className="text-pink-600" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Опела</p>
              <p className="text-2xl font-bold text-gray-600">{totalStats.opelo}</p>
            </div>
            <FileText className="text-gray-600" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Парастоси</p>
              <p className="text-2xl font-bold text-purple-600">{totalStats.parastos}</p>
            </div>
            <Calendar className="text-purple-600" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Освећења</p>
              <p className="text-2xl font-bold text-green-600">{totalStats.osvecenjeDoma + totalStats.osvecentjeLokala}</p>
            </div>
            <TrendingUp className="text-green-600" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Укупно</p>
              <p className="text-2xl font-bold text-indigo-600">{totalStats.total}</p>
            </div>
            <BarChart3 className="text-indigo-600" size={24} />
          </div>
        </div>
      </div>

      {/* Parish Statistics */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Статистика по парохијама</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Парохија</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Крштења</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Венчања</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Опела</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Парастоси</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Укупно</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Графикон</th>
              </tr>
            </thead>
            <tbody>
              {parishStats.map((parish, index) => (
                <tr key={parish.parohija} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                  <td className="py-3 px-4 font-medium">{parish.parohija}</td>
                  <td className="text-center py-3 px-4 text-blue-600 font-semibold">{parish.krstenje}</td>
                  <td className="text-center py-3 px-4 text-pink-600 font-semibold">{parish.vencanje}</td>
                  <td className="text-center py-3 px-4 text-gray-600 font-semibold">{parish.opelo}</td>
                  <td className="text-center py-3 px-4 text-purple-600 font-semibold">{parish.parastos}</td>
                  <td className="text-center py-3 px-4 font-bold text-indigo-600">{parish.total}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${(parish.total / maxCount) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 w-8">{parish.total}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Priest Statistics */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Статистика по свештеницима</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {priestStats.map((priest, index) => (
            <div key={priest.priest} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-800">{priest.priest}</h4>
                <span className="text-2xl font-bold text-blue-600">{priest.count}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(priest.count / Math.max(...priestStats.map(p => p.count))) * 100}%` }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-1">обреда</p>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Statistics (only for yearly reports) */}
      {(selectedPeriod === '12months' || selectedPeriod === 'quarterly') && monthlyStats.length > 0 && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            {selectedPeriod === '12months' 
              ? `Месечна статистика за ${selectedYear}. годину`
              : `Месечна статистика за ${quarterNames[selectedQuarter - 1]} ${selectedYear}. године`
            }
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Месец</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Крштења</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Венчања</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Опела</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Парастоси</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Укупно</th>
                </tr>
              </thead>
              <tbody>
                {monthlyStats.map((month, index) => (
                  <tr key={month.month} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                    <td className="py-3 px-4 font-medium">{month.month}</td>
                    <td className="text-center py-3 px-4 text-blue-600">{month.krstenje}</td>
                    <td className="text-center py-3 px-4 text-pink-600">{month.vencanje}</td>
                    <td className="text-center py-3 px-4 text-gray-600">{month.opelo}</td>
                    <td className="text-center py-3 px-4 text-purple-600">{month.parastos}</td>
                    <td className="text-center py-3 px-4 font-bold text-indigo-600">{month.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Report Preview Modal */}
      {showReportPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
              <h2 className="text-xl font-semibold text-gray-800">
                Преглед извештаја
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={printReport}
                  className="bg-purple-600 text-white px-3 py-2 rounded-md hover:bg-purple-700 transition-colors flex items-center gap-2"
                >
                  <Printer size={16} />
                  Штампај
                </button>
                <button
                  onClick={downloadReport}
                  className="bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 transition-colors flex items-center gap-2"
                >
                  <Download size={16} />
                  Преузми
                </button>
                <button
                  onClick={() => setShowReportPreview(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-2"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Preview Content */}
            <div className="flex-1 overflow-auto p-6 bg-gray-50">
              <div className="bg-white shadow-lg rounded-lg p-8 max-w-3xl mx-auto">
                <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-gray-800">
                  {generateReport()}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};