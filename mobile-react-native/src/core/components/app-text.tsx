import React from 'react';
import {
  StyleSheet,
  Text as RNText,
  TextProps as RNTextProps,
  TextStyle,
} from 'react-native';

import { interFontFamily, AppTheme } from '@/core/theme/theme';

/**
 * Text wrapper that binds Inter static TTF family per numeric fontWeight so Android, iOS and web
 * all render the exact Inter weight loaded via useFonts (GoogleFonts.interTextTheme counterpart).
 */
export const AppText: React.FC<RNTextProps> = ({ style, children, ...rest }) => {
  const flat = (StyleSheet.flatten(style) ?? {}) as TextStyle;
  const hasCustomFamily =
    flat.fontFamily != null && !flat.fontFamily.startsWith('Inter-');
  const textStyle: TextStyle = {
    color: AppTheme.textPrimary,
    ...flat,
    fontFamily: hasCustomFamily
      ? flat.fontFamily
      : interFontFamily(flat.fontWeight),
    fontWeight: hasCustomFamily ? flat.fontWeight : undefined,
    includeFontPadding: flat.includeFontPadding ?? false,
  };
  return (
    <RNText {...rest} style={textStyle}>
      {children}
    </RNText>
  );
};
