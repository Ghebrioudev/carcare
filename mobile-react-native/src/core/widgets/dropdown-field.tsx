import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/core/components/app-text';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';
import { BottomSheetModal, DialogTextButton } from './material-chrome';

export interface DropdownOption {
  value: string;
  label: string;
}

/** Dark dropdown equivalent of DropdownButtonFormField + showDialog/sheet option picker. */
export const DropdownField: React.FC<{
  value: string;
  options: DropdownOption[];
  onSelect: (value: string) => void;
  labelText?: string;
  errorText?: string | null;
  prefixIcon?: string | null;
  placeholder?: string;
}> = ({
  value,
  options,
  onSelect,
  labelText,
  errorText,
  prefixIcon,
  placeholder = 'Select',
}) => {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);
  const hasError = errorText != null && errorText.length > 0;

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={{
          backgroundColor: AppTheme.surface1,
          borderRadius: 16,
          borderWidth: hasError ? 1.5 : 1,
          borderColor: hasError ? AppTheme.danger : AppTheme.border,
          paddingHorizontal: 18,
          paddingVertical: labelText != null ? 10 : 16,
          minHeight: 60,
          justifyContent: 'center',
        }}
      >
        {labelText != null ? (
          <AppText
            style={{
              color: hasError ? AppTheme.danger : AppTheme.textSecondary,
              fontSize: 11.5,
              fontWeight: '500',
              marginBottom: 2,
            }}
          >
            {labelText}
          </AppText>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {prefixIcon ? (
            <>
              <AppIcon
                name={prefixIcon}
                size={20}
                color={AppTheme.textSecondary}
              />
              <View style={{ width: 10 }} />
            </>
          ) : null}
          <AppText
            style={{
              flex: 1,
              color: selected ? AppTheme.textPrimary : AppTheme.textMuted,
              fontSize: 14.5,
              fontWeight: '500',
            }}
            numberOfLines={1}
          >
            {selected ? selected.label : placeholder}
          </AppText>
          <AppIcon
            name="arrow_drop_down_rounded"
            size={20}
            color={AppTheme.textSecondary}
          />
        </View>
      </Pressable>
      {hasError ? (
        <AppText
          style={{
            marginTop: 6,
            marginLeft: 14,
            fontSize: 12,
            color: AppTheme.danger,
            lineHeight: 16,
          }}
        >
          {errorText}
        </AppText>
      ) : null}

      <BottomSheetModal visible={open} onClose={() => setOpen(false)}>
        <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
          <AppText
            style={{
              fontSize: 18,
              fontWeight: '800',
              color: AppTheme.textPrimary,
              marginBottom: 12,
            }}
          >
            {labelText ?? 'Select'}
          </AppText>
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <Pressable
                key={option.value}
                onPress={() => {
                  onSelect(option.value);
                  setOpen(false);
                }}
                style={{
                  backgroundColor: isSelected ? AppTheme.surface2 : 'transparent',
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 14,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <AppText
                  style={{
                    fontSize: 14.5,
                    fontWeight: isSelected ? '700' : '500',
                    color: isSelected
                      ? AppTheme.primaryLight
                      : AppTheme.textPrimary,
                  }}
                >
                  {option.label}
                </AppText>
                {isSelected ? (
                  <AppIcon
                    name="check_rounded"
                    size={20}
                    color={AppTheme.primaryLight}
                  />
                ) : null}
              </Pressable>
            );
          })}
          <View style={{ height: 12 }} />
          <DialogTextButton
            label="Cancel"
            color={AppTheme.textSecondary}
            onPress={() => setOpen(false)}
          />
        </View>
      </BottomSheetModal>
    </>
  );
};

export function outlinedButtonStyle(color?: string) {
  return {
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: color ?? AppTheme.border,
    backgroundColor: withAlpha(color ?? AppTheme.surface1, 0.04),
  };
}
