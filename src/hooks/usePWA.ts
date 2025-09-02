import { useState, useEffect } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export const usePWA = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Провери да ли је ово StackBlitz окружење
    if (window.location.hostname.includes('stackblitz') || 
        window.location.hostname.includes('webcontainer')) {
      console.log('PWA: StackBlitz окружење детектовано - PWA функције нису доступне');
      setIsInstallable(false);
      return;
    }

    // Провери да ли је апликација већ инсталирана
    const checkIfInstalled = () => {
      if (window.matchMedia('(display-mode: standalone)').matches) {
        setIsInstalled(true);
        console.log('PWA: Апликација је већ инсталирана');
      }
    };

    checkIfInstalled();

    // Слушај за beforeinstallprompt догађај
    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('PWA: beforeinstallprompt догађај');
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };

    // Слушај за appinstalled догађај
    const handleAppInstalled = () => {
      console.log('PWA: Апликација инсталирана!');
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installApp = async () => {
    if (!deferredPrompt) {
      console.log('PWA: Нема доступног install prompt-а');
      return false;
    }

    try {
      console.log('PWA: Покушавам инсталацију...');
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      console.log('PWA: Корисник је одабрао:', outcome);
      
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsInstallable(false);
        return true;
      }
      return false;
    } catch (error) {
      console.error('PWA: Грешка при инсталацији:', error);
      return false;
    }
  };

  return {
    isInstallable,
    isInstalled,
    installApp
  };
};