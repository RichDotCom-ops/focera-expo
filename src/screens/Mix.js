// Mix — current mix with per-sound volume sliders, save (AsyncStorage),
// saved mixes, preset mixes, share-my-mix link. Web parity.
import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, StyleSheet, Share } from 'react-native';
import Slider from '@react-native-community/slider';
import Icon from '../components/Icon';
import { ScreenHeader, IconTile, PrimaryButton } from '../components/ui';
import { PRESETS, byId, CAT_GRAD } from '../data';
import { store, activeIds, volOf, setLayerVolume, toggleSound, playMix, persistSaved, mixLink } from '../store';
import { usePlayback } from '../hooks';
import { RADIUS, SHADOW, FONT } from '../theme';

export default function Mix({ theme, go, onSettings, toast }) {
  usePlayback();
  const [name, setName] = useState('');
  const ids = activeIds();

  const save = () => {
    if (!ids.length) { toast('Add a sound first, then save'); return; }
    const n = name.trim() || 'My mix';
    store.saved.unshift({ name: n, mix: ids.map(id => [id, volOf(id)]) });
    persistSaved();
    setName('');
    toast('Saved "' + n + '"');
  };

  const share = async () => {
    const url = mixLink();
    if (!url) { toast('Play some sounds first, then share your mix'); return; }
    try { await Share.share({ title: 'Focera', message: 'My Focera mix: ' + (store.nowName || 'My Mix') + ' ' + url, url }); } catch (e) {}
  };

  const playEntry = (m) => { playMix(m.mix, m.name); go('player'); };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <ScreenHeader title="Your mix" theme={theme} onSettings={onSettings} lede="Adjust only what you need." />

      <View style={{ gap: 10 }}>
        {ids.length === 0 && (
          <Text style={[styles.empty, { color: theme.muted }]}>
            Nothing playing yet. Tap a mode on Home, or add sounds from the Sounds tab — they all layer together.
          </Text>
        )}
        {ids.map(id => {
          const s = byId[id];
          const v = volOf(id);
          return (
            <View key={id} style={[styles.mixRow, { backgroundColor: theme.card, borderColor: theme.line }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <IconTile icon={s.icon} colors={CAT_GRAD[s.cat]} size={42} iconSize={21} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.rowName, { color: theme.ink }]}>{s.name}</Text>
                  <Text style={[styles.rowDesc, { color: theme.muted }]}>{s.cat}</Text>
                </View>
                <Pressable
                  onPress={() => toggleSound(id)}
                  accessibilityLabel={'Stop ' + s.name}
                  style={[styles.rowPlay, { backgroundColor: theme.softTile }]}
                >
                  <Icon name="pause" size={17} color={theme.primary} />
                </Pressable>
              </View>
              <View style={styles.volRow}>
                <Slider
                  style={{ flex: 1, height: 32 }}
                  minimumValue={0}
                  maximumValue={100}
                  value={Math.round(v * 100)}
                  onValueChange={val => setLayerVolume(id, val / 100)}
                  minimumTrackTintColor={theme.primary}
                  maximumTrackTintColor={theme.line}
                  thumbTintColor={theme.primary}
                />
                <Text style={[styles.volPct, { color: theme.muted }]}>{Math.round(v * 100)}%</Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.saveRow}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Name your mix (e.g. Study Flow)"
          placeholderTextColor={theme.muted}
          maxLength={40}
          style={[styles.nameInput, { backgroundColor: theme.card, borderColor: theme.line, color: theme.ink }]}
        />
        <PrimaryButton title="Save mix" onPress={save} theme={theme} />
      </View>

      <Pressable onPress={share} style={({ pressed }) => [styles.shareBtn, { borderColor: theme.line, backgroundColor: theme.card, opacity: pressed ? 0.8 : 1 }]}>
        <Icon name="share" size={19} color={theme.primary} />
        <Text style={{ color: theme.primary, fontFamily: FONT.bold, fontSize: 15.5 }}>Share my mix</Text>
      </Pressable>

      <Text style={[styles.sectionTitle, { color: theme.muted }]}>Saved mixes</Text>
      <View style={{ gap: 10 }}>
        {store.saved.length === 0 && (
          <Text style={[styles.empty, { color: theme.muted }]}>No saved mixes yet. Build one above and save it — it stays on this device.</Text>
        )}
        {store.saved.map((m, i) => (
          <View key={i} style={[styles.row, { backgroundColor: theme.card, borderColor: theme.line }]}>
            <IconTile icon="heart" colors={[theme.lavender, theme.lavender]} size={42} iconSize={21} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.rowName, { color: theme.ink }]} numberOfLines={1}>{m.name}</Text>
              <Text style={[styles.rowDesc, { color: theme.muted }]} numberOfLines={1}>
                {m.mix.map(x => byId[x[0]]?.name).filter(Boolean).join(' + ')}
              </Text>
            </View>
            <Pressable onPress={() => playEntry(m)} accessibilityLabel={'Play ' + m.name} style={[styles.rowPlay, { backgroundColor: theme.softTile }]}>
              <Icon name="play" size={17} color={theme.primary} />
            </Pressable>
            <Pressable
              onPress={() => { store.saved.splice(i, 1); persistSaved(); toast('Mix deleted'); }}
              accessibilityLabel={'Delete ' + m.name}
              style={[styles.rowPlay, { backgroundColor: 'transparent' }]}
            >
              <Icon name="trash" size={19} color={theme.danger} />
            </Pressable>
          </View>
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: theme.muted }]}>Preset mixes</Text>
      <View style={{ gap: 10 }}>
        {PRESETS.map((m, i) => (
          <View key={i} style={[styles.row, { backgroundColor: theme.card, borderColor: theme.line }]}>
            <IconTile icon="sparkle" colors={[theme.butter, theme.butter]} size={42} iconSize={21} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.rowName, { color: theme.ink }]}>{m.name}</Text>
              <Text style={[styles.rowDesc, { color: theme.muted }]} numberOfLines={1}>{m.desc}</Text>
            </View>
            <Pressable onPress={() => playEntry(m)} accessibilityLabel={'Play ' + m.name} style={[styles.rowPlay, { backgroundColor: theme.softTile }]}>
              <Icon name="play" size={17} color={theme.primary} />
            </Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  empty: { fontSize: 14.5, fontFamily: FONT.body, lineHeight: 21, padding: 6 },
  mixRow: { borderRadius: RADIUS.card, borderWidth: 1, padding: 12, ...SHADOW },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: RADIUS.card, borderWidth: 1, padding: 12, ...SHADOW },
  rowName: { fontSize: 16, fontFamily: FONT.semi },
  rowDesc: { fontSize: 12.5, fontFamily: FONT.body, marginTop: 1 },
  rowPlay: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
  volRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2, paddingLeft: 54 },
  volPct: { width: 42, textAlign: 'right', fontSize: 13, fontFamily: FONT.semi },
  saveRow: { marginTop: 16, gap: 10 },
  nameInput: { borderWidth: 1, borderRadius: RADIUS.tile, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15.5, fontFamily: FONT.body },
  shareBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderRadius: RADIUS.tile, paddingVertical: 14, marginTop: 12 },
  sectionTitle: { fontSize: 13, fontFamily: FONT.bold, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 24, marginBottom: 10 },
});
