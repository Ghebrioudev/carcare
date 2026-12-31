import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';

import { AppText } from '@/core/components/app-text';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { PrimaryButton } from './primary-button';

/** CarCare application module. */
export const AppLoadingOverlay: React.FC<{ message?: string | null }> = ({
  message,
}) => {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: AppTheme.surface1,
          borderWidth: 1,
          borderColor: AppTheme.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="small" color={AppTheme.primaryLight} />
      </View>
      {message != null ? (
        <>
          <View style={{ height: 18 }} />
          <AppText
            style={{
              color: AppTheme.textSecondary,
              fontWeight: '500',
              fontSize: 13.5,
              textAlign: 'center',
            }}
          >
            {message}
          </AppText>
        </>
      ) : null}
    </View>
  );
};

/** CarCare implementation of AppErrorView. */
export const AppErrorView: React.FC<{
  message: string;
  onRetry?: (() => void) | null;
  icon?: string;
}> = ({ message, onRetry, icon = 'warning_amber_rounded' }) => {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 28,
      }}
    >
      <View
        style={{
          width: 76,
          height: 76,
          borderRadius: 38,
          backgroundColor: AppTheme.dangerGlow,
          borderWidth: 1,
          borderColor: withAlpha(AppTheme.danger, 0.3),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AppIcon name={icon} color={AppTheme.danger} size={38} />
      </View>
      <View style={{ height: 20 }} />
      <AppText
        style={{
          fontSize: 19,
          fontWeight: '800',
          color: AppTheme.textPrimary,
          letterSpacing: -0.3,
          textAlign: 'center',
        }}
      >
        Diagnostic Alert
      </AppText>
      <View style={{ height: 8 }} />
      <AppText
        style={{
          color: AppTheme.textSecondary,
          fontSize: 13.5,
          lineHeight: 13.5 * 1.4,
          textAlign: 'center',
        }}
      >
        {message}
      </AppText>
      {onRetry != null ? (
        <>
          <View style={{ height: 24 }} />
          <PrimaryButton
            onPressed={onRetry}
            label="Retry connection"
            icon="refresh_rounded"
            isFullWidth={false}
            height={46}
          />
        </>
      ) : null}
    </View>
  );
};

/** CarCare implementation of AppEmptyView. */
export const AppEmptyView: React.FC<{
  title: string;
  subtitle: string;
  icon?: string;
  action?: React.ReactNode;
}> = ({
  title,
  subtitle,
  icon = 'directions_car_outlined',
  action,
}) => {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 28,
        paddingVertical: 32,
      }}
    >
      <View
        style={{
          width: 84,
          height: 84,
          borderRadius: 42,
          backgroundColor: AppTheme.surface1,
          borderWidth: 1,
          borderColor: AppTheme.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AppIcon name={icon} size={40} color={AppTheme.primaryLight} />
      </View>
      <View style={{ height: 24 }} />
      <AppText
        style={{
          fontSize: 19,
          fontWeight: '800',
          color: AppTheme.textPrimary,
          letterSpacing: -0.3,
          textAlign: 'center',
        }}
      >
        {title}
      </AppText>
      <View style={{ height: 8 }} />
      <AppText
        style={{
          color: AppTheme.textSecondary,
          fontSize: 13.5,
          lineHeight: 13.5 * 1.45,
          textAlign: 'center',
        }}
      >
        {subtitle}
      </AppText>
      {action != null ? (
        <>
          <View style={{ height: 26 }} />
          {action}
        </>
      ) : null}
    </View>
  );
};

/**
 * Skeleton placeholder with a native opacity pulse over the base and highlight colors.
 */
export const SkeletonLoader: React.FC<{
  children: React.ReactNode;
  enabled?: boolean;
}> = ({ children, enabled = true }) => {
  const [anim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!enabled) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim, enabled]);

  if (!enabled) return <>{children}</>;

  const opacity = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 1],
  });

  return <Animated.View style={{ flex: 1, opacity }}>{children}</Animated.View>;
};

export const SkeletonCard: React.FC<{
  height?: number;
  width?: number | string;
  padding?: number;
  style?: StyleProp<ViewStyle>;
}> = ({
  height = 110,
  width = '100%',
  padding = 18,
  style,
}) => {
  return (
    <View
      style={[
        {
          width: width as number,
          height,
          padding,
          backgroundColor: AppTheme.surface1,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: AppTheme.border,
        },
        style,
      ]}
    >
      <View style={{ alignItems: 'flex-start' }}>
        <SkeletonText width={140} height={16} borderRadius={6} />
        <View style={{ height: 10 }} />
        <SkeletonText width={210} height={12} borderRadius={5} />
        <View style={{ height: 8 }} />
        <SkeletonText width={100} height={12} borderRadius={5} />
      </View>
    </View>
  );
};

export const SkeletonCircle: React.FC<{ size?: number }> = ({ size = 48 }) => {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: AppTheme.surface2,
        borderWidth: 1,
        borderColor: AppTheme.border,
      }}
    />
  );
};

export const SkeletonText: React.FC<{
  width?: number | string;
  height?: number;
  borderRadius?: number;
}> = ({ width = '100%', height = 16, borderRadius = 6 }) => {
  return (
    <View
      style={{
        width: width as number,
        height,
        backgroundColor: AppTheme.surface2,
        borderRadius,
      }}
    />
  );
};
