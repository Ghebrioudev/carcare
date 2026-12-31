import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { AppText } from '@/core/components/app-text';
import { AppIcon } from '@/core/icons/app-icon';
import { AppConfig } from '@/core/config/app-config';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';


/** CarCare application module. */
export default function SplashScreen() {
  const [scale] = useState(() => new Animated.Value(0.7));
  const [fade] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scale, {
        toValue: 1,
        duration: 1200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fade, {
        toValue: 1,
        duration: 960,
        delay: 240,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [scale, fade]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: AppTheme.canvas,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={260} height={260} viewBox="0 0 260 260">
          <Defs>
            <RadialGradient id="splashHalo">
              <Stop offset="0%" stopColor={withAlpha(AppTheme.primary, 0.12)} />
              <Stop offset="100%" stopColor="transparent" />
            </RadialGradient>
          </Defs>
          <Circle cx={130} cy={130} r={130} fill="url(#splashHalo)" />
        </Svg>
      </View>

      <Animated.View
        style={{
          alignItems: 'center',
          transform: [{ scale }],
        }}
      >
        <View
          style={{
            width: 104,
            height: 104,
            backgroundColor: '#1F1F24',
            borderRadius: 30,
            borderWidth: 1.5,
            borderColor: withAlpha(AppTheme.primary, 0.4),
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            shadowColor: withAlpha(AppTheme.primary, 0.2),
            shadowOpacity: 1,
            shadowRadius: 30,
            shadowOffset: { width: 0, height: 10 },
            elevation: 8,
          }}
        >
          <View
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 52,
              backgroundColor: '#101013',
            }}
          />
          <AppIcon name="directions_car_rounded" color="#FFFFFF" size={52} />
        </View>

        <View style={{ height: 32 }} />

        <Animated.View style={{ alignItems: 'center', opacity: fade }}>
          <AppText
            style={{
              fontSize: 24,
              fontWeight: '900',
              color: AppTheme.textPrimary,
              letterSpacing: 4,
            }}
          >
            {AppConfig.appName.toUpperCase()}
          </AppText>
          <View style={{ height: 8 }} />
          <AppText
            style={{
              fontSize: 11,
              fontWeight: '600',
              color: AppTheme.textMuted,
              letterSpacing: 2.2,
            }}
          >
            PREMIUM AUTOMOTIVE CARE
          </AppText>
        </Animated.View>

        <View style={{ height: 52 }} />

        <ActivityIndicator size={28} color={AppTheme.primaryLight} />
      </Animated.View>
    </View>
  );
}
