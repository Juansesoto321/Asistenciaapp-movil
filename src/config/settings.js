import AsyncStorage from '@react-native-async-storage/async-storage';
import { config } from './config';

const KEY = 'asistenciaapp.ajustes';
let current = { dataMode: config.dataMode, apiUrl: config.apiUrl };

export const getSettings = () => current;

export async function loadSettings() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) current = { ...current, ...JSON.parse(raw) };
  } catch {
    /* sin ajustes guardados: se usan los valores por defecto */
  }
  return current;
}

export async function saveSettings(partial) {
  current = { ...current, ...partial };
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* el ajuste sigue vigente en memoria durante la sesión */
  }
  return current;
}

export const usingMock = () => current.dataMode === 'mock';
