import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const SESSION_KEY = 'app_ctm_session_user_id';

export const sessionStorage = {
  async getUserId(): Promise<string | null> {
    if (Platform.OS === 'web') {
      try {
        return typeof window !== 'undefined' ? window.localStorage.getItem(SESSION_KEY) : null;
      } catch {
        return null;
      }
    }
    return SecureStore.getItemAsync(SESSION_KEY);
  },

  async saveUserId(userId: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(SESSION_KEY, userId);
        }
      } catch {
        // ignore web storage quota/privacy errors
      }
      return;
    }
    await SecureStore.setItemAsync(SESSION_KEY, userId);
  },

  async clear(): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(SESSION_KEY);
        }
      } catch {
        // ignore web storage errors
      }
      return;
    }
    await SecureStore.deleteItemAsync(SESSION_KEY);
  },
};
