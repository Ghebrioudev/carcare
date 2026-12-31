import React, { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';

import { AppTheme } from '@/core/theme/theme';

const Dot: React.FC<{ index: number; phase: Animated.Value }> = ({
  index,
  phase,
}) => {
  const start = index * 0.2;
  const end = 0.4 + index * 0.2;
  const progress = phase.interpolate({
    inputRange: [start, end],
    outputRange: [0, 1],
    extrapolate: 'clamp',
    easing: Easing.inOut(Easing.ease),
  });
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -6],
  });
  const dotAlpha = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 1],
  });
  const glowAlpha = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.4],
  });

  return (
    <Animated.View
      style={{
        marginHorizontal: 3,
        width: 7,
        height: 7,
        borderRadius: 3.5,
        transform: [{ translateY }],
        backgroundColor: AppTheme.primaryLight,
        opacity: dotAlpha,
        shadowColor: AppTheme.primary,
        shadowOpacity: glowAlpha,
        shadowRadius: 6,
      }}
    />
  );
};

/** CarCare application module. */
export const TypingIndicator: React.FC = () => {
  const [phase] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(phase, {
        toValue: 1,
        duration: 1100,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [phase]);

  return (
    <View style={{ alignItems: 'flex-start' }}>
      <View
        style={{
          marginHorizontal: 16,
          marginVertical: 6,
          paddingHorizontal: 18,
          paddingVertical: 14,
          backgroundColor: AppTheme.surface1,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          borderBottomLeftRadius: 6,
          borderBottomRightRadius: 20,
          borderWidth: 1,
          borderColor: AppTheme.border,
          shadowColor: '#000000',
          shadowOpacity: 0.54,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 8,
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        {[0, 1, 2].map((i) => (
          <Dot key={i} index={i} phase={phase} />
        ))}
      </View>
    </View>
  );
};
