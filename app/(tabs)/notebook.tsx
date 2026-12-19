import { useRouter } from 'expo-router';
import {
  Bookmark,
  ChevronRight,
  MessageCircle,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button,
  Checkbox,
  Chip,
  EmptyState,
  IconButton,
  PotIcon,
  RecipeListSkeleton,
  RecipeRow,
  Segmented,
  Sheet,
  SheetOptionRow,
  Tag,
  TextField,
} from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import {
  useClearCheckedItems,
  useCreateFolder,
  useDeleteShoppingList,
  useFolders,
  useMoveSavedToFolder,
  useMyRecipes,
  useSavedRecipes,
  useShoppingLists,
  useToggleSaveRecipe,
  useToggleShoppingItem,
} from '@/features/notebook/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import {
  formatDuration,
  formatServings,
  formatShoppingListMessage,
  getStoragePublicUrl,
} from '@/lib/format';
import { SUPABASE_URL } from '@/lib/supabase';
import { useToastStore } from '@/stores/toastStore';
import { colors, fonts } from '@/theme/tokens';

type NotebookTab = 'guardadas' | 'lista' | 'minhas';

export default function NotebookScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t, locale, mealLabel, difficultyLabel, recipeStatusLabel } = useTranslation();
  const { user, profile, isGuest } = useSession();
  const showToast = useToastStore((s) => s.showToast);

  const [tab, setTab] = useState<NotebookTab>('guardadas');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [moveRecipeId, setMoveRecipeId] = useState<string | null>(null);

  const foldersQuery = useFolders(user?.id);
  const savedQuery = useSavedRecipes(user?.id);
  const shoppingQuery = useShoppingLists(user?.id);
  const myRecipesQuery = useMyRecipes(user?.id);

  const createFolder = useCreateFolder();
  const toggleSave = useToggleSaveRecipe();
  const moveToFolder = useMoveSavedToFolder();
  const toggleShoppingItem = useToggleShoppingItem();
  const clearChecked = useClearCheckedItems();
  const deleteList = useDeleteShoppingList();

  if (isGuest) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: insets.top + 8,
            paddingHorizontal: 20,
            paddingBottom: 120,
          }}
        >
          <Text
            accessibilityRole="header"
            style={{
              fontFamily: fonts.displayBold,
              fontSize: 30,
              letterSpacing: -0.6,
              color: colors.ink,
              paddingTop: 4,
              marginBottom: 24,
            }}
          >
            {t('notebook.title')}
          </Text>
          <EmptyState
            tone="gold"
            icon={<Bookmark size={32} color={colors.red} strokeWidth={1.8} />}
            title={t('notebook.guestTitle')}
            body={t('notebook.guestBody')}
            actionTitle={t('notebook.guestCta')}
            onAction={() => router.push('/(auth)/welcome?modal=1')}
          />
        </ScrollView>
      </View>
    );
  }

  const savedItems = (savedQuery.data ?? []).filter((entry) =>
    selectedFolderId ? entry.folder_id === selectedFolderId : true,
  );
  const folders = foldersQuery.data ?? [];
  const shoppingLists = shoppingQuery.data ?? [];
  const myRecipes = myRecipesQuery.data ?? [];

  const handleUnsave = (recipeId: string) => {
    if (!user) return;
    toggleSave.mutate({ userId: user.id, recipeId, currentlySaved: true });
    showToast({
      message: t('notebook.removedFromSaved'),
      variant: 'info',
      durationMs: 5000,
      actionLabel: t('common.undo'),
      onAction: () => {
        toggleSave.mutate({ userId: user.id, recipeId, currentlySaved: false });
      },
    });
  };

  const handleCreateFolder = async () => {
    if (!user || !newFolderName.trim()) return;
    try {
      await createFolder.mutateAsync({ userId: user.id, name: newFolderName });
      setNewFolderName('');
      setNewFolderOpen(false);
    } catch {
      showToast({ message: t('common.errorGeneric'), variant: 'error' });
    }
  };

  const handleShareList = async (
    title: string,
    servings: number | null,
    items: { label: string; quantity_text: string | null }[],
  ) => {
    const msg = formatShoppingListMessage(title, servings, items, locale);
    try {
      await Share.share({ message: msg });
    } catch {
      // ignore cancel
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 20,
          paddingBottom: 120,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 4,
            paddingBottom: 14,
          }}
        >
          <Text
            accessibilityRole="header"
            style={{
              fontFamily: fonts.displayBold,
              fontSize: 30,
              letterSpacing: -0.6,
              color: colors.ink,
            }}
          >
            {t('notebook.title')}
          </Text>
          <IconButton
            variant="primary"
            accessibilityLabel={t('notebook.publishLabel')}
            onPress={() => router.push('/publish')}
            icon={<Plus size={22} color={colors.surface} strokeWidth={2.4} />}
          />
        </View>

        <Segmented<NotebookTab>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'guardadas', label: t('notebook.tabSaved') },
            { value: 'lista', label: t('notebook.tabShopping') },
            { value: 'minhas', label: t('notebook.tabMine') },
          ]}
        />

        {/* GUARDADAS */}
        {tab === 'guardadas' ? (
          <View style={{ marginTop: 18 }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -20 }}
              contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
            >
              <Chip
                size="sm"
                label={t('common.all')}
                selected={selectedFolderId === null}
                onPress={() => setSelectedFolderId(null)}
              />
              {folders.map((folder) => (
                <Chip
                  key={folder.id}
                  size="sm"
                  label={folder.name}
                  selected={selectedFolderId === folder.id}
                  onPress={() => setSelectedFolderId(folder.id)}
                />
              ))}
              <Chip
                size="sm"
                variant="dashed"
                label={t('notebook.newFolder')}
                onPress={() => setNewFolderOpen(true)}
              />
            </ScrollView>

            <View style={{ marginTop: 16 }}>
              {savedQuery.isLoading ? (
                <RecipeListSkeleton count={4} />
              ) : savedItems.length === 0 ? (
                <EmptyState
                  icon={<Bookmark size={28} color={colors.red} strokeWidth={1.8} />}
                  title={t('notebook.emptySavedTitle')}
                  body={t('notebook.emptySavedBody')}
                  actionTitle={t('notebook.exploreRecipes')}
                  onAction={() => router.navigate('/(tabs)')}
                />
              ) : (
                <View style={{ gap: 10 }}>
                  {savedItems.map((entry, idx) => {
                    const r = entry.recipe;
                    if (!r) return null;
                    const cover = r.recipe_photos
                      ?.filter((p) => p.kind === 'gallery')
                      .sort((a, b) => a.position - b.position)[0]?.storage_path;
                    const mealId = r.recipe_meal_types?.[0]?.meal_type_id;
                    const meta = [
                      mealId ? mealLabel(mealId, true) : null,
                      r.total_minutes ? formatDuration(r.total_minutes, locale) : null,
                      difficultyLabel(r.difficulty),
                    ]
                      .filter(Boolean)
                      .join(' · ');

                    return (
                      <RecipeRow
                        key={r.id}
                        title={r.title}
                        meta={meta}
                        tint={idx % 2 === 0 ? 'red' : 'gold'}
                        thumbSize={68}
                        imageUrl={getStoragePublicUrl(SUPABASE_URL, 'recipe-photos', cover, {
                          width: 240,
                          quality: 75,
                        })}
                        onPress={() => router.push(`/recipe/${r.slug}`)}
                        onLongPress={() => setMoveRecipeId(r.id)}
                        rightElement={
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={t('recipe.savedLabel')}
                            hitSlop={10}
                            onPress={() => handleUnsave(r.id)}
                            style={{
                              width: 44,
                              height: 44,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Bookmark
                              size={20}
                              color={colors.red}
                              fill={colors.red}
                              strokeWidth={2}
                            />
                          </Pressable>
                        }
                      />
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        ) : null}

        {/* COMPRAS */}
        {tab === 'lista' ? (
          <View style={{ marginTop: 18, gap: 14 }}>
            {shoppingQuery.isLoading ? (
              <RecipeListSkeleton count={3} />
            ) : shoppingLists.length === 0 ? (
              <EmptyState
                icon={<PotIcon size={30} color={colors.red} strokeWidth={1.8} />}
                title={t('notebook.emptyShoppingTitle')}
                body={t('notebook.emptyShoppingBody')}
                actionTitle={t('notebook.exploreRecipes')}
                onAction={() => router.navigate('/(tabs)')}
              />
            ) : (
              shoppingLists.map((list) => {
                const items = list.shopping_list_items ?? [];
                const checkedCount = items.filter((i) => i.checked).length;
                return (
                  <View key={list.id}>
                    <View
                      style={{
                        padding: 16,
                        borderRadius: 20,
                        backgroundColor: colors.surface,
                        borderWidth: 1,
                        borderColor: colors.line,
                      }}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                          gap: 8,
                        }}
                      >
                        <Text
                          style={{
                            flex: 1,
                            fontFamily: fonts.bodyBold,
                            fontSize: 16,
                            color: colors.ink,
                          }}
                        >
                          {list.title}
                        </Text>
                        {list.servings ? (
                          <Text
                            style={{
                              fontFamily: fonts.bodyRegular,
                              fontSize: 13,
                              color: colors.subtle,
                            }}
                          >
                            {formatServings(list.servings, locale)}
                          </Text>
                        ) : null}
                      </View>
                      <Text
                        style={{
                          marginTop: 4,
                          fontFamily: fonts.bodyRegular,
                          fontSize: 13,
                          color: colors.subtle,
                        }}
                      >
                        {t('notebook.shoppingProgress', {
                          checked: checkedCount,
                          total: items.length,
                        })}
                      </Text>

                      <View style={{ marginTop: 10 }}>
                        {items.map((item) => {
                          const display = item.quantity_text
                            ? `${item.label} · ${item.quantity_text}`
                            : item.label;
                          return (
                            <Pressable
                              key={item.id}
                              accessibilityRole="checkbox"
                              accessibilityState={{ checked: item.checked }}
                              onPress={() =>
                                toggleShoppingItem.mutate({
                                  userId: user!.id,
                                  itemId: item.id,
                                  checked: !item.checked,
                                })
                              }
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 12,
                                minHeight: 48,
                                borderTopWidth: 1,
                                borderTopColor: colors.divider,
                              }}
                            >
                              <Checkbox
                                checked={item.checked}
                                onToggle={() =>
                                  toggleShoppingItem.mutate({
                                    userId: user!.id,
                                    itemId: item.id,
                                    checked: !item.checked,
                                  })
                                }
                              />
                              <Text
                                style={{
                                  flex: 1,
                                  fontFamily: fonts.bodyRegular,
                                  fontSize: 15,
                                  color: item.checked ? colors.subtle : colors.ink,
                                  textDecorationLine: item.checked ? 'line-through' : 'none',
                                }}
                              >
                                {display}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          marginTop: 12,
                          paddingTop: 10,
                          borderTopWidth: 1,
                          borderTopColor: colors.divider,
                        }}
                      >
                        <Pressable
                          accessibilityRole="button"
                          disabled={checkedCount === 0}
                          onPress={() =>
                            clearChecked.mutate({ userId: user!.id, listId: list.id })
                          }
                          style={{
                            minHeight: 40,
                            justifyContent: 'center',
                            opacity: checkedCount === 0 ? 0.45 : 1,
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: fonts.bodySemiBold,
                              fontSize: 13,
                              color: colors.subtle,
                            }}
                          >
                            {t('notebook.clearChecked')}
                          </Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() =>
                            Alert.alert(
                              t('notebook.deleteListConfirmTitle'),
                              t('notebook.deleteListConfirmBody', { title: list.title }),
                              [
                                { text: t('common.cancel'), style: 'cancel' },
                                {
                                  text: t('common.delete'),
                                  style: 'destructive',
                                  onPress: () =>
                                    deleteList.mutate({ userId: user!.id, listId: list.id }),
                                },
                              ],
                            )
                          }
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 4,
                            minHeight: 40,
                          }}
                        >
                          <Trash2 size={15} color={colors.danger} strokeWidth={2} />
                          <Text
                            style={{
                              fontFamily: fonts.bodySemiBold,
                              fontSize: 13,
                              color: colors.danger,
                            }}
                          >
                            {t('notebook.deleteList')}
                          </Text>
                        </Pressable>
                      </View>
                    </View>

                    <Button
                      title={t('notebook.sendListByMessage')}
                      fullWidth
                      icon={
                        <MessageCircle size={18} color={colors.surface} strokeWidth={2} />
                      }
                      onPress={() =>
                        handleShareList(list.title, list.servings, items)
                      }
                      style={{ marginTop: 10 }}
                    />
                  </View>
                );
              })
            )}
          </View>
        ) : null}

        {/* AS MINHAS */}
        {tab === 'minhas' ? (
          <View style={{ marginTop: 18, gap: 14 }}>
            {myRecipesQuery.isLoading ? (
              <RecipeListSkeleton count={3} />
            ) : myRecipes.length === 0 ? (
              <EmptyState
                tone="gold"
                icon={<PotIcon size={30} color={colors.red} strokeWidth={1.9} />}
                title={t('notebook.mineEmptyTitle')}
                body={t('notebook.mineEmptyBody')}
                actionTitle={t('notebook.mineEmptyCta')}
                onAction={() => router.push('/publish')}
              />
            ) : (
              <View style={{ gap: 10 }}>
                {myRecipes.map((rec) => {
                  const canEdit = rec.status === 'draft' || rec.status === 'rejected';
                  const tagVariant =
                    rec.status === 'published'
                      ? 'gold'
                      : rec.status === 'rejected'
                        ? 'red'
                        : 'red';
                  return (
                    <Pressable
                      key={rec.id}
                      accessibilityRole="button"
                      onPress={() => {
                        if (rec.status === 'published') {
                          router.push(`/recipe/${rec.slug}`);
                        } else if (canEdit) {
                          router.push({ pathname: '/publish', params: { recipeId: rec.id } });
                        }
                      }}
                      style={{
                        padding: 14,
                        borderRadius: 18,
                        backgroundColor: colors.surface,
                        borderWidth: 1,
                        borderColor: colors.line,
                        gap: 8,
                      }}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                        }}
                      >
                        <Text
                          style={{
                            flex: 1,
                            fontFamily: fonts.bodyBold,
                            fontSize: 16,
                            color: colors.ink,
                          }}
                        >
                          {rec.title}
                        </Text>
                        <Tag label={recipeStatusLabel(rec.status)} variant={tagVariant} />
                        {rec.status === 'published' || canEdit ? (
                          <ChevronRight size={18} color={colors.red} strokeWidth={2} />
                        ) : null}
                      </View>
                      {rec.review_note ? (
                        <Text
                          style={{
                            fontFamily: fonts.bodyRegular,
                            fontSize: 13,
                            color: colors.redDeep,
                          }}
                        >
                          {t('notebook.reviewNotePrefix', { note: rec.review_note })}
                        </Text>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            )}

            {profile?.kitchen_profile !== 'profissional' ? (
              <View
                style={{
                  padding: 14,
                  paddingHorizontal: 16,
                  borderRadius: 16,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.line,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: colors.redTint,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sparkles size={20} color={colors.red} strokeWidth={2} />
                </View>
                <Text
                  style={{
                    flex: 1,
                    fontFamily: fonts.bodyRegular,
                    fontSize: 14,
                    lineHeight: 20,
                    color: colors.muted,
                  }}
                >
                  {t('notebook.proHint')}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      {/* New Folder Sheet */}
      <Sheet
        visible={newFolderOpen}
        onClose={() => setNewFolderOpen(false)}
        title={t('notebook.newFolderTitle')}
      >
        <View style={{ gap: 14 }}>
          <TextField
            value={newFolderName}
            onChangeText={setNewFolderName}
            placeholder={t('notebook.newFolderPlaceholder')}
            maxLength={40}
          />
          <Button
            title={t('notebook.createFolder')}
            loading={createFolder.isPending}
            disabled={!newFolderName.trim()}
            onPress={handleCreateFolder}
            fullWidth
          />
        </View>
      </Sheet>

      {/* Move to Folder Sheet */}
      <Sheet
        visible={moveRecipeId !== null}
        onClose={() => setMoveRecipeId(null)}
        title={t('notebook.moveToFolderTitle')}
      >
        <View style={{ gap: 8 }}>
          {(() => {
            const activeFolderId =
              (savedQuery.data ?? []).find((entry) => entry.recipe?.id === moveRecipeId)
                ?.folder_id ?? null;
            return (
              <>
                <SheetOptionRow
                  title={t('notebook.noFolder')}
                  selected={activeFolderId === null}
                  onPress={() => {
                    if (user && moveRecipeId) {
                      moveToFolder.mutate({
                        userId: user.id,
                        recipeId: moveRecipeId,
                        folderId: null,
                      });
                    }
                    setMoveRecipeId(null);
                  }}
                />
                {folders.map((folder) => (
                  <SheetOptionRow
                    key={folder.id}
                    title={folder.name}
                    selected={activeFolderId === folder.id}
                    onPress={() => {
                      if (user && moveRecipeId) {
                        moveToFolder.mutate({
                          userId: user.id,
                          recipeId: moveRecipeId,
                          folderId: folder.id,
                        });
                        showToast({
                          message: t('notebook.movedToFolder', { folder: folder.name }),
                          variant: 'info',
                        });
                      }
                      setMoveRecipeId(null);
                    }}
                  />
                ))}
              </>
            );
          })()}
        </View>
      </Sheet>
    </View>
  );
}
