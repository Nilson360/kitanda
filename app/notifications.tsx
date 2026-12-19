import { useRouter } from 'expo-router';
import { Bell, Check, MapPin, Star } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, EmptyState, HeaderBar, RecipeListSkeleton } from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from '@/features/notifications/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import { formatNotificationTime, getNotificationDateGroup } from '@/lib/format';
import { colors, fonts } from '@/theme/tokens';

export default function NotificationsScreen() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { user, isGuest } = useSession();

  const notifQuery = useNotifications(user?.id);
  const unreadQuery = useUnreadNotificationCount(user?.id);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const items = notifQuery.data?.pages.flat() ?? [];
  const unreadCount = unreadQuery.data ?? 0;

  const subtitle = isGuest
    ? ''
    : unreadCount === 0
      ? t('notifications.allRead')
      : unreadCount === 1
        ? t('notifications.unreadSingle')
        : t('notifications.unreadCount', { count: unreadCount });

  const groups: { key: 'today' | 'thisWeek' | 'older'; title: string; rows: typeof items }[] = [
    { key: 'today', title: t('notifications.groupToday'), rows: [] },
    { key: 'thisWeek', title: t('notifications.groupThisWeek'), rows: [] },
    { key: 'older', title: t('notifications.groupOlder'), rows: [] },
  ];

  for (const item of items) {
    const g = getNotificationDateGroup(item.created_at);
    const target = groups.find((x) => x.key === g);
    if (target) target.rows.push(item);
  }

  const handleTapItem = (item: (typeof items)[number]) => {
    if (user && !item.read_at) {
      markRead.mutate({ userId: user.id, id: item.id });
    }
    const route =
      item.data && typeof item.data === 'object' && 'route' in item.data
        ? String((item.data as { route?: unknown }).route ?? '')
        : '';
    const cleaned = route.replace(/^kitanda:\/\//, '/');
    if (cleaned.startsWith('/recipe/')) {
      router.push(cleaned as `/recipe/${string}`);
    } else if (cleaned.startsWith('/regions')) {
      router.navigate('/(tabs)/regions');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HeaderBar
        title={t('notifications.title')}
        subtitle={subtitle}
        onBack={() => router.back()}
        backLabel={t('common.back')}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        {unreadCount > 0 && user ? (
          <View style={{ alignItems: 'flex-end', paddingHorizontal: 20, paddingTop: 8 }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => markAllRead.mutate({ userId: user.id })}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: colors.red }}>
                {t('notifications.markAllRead')}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {notifQuery.isLoading ? (
          <View style={{ padding: 20 }}>
            <RecipeListSkeleton count={4} />
          </View>
        ) : items.length === 0 ? (
          <View style={{ padding: 20, marginTop: 24 }}>
            <EmptyState
              icon={<Bell size={30} color={colors.red} strokeWidth={1.8} />}
              title={t('notifications.emptyTitle')}
              body={t('notifications.emptyBody')}
            />
          </View>
        ) : (
          groups
            .filter((g) => g.rows.length > 0)
            .map((group) => (
              <View key={group.key}>
                <Text
                  style={{
                    marginTop: 14,
                    marginHorizontal: 20,
                    marginBottom: 8,
                    fontFamily: fonts.bodyBold,
                    fontSize: 12,
                    letterSpacing: 0.6,
                    textTransform: 'uppercase',
                    color: colors.subtle,
                  }}
                >
                  {group.title}
                </Text>
                <View style={{ gap: 8, paddingHorizontal: 20 }}>
                  {group.rows.map((n) => {
                    const isUnread = !n.read_at;
                    const isGold = n.type === 'recipe_rated' || n.type === 'region_new_recipe';
                    const Icon =
                      n.type === 'recipe_rated'
                        ? Star
                        : n.type === 'region_new_recipe'
                          ? MapPin
                          : n.type === 'recipe_published'
                            ? Check
                            : Bell;

                    return (
                      <Pressable
                        key={n.id}
                        accessibilityRole="button"
                        onPress={() => handleTapItem(n)}
                        style={({ pressed }) => ({
                          flexDirection: 'row',
                          gap: 12,
                          padding: 14,
                          borderRadius: 18,
                          backgroundColor: pressed
                            ? colors.surfaceReadonly
                            : isUnread
                              ? colors.surface
                              : colors.bg,
                          borderWidth: 1,
                          borderColor: colors.line,
                        })}
                      >
                        <View
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 22,
                            backgroundColor: isGold ? colors.goldTint : colors.redTint,
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Icon
                            size={22}
                            color={isGold ? colors.goldIcon : colors.red}
                            strokeWidth={2}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontFamily: fonts.bodyBold,
                              fontSize: 15,
                              lineHeight: 20,
                              color: colors.ink,
                            }}
                          >
                            {n.title}
                          </Text>
                          <Text
                            style={{
                              marginTop: 3,
                              fontFamily: fonts.bodyRegular,
                              fontSize: 14,
                              lineHeight: 20,
                              color: colors.muted,
                            }}
                          >
                            {n.body}
                          </Text>
                          <Text
                            style={{
                              marginTop: 6,
                              fontFamily: fonts.bodyRegular,
                              fontSize: 12,
                              color: colors.muted,
                            }}
                          >
                            {formatNotificationTime(n.created_at, locale)}
                          </Text>
                        </View>
                        {isUnread ? (
                          <View
                            accessibilityLabel={t('notifications.unreadDot')}
                            style={{
                              width: 10,
                              height: 10,
                              marginTop: 6,
                              borderRadius: 5,
                              backgroundColor: colors.red,
                            }}
                          />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))
        )}

        {notifQuery.hasNextPage ? (
          <Button
            title={t('category.seeMore')}
            variant="secondary"
            size="sm"
            loading={notifQuery.isFetchingNextPage}
            onPress={() => notifQuery.fetchNextPage()}
            style={{ alignSelf: 'center', marginTop: 18 }}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}
