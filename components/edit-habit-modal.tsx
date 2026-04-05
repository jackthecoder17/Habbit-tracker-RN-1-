import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Habit } from '@/types/habit';

type Props = {
  visible: boolean;
  habit: Habit | null;
  onClose: () => void;
  onSaveTitle: (title: string) => void;
  onArchive: () => void;
  onDelete: () => void;
};

export function EditHabitModal({
  visible,
  habit,
  onClose,
  onSaveTitle,
  onArchive,
  onDelete,
}: Props) {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (habit) setTitle(habit.title);
  }, [habit]);

  if (!visible || !habit) return null;

  const save = () => {
    const t = title.trim();
    if (t) onSaveTitle(t);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: c.card, borderColor: c.border }]}>
          <View style={styles.sheetHeader}>
            <ThemedText type="subtitle">Edit habit</ThemedText>
            <Pressable onPress={onClose} hitSlop={12}>
              <Ionicons name="close" size={24} color={c.icon} />
            </Pressable>
          </View>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Habit name"
            placeholderTextColor={c.textSecondary}
            style={[
              styles.input,
              { color: c.text, borderColor: c.border, backgroundColor: c.cardMuted },
            ]}
            onSubmitEditing={save}
          />
          <Pressable
            onPress={save}
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: c.tint, opacity: pressed ? 0.88 : 1 },
            ]}>
            <ThemedText style={styles.primaryLabel} lightColor="#fff" darkColor="#0C0F0E">
              Save
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={() => {
              onArchive();
              onClose();
            }}
            style={({ pressed }) => [styles.secondaryBtn, { opacity: pressed ? 0.8 : 1 }]}>
            <ThemedText style={{ color: c.textSecondary }}>
              {habit.archived ? 'Restore to list' : 'Archive habit'}
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={() => {
              onDelete();
              onClose();
            }}
            style={({ pressed }) => [styles.dangerBtn, { opacity: pressed ? 0.85 : 1 }]}>
            <ThemedText style={{ color: c.streak, fontWeight: '600' }}>Delete permanently</ThemedText>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  primaryBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  dangerBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
});
