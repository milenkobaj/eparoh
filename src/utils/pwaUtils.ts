// Регистрација Service Worker-а
export const registerServiceWorker = async (): Promise<void> => {
  try {
    // Провери да ли је Service Worker подржан у тренутном окружењу
    if (!('serviceWorker' in navigator)) {
      console.log('PWA: Service Worker није подржан у овом browser-у');
      return;
    }

    // Провери да ли је ово StackBlitz окружење
    if (window.location.hostname.includes('stackblitz') || 
        window.location.hostname.includes('webcontainer') ||
        window.location.hostname.includes('localhost')) {
      console.log('PWA: Development окружење - Service Worker се неће регистровати');
      return;
    }

    console.log('PWA: Покушавам регистрацију Service Worker-а...');
    const registration = await navigator.serviceWorker.register('/sw.js');
    console.log('PWA: Service Worker регистрован успешно:', registration);
    
    // Провери за ажурирања
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (newWorker) {
        console.log('PWA: Нова верзија Service Worker-а пронађена');
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            console.log('PWA: Нова верзија је доступна');
            showUpdateNotification();
          }
        });
      }
    });
  } catch (error) {
    console.log('PWA: Service Worker није доступан у овом окружењу:', error);
  }
};

// Приказ нотификације о ажурирању
const showUpdateNotification = () => {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Ажурирање доступно', {
      body: 'Нова верзија апликације је доступна. Освежите страницу.',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png'
    });
  }
};

// Захтев за дозволу нотификација
export const requestNotificationPermission = async (): Promise<boolean> => {
  if ('Notification' in window) {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
};

// Провера да ли је апликација инсталирана
export const isAppInstalled = (): boolean => {
  return window.matchMedia('(display-mode: standalone)').matches ||
         (window.navigator as any).standalone === true;
};

// Провера да ли је уређај мобилни
export const isMobileDevice = (): boolean => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

// Провера подршке за PWA функције
export const checkPWASupport = () => {
  return {
    serviceWorker: 'serviceWorker' in navigator,
    notifications: 'Notification' in window,
    installPrompt: 'BeforeInstallPromptEvent' in window,
    backgroundSync: 'serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype,
    pushNotifications: 'serviceWorker' in navigator && 'PushManager' in window
  };
};

// Сачувај податке локално (за офлајн рад)
export const saveDataLocally = (key: string, data: any): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('PWA: Грешка при чувању података:', error);
  }
};

// Учитај податке локално
export const loadDataLocally = (key: string): any => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('PWA: Грешка при учитавању података:', error);
    return null;
  }
};

// Провери интернет конекцију
export const isOnline = (): boolean => {
  return navigator.onLine;
};

// Слушај промене интернет конекције
export const addConnectionListener = (callback: (isOnline: boolean) => void): void => {
  window.addEventListener('online', () => callback(true));
  window.addEventListener('offline', () => callback(false));
};