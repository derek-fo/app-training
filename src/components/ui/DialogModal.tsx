import React, { useEffect } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, type ButtonVariant } from '@/components/ui/Button';
import { FramedCard } from '@/components/ui/FramedCard';
import { COLORS } from '@/theme/tokens';

export interface DialogAction {
  label: string;
  variant?: ButtonVariant;
  onPress: () => void;
  disabled?: boolean;
}

interface DialogModalProps {
  visible: boolean;
  cardTitle?: string;
  title: string;
  message: string;
  error?: string | null;
  actions: DialogAction[];
  dismissible?: boolean;
  onDismiss?: () => void;
}

export function DialogModal({
  visible,
  cardTitle = 'CONFIRMAÇÃO',
  title,
  message,
  error,
  actions,
  dismissible = true,
  onDismiss,
}: DialogModalProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  useEffect(() => {
    if (!visible || !dismissible || !onDismiss || Platform.OS !== 'web') {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onDismiss();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, dismissible, onDismiss]);

  if (!visible) {
    return null;
  }

  const topPadding = Math.max(insets.top, 16) + 12;
  const bottomPadding = Math.max(insets.bottom, 16) + 12;
  const availableHeight = Math.max(240, windowHeight - topPadding - bottomPadding);
  const maxModalHeight = Math.min(
    availableHeight,
    Math.round(windowHeight * 0.88),
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (dismissible) {
          onDismiss?.();
        }
      }}
    >
      <View
        className="flex-1 items-center justify-center px-4"
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.76)',
          paddingTop: topPadding,
          paddingBottom: bottomPadding,
        }}
      >
        {/* Backdrop press area */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar janela"
          onPress={() => {
            if (dismissible) {
              onDismiss?.();
            }
          }}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
          }}
        />

        <View
          className="w-full max-w-[440px]"
          style={{ maxHeight: maxModalHeight, flexShrink: 1 }}
        >
          <FramedCard
            title={cardTitle}
            accent
            style={{
              maxHeight: maxModalHeight,
              flexShrink: 1,
              overflow: 'hidden',
            }}
            bodyStyle={{ flexShrink: 1, minHeight: 0 }}
            rightSlot={
              dismissible && onDismiss ? (
                <Pressable
                  onPress={onDismiss}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar"
                  hitSlop={10}
                  className="min-w-[36px] min-h-[36px] items-center justify-center -mr-1.5 active:opacity-70"
                >
                  <X size={18} color={COLORS.textSecondary} />
                </Pressable>
              ) : undefined
            }
          >
            <ScrollView
              style={{ flexShrink: 1, minHeight: 0 }}
              showsVerticalScrollIndicator
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
            >
              <View className="gap-4">
                <View className="gap-1.5">
                  <Text className="font-display text-[20px] leading-[25px] text-text">
                    {title}
                  </Text>
                  <Text className="font-sans text-[14px] leading-[21px] text-text-secondary">
                    {message}
                  </Text>
                </View>

                {error ? (
                  <View className="bg-surface-elevated border border-error px-3 py-2.5">
                    <Text className="font-sans text-[13px] leading-[19px] text-error">
                      {error}
                    </Text>
                  </View>
                ) : null}

                <View className="gap-2.5 pt-1">
                  {actions.map((action, index) => (
                    <Button
                      key={`${action.label}-${index}`}
                      label={action.label}
                      variant={action.variant ?? (index === 0 ? 'primary' : 'secondary')}
                      disabled={action.disabled}
                      onPress={action.onPress}
                    />
                  ))}
                </View>
              </View>
            </ScrollView>
          </FramedCard>
        </View>
      </View>
    </Modal>
  );
}
