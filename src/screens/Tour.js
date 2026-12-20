// Guided tour — started from Settings → Help. Same 6 steps as the web
// tour; each step switches the tab behind the sheet. No floating help
// button anywhere (product rule).
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import BrandLogo from '../components/BrandLogo';
import { Sheet, PrimaryButton, GhostButton } from '../components/ui';
import { store } from '../store';
import { FONT } from '../theme';

export const TOUR = [
  { view: 'home', title: "Hi, I'm your guide", text: "I'll show you around Focera. It takes 20 seconds. Tap Next when you're ready." },
  { view: 'home', title: 'Home — how does your mind feel?', text: 'Tap Calm down, Focus, Get Moving, or Sleep. One tap and the sound starts. That is the whole idea.' },
  { view: 'sounds', title: 'Sounds — layer anything', text: '110 sounds: rain, fire, wind, piano, guitar, trumpet. Tap to add, tap again to remove. They all play together.' },
  { view: 'mixes', title: 'Mix — make it yours', text: 'Adjust each volume here, save your mix with a name, and share it with a friend as a link.' },
  { view: 'timer', title: 'Timer — one small step', text: 'Pick minutes, write your task, press Start. It goes full screen, and confetti when you finish.' },
  { view: 'home', title: 'Settings live top-right', text: 'The gear on every screen has dark mode and more. You got this.' },
];

export default function Tour({ step, theme, onNext, onSkip, toast }) {
  if (step == null) return null;
  const s = TOUR[step];
  const last = step >= TOUR.length - 1;
  // Personalize the greeting with the name from onboarding (build 8 —
  // build 7 hardcoded a name here). Blank name: plain greeting.
  const userName = (store.userName || '').trim();
  const title = step === 0 && userName ? `Hi ${userName}, I'm your guide` : s.title;
  return (
    <Sheet visible onClose={onSkip} theme={theme}>
      <View style={styles.head}>
        <BrandLogo size={42} />
        <Text style={[styles.title, { color: theme.ink }]}>{title}</Text>
      </View>
      <Text style={[styles.text, { color: theme.muted }]}>{s.text}</Text>
      <View style={styles.dots}>
        {TOUR.map((_, j) => (
          <View key={j} style={[styles.dot, { backgroundColor: j === step ? theme.primary : theme.line }]} />
        ))}
      </View>
      <PrimaryButton
        title={last ? 'Got it' : 'Next'}
        theme={theme}
        onPress={() => {
          if (last) { onSkip(); toast('Anytime you need me, tap the logo'); }
          else onNext();
        }}
      />
      {!last && <GhostButton title="Skip tour" onPress={onSkip} theme={theme} />}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  title: { fontSize: 18, fontFamily: FONT.serif, flex: 1 },
  text: { fontSize: 15.5, fontFamily: FONT.body, lineHeight: 22 },
  dots: { flexDirection: 'row', gap: 6, marginVertical: 16 },
  dot: { width: 7, height: 7, borderRadius: 4 },
});
