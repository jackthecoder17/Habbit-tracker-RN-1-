import { setNotificationHandler } from 'expo-notifications';
import { useEffect } from 'react';
import { Platform } from 'react-native';

/**
 * Shows banners / list entries when a notification arrives while the app is foregrounded.
 */
export function NotificationsInit() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  }, []);
  return null;
}
