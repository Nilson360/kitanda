import { Image } from 'expo-image';
import React from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { PotIcon } from './KitandaLogo';
import { colors, fonts } from '@/theme/tokens';

export function RecipeTile({
  title,
  meta,
  imageUrl,
  height = 150,
  tint = 'red',
  framed = false,
  onPress,
  style,
}: {
  title: string;
  meta?: string;
  imageUrl?: string | null;
  height?: number;
  tint?: 'red' | 'gold';
  framed?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = tint === 'gold' ? colors.goldTint : colors.redTint;
  const iconColor = tint === 'gold' ? colors.goldIcon : colors.red;

  const content = (
    <>
      <View
        style={{
          width: '100%',
          height,
          borderRadius: framed ? 0 : 18,
          overflow: 'hidden',
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            cachePolicy="memory-disk"
            accessibilityLabel={title}
          />
        ) : (
          <PotIcon size={30} color={iconColor} strokeWidth={1.8} />
        )}
      </View>
      <View style={framed ? { padding: 10, paddingHorizontal: 12 } : { marginTop: 8 }}>
        <Text
          style={{
            fontFamily: fonts.bodyBold,
            fontSize: framed ? 14 : 15,
            lineHeight: 19,
            color: colors.ink,
          }}
          numberOfLines={2}
        >
          {title}
        </Text>
        {meta ? (
          <Text
            style={{
              marginTop: 2,
              fontFamily: fonts.bodyRegular,
              fontSize: 12,
              color: colors.muted,
            }}
            numberOfLines={1}
          >
            {meta}
          </Text>
        ) : null}
      </View>
    </>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [
        framed
          ? {
              borderRadius: 18,
              overflow: 'hidden',
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.line,
            }
          : undefined,
        { opacity: pressed ? 0.78 : 1 },
        style,
      ]}
    >
      {content}
    </Pressable>
  );
}
