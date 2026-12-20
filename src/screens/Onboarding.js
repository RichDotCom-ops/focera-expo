// Welcome/onboarding — 3 swipeable pages, Skip, dots, Next/Get started.
// A soft, low piano (Soft Piano at 0.22) starts on the first tap and
// stops when the user finishes or skips (web parity; iOS requires a
// gesture before audio anyway).
import React, { useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, StyleSheet, Dimensions } from 'react-native';
import Icon from '../components/Icon';
import BrandLogo from '../components/BrandLogo';
import { PrimaryButton } from '../components/ui';
import { Layer, initAudio } from '../engine';
import { store, setUserName } from '../store';
import { byId } from '../data';
import { FONT } from '../theme';

const W = Dimensions.get('window').width;

const PAGES = [
  { kind: 'logo', title: 'Welcome to Focera', body: 'Music that moves with your mind.\nMade for ADHD brains.' },
  { kind: 'name', title: 'What is your name?', body: 'So Focera can say hello properly.\nYou can skip this — and change it anytime in Settings.' },
  { kind: 'icon', icon: 'wind', title: 'How does your mind feel?', body: 'Calm down, focus, get moving, or sleep.\nOne tap and the sound starts.' },
  { kind: 'icon', icon: 'layers', title: 'Make it yours', body: 'Layer 110 sounds together — rain, fire, piano, guitar — save your mix, and share it with a friend.', note: 'No streaks. No scores. Nothing to fall behind on.' },
];

export default function Onboarding({ theme, onDone }) {
  const [page, setPage] = useState(0);
  const [name, setName] = useState(store.userName || '');
  const scrollRef = useRef(null);
  const pianoRef = useRef(null);
  const pianoStartedRef = useRef(false);

  const startPiano = () => {
    // Build 8: never do audio setup synchronously in a touch. Init is
    // async (App also starts it after first render); the piano layer
    // is created once init resolves, and any failure just means no
    // piano — onboarding must never stall or crash on audio.
    if (pianoRef.current || pianoStartedRef.current) return;
    pianoStartedRef.current = true;
    initAudio().then(ok => {
      if (!ok || pianoRef.current) return;
      try { pianoRef.current = new Layer(byId['soft-piano'], 0.22); }
      catch (e) { pianoRef.current = null; }
    }).catch(() => {});
  };
  const finish = () => {
    setUserName(name);
    if (pianoRef.current) { pianoRef.current.stop(0.9); pianoRef.current = null; }
    onDone();
  };
  const next = () => {
    startPiano();
    if (page >= PAGES.length - 1) { finish(); return; }
    scrollRef.current?.scrollTo({ x: W * (page + 1), animated: true });
  };

  return (
    <View style={[styles.wrap, { backgroundColor: theme.bg }]} onTouchStart={startPiano}>
      <Pressable onPress={finish} style={styles.skip} accessibilityLabel="Skip">
        <Text style={{ color: theme.muted, fontFamily: FONT.semi, fontSize: 15.5 }}>Skip</Text>
      </Pressable>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={e => setPage(Math.round(e.nativeEvent.contentOffset.x / W))}
        style={{ flex: 1 }}
      >
        {PAGES.map((p, i) => (
          <View key={i} style={[styles.page, { width: W }]}>
            {p.kind === 'logo'
              ? <BrandLogo size={110} />
              : p.kind === 'name'
                ? (
                  <View style={[styles.bigIcon, { backgroundColor: theme.softTile }]}>
                    <Icon name="sparkle" size={54} color={theme.primary} />
                  </View>
                )
                : (
                  <View style={[styles.bigIcon, { backgroundColor: theme.softTile }]}>
                    <Icon name={p.icon} size={54} color={theme.primary} />
                  </View>
                )}
            <Text style={[styles.title, { color: theme.ink }]}>{p.title}</Text>
            <Text style={[styles.body, { color: theme.muted }]}>{p.body}</Text>
            {p.kind === 'name' && (
              <TextInput
                value={name}
                onChangeText={t => { setName(t); setUserName(t); }}
                placeholder="Your name"
                placeholderTextColor={theme.muted}
                autoCorrect={false}
                maxLength={30}
                returnKeyType="done"
                accessibilityLabel="Your name"
                style={[styles.nameInput, { backgroundColor: theme.card, borderColor: theme.line, color: theme.ink }]}
              />
            )}
            {!!p.note && <Text style={[styles.note, { color: theme.primary }]}>{p.note}</Text>}
          </View>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {PAGES.map((_, i) => (
          <View key={i} style={[styles.dot, { backgroundColor: i === page ? theme.primary : theme.line }]} />
        ))}
      </View>
      <View style={{ paddingHorizontal: 20, paddingBottom: 30 }}>
        <PrimaryButton title={page >= PAGES.length - 1 ? 'Get started' : 'Next'} onPress={next} theme={theme} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  skip: { position: 'absolute', top: 56, right: 20, zIndex: 2, padding: 8 },
  page: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 34 },
  bigIcon: { width: 110, height: 110, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 27, fontFamily: FONT.serif, textAlign: 'center', marginTop: 26, letterSpacing: -0.4 },
  body: { fontSize: 16, fontFamily: FONT.body, lineHeight: 23, textAlign: 'center', marginTop: 12 },
  nameInput: {
    marginTop: 22, width: '100%', borderWidth: 1, borderRadius: 20,
    paddingHorizontal: 18, paddingVertical: 15, fontSize: 17, fontFamily: FONT.semi, textAlign: 'center',
  },
  note: { fontSize: 15, fontFamily: FONT.semi, textAlign: 'center', marginTop: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 7, paddingVertical: 18 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
