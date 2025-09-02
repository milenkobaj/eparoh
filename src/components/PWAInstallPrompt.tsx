import React, { useState } from 'react';
import { Download, X, Smartphone, Check } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';

export const PWAInstallPrompt: React.FC = () => {
  const { isInstallable, isInstalled, installApp } = usePWA();
  const [isVisible, setIsVisible] = useState(true);
  const [isInstalling, setIsInstalling] = useState(false);

  const handleInstall = async () => {
    setIsInstalling(true);
    const success = await installApp();
    setIsInstalling(false);
    
    if (success) {
      setIsVisible(false);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    // Сакриј на 24 сата
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  // Не приказуј ако је апликација инсталирана
  if (isInstalled) {
    return null;
  }

  // Не приказуј ако није инсталабилна
  if (!isInstallable) {
    return null;
  }

  // Не приказуј ако је корисник одбацио у последњих 24 сата
  const dismissedTime = localStorage.getItem('pwa-install-dismissed');
  if (dismissedTime) {
    const timeDiff = Date.now() - parseInt(dismissedTime);
    const hoursDiff = timeDiff / (1000 * 60 * 60);
    if (hoursDiff < 24) {
      return null;
    }
  }

  // Не приказуј ако корисник није желео да види
  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50">
      <div className="bg-white rounded-lg shadow-xl border border-gray-200 p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Smartphone className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">
              Инсталирај апликацију
            </h3>
            <p className="text-xs text-gray-600 mb-3">
              Додај на почетни екран за брзи приступ и рад без интернета
            </p>
            
            <div className="flex items-center gap-2">
              <button
                onClick={handleInstall}
                disabled={isInstalling}
                className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-md text-xs font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {isInstalling ? (
                  <>
                    <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                    Инсталира...
                  </>
                ) : (
                  <>
                    <Download size={12} />
                    Инсталирај
                  </>
                )}
              </button>
              
              <button
                onClick={handleDismiss}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Предности */}
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
            <div className="flex items-center gap-1">
              <Check size={10} className="text-green-500" />
              Офлајн рад
            </div>
            <div className="flex items-center gap-1">
              <Check size={10} className="text-green-500" />
              Брзи приступ
            </div>
            <div className="flex items-center gap-1">
              <Check size={10} className="text-green-500" />
              Као нативна апликација
            </div>
            <div className="flex items-center gap-1">
              <Check size={10} className="text-green-500" />
              Нотификације
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};