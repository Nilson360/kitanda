import fs from 'node:fs';
import path from 'node:path';
import type { ConfigContext, ExpoConfig } from 'expo/config';

const domain = process.env.EXPO_PUBLIC_APP_DOMAIN || 'kitanda.ao';
const iosGoogleServicesPath = process.env.GOOGLE_SERVICES_PLIST ?? './GoogleService-Info.plist';
const androidGoogleServicesPath = process.env.GOOGLE_SERVICES_JSON ?? './google-services.json';
const hasIosGoogleServices = fs.existsSync(path.resolve(__dirname, iosGoogleServicesPath));
const hasAndroidGoogleServices = fs.existsSync(path.resolve(__dirname, androidGoogleServicesPath));
const hasGoogleIosScheme = Boolean(process.env.GOOGLE_IOS_URL_SCHEME);

export default ({ config }: ConfigContext): ExpoConfig => {
  const plugins: ExpoConfig['plugins'] = [
    'expo-router',
    'expo-font',
    'expo-secure-store',
    'expo-apple-authentication',
    'expo-localization',
    'expo-web-browser',
    [
      'expo-splash-screen',
      {
        image: './assets/splash.png',
        resizeMode: 'contain',
        backgroundColor: '#CC092F',
      },
    ],
    [
      'expo-build-properties',
      {
        ios: {
          useFrameworks: 'static',
        },
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          'A Kitanda usa as suas fotos para mostrar os pratos que cozinhou e as receitas que publica.',
        cameraPermission: 'A Kitanda usa a câmara para fotografar os pratos que cozinhou.',
      },
    ],
  ];

  if (hasGoogleIosScheme) {
    plugins.push([
      '@react-native-google-signin/google-signin',
      { iosUrlScheme: process.env.GOOGLE_IOS_URL_SCHEME },
    ]);
  }

  if (hasIosGoogleServices || hasAndroidGoogleServices) {
    plugins.push('@react-native-firebase/app');
    plugins.push([
      '@react-native-firebase/messaging',
      {
        android: {
          notificationIcon: './assets/notification-icon.png',
          notificationColor: '#CC092F',
        },
      },
    ]);
  }

  return {
    ...config,
    name: 'Kitanda',
    slug: 'kitanda',
    scheme: 'kitanda',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    ios: {
      bundleIdentifier: 'ao.kitanda.app',
      supportsTablet: false,
      usesAppleSignIn: true,
      ...(hasIosGoogleServices ? { googleServicesFile: iosGoogleServicesPath } : {}),
      associatedDomains: [`applinks:${domain}`],
      infoPlist: {
        NSPhotoLibraryUsageDescription:
          'A Kitanda usa as suas fotos para mostrar os pratos que cozinhou e as receitas que publica.',
        NSCameraUsageDescription: 'A Kitanda usa a câmara para fotografar os pratos que cozinhou.',
        UIBackgroundModes: ['remote-notification'],
      },
    },
    android: {
      package: 'ao.kitanda.app',
      ...(hasAndroidGoogleServices ? { googleServicesFile: androidGoogleServicesPath } : {}),
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#CC092F',
      },
      permissions: ['POST_NOTIFICATIONS'],
      intentFilters: [
        {
          action: 'VIEW',
          autoVerify: true,
          data: [{ scheme: 'https', host: domain, pathPrefix: '/r' }],
          category: ['BROWSABLE', 'DEFAULT'],
        },
      ],
    },
    plugins,
    experiments: {
      typedRoutes: true,
    },
    extra: {
      eas: {
        projectId: process.env.EAS_PROJECT_ID || undefined,
      },
    },
  };
};
