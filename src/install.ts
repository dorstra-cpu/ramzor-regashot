import { useEffect, useState } from 'react';

// "Install the app" support.
// Chrome / Edge / Samsung Internet on Android fire `beforeinstallprompt` once, early,
// when the app can be installed. We keep that event so the settings button can show
// the system install dialog. Other browsers (iPhone, in-app browsers of WhatsApp,
// Instagram, Facebook...) never fire it, so the button shows steps instead.

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: InstallPromptEvent | null = null;
let installedNow = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // keep it for our button instead of the browser's mini-bar
    deferred = e as InstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    installedNow = true;
    notify();
  });
}

// True when the app is already running from the home screen icon.
export function isStandalone(): boolean {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export type Platform =
  | 'ios-safari' // iPhone / iPad, Safari
  | 'ios-other' // iPhone / iPad, Chrome / Firefox / Edge
  | 'ios-inapp' // iPhone, inside WhatsApp / Instagram / Facebook...
  | 'android-chrome'
  | 'android-samsung'
  | 'android-firefox'
  | 'android-inapp' // Android, inside WhatsApp / Instagram / Facebook...
  | 'android-other'
  | 'desktop';

export function detectPlatform(ua = navigator.userAgent): Platform {
  const iOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Telegram|TikTok|musical_ly|Snapchat|LinkedInApp|GSA\//i.test(ua);
  if (iOS) {
    if (inApp) return 'ios-inapp';
    if (/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)) return 'ios-other';
    // Other apps' built-in browsers on iPhone usually lack the word "Safari".
    if (!/Safari/i.test(ua)) return 'ios-inapp';
    return 'ios-safari';
  }
  if (/Android/i.test(ua)) {
    if (inApp || /; wv\)/.test(ua)) return 'android-inapp';
    if (/SamsungBrowser/i.test(ua)) return 'android-samsung';
    if (/Firefox/i.test(ua)) return 'android-firefox';
    if (/Chrome/i.test(ua)) return 'android-chrome';
    return 'android-other';
  }
  return 'desktop';
}

export function useInstall() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return {
    canPrompt: !!deferred,
    installed: installedNow || isStandalone(),
    // Shows the system install dialog. Resolves true if the user installed.
    prompt: async (): Promise<boolean> => {
      const ev = deferred;
      if (!ev) return false;
      deferred = null; // the event can be used only once
      notify();
      await ev.prompt();
      const { outcome } = await ev.userChoice;
      return outcome === 'accepted';
    },
  };
}
