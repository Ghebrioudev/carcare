import React from 'react';
import { ScrollView, View } from 'react-native';

import { AppTheme } from '@/core/theme/theme';

/** CarCare application module. */
export const ShimmerSkeleton: React.FC<{
  width: number | string;
  height: number;
  borderRadius?: number;
}> = ({ width, height, borderRadius = 8 }) => {
  return (
    <View
      style={{
        width: width as number,
        height,
        backgroundColor: '#141416',
        borderRadius,
      }}
    />
  );
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <View style={{ alignItems: 'flex-start' }}>
        <ShimmerSkeleton width="100%" height={180} borderRadius={24} />
        <View style={{ height: 20 }} />
        <ShimmerSkeleton width={140} height={20} borderRadius={6} />
        <View style={{ height: 12 }} />
      </View>
      <View style={{ flexDirection: 'row' }}>
        <View style={{ flex: 1 }}>
          <ShimmerSkeleton width="100%" height={80} borderRadius={18} />
        </View>
        <View style={{ width: 12 }} />
        <View style={{ flex: 1 }}>
          <ShimmerSkeleton width="100%" height={80} borderRadius={18} />
        </View>
      </View>
      <View style={{ height: 24 }} />
      <ShimmerSkeleton width={170} height={20} borderRadius={6} />
      <View style={{ height: 14 }} />
      <View style={{ flex: 1 }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ marginBottom: i < 2 ? 12 : 0 }}>
            <View
              style={{
                padding: 16,
                backgroundColor: AppTheme.surface1,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: AppTheme.border,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <ShimmerSkeleton width={44} height={44} borderRadius={14} />
              <View style={{ width: 14 }} />
              <View style={{ flex: 1, alignItems: 'flex-start' }}>
                <ShimmerSkeleton width={130} height={16} borderRadius={6} />
                <View style={{ height: 6 }} />
                <ShimmerSkeleton width={90} height={12} borderRadius={4} />
              </View>
              <ShimmerSkeleton width={60} height={16} borderRadius={6} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export const VehiclesSkeleton: React.FC = () => {
  return (
    <ScrollView
      scrollEnabled={false}
      contentContainerStyle={{
        paddingTop: 8,
        paddingBottom: 96,
        paddingHorizontal: 16,
      }}
    >
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ marginBottom: i < 2 ? 14 : 0 }}>
          <View
            style={{
              padding: 16,
              backgroundColor: AppTheme.surface1,
              borderWidth: 1,
              borderColor: AppTheme.border,
              borderRadius: 22,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <ShimmerSkeleton width={72} height={72} borderRadius={16} />
            <View style={{ width: 14 }} />
            <View style={{ flex: 1, alignItems: 'flex-start' }}>
              <ShimmerSkeleton width={140} height={18} borderRadius={6} />
              <View style={{ height: 8 }} />
              <ShimmerSkeleton width={90} height={13} borderRadius={4} />
              <View style={{ height: 8 }} />
              <ShimmerSkeleton width={120} height={12} borderRadius={4} />
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

export const MaintenanceSkeleton: React.FC = () => {
  return (
    <ScrollView
      scrollEnabled={false}
      contentContainerStyle={{
        paddingTop: 8,
        paddingBottom: 96,
        paddingHorizontal: 16,
      }}
    >
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={{ marginBottom: i < 3 ? 12 : 0 }}>
          <View
            style={{
              padding: 16,
              backgroundColor: AppTheme.surface1,
              borderWidth: 1,
              borderColor: AppTheme.border,
              borderRadius: 20,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <ShimmerSkeleton width={44} height={44} borderRadius={14} />
            <View style={{ width: 14 }} />
            <View style={{ flex: 1, alignItems: 'flex-start' }}>
              <ShimmerSkeleton width={110} height={16} borderRadius={6} />
              <View style={{ height: 6 }} />
              <ShimmerSkeleton width={150} height={12} borderRadius={4} />
            </View>
            <ShimmerSkeleton width={64} height={16} borderRadius={6} />
          </View>
        </View>
      ))}
    </ScrollView>
  );
};
