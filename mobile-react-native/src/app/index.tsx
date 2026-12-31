import React from 'react';
import { View } from 'react-native';

import { AppTheme } from '@/core/theme/theme';

/** The AuthGuard decides whether '/' becomes Splash, Login, or Home. */
export default function Index() {
  return <View style={{ flex: 1, backgroundColor: AppTheme.canvas }} />;
}
