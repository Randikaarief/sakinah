import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.sakinah.ibadah',
  appName: 'Sakinah',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_sakinah',
      iconColor: '#0F5C4D',
    },
  },
};

export default config;
