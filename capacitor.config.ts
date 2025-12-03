import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.c3731ad12c21485f9096a643ab75a2c4',
  appName: 'LoveBites',
  webDir: 'dist',
  server: {
    url: 'https://c3731ad1-2c21-485f-9096-a643ab75a2c4.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#0a0a0f',
      showSpinner: false
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#0a0a0f'
    }
  }
};

export default config;
