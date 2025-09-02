import React, { useState, useRef } from 'react';
import { Printer, Download, Share2, X, Eye } from 'lucide-react';
import html2canvas from 'html2canvas';
import { Ceremony, ceremonyTypes, CeremonyType } from '../types';

interface DailyPrintListProps {
  ceremonies: Ceremony[];
  selectedDate: Date;
}

export const DailyPrintList: React.FC<DailyPrintListProps> = ({
  ceremonies,
  selectedDate
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const formatDate = (date: Date) => {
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

  const year = selectedDate.getFullYear();
  const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
  const day = String(selectedDate.getDate()).padStart(2, '0');
  const dateString = `${year}-${month}-${day}`;
  const dailyCeremonies = ceremonies
    .filter(ceremony => ceremony.datum === dateString)
    .sort((a, b) => a.vreme.localeCompare(b.vreme));

  const handlePrint = () => {
    if (previewRef.current) {
      const printContent = previewRef.current.innerHTML;
      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="sr">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Дневна листа обреда - ${formatDate(selectedDate)}</title>
          <style>
            @page {
              size: A4 landscape;
              margin: 15mm;
            }
            
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body {
              font-family: 'Times New Roman', serif;
              font-size: 12px;
              line-height: 1.4;
              color: #000;
              background: white;
             font-weight: bold;
            }
            
            .print-content {
              width: 100%;
              background: white;
              padding: 0;
            }
            
            .header {
              text-align: center;
              margin-bottom: 20px;
              border-bottom: 2px solid #000;
              padding-bottom: 10px;
            }
            
            .header h1 {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            
            .header h2 {
              font-size: 16px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            
            .header p {
              font-size: 14px;
              margin-bottom: 3px;
            }
            
            .header .daily-list-title {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 3px;
            }
            
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
            }
            
            th, td {
              border: 1px solid #000;
              padding: 8px 6px;
              text-align: left;
              vertical-align: top;
             font-weight: bold;
            }
            
            th {
              background-color: #f0f0f0;
              font-weight: bold;
              text-align: center;
              font-size: 11px;
            }
            
            td {
              font-size: 11px;
            }
            
            .col-rb {
              width: 4%;
              text-align: center;
            }
            
            .col-mesto {
              width: 8%;
            }
            
            .col-vreme {
              width: 7%;
              text-align: center;
            }
            
            .col-obred {
              width: 10%;
            }
            
            .col-adresa {
              width: 14%;
              font-size: 13px;
              font-weight: 500;
            }
            
            .col-telefon {
              width: 10%;
              font-size: 13px;
              font-weight: 500;
            }
            
            .col-parohija {
              width: 11%;
            }
            
            .col-svestenik {
              width: 11%;
              font-weight: 500;
            }
            
            .col-napomene {
              width: 17%;
            }
            
            .no-ceremonies {
              text-align: center;
              font-style: italic;
              color: #666;
              padding: 20px;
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
          ${printContent}
        </body>
        </html>
      `);

      printWindow.document.close();
      
      printWindow.onload = () => {
        printWindow.print();
        printWindow.close();
      };
    }
  };

  const handleSaveAsImage = async () => {
    if (!previewRef.current) return;
    
    setIsGeneratingImage(true);
    try {
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: 1123, // A4 landscape width at 96 DPI
        height: 794,  // A4 landscape height at 96 DPI
      });
      
      const link = document.createElement('a');
      link.download = `Дневна_листа_${selectedDate.toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Грешка при чувању слике:', error);
      alert('Дошло је до грешке при чувању слике.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleShareToViber = async () => {
    if (!previewRef.current) return;
    
    setIsGeneratingImage(true);
    try {
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: 1123,
        height: 794,
      });
      
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `Дневна_листа_${selectedDate.toISOString().split('T')[0]}.png`, {
            type: 'image/png'
          });
          
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            // Try to use Web Share API with proper error handling
            navigator.share({
              title: `Дневна листа обреда - ${formatDate(selectedDate)}`,
              text: `Дневна листа обреда за ${formatDate(selectedDate)} - Црквена општина Бор`,
              files: [file]
            }).catch((error) => {
              console.error('Web Share API failed:', error);
              // Fallback to download when share fails
              downloadImageFallback(blob);
            });
          } else {
            // Fallback for browsers without Web Share API
            downloadImageFallback(blob);
          }
        }
      }, 'image/png');
    } catch (error) {
      console.error('Грешка при дељењу:', error);
      alert('Дошло је до грешке при дељењу. Молимо покушајте поново.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const downloadImageFallback = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement('a');
    downloadLink.download = `Дневна_листа_${selectedDate.toISOString().split('T')[0]}.png`;
    downloadLink.href = url;
    downloadLink.click();
    
    // Clean up the URL object
    setTimeout(() => URL.revokeObjectURL(url), 100);
    
    alert('Слика је сачувана. Молимо ручно је поделите у Вибер апликацији.');
  };

  if (dailyCeremonies.length === 0) {
    return null;
  }

  return (
    <>
      <button
        onClick={() => setShowPreview(true)}
        className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors flex items-center gap-2 text-base"
        title={`Прикажи листу за ${formatDate(selectedDate)}`}
      >
        <Eye size={20} />
        Прикажи листу
      </button>

      {showPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
              <h2 className="text-xl font-semibold text-gray-800">
                Принт превју - {formatDate(selectedDate)}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Printer size={16} />
                  Штампај
                </button>
                <button
                  onClick={handleSaveAsImage}
                  disabled={isGeneratingImage}
                  className="bg-purple-600 text-white px-3 py-2 rounded-md hover:bg-purple-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <Download size={16} />
                  {isGeneratingImage ? 'Чување...' : 'Сачувај као слику'}
                </button>
                <button
                  onClick={handleShareToViber}
                  disabled={isGeneratingImage}
                  className="bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <Share2 size={16} />
                  {isGeneratingImage ? 'Припрема...' : 'Подели у Вибер'}
                </button>
                <button
                  onClick={() => setShowPreview(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-2"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Preview Content */}
            <div className="flex-1 overflow-auto p-4 bg-gray-100">
              <div className="mx-auto bg-white shadow-lg" style={{ width: '1123px', minHeight: '794px' }}>
                <div ref={previewRef} className="print-content p-8" style={{ fontWeight: 'bold' }}>
                  <div className="header">
                    <h1 className="text-2xl font-bold mb-2" style={{ fontWeight: 'bold' }}>ЦРКВЕНА ОПШТИНА БОР</h1>
                    <h2 className="text-xl font-bold mb-2" style={{ fontWeight: 'bold' }}>Храм Светог Георгија</h2>
                    <p className="text-xl font-bold mb-1" style={{ fontWeight: 'bold' }}>Дневна листа обреда</p>
                    <p className="text-lg font-semibold" style={{ fontWeight: 'bold' }}>{formatDate(selectedDate)}</p>
                  </div>
                  
                  <div className="table-container">
                    <table className="w-full border-collapse border border-black" style={{ marginTop: '8px' }}>
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="border border-black p-2 text-center text-sm font-bold" style={{ width: '4%', fontWeight: 'bold' }}>
                            Р.Б.
                          </th>
                          <th className="border border-black p-2 text-center text-sm font-bold" style={{ width: '8%', fontWeight: 'bold' }}>
                            МЕСТО
                          </th>
                          <th className="border border-black p-2 text-center text-sm font-bold" style={{ width: '7%', fontWeight: 'bold' }}>
                            ВРЕМЕ
                          </th>
                          <th className="border border-black p-2 text-center text-sm font-bold" style={{ width: '11%', fontWeight: 'bold' }}>
                            ОБРЕД
                          </th>
                          <th className="border border-black p-2 text-center text-sm font-bold" style={{ width: '16%', fontWeight: 'bold' }}>
                            АДРЕСА
                          </th>
                          <th className="border border-black p-2 text-center text-sm font-bold" style={{ width: '13%', fontWeight: 'bold' }}>
                            ТЕЛЕФОН
                          </th>
                          <th className="border border-black p-2 text-center text-sm font-bold" style={{ width: '11%', fontWeight: 'bold' }}>
                            ПАРОХИЈА
                          </th>
                          <th className="border border-black p-2 text-center text-sm font-bold" style={{ width: '11%', fontWeight: 'bold' }}>
                            СВЕШТЕНИК
                          </th>
                          <th className="border border-black p-2 text-center text-sm font-bold" style={{ width: '13%', fontWeight: 'bold' }}>
                            НАПОМЕНЕ
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {dailyCeremonies.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="border border-black p-4 text-center italic text-gray-600" style={{ fontWeight: 'bold' }}>
                              Нема заказаних обреда за овај дан
                            </td>
                          </tr>
                        ) : (
                          dailyCeremonies.map((ceremony, index) => (
                            <tr key={ceremony.id}>
                              <td className="border border-black p-2 text-center text-sm" style={{ fontWeight: 'bold' }}>
                                {index + 1}.
                              </td>
                              <td className="border border-black p-2 text-sm" style={{ fontWeight: 'bold' }}>
                                {ceremony.mesto}
                              </td>
                              <td className="border border-black p-2 text-center text-sm" style={{ fontWeight: 'bold' }}>
                                {ceremony.vreme.slice(0, 5)}
                              </td>
                              <td className="border border-black p-2 text-sm" style={{ fontWeight: 'bold' }}>
                                {ceremonyTypes[ceremony.tip as CeremonyType]}
                              </td>
                              <td className="border border-black p-2 text-sm font-medium" style={{ fontWeight: 'bold' }}>
                                {ceremony.adresa} {ceremony.kucniBroj}
                              </td>
                              <td className="border border-black p-2 text-sm font-medium" style={{ fontWeight: 'bold' }}>
                                {ceremony.telefon}
                              </td>
                              <td className="border border-black p-2 text-sm" style={{ fontWeight: 'bold' }}>
                                {ceremony.parohija}
                              </td>
                              <td className="border border-black p-2 text-sm font-medium" style={{ fontWeight: 'bold' }}>
                                {ceremony.svestenik}
                              </td>
                              <td className="border border-black p-2 text-sm" style={{ fontWeight: 'bold' }}>
                                {ceremony.napomene || ''}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};