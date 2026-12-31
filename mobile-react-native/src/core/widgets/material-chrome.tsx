import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/core/components/app-text';
import { AppIcon } from '@/core/icons/app-icon';
import { AppTheme } from '@/core/theme/theme';
import { withAlpha } from '@/core/theme/color';

/** Modal showModalBottomSheet equivalent using AppTheme.bottomSheetTheme chrome. */
export const BottomSheetModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  backgroundColor?: string;
  barrierColor?: string;
  isDismissible?: boolean;
  maxHeightFraction?: number;
  contentStyle?: ViewStyle;
}> = ({
  visible,
  onClose,
  children,
  backgroundColor = AppTheme.surface1,
  barrierColor = 'rgba(0,0,0,0.87)',
  isDismissible = true,
  maxHeightFraction = 0.9,
  contentStyle,
}) => {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={() => {
        if (isDismissible) onClose();
      }}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={{ flex: 1, backgroundColor: barrierColor, justifyContent: 'flex-end' }}>
        <Pressable
          style={{ flex: 1 }}
          onPress={() => {
            if (isDismissible) onClose();
          }}
          accessible={false}
        />
        <View
          style={[
            {
              backgroundColor,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              borderWidth: 1,
              borderColor: AppTheme.border,
              maxHeight: `${maxHeightFraction * 100}%`,
              overflow: 'hidden',
            },
            contentStyle,
          ]}
        >
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingBottom: insets.bottom > 0 ? insets.bottom : 16,
            }}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

/** Material AlertDialog equivalent. */
export const AppDialogModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  barrierDismissible?: boolean;
}> = ({
  visible,
  onClose,
  title,
  children,
  actions,
  barrierDismissible = true,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (barrierDismissible) onClose();
      }}
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.54)',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <Pressable
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
          onPress={() => {
            if (barrierDismissible) onClose();
          }}
          accessible={false}
        />
        <View
          style={{
            width: '100%',
            maxWidth: 380,
            backgroundColor: AppTheme.surface1,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: AppTheme.border,
            overflow: 'hidden',
          }}
        >
          {title != null ? (
            <View
              style={{
                paddingTop: 24,
                paddingHorizontal: 24,
                paddingBottom: 0,
              }}
            >
              {typeof title === 'string' ? (
                <AppText
                  style={{
                    fontSize: 18,
                    fontWeight: '700',
                    color: AppTheme.textPrimary,
                    letterSpacing: -0.3,
                  }}
                >
                  {title}
                </AppText>
              ) : (
                title
              )}
            </View>
          ) : null}
          {children != null ? (
            <View
              style={{
                paddingTop: 16,
                paddingHorizontal: 24,
                paddingBottom: 24,
              }}
            >
              {children}
            </View>
          ) : null}
          {actions != null ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-end',
                flexWrap: 'wrap',
                gap: 8,
                paddingHorizontal: 16,
                paddingBottom: 16,
              }}
            >
              {actions}
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
};

