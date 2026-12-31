import React, { useState } from 'react';
import {
  KeyboardTypeOptions,
  ReturnKeyTypeOptions,
  StyleProp,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

import { AppText } from '@/core/components/app-text';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme } from '@/core/theme/theme';

export interface GlassTextFieldProps {
  value: string;
  onChangeText?: (text: string) => void;
  labelText?: string | null;
  hintText?: string | null;
  prefixIcon?: React.ReactNode | string | null;
  suffixIcon?: React.ReactNode | null;
  obscureText?: boolean;
  keyboardType?: KeyboardTypeOptions;
  maxLines?: number | null;
  textCapitalization?: 'none' | 'sentences' | 'words' | 'characters';
  enabled?: boolean;
  errorText?: string | null;
  helperText?: string | null;
  fillColor?: string;
  borderColor?: string;
  focusedBorderColor?: string;
  borderRadius?: number;
  borderWidth?: number;
  contentPadding?: { horizontal: number; vertical: number };
  textStyle?: TextStyle;
  labelStyle?: TextStyle;
  hintStyle?: TextStyle;
  style?: StyleProp<ViewStyle>;
  onSubmitEditing?: () => void;
  returnKeyType?: ReturnKeyTypeOptions;
  autoFocus?: boolean;
  textAlign?: TextInputProps['textAlign'];
  autoComplete?: string;
  onFocusChange?: (focused: boolean) => void;
}

/**
 * Draws a themed border and floating label around the native text input.
 */
export const GlassTextField: React.FC<GlassTextFieldProps> = ({
  value,
  onChangeText,
  labelText,
  hintText,
  prefixIcon,
  suffixIcon,
  obscureText = false,
  keyboardType,
  maxLines = 1,
  textCapitalization = 'none',
  enabled = true,
  errorText,
  helperText,
  fillColor = AppTheme.surface1,
  borderColor = AppTheme.border,
  focusedBorderColor = AppTheme.primary,
  borderRadius = 16,
  borderWidth = 1,
  contentPadding = { horizontal: 18, vertical: 16 },
  textStyle,
  labelStyle,
  hintStyle,
  style,
  onSubmitEditing,
  returnKeyType,
  autoFocus = false,
  textAlign = 'left',
  autoComplete,
  onFocusChange,
}) => {
  const [rawFocused, setRawFocused] = useState(false);
  const focused = enabled && rawFocused;

  const hasError = errorText != null && errorText.length > 0;
  const hasLabel = labelText != null && labelText.length > 0;
  const floated = hasLabel && (focused || value.length > 0);
  const isMultiline = (maxLines ?? 1) > 1;

  const borderCol = hasError
    ? AppTheme.danger
    : focused
      ? focusedBorderColor
      : borderColor;
  const effectiveBorderWidth = hasError || focused ? 1.5 : borderWidth;

  const prefix =
    prefixIcon == null ? null : typeof prefixIcon === 'string' ? (
      <AppIcon name={prefixIcon} size={20} color={AppTheme.textSecondary} />
    ) : (
      prefixIcon
    );
  const suffix = suffixIcon ?? null;

  const leftPad = prefix ? 4 : contentPadding.horizontal;
  const rightPad = suffix ? 8 : contentPadding.horizontal;

  return (
    <View style={style}>
      <View
        style={{
          backgroundColor: fillColor,
          borderRadius,
          borderWidth: effectiveBorderWidth,
          borderColor: borderCol,
          flexDirection: 'row',
          alignItems: isMultiline ? 'flex-start' : 'center',
          opacity: enabled ? 1 : 0.6,
        }}
      >
        {prefix ? (
          <View
            style={{
              width: 42,
              paddingLeft: 6,
              alignItems: 'center',
              justifyContent: 'center',
              alignSelf: isMultiline ? 'flex-start' : 'center',
              paddingTop: isMultiline ? contentPadding.vertical - 4 : 0,
            }}
          >
            {prefix}
          </View>
        ) : null}

        <View
          style={{
            flex: 1,
            minHeight: hasLabel ? 60 : undefined,
            justifyContent: 'center',
            position: 'relative',
            paddingTop: floated ? 8 : 0,
            paddingBottom: floated ? 10 : 0,
          }}
        >
          {floated && hasLabel ? (
            <AppText
              style={[
                {
                  color: hasError
                    ? AppTheme.danger
                    : focused
                      ? AppTheme.primary
                      : AppTheme.textSecondary,
                  fontSize: 11.5,
                  fontWeight: '500',
                  lineHeight: 14,
                },
                labelStyle,
              ]}
              numberOfLines={1}
            >
              {labelText}
            </AppText>
          ) : null}

          {hasLabel && !floated ? (
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: leftPad,
                right: rightPad,
                top: 0,
                bottom: 0,
                justifyContent: 'center',
              }}
            >
              <AppText
                style={[
                  {
                    color: AppTheme.textSecondary,
                    fontSize: 14,
                  },
                  labelStyle,
                ]}
                numberOfLines={1}
              >
                {labelText}
              </AppText>
            </View>
          ) : null}

          <TextInput
            value={value}
            onChangeText={enabled ? onChangeText : undefined}
            editable={enabled}
            secureTextEntry={obscureText}
            keyboardType={keyboardType}
            multiline={isMultiline}
            numberOfLines={isMultiline ? (maxLines ?? 4) : 1}
            textAlignVertical={isMultiline ? 'top' : 'center'}
            autoCapitalize={textCapitalization}
            placeholder={hintText ?? undefined}
            placeholderTextColor={hintStyle?.color ?? AppTheme.textMuted}
            onFocus={() => {
              setRawFocused(true);
              onFocusChange?.(true);
            }}
            onBlur={() => {
              setRawFocused(false);
              onFocusChange?.(false);
            }}
            onSubmitEditing={onSubmitEditing}
            returnKeyType={returnKeyType}
            autoFocus={autoFocus}
            autoComplete={autoComplete as never}
            textAlign={textAlign}
            style={[
              {
                color: AppTheme.textPrimary,
                fontSize: 14.5,
                fontWeight: '500',
                includeFontPadding: false,
                paddingLeft: leftPad,
                paddingRight: rightPad,
                paddingTop: hasLabel ? (floated ? 2 : contentPadding.vertical) : contentPadding.vertical,
                paddingBottom: hasLabel ? (floated ? 0 : contentPadding.vertical) : contentPadding.vertical,
              },
              textStyle,
            ]}
          />
        </View>

        {suffix ? (
          <View
            style={{
              minWidth: 40,
              alignItems: 'center',
              justifyContent: 'center',
              alignSelf: isMultiline ? 'flex-start' : 'center',
              paddingTop: isMultiline ? contentPadding.vertical - 4 : 0,
            }}
          >
            {suffix}
          </View>
        ) : null}
      </View>

      {hasError || helperText != null ? (
        <AppText
          style={{
            marginTop: 6,
            marginLeft: 14,
            fontSize: 12,
            color: hasError ? AppTheme.danger : AppTheme.textSecondary,
            lineHeight: 16,
          }}
        >
          {hasError ? errorText : helperText}
        </AppText>
      ) : null}
    </View>
  );
};
