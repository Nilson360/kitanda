import { Eye, EyeOff } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useTranslation } from '@/i18n/I18nProvider';
import { colors, fonts } from '@/theme/tokens';

export interface TextFieldProps extends Omit<TextInputProps, 'secureTextEntry' | 'editable'> {
  label?: string;
  error?: string;
  hint?: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'multiline' | 'readonly';
  passwordToggle?: boolean;
  testID?: string;
}

export function TextField({
  label,
  error,
  hint,
  type = 'text',
  passwordToggle = true,
  style,
  testID,
  ...rest
}: TextFieldProps) {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const isMultiline = type === 'multiline';
  const isReadonly = type === 'readonly';

  const borderColor = error
    ? colors.red
    : isReadonly
      ? colors.line
      : colors.lineStrong;

  return (
    <View style={{ width: '100%' }}>
      {label ? (
        <Text
          style={{
            marginBottom: 6,
            fontFamily: fonts.bodySemiBold,
            fontSize: 14,
            color: colors.ink,
          }}
        >
          {label}
        </Text>
      ) : null}

      <View
        style={{
          flexDirection: 'row',
          alignItems: isMultiline ? 'flex-start' : 'center',
          minHeight: isMultiline ? 100 : 52,
          borderRadius: 14,
          borderWidth: error ? 1.5 : 1,
          borderColor,
          backgroundColor: isReadonly ? colors.surfaceReadonly : colors.surface,
          paddingLeft: 16,
          paddingRight: isPassword && passwordToggle ? 4 : 16,
        }}
      >
        <TextInput
          testID={testID}
          editable={!isReadonly}
          multiline={isMultiline}
          secureTextEntry={isPassword && !showPassword}
          keyboardType={
            type === 'email' ? 'email-address' : type === 'number' ? 'numeric' : rest.keyboardType
          }
          autoCapitalize={type === 'email' || isPassword ? 'none' : rest.autoCapitalize}
          autoCorrect={type === 'email' || isPassword ? false : rest.autoCorrect}
          placeholderTextColor={colors.subtle}
          accessibilityLabel={rest.accessibilityLabel ?? label}
          accessibilityState={{ disabled: isReadonly }}
          textAlignVertical={isMultiline ? 'top' : 'center'}
          style={[
            {
              flex: 1,
              fontFamily: fonts.bodyRegular,
              fontSize: 16,
              color: isReadonly ? colors.muted : colors.ink,
              paddingVertical: isMultiline ? 12 : 10,
              minHeight: isMultiline ? 96 : undefined,
            },
            style,
          ]}
          {...rest}
        />
        {isPassword && passwordToggle ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              showPassword ? t('auth.hidePassword') : t('auth.showPassword')
            }
            onPress={() => setShowPassword((prev) => !prev)}
            style={{
              width: 44,
              height: 44,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {showPassword ? (
              <EyeOff size={20} color={colors.subtle} strokeWidth={2} />
            ) : (
              <Eye size={20} color={colors.subtle} strokeWidth={2} />
            )}
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text
          accessibilityRole="alert"
          style={{
            marginTop: 5,
            fontFamily: fonts.bodyMedium,
            fontSize: 13,
            color: colors.redDeep,
          }}
        >
          {error}
        </Text>
      ) : hint ? (
        <Text
          style={{
            marginTop: 5,
            fontFamily: fonts.bodyRegular,
            fontSize: 13,
            color: colors.subtle,
          }}
        >
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
