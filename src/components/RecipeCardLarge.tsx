import { Image } from 'expo-image';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { PotIcon } from './KitandaLogo';
import { Tag } from './Tag';
import { colors, fonts } from '@/theme/tokens';

export function RecipeCardLarge({
  title,
  meta,
  tag,
  imageUrl,
  onPress,
  accessibilityLabel,
}: {
  title: string;
  meta: string;
  tag?: string;
  imageUrl?: string | null;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      onPress={onPress}
      style={({ pressed }) => ({
        borderRadius: 22,
        overflow: 'hidden',
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        opacity: pressed ? 0.85 : 1,
        transform: [{ scale: pressed ? 0.99 : 1 }],
      })}
    >
      <View
        style={{
          width: '100%',
          height: 210,
          backgroundColor: colors.redTint,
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
          <View style={{ alignItems: 'center', gap: 8 }}>
            <PotIcon size={44} color={colors.red} strokeWidth={1.7} />
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.subtle }}>
              {title}
            </Text>
          </View>
        )}
      </View>
      <View style={{ padding: 14, paddingBottom: 16 }}>
        {tag ? <Tag label={tag} variant="gold" /> : null}
        <Text
          style={{
            marginTop: tag ? 8 : 0,
            fontFamily: fonts.displayBold,
            fontSize: 22,
            lineHeight: 26,
            color: colors.ink,
          }}
        >
          {title}
        </Text>
        <Text
          style={{
            marginTop: 6,
            fontFamily: fonts.bodyRegular,
            fontSize: 13,
            color: colors.subtle,
          }}
        >
          {meta}
        </Text>
      </View>
    </Pressable>
  );
}
