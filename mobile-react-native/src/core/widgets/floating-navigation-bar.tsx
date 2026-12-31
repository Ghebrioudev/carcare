import React from 'react';
import { Pressable, View } from 'react-native';

import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme } from '@/core/theme/theme';
import { useSystemInsets } from '@/core/utils/insets';
import { withAlpha } from '@/core/theme/color';

export interface FloatingNavItem {
  icon: string;
  activeIcon: string;
  label: string;
}

export const MAIN_NAV_ITEMS: FloatingNavItem[] = [
  {
    icon: 'speed_outlined',
    activeIcon: 'speed_rounded',
    label: 'Home',
  },
  {
    icon: 'directions_car_outlined',
    activeIcon: 'directions_car_rounded',
    label: 'Vehicles',
  },
  {
    icon: 'auto_awesome_outlined',
    activeIcon: 'auto_awesome_rounded',
    label: 'AI Chat',
  },
  {
    icon: 'notifications_none_rounded',
    activeIcon: 'notifications_active_rounded',
    label: 'Reminders',
  },
  {
    icon: 'person_outline_rounded',
    activeIcon: 'person_rounded',
    label: 'Profile',
  },
];

/**
 * Original never renders item.label visually; it is kept for accessibilityLabel.
 */
export const FloatingNavigationBar: React.FC<{
  selectedIndex: number;
  onDestinationSelected: (index: number) => void;
  items: FloatingNavItem[];
}> = ({ selectedIndex, onDestinationSelected, items }) => {
  const bottomInset = useSystemInsets().bottom;

  return (
    <View
      pointerEvents="box-none"
      style={{
        paddingTop: 0,
        paddingHorizontal: 16,
        paddingBottom: bottomInset > 0 ? bottomInset : 16,
        backgroundColor: 'transparent',
      }}
    >
      <View
        style={{
          height: 66,
          paddingHorizontal: 8,
          backgroundColor: '#E60D0D10',
          borderRadius: 32,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.15)',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          overflow: 'hidden',
          shadowColor: '#000000',
          shadowOpacity: 0.87,
          shadowRadius: 30,
          shadowOffset: { width: 0, height: 12 },
        }}
      >
        {items.map((item, index) => {
          const isSelected = index === selectedIndex;
          return (
            <View key={item.label} style={{ flex: 1 }}>
              <Pressable
                onPress={() => onDestinationSelected(index)}
                accessibilityRole="tab"
                accessibilityLabel={item.label}
                accessibilityState={{ selected: isSelected }}
                android_ripple={{
                  color: withAlpha(AppTheme.primary, 0.15),
                  borderless: false,
                  radius: 40,
                }}
                style={{
                  borderRadius: 24,
                  paddingVertical: 8,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <View
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 5,
                    borderRadius: 16,
                    backgroundColor: isSelected
                      ? withAlpha(AppTheme.primary, 0.16)
                      : 'transparent',
                  }}
                >
                  <AppIcon
                    name={isSelected ? item.activeIcon : item.icon}
                    color={
                      isSelected ? AppTheme.primaryLight : AppTheme.textMuted
                    }
                    size={22}
                  />
                </View>
                <View style={{ height: 2 }} />
                <View
                  style={{
                    width: isSelected ? 4 : 0,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: isSelected
                      ? AppTheme.primaryLight
                      : 'transparent',
                  }}
                />
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
};