export const DialogTextButton: React.FC<{
  label: string;
  onPress: () => void;
  color?: string;
  bold?: boolean;
  backgroundColor?: string;
}> = ({
  label,
  onPress,
  color = AppTheme.primaryLight,
  bold = false,
  backgroundColor,
}) => (
  <Pressable
    onPress={onPress}
    android_ripple={{ color: withAlpha(color, 0.12) }}
    style={{
      minHeight: 40,
      paddingHorizontal: 12,
      borderRadius: 8,
      backgroundColor,
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <AppText
      style={{
        color,
        fontSize: 14,
        fontWeight: bold ? '700' : '600',
        letterSpacing: -0.2,
      }}
    >
      {label}
    </AppText>
  </Pressable>
);

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

interface DatePickerProps {
  visible: boolean;
  initialDate: Date;
  firstDate?: Date;
  lastDate?: Date;
  onCancel: () => void;
  onConfirm: (date: Date) => void;
}

/** Material showDatePicker (dark theme) rebuilt with RN Modal + Pressable grid. */
export const DatePickerModal: React.FC<DatePickerProps> = (props) =>
  props.visible ? (
    <DatePickerContent key={`${props.initialDate.getTime()}`} {...props} />
  ) : null;

const DatePickerContent: React.FC<DatePickerProps> = ({
  visible,
  initialDate,
  firstDate,
  lastDate,
  onCancel,
  onConfirm,
}) => {
  const [selected, setSelected] = useState<Date>(initialDate);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const today = new Date();

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };
  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.54)',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <Pressable
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          onPress={onCancel}
          accessible={false}
        />
        <View
          style={{
            width: '100%',
            maxWidth: 340,
            backgroundColor: AppTheme.surface1,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: AppTheme.border,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              backgroundColor: AppTheme.primaryContainer ?? '#14532D',
              padding: 20,
            }}
          >
            <AppText
              style={{
                color: withAlpha('#FFFFFF', 0.8),
                fontSize: 12,
                fontWeight: '500',
              }}
            >
              Select date
            </AppText>
            <AppText
              style={{
                color: '#FFFFFF',
                fontSize: 24,
                fontWeight: '700',
                marginTop: 6,
              }}
            >
              {`${MONTHS[selected.getMonth()].slice(0, 3)} ${selected.getDate()}, ${selected.getFullYear()}`}
            </AppText>
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 12,
              paddingTop: 12,
            }}
          >
            <Pressable
              onPress={prevMonth}
              hitSlop={8}
              style={{ padding: 8 }}
              accessibilityLabel="Previous month"
            >
              <View style={{ transform: [{ rotate: '180deg' }] }}>
                <AppIcon name="chevron_right" size={22} color={AppTheme.textPrimary} />
              </View>
            </Pressable>
            <AppText
              style={{
                color: AppTheme.textPrimary,
                fontSize: 15,
                fontWeight: '600',
              }}
            >
              {`${MONTHS[viewMonth]} ${viewYear}`}
            </AppText>
            <Pressable
              onPress={nextMonth}
              hitSlop={8}
              style={{ padding: 8 }}
              accessibilityLabel="Next month"
            >
              <AppIcon name="chevron_right" size={22} color={AppTheme.textPrimary} />
            </Pressable>
          </View>

          <View
            style={{
              flexDirection: 'row',
              paddingHorizontal: 12,
              marginTop: 8,
            }}
          >
            {WEEKDAYS.map((w, idx) => (
              <View
                key={idx}
                style={{ width: `${100 / 7}%`, alignItems: 'center' }}
              >
                <AppText
                  style={{
                    fontSize: 12,
                    color: AppTheme.textMuted,
                    fontWeight: '500',
                  }}
                >
                  {w}
                </AppText>
              </View>
            ))}
          </View>

          <View style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
            {Array.from({ length: cells.length / 7 }).map((_, rowIdx) => (
              <View
                key={rowIdx}
                style={{ flexDirection: 'row', marginVertical: 1 }}
              >
                {cells
                  .slice(rowIdx * 7, rowIdx * 7 + 7)
                  .map((day, colIdx) => {
                    if (day == null) {
                      return (
                        <View
                          key={colIdx}
                          style={{ width: `${100 / 7}%`, height: 40 }}
                        />
                      );
                    }
                    const isSel =
                      selected.getFullYear() === viewYear &&
                      selected.getMonth() === viewMonth &&
                      selected.getDate() === day;
                    const isToday =
                      today.getFullYear() === viewYear &&
                      today.getMonth() === viewMonth &&
                      today.getDate() === day;
                    const cellDate = new Date(viewYear, viewMonth, day);
                    const disabled =
                      (firstDate != null && cellDate < firstDate) ||
                      (lastDate != null && cellDate > lastDate);
                    return (
                      <Pressable
                        key={colIdx}
                        disabled={disabled}
                        onPress={() => setSelected(cellDate)}
                        style={{
                          width: `${100 / 7}%`,
                          height: 40,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <View
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 18,
                            backgroundColor: isSel
                              ? AppTheme.primary
                              : 'transparent',
                            borderWidth: !isSel && isToday ? 1 : 0,
                            borderColor: AppTheme.primary,
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <AppText
                            style={{
                              fontSize: 13,
                              color: disabled
                                ? AppTheme.textMuted
                                : isSel
                                  ? '#FFFFFF'
                                  : isToday
                                    ? AppTheme.primaryLight
                                    : AppTheme.textPrimary,
                              fontWeight: isSel ? '700' : '400',
                            }}
                          >
                            {day}
                          </AppText>
                        </View>
                      </Pressable>
                    );
                  })}
              </View>
            ))}
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              paddingHorizontal: 12,
              paddingBottom: 12,
              gap: 8,
            }}
          >
            <DialogTextButton label="Cancel" onPress={onCancel} />
            <DialogTextButton
              label="OK"
              onPress={() => onConfirm(selected)}
              bold
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
