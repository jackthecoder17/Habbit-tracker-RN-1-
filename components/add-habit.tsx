import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Props = {
  onAdd: (title: string) => void;
};

export function AddHabit({ onAdd }: Props) {
  const [value, setValue] = useState('');
  const scheme = useColorScheme() ?? 'light';
  const c = Colors[scheme];

  const submit = () => {
    const t = value.trim();
    if (!t) return;
    onAdd(t);
    setValue('');
    Keyboard.dismiss();
  };

  return (
    <View
      style={[
        styles.shell,
        {
          backgroundColor: c.card,
          borderColor: c.border,
        },
        scheme === 'light' ? styles.shadowLight : styles.shadowDark,
      ]}>
      <View style={[styles.iconWrap, { backgroundColor: c.cardMuted }]}>
        <Ionicons name="add" size={22} color={c.tint} />
      </View>
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder="New habit…"
        placeholderTextColor={c.textSecondary}
        onSubmitEditing={submit}
        returnKeyType="done"
        style={[styles.input, { color: c.text }]}
      />
      <Pressable
        onPress={submit}
        style={({ pressed }) => [
          styles.addBtn,
          { backgroundColor: c.tint, opacity: pressed ? 0.88 : 1 },
        ]}>
        <ThemedText style={styles.addLabel} lightColor="#fff" darkColor="#0C0F0E">
          Add
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 6,
    marginBottom: 20,
    gap: 8,
  },
  shadowLight: Platform.select({
    ios: {
      shadowColor: '#1A1D1C',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
    },
    android: { elevation: 2 },
    default: {},
  }),
  shadowDark: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
    },
    android: { elevation: 3 },
    default: {},
  }),
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    paddingRight: 8,
  },
  addBtn: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
  },
  addLabel: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
