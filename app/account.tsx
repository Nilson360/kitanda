import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { ChevronRight, User } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import {
  AppleLogo,
  Button,
  GoogleLogo,
  HeaderBar,
  Sheet,
  Tag,
  TextField,
} from '@/components';
import { useUpdateProfile, useUploadAvatar } from '@/features/account/queries';
import { useSession } from '@/features/auth/SessionProvider';
import { useTranslation } from '@/i18n/I18nProvider';
import { getStoragePublicUrl } from '@/lib/format';
import { SUPABASE_URL } from '@/lib/supabase';
import { usePrefsStore } from '@/stores/prefsStore';
import { useToastStore } from '@/stores/toastStore';
import { colors, fonts } from '@/theme/tokens';

export default function AccountScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { user, profile, refreshProfile, signOut, deleteAccount } = useSession();
  const showToast = useToastStore((s) => s.showToast);

  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();

  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [businessName, setBusinessName] = useState(profile?.business_name ?? '');
  const [deleteSheetOpen, setDeleteSheetOpen] = useState(false);
  const [confirmWord, setConfirmWord] = useState('');
  const [deleting, setDeleting] = useState(false);

  const isPro = profile?.kitchen_profile === 'profissional';
  const avatarUrl = getStoragePublicUrl(SUPABASE_URL, 'avatars', profile?.avatar_path, {
    width: 240,
    quality: 85,
  });

  const identities = user?.identities ?? [];
  const hasEmail = identities.some((i) => i.provider === 'email');
  const hasApple = identities.some((i) => i.provider === 'apple');
  const hasGoogle = identities.some((i) => i.provider === 'google');

  const deleteKeyword = t('account.deleteKeyword');
  const canConfirmDelete = confirmWord.trim().toUpperCase() === deleteKeyword.toUpperCase();

  const handlePickAvatar = async () => {
    if (!user) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (res.canceled || !res.assets?.[0]?.uri) return;
    try {
      await uploadAvatar.mutateAsync({ userId: user.id, uri: res.assets[0].uri });
      await refreshProfile();
      showToast({ message: t('account.photoUpdated'), variant: 'info' });
    } catch {
      showToast({ message: t('common.errorGeneric'), variant: 'error' });
    }
  };

  const handleSave = async () => {
    if (!user) return;
    try {
      await updateProfile.mutateAsync({
        userId: user.id,
        patch: {
          display_name: displayName.trim() || null,
          business_name: isPro ? businessName.trim() || null : profile?.business_name ?? null,
        },
      });
      await refreshProfile();
      showToast({ message: t('account.changesSaved'), variant: 'info' });
    } catch {
      showToast({ message: t('common.errorGeneric'), variant: 'error' });
    }
  };

  const returnToWelcome = () => {
    usePrefsStore.getState().setHasSeenWelcome(false);
    if (router.canGoBack()) {
      router.dismissAll();
    }
    router.replace('/(tabs)');
  };

  const handleSignOut = async () => {
    await signOut();
    returnToWelcome();
  };

  const handleDeleteAccount = async () => {
    if (!canConfirmDelete) return;
    setDeleting(true);
    try {
      await deleteAccount();
      setDeleteSheetOpen(false);
      Alert.alert(t('account.deletedTitle'), t('account.deletedBody'), [
        { text: t('common.continue'), onPress: returnToWelcome },
      ]);
    } catch {
      showToast({ message: t('common.errorGeneric'), variant: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HeaderBar
        title={t('account.title')}
        subtitle={t('account.subtitle')}
        onBack={() => router.back()}
        backLabel={t('common.back')}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        {/* Avatar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 16,
            paddingHorizontal: 20,
            paddingTop: 20,
          }}
        >
          <View
            style={{
              width: 84,
              height: 84,
              borderRadius: 42,
              backgroundColor: colors.redTint,
              overflow: 'hidden',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                style={{ width: 84, height: 84 }}
                contentFit="cover"
                accessibilityLabel={profile?.display_name ?? t('account.title')}
              />
            ) : (
              <User size={34} color={colors.subtle} strokeWidth={1.8} />
            )}
          </View>
          <Button
            title={t('account.changePhoto')}
            variant="secondary"
            size="sm"
            loading={uploadAvatar.isPending}
            onPress={handlePickAvatar}
          />
        </View>

        {/* Form fields */}
        <View style={{ paddingHorizontal: 20, paddingTop: 20, gap: 16 }}>
          <TextField
            label={t('account.nameLabel')}
            value={displayName}
            onChangeText={setDisplayName}
          />
          <TextField
            type="readonly"
            label={t('account.emailLabel')}
            value={user?.email ?? ''}
          />
          {isPro ? (
            <TextField
              label={t('account.businessNameLabel')}
              placeholder={t('account.businessNamePlaceholder')}
              value={businessName}
              onChangeText={setBusinessName}
            />
          ) : null}
          <Button
            title={t('account.saveChanges')}
            loading={updateProfile.isPending}
            onPress={handleSave}
            fullWidth
          />
        </View>

        {/* Access */}
        <Text
          style={{
            marginTop: 24,
            marginHorizontal: 20,
            marginBottom: 8,
            fontFamily: fonts.bodyBold,
            fontSize: 12,
            letterSpacing: 0.6,
            textTransform: 'uppercase',
            color: colors.subtle,
          }}
        >
          {t('account.sectionAccess')}
        </Text>
        <View
          style={{
            marginHorizontal: 20,
            borderRadius: 20,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.line,
            overflow: 'hidden',
          }}
        >
          {hasEmail ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/(auth)/reset-password')}
              style={({ pressed }) => ({
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                minHeight: 56,
                paddingHorizontal: 16,
                backgroundColor: pressed ? colors.surfaceReadonly : colors.surface,
              })}
            >
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 15, color: colors.ink }}>
                {t('account.passwordLabel')}
              </Text>
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 14, color: colors.muted }}>
                {t('account.changePassword')}
              </Text>
            </Pressable>
          ) : null}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              minHeight: 56,
              paddingHorizontal: 16,
              borderTopWidth: hasEmail ? 1 : 0,
              borderTopColor: colors.divider,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <AppleLogo size={18} />
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 15, color: colors.ink }}>
                {t('account.appleLabel')}
              </Text>
            </View>
            {hasApple ? (
              <Tag label={t('account.linked')} variant="gold" />
            ) : (
              <Text style={{ color: colors.subtle }}>{t('account.notLinked')}</Text>
            )}
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              minHeight: 56,
              paddingHorizontal: 16,
              borderTopWidth: 1,
              borderTopColor: colors.divider,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <GoogleLogo size={18} />
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 15, color: colors.ink }}>
                {t('account.googleLabel')}
              </Text>
            </View>
            {hasGoogle ? (
              <Tag label={t('account.linked')} variant="gold" />
            ) : (
              <Text style={{ color: colors.subtle }}>{t('account.notLinked')}</Text>
            )}
          </View>
        </View>

        {/* Data */}
        <Text
          style={{
            marginTop: 24,
            marginHorizontal: 20,
            marginBottom: 8,
            fontFamily: fonts.bodyBold,
            fontSize: 12,
            letterSpacing: 0.6,
            textTransform: 'uppercase',
            color: colors.subtle,
          }}
        >
          {t('account.sectionData')}
        </Text>
        <View
          style={{
            marginHorizontal: 20,
            borderRadius: 20,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.line,
            overflow: 'hidden',
          }}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              Linking.openURL('mailto:privacidade@kitanda.ao?subject=Exportar%20dados').catch(
                () => {},
              );
              showToast({ message: t('account.exportDataBody'), variant: 'info' });
            }}
            style={({ pressed }) => ({
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              minHeight: 56,
              paddingHorizontal: 16,
              backgroundColor: pressed ? colors.surfaceReadonly : colors.surface,
            })}
          >
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 15, color: colors.ink }}>
              {t('account.exportData')}
            </Text>
            <ChevronRight size={18} color={colors.red} strokeWidth={2} />
          </Pressable>
        </View>

        {/* Sign out & Delete */}
        <View style={{ paddingHorizontal: 20, paddingTop: 24, gap: 10 }}>
          <Button
            title={t('account.signOut')}
            variant="outline-ink"
            fullWidth
            onPress={handleSignOut}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setConfirmWord('');
              setDeleteSheetOpen(true);
            }}
            style={{
              height: 52,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.danger }}>
              {t('account.deleteAccount')}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Delete Account Confirmation Sheet (cream scrim via Sheet component) */}
      <Sheet
        visible={deleteSheetOpen}
        onClose={() => setDeleteSheetOpen(false)}
        title={t('account.deleteTitle')}
      >
        <View style={{ gap: 14 }}>
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 15,
              lineHeight: 22,
              color: colors.muted,
            }}
          >
            {t('account.deleteBody')}
          </Text>
          <TextField
            label={t('account.deleteInputLabel')}
            placeholder={deleteKeyword}
            value={confirmWord}
            onChangeText={setConfirmWord}
            autoCapitalize="characters"
          />
          <Button
            title={t('account.deleteConfirmButton')}
            variant="danger"
            fullWidth
            disabled={!canConfirmDelete}
            loading={deleting}
            onPress={handleDeleteAccount}
          />
          <Button
            title={t('common.cancel')}
            variant="ghost"
            fullWidth
            onPress={() => setDeleteSheetOpen(false)}
          />
        </View>
      </Sheet>
    </View>
  );
}
