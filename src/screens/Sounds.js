// Sounds — live search, category chips, all 110 sounds.
// Tap a row to add it to the live mix; tap again to remove it.
import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, FlatList, TextInput, StyleSheet } from 'react-native';
import Icon from '../components/Icon';
import { ScreenHeader, IconTile } from '../components/ui';
import { SOUNDS, CATS, CAT_GRAD } from '../data';
import { store, toggleSound } from '../store';
import { usePlayback } from '../hooks';
import { RADIUS, SHADOW, FONT } from '../theme';

export default function Sounds({ theme, onSettings }) {
  usePlayback();
  const [cat, setCat] = useState('All');
  const [query, setQuery] = useState('');

  const list = useMemo(() => SOUNDS.filter(s =>
    (cat === 'All' || s.cat === cat) &&
    (s.name + ' ' + s.cat + ' ' + s.desc).toLowerCase().includes(query.trim().toLowerCase())
  ), [cat, query]);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
        <ScreenHeader title="Sounds" theme={theme} onSettings={onSettings}
          lede={'Tap ✓ to add a sound. Tap ✕ to take it out.\nThey all play together.'} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search 110 sounds"
          placeholderTextColor={theme.muted}
          accessibilityLabel="Search sounds"
          style={[styles.search, { backgroundColor: theme.card, borderColor: theme.line, color: theme.ink }]}
        />
        <View style={styles.chips}>
          {CATS.map(c => {
            const active = cat === c;
            return (
              <Pressable
                key={c}
                onPress={() => setCat(c)}
                style={[styles.chip, { borderColor: theme.line, backgroundColor: active ? theme.primary : theme.card }]}
              >
                <Text style={{ color: active ? theme.onPrimary : theme.ink, fontFamily: FONT.semi, fontSize: 13.5 }}>{c}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <FlatList
        data={list}
        keyExtractor={s => s.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 10 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={{ color: theme.muted, fontFamily: FONT.body, textAlign: 'center', marginTop: 30, fontSize: 15 }}>
            No sounds match. Try “rain” or “workout”.
          </Text>
        }
        renderItem={({ item: s }) => {
          const on = store.layers.has(s.id);
          return (
            <Pressable
              onPress={() => toggleSound(s.id)}
              accessibilityLabel={(on ? 'Remove ' : 'Add ') + s.name}
              style={({ pressed }) => [styles.row, {
                backgroundColor: theme.card, borderColor: on ? theme.primary : theme.line,
                borderWidth: on ? 1.5 : 1, opacity: pressed ? 0.85 : 1,
              }]}
            >
              <IconTile icon={s.icon} colors={CAT_GRAD[s.cat]} size={44} iconSize={22} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.rowName, { color: theme.ink }]}>{s.name}</Text>
                <Text style={[styles.rowDesc, { color: theme.muted }]} numberOfLines={1}>{s.desc}</Text>
              </View>
              <Pressable
                onPress={() => toggleSound(s.id)}
                accessibilityLabel={(on ? 'Remove ' : 'Add ') + s.name}
                hitSlop={6}
                style={[styles.check, { backgroundColor: on ? theme.primary : theme.card, borderColor: on ? theme.primary : theme.line }]}
              >
                <Icon name={on ? 'close' : 'check'} size={17} color={on ? theme.onPrimary : theme.muted} />
              </Pressable>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: { borderWidth: 1, borderRadius: RADIUS.tile, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, fontFamily: FONT.body, marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: RADIUS.card, padding: 12, ...SHADOW },
  rowName: { fontSize: 16, fontFamily: FONT.semi },
  rowDesc: { fontSize: 12.5, fontFamily: FONT.body, marginTop: 1 },
  check: { width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
