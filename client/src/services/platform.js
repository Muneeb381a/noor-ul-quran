import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { App } from '@capacitor/app';

export const isNative = Capacitor.isNativePlatform();

// The status bar icons must stay readable on the app's own theme
export function setSystemBars(theme) {
  if (isNative) SystemBars.setStyle({ style: theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
}

// Android back button: go back a page, and leave the app from the first one
if (isNative) {
  App.addListener('backButton', ({ canGoBack }) => (canGoBack ? window.history.back() : App.minimizeApp()));
}
