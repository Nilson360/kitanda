import { BlurView } from 'expo-blur';
import { Bookmark, Home, MapPin, Search, SlidersHorizontal } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '@/i18n/I18nProvider';
import { colors, fonts, shadows } from '@/theme/tokens';

export type TabKey = 'index' | 'search' | 'regions' | 'notebook' | 'settings';

export function TabBar({
  activeTab,
  onSelect,
}: {
  activeTab: TabKey;
  onSelect: (tab: TabKey) => void;
}) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  if (keyboardVisible) return null;

  const items: { key: TabKey; label: string; Icon: typeof Home; fillActive?: boolean }[] = [
    { key: 'index', label: t('tabs.home'), Icon: Home, fillActive: true },
    { key: 'search', label: t('tabs.search'), Icon: Search },
    { key: 'regions', label: t('tabs.regions'), Icon: MapPin },
    { key: 'notebook', label: t('tabs.notebook'), Icon: Bookmark, fillActive: true },
    { key: 'settings', label: t('tabs.settings'), Icon: SlidersHorizontal },
  ];

  const bottomOffset = Math.max(insets.bottom, 12) + 8;

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={t('tabs.navLabel')}
      style={[
        {
          position: 'absolute',
          left: 12,
          right: 12,
          bottom: bottomOffset,
          height: 68,
          borderRadius: 34,
          backgroundColor:
            Platform.OS === 'ios' ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.96)',
        },
        shadows.tabbar,
      ]}
    >
      <View
        style={{
          flex: 1,
          borderRadius: 34,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.line,
        }}
      >
        <BlurView intensity={45} tint="light" style={StyleSheet.absoluteFill} />
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor:
                Platform.OS === 'ios' ? colors.tabbarBg : 'rgba(255,255,255,0.94)',
            },
          ]}
        />
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            padding: 6,
            gap: 2,
          }}
        >
          {items.map(({ key, label, Icon, fillActive }) => {
            const active = key === activeTab;
            const tint = active ? colors.red : colors.muted;
            return (
              <Pressable
                key={key}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected: active }}
                onPress={() => onSelect(key)}
                style={{
                  flex: 1,
                  minWidth: 0,
                  borderRadius: 28,
                  backgroundColor: active ? colors.redTint : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                }}
              >
                <Icon
                  size={22}
                  color={tint}
                  strokeWidth={active ? 2.2 : 1.9}
                  fill={active && fillActive ? colors.red : 'none'}
                />
                <Text
                  style={{
                    fontFamily: active ? fonts.bodyBold : fonts.bodyMedium,
                    fontSize: 10.5,
                    color: tint,
                  }}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
