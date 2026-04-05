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

type Props = {
  visible: boolean;
  initialText: string;
  title: string;
  onClose: () => void;
  onSave: (text: string) => void;
};

export function DayNoteModal({ visible, initialText, title, onClose, onSave }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];
  const [text, setText] = useState('');

  useEffect(() => {
    if (visible) setText(initialText);
  }, [visible, initialText]);

  const save = () => {
    onSave(text);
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
            <ThemedText type="subtitle" numberOfLines={2}>
              {title}
            </ThemedText>
            <Pressable onPress={onClose} hitSlop={12}>
              <Ionicons name="close" size={24} color={c.icon} />
            </Pressable>
          </View>
          <ThemedText style={[styles.hint, { color: c.textSecondary }]}>
            Optional note for today (how it felt, context, etc.)
          </ThemedText>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Write something…"
            placeholderTextColor={c.textSecondary}
            multiline
            numberOfLines={4}
            style={[
              styles.input,
              { color: c.text, borderColor: c.border, backgroundColor: c.cardMuted },
            ]}
          />
          <Pressable
            onPress={save}
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: c.tint, opacity: pressed ? 0.88 : 1 },
            ]}>
            <ThemedText style={styles.primaryLabel} lightColor="#fff" darkColor="#0C0F0E">
              Save note
            </ThemedText>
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
    gap: 12,
    maxHeight: '80%',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  hint: {
    fontSize: 14,
    lineHeight: 20,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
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
});
