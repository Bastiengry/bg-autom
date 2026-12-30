import { Platform } from 'react-native';
import * as Application from 'expo-application';
import Constants from 'expo-constants';

export interface AppInfo {
  version: string;
  /** Numéro de build natif ; null sur le web. */
  build: string | null;
  sdk: string;
  reactNative: string;
  platform: string;
}

/**
 * La version vient du bundle JavaScript (app.json) : après une mise à jour OTA, elle peut être
 * plus récente que celle du paquet installé. Le numéro de build, lui, vient du paquet.
 */
export function appInfo(): AppInfo {
  const rn = Platform.constants?.reactNativeVersion;
  const names: Record<string, string> = { android: 'Android', ios: 'iOS', web: 'Web' };
  const os = names[Platform.OS] ?? Platform.OS;
  return {
    version: Constants.expoConfig?.version ?? Application.nativeApplicationVersion ?? 'inconnue',
    build: Application.nativeBuildVersion,
    sdk: Constants.expoConfig?.sdkVersion ?? 'inconnu',
    reactNative: rn ? `${rn.major}.${rn.minor}.${rn.patch}` : 'inconnu',
    platform: Platform.OS === 'web' ? os : `${os} ${Platform.Version}`,
  };
}
