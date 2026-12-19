import { BlurView } from 'expo-blur';
import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, shadows } from '@/theme/tokens';

export function Sheet({
  visible,
  onClose,
  title,
  children,
  maxHeightPct = 85,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxHeightPct?: number;
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, justifyContent: 'flex-end' }}
      >
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close sheet"
          style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
        >
          <BlurView
            intensity={18}
            tint="light"
            style={{ flex: 1, backgroundColor: colors.scrim }}
          />
        </Pressable>

        <View
          accessibilityViewIsModal
          style={[
            {
              backgroundColor: colors.surface,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              paddingTop: 12,
              paddingHorizontal: 24,
              paddingBottom: Math.max(insets.bottom, 20) + 12,
              maxHeight: `${maxHeightPct}%`,
            },
            shadows.sheet,
          ]}
        >
          <View
            style={{
              width: 40,
              height: 5,
              borderRadius: 3,
              backgroundColor: colors.lineStrong,
              alignSelf: 'center',
              marginBottom: 16,
            }}
          />
          {title ? (
            <Text
              style={{
                fontFamily: fonts.displayExtraBold,
                fontSize: 22,
                color: colors.ink,
                marginBottom: 12,
              }}
            >
              {title}
            </Text>
          ) : null}
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
