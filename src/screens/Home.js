// Home — greeting, "How does your mind feel?", 4 pastel mode cards in a
// 2-column grid (web Theme v4), Continue list. One tap on a mode plays
// immediately and opens the player (web parity).
import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import Icon from '../components/Icon';
import BrandLogo from '../components/BrandLogo';
import { IconTile } from '../components/ui';
import { MODES, PRESETS, byId, CAT_GRAD } from '../data';
import { store, playMix, getStartChoice } from '../store';
import { usePlayback } from '../hooks';
import { RADIUS, SHADOW, FONT } from '../theme';

export default function Home({ theme, dark, go, onSettings, onToggleDark, onPickStart, toast }) {
  usePlayback();
  const h = new Date().getHours();
  const greeting = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  // The user's own name (asked in onboarding, editable in Settings) —
  // build 7 hardcoded a name here; blank means greet without a name.
  const userName = (store.userName || '').trim();
  // Mode cards in explicit rows of two (build 8 — see styles.modeRow).
  const modeRows = [];
  for (let i = 0; i < MODES.length; i += 2) modeRows.push(MODES.slice(i, i + 2));

  const cont = [
    ...store.saved.slice(0, 2).map(m => ({ name: m.name, mix: m.mix })),
    { name: 'Study Flow', mix: PRESETS[0].mix },
  ];

  const playEntry = (m) => { playMix(m.mix, m.name); go('player'); };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.head}>
        <View style={styles.brandRow}>
          <BrandLogo size={38} />
          <Text style={[styles.brandName, { color: theme.muted }]}>Focera</Text>
        </View>
        <View style={styles.headActions}>
          <Pressable
            onPress={onToggleDark}
            accessibilityLabel="Toggle night mode"
            style={({ pressed }) => [styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.line, opacity: pressed ? 0.7 : 1 }]}
          >
            <Icon name={dark ? 'sun' : 'moon'} size={21} color={theme.ink} />
          </Pressable>
          <Pressable
            onPress={onSettings}
            accessibilityLabel="Settings"
            style={({ pressed }) => [styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.line, opacity: pressed ? 0.7 : 1 }]}
          >
            <Icon name="gear" size={21} color={theme.ink} />
          </Pressable>
        </View>
      </View>

      <Text style={[styles.greeting, { color: theme.ink }]}>{greeting}{userName ? `,${'\n'}${userName}` : ''}</Text>
      <Text style={[styles.lede, { color: theme.muted }]}>How does your mind feel?</Text>

      {(() => {
        const c = getStartChoice();
        if (!c) {
          return (
            <Pressable
              onPress={onPickStart}
              style={({ pressed }) => [styles.startCard, { backgroundColor: theme.card, borderColor: theme.line, opacity: pressed ? 0.85 : 1 }]}
            >
              <IconTile icon="sparkle" colors={[theme.sky, theme.sky]} size={46} iconSize={23} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.startEyebrow}>Your start</Text>
                <Text style={[styles.startName, { color: theme.ink }]}>Pick your start sound</Text>
                <Text style={[styles.startSub, { color: theme.muted }]} numberOfLines={1}>Choose the sound or mix that starts your day</Text>
              </View>
              <Icon name="chev" size={20} color={theme.muted} />
            </Pressable>
          );
        }
        return (
          <View style={[styles.startCard, { backgroundColor: c.cat ? CAT_GRAD[c.cat][0] : (c.picked ? theme.lavender : theme.sky), borderColor: 'transparent' }]}>
            <View style={[styles.modeIcon, { backgroundColor: 'rgba(255,255,255,0.8)', marginBottom: 0 }]}>
              <Icon name={c.icon} size={23} color="#211d19" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.startEyebrow, { color: 'rgba(33,29,25,0.55)' }]}>Your start</Text>
              <Text style={[styles.startName, { color: '#211d19' }]} numberOfLines={1}>{c.label}</Text>
              <Text style={[styles.startSub, { color: 'rgba(33,29,25,0.62)' }]} numberOfLines={1}>{c.sub}</Text>
              <Pressable onPress={onPickStart} style={styles.startChange} accessibilityLabel="Change your start">
                <Text style={{ fontSize: 13, fontFamily: FONT.bold, color: '#211d19' }}>Change</Text>
              </Pressable>
            </View>
            <Pressable
              onPress={() => { playMix(c.mix, c.label); go('player'); }}
              accessibilityLabel={'Play ' + c.label}
              style={({ pressed }) => [styles.startPlay, { opacity: pressed ? 0.85 : 1 }]}
            >
              <Icon name="play" size={24} color="#ffffff" />
            </Pressable>
          </View>
        );
      })()}

      {modeRows.map((row, ri) => (
        <View key={ri} style={styles.modeRow}>
          {row.map(m => (
            <Pressable
              key={m.id}
              onPress={() => playEntry(m)}
              style={({ pressed }) => [styles.modeCard, { backgroundColor: m.bg, opacity: pressed ? 0.85 : 1 }]}
            >
              <View style={[styles.modeIcon, { backgroundColor: theme.modeIconTile }]}>
                <Icon name={m.icon} size={24} color="#211d19" />
              </View>
              <Text style={styles.modeName}>{m.name}</Text>
              <Text style={[styles.modeSub, { color: theme.modeSub }]}>{m.sub}</Text>
              <View style={styles.modeArrow}>
                <Icon name="chev" size={16} color="#211d19" />
              </View>
            </Pressable>
          ))}
          {row.length === 1 && <View style={styles.modeCardSpacer} />}
        </View>
      ))}

      <Text style={[styles.sectionTitle, { color: theme.muted }]}>Continue</Text>
      <View style={{ gap: 10 }}>
        {cont.map((m, i) => (
          <View key={i} style={[styles.row, { backgroundColor: theme.card, borderColor: theme.line }]}>
            <IconTile icon="music" colors={[theme.lavender, theme.lavender]} size={42} iconSize={21} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.rowName, { color: theme.ink }]} numberOfLines={1}>{m.name}</Text>
              <Text style={[styles.rowDesc, { color: theme.muted }]} numberOfLines={1}>
                {m.mix.map(x => byId[x[0]]?.name).filter(Boolean).join(' + ')}
              </Text>
            </View>
            <Pressable
              onPress={() => playEntry(m)}
              accessibilityLabel={'Play ' + m.name}
              style={({ pressed }) => [styles.rowPlay, { backgroundColor: theme.primary, opacity: pressed ? 0.7 : 1 }]}
            >
              <Icon name="play" size={18} color={theme.onPrimary} />
            </Pressable>
          </View>
        ))}
      </View>

      <Text style={[styles.footNote, { color: theme.muted }]}>
        No streaks. No scores.{'\n'}Nothing to fall behind on.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 28 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandName: { fontSize: 17, fontFamily: FONT.semi },
  headActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center', ...SHADOW },
  greeting: { fontSize: 32, fontFamily: FONT.serif, letterSpacing: -0.5, marginTop: 22, lineHeight: 38 },
  lede: { fontSize: 17, fontFamily: FONT.body, marginTop: 6, marginBottom: 18 },
  // Build 8: explicit rows of two flex:1 cards. The old grid used
  // width:'48%' + flexWrap + flexGrow — on a real iPhone (build 7)
  // that rendered as one full-width stacked column (the pair plus the
  // 12px gap could exceed the line box, so each card wrapped onto its
  // own line and flexGrow stretched it full-width). Rows can't wrap.
  modeRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  modeCard: {
    flex: 1, minHeight: 158, borderRadius: 26, padding: 18,
    position: 'relative', ...SHADOW,
  },
  modeCardSpacer: { flex: 1 },
  modeIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  modeName: { fontSize: 21, fontFamily: FONT.serif, color: '#211d19' },
  modeSub: { fontSize: 14.5, fontFamily: FONT.body, marginTop: 3, paddingRight: 34 },
  modeArrow: {
    position: 'absolute', right: 14, bottom: 14, width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#211d19', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3,
  },
  startCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 26, borderWidth: 1, padding: 16, marginBottom: 14, ...SHADOW },
  startEyebrow: { fontSize: 11, fontFamily: FONT.bold, letterSpacing: 0.9, textTransform: 'uppercase', color: '#8a8178', marginBottom: 2 },
  startName: { fontSize: 20, fontFamily: FONT.serif },
  startSub: { fontSize: 13, fontFamily: FONT.body, marginTop: 1 },
  startChange: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, marginTop: 8 },
  startPlay: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#211d19', alignItems: 'center', justifyContent: 'center', shadowColor: '#211d19', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.28, shadowRadius: 24, elevation: 5 },
  sectionTitle: { fontSize: 13, fontFamily: FONT.bold, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 24, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: RADIUS.card, borderWidth: 1, padding: 12, ...SHADOW },
  rowName: { fontSize: 16, fontFamily: FONT.semi },
  rowDesc: { fontSize: 12.5, fontFamily: FONT.body, marginTop: 1 },
  rowPlay: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  footNote: { textAlign: 'center', fontSize: 13, fontFamily: FONT.body, lineHeight: 19, marginTop: 26 },
});
