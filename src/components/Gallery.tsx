import { Image } from 'expo-image';
import { ChevronLeft, Images, Share2, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '@/i18n/I18nProvider';
import { colors, fonts } from '@/theme/tokens';
import { IconButton } from './IconButton';
import { PotIcon } from './KitandaLogo';

export interface GalleryPhoto {
  id: string;
  url: string;
  caption?: string | null;
}

export function Gallery({
  photos,
  title,
  onBack,
  onShare,
}: {
  photos: GalleryPhoto[];
  title: string;
  onBack: () => void;
  onShare: () => void;
}) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
    if (idx !== activeIndex && idx >= 0 && idx < photos.length) {
      setActiveIndex(idx);
    }
  };

  return (
    <View style={{ position: 'relative', height: 340, backgroundColor: colors.redTint }}>
      {photos.length > 0 ? (
        <FlatList
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          data={photos}
          keyExtractor={(item) => item.id}
          onMomentumScrollEnd={handleScroll}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setFullscreen(true)}
              style={{ width: screenWidth, height: 340 }}
            >
              <Image
                source={{ uri: item.url }}
                style={{ width: screenWidth, height: 340 }}
                contentFit="cover"
                cachePolicy="memory-disk"
                accessibilityLabel={item.caption ?? title}
              />
            </Pressable>
          )}
        />
      ) : (
        <View
          style={{
            flex: 1,
            backgroundColor: colors.redTint,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          <PotIcon size={58} color={colors.red} strokeWidth={1.6} />
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.subtle }}>
            {t('recipe.noPhotoLabel')}
          </Text>
        </View>
      )}

      <View
        style={{
          position: 'absolute',
          top: insets.top + 8,
          left: 16,
          right: 16,
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <IconButton
          variant="onPhoto"
          accessibilityLabel={t('common.back')}
          onPress={onBack}
          icon={<ChevronLeft size={20} color={colors.ink} strokeWidth={2.2} />}
        />
        <IconButton
          variant="onPhoto"
          accessibilityLabel={t('common.share')}
          onPress={onShare}
          icon={<Share2 size={20} color={colors.ink} strokeWidth={2} />}
        />
      </View>

      {photos.length > 0 ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 38,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {photos.map((p, idx) => (
              <View
                key={p.id}
                style={{
                  width: idx === activeIndex ? 18 : 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor:
                    idx === activeIndex ? colors.surface : 'rgba(255,255,255,0.65)',
                }}
              />
            ))}
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.92)',
            }}
          >
            <Images size={14} color={colors.ink} strokeWidth={2} />
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.ink }}>
              {photos.length === 1
                ? t('recipe.galleryPillSingle')
                : t('recipe.galleryPill', { count: photos.length })}
            </Text>
          </View>
        </View>
      ) : null}

      <Modal visible={fullscreen} animationType="fade" onRequestClose={() => setFullscreen(false)}>
        <View style={{ flex: 1, backgroundColor: colors.bg }}>
          <View
            style={{
              position: 'absolute',
              top: insets.top + 10,
              right: 16,
              zIndex: 10,
            }}
          >
            <IconButton
              variant="surface"
              accessibilityLabel={t('common.close')}
              onPress={() => setFullscreen(false)}
              icon={<X size={20} color={colors.ink} strokeWidth={2.2} />}
            />
          </View>
          <ScrollView
            maximumZoomScale={3}
            minimumZoomScale={1}
            contentContainerStyle={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
          >
            {photos[activeIndex] ? (
              <Image
                source={{ uri: photos[activeIndex].url }}
                style={{ width: screenWidth, height: screenHeight * 0.8 }}
                contentFit="contain"
                cachePolicy="memory-disk"
                accessibilityLabel={photos[activeIndex].caption ?? title}
              />
            ) : null}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
