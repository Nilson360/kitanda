import { Search, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useTranslation } from '@/i18n/I18nProvider';
import { colors, fonts } from '@/theme/tokens';

export interface SearchFieldProps extends Omit<TextInputProps, 'onChangeText'> {
  active?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
  onPressFake?: () => void;
  placeholder?: string;
  inputRef?: React.RefObject<React.ComponentRef<typeof TextInput> | null>;
}

export function SearchField({
  active = false,
  value = '',
  onChangeText,
  onPressFake,
  placeholder,
  inputRef,
  ...rest
}: SearchFieldProps) {
  const { t } = useTranslation();

  if (!active && onPressFake) {
    return (
      <Pressable
        accessibilityRole="search"
        accessibilityLabel={placeholder ?? t('common.searchAccessibility')}
        onPress={onPressFake}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          height: 52,
          paddingHorizontal: 16,
          borderRadius: 16,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.line,
          opacity: pressed ? 0.78 : 1,
        })}
      >
        <Search size={20} color={colors.subtle} strokeWidth={2} />
        <Text
          style={{
            flex: 1,
            fontFamily: fonts.bodyRegular,
            fontSize: 15,
            color: colors.subtle,
          }}
          numberOfLines={1}
        >
          {placeholder}
        </Text>
      </Pressable>
    );
  }

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        height: 52,
        paddingLeft: 16,
        paddingRight: value ? 4 : 16,
        borderRadius: 16,
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderColor: colors.red,
      }}
    >
      <Search size={20} color={colors.subtle} strokeWidth={2} />
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.subtle}
        returnKeyType="search"
        accessibilityLabel={t('common.searchAccessibility')}
        style={{
          flex: 1,
          fontFamily: fonts.bodyRegular,
          fontSize: 15,
          color: colors.ink,
          paddingVertical: 10,
        }}
        {...rest}
      />
      {value && onChangeText ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.clear')}
          onPress={() => onChangeText('')}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <X size={18} color={colors.subtle} strokeWidth={2} />
        </Pressable>
      ) : null}
    </View>
  );
}
