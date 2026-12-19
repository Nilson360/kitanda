import { Image } from 'expo-image';
import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { PotIcon } from './KitandaLogo';
import { colors, fonts } from '@/theme/tokens';

export function RecipeRow({
  title,
  meta,
  imageUrl,
  tint = 'red',
  rightElement,
  onPress,
  onLongPress,
  hideThumbnail = false,
  thumbSize = 52,
}: {
  title: string;
  meta: string;
  imageUrl?: string | null;
  tint?: 'red' | 'gold';
  rightElement?: React.ReactNode;
  onPress: () => void;
  onLongPress?: () => void;
  hideThumbnail?: boolean;
  thumbSize?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 64,
        padding: 10,
        paddingHorizontal: hideThumbnail ? 14 : 10,
        borderRadius: 16,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        opacity: pressed ? 0.78 : 1,
      })}
    >
      {!hideThumbnail ? (
        <View
          style={{
            width: thumbSize,
            height: thumbSize,
            borderRadius: 12,
            overflow: 'hidden',
            backgroundColor: tint === 'gold' ? colors.goldTint : colors.redTint,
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
            <PotIcon
              size={24}
              color={tint === 'gold' ? colors.goldIcon : colors.red}
              strokeWidth={1.8}
            />
          )}
        </View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{
            fontFamily: fonts.bodySemiBold,
            fontSize: 16,
            lineHeight: 20,
            color: colors.ink,
          }}
          numberOfLines={2}
        >
          {title}
        </Text>
        <Text
          style={{
            marginTop: 2,
            fontFamily: fonts.bodyRegular,
            fontSize: 13,
            color: colors.subtle,
          }}
          numberOfLines={2}
        >
          {meta}
        </Text>
      </View>
      {rightElement ?? <ChevronRight size={20} color={colors.red} strokeWidth={2} />}
    </Pressable>
  );
}
