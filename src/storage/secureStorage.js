import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

// RNFM-05: en Android/iOS la sesión (token JWT) se guarda en Expo SecureStore
// (Keychain / Keystore). En web (solo desarrollo y pruebas) SecureStore no
// existe, por lo que se usa el almacenamiento del navegador.
const isWeb = Platform.OS === 'web';

export const secureStorage = {
  async set(key, value) {
    if (isWeb) return AsyncStorage.setItem(key, value);
    return SecureStore.setItemAsync(key, value);
  },
  async get(key) {
    if (isWeb) return AsyncStorage.getItem(key);
    return SecureStore.getItemAsync(key);
  },
  async remove(key) {
    if (isWeb) return AsyncStorage.removeItem(key);
    return SecureStore.deleteItemAsync(key);
  },
};
