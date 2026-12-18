// Focus Timer — Theme v4.1 (Hassan's reference photo, synced from the web
// app's styles.css v4.1 block): big soft white disc behind the center text,
// two thin orbit rings, floating pastel dots, black dot riding the ring,
// tiny gold sparkle under the subtext, white preset pills (active = ink
// with warm gold glow), white task bar, Reset as a line—text—line divider.
// Ring FILLS as time passes. 5/10/25/45/60 chips, task input, full-screen
// mode, fade-sound-out toggle, chime + pastel confetti on finish.
// No mascot inside the ring (product rule).
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, StyleSheet, Animated, Switch, Dimensions, Modal } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop, Polygon } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Icon from '../components/Icon';
import { ScreenHeader, PrimaryButton } from '../components/ui';
import { store, activeIds, stopAll } from '../store';
import { getMaster, getCtx } from '../engine';
import { chime } from '../chime';
import { usePlayback } from '../hooks';
import { FONT } from '../theme';

const RING_R = 124, CIRC = 2 * Math.PI * RING_R; // ≈779 like the web ring
const CONFETTI_COLORS = ['#cfc9ec', '#f5d67a', '#b3c69c', '#f6ddd2', '#211d19', '#b9cfe0'];
const PRESET_MINS = [5, 10, 25, 45, 60];

function fmt(s) {
  s = Math.max(0, Math.ceil(s));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

// Web .float-star s1–s5: pastel dots at fixed spots around the ring.
const FLOAT_DOTS = [
  { left: 0.04, top: 0.16, d: 14, color: '#cfc9ec' },
  { right: 0.05, top: 0.10, d: 18, color: '#f5d67a' },
  { left: 0.09, bottom: 0.14, d: 14, color: '#b3c69c' },
  { right: 0.08, bottom: 0.20, d: 11, color: '#f6ddd2' },
  { right: 0.16, top: 0.44, d: 10, color: '#b9cfe0' },
];
function FloatingDots({ size }) {
  return (
    <>
      {FLOAT_DOTS.map((d, i) => (
        <View key={i} style={{
          position: 'absolute',
          left: d.left !== undefined ? d.left * size : undefined,
          right: d.right !== undefined ? d.right * size : undefined,
          top: d.top !== undefined ? d.top * size : undefined,
          bottom: d.bottom !== undefined ? d.bottom * size : undefined,
          width: d.d, height: d.d, borderRadius: d.d / 2,
          backgroundColor: d.color, opacity: 0.9,
          shadowColor: '#211d19', shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.15, shadowRadius: 14, elevation: 3,
        }} />
      ))}
    </>
  );
}

// Tiny gold four-point sparkle under the disc subtext (web .disc-sparkle).
function DiscSparkle() {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16" style={{ marginTop: 12 }}>
      <Polygon
        points="8,0 9.92,6.08 16,8 9.92,9.92 8,16 6.08,9.92 0,8 6.08,6.08"
        fill="#c9a24d"
      />
    </Svg>
  );
}

function Ring({ size, progress, theme, dark, children }) {
  const stroke = 10; // web v4.1 .ring-bg/.ring-fg stroke-width
  const viewSize = 280;
  const angle = -Math.PI / 2 + progress * Math.PI * 2;
  const dotR = (RING_R / viewSize) * size;
  const cx = size / 2 + Math.cos(angle) * dotR;
  const cy = size / 2 + Math.sin(angle) * dotR;
  const disc = size * 0.76; // web .timer-center::before width:76%
  const orbitColor = dark ? 'rgba(246,241,231,0.10)' : 'rgba(33,29,25,0.07)';
  const orbitColor2 = dark ? 'rgba(246,241,231,0.06)' : 'rgba(33,29,25,0.045)';
  return (
    <View style={{ width: size, height: size, alignSelf: 'center' }}>
      {/* Thin orbit rings (web .orbit.o1 inset:6px, .o2 inset:-14px) */}
      <View pointerEvents="none" style={{
        position: 'absolute', left: -14, top: -14, width: size + 28, height: size + 28,
        borderRadius: (size + 28) / 2, borderWidth: 1.5, borderColor: orbitColor2,
      }} />
      <View pointerEvents="none" style={{
        position: 'absolute', left: 6, top: 6, width: size - 12, height: size - 12,
        borderRadius: (size - 12) / 2, borderWidth: 1.5, borderColor: orbitColor,
      }} />
      {/* Soft white disc behind the center text. Web is a radial gradient
          (#fffef9 -> #f8efdd); RN has no radial, so a vertical linear
          gradient in the same tones approximates it. Dark mode uses the
          dark card tones so the cream text stays readable. */}
      <LinearGradient
        colors={dark ? ['#38302a', '#2b2521'] : ['#fffef9', '#f8efdd']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{
          position: 'absolute', left: (size - disc) / 2, top: (size - disc) / 2,
          width: disc, height: disc, borderRadius: disc / 2,
          shadowColor: '#211d19', shadowOffset: { width: 0, height: 24 },
          shadowOpacity: dark ? 0.35 : 0.13, shadowRadius: 50, elevation: 8,
        }}
      />
      <FloatingDots size={size} />
      <Svg width={size} height={size} viewBox="0 0 280 280">
        <Defs>
          <SvgGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={dark ? '#a79c8f' : '#57504a'} />
            <Stop offset="1" stopColor={dark ? '#f6f1e7' : '#211d19'} />
          </SvgGradient>
        </Defs>
        <Circle cx="140" cy="140" r={RING_R} stroke={dark ? theme.line : '#ffffff'} strokeWidth={stroke} fill="none" />
        <Circle
          cx="140" cy="140" r={RING_R} stroke="url(#ringGrad)" strokeWidth={stroke} fill="none"
          strokeLinecap="round" strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - progress)}
          transform="rotate(-90 140 140)"
        />
      </Svg>
      <View style={[styles.ringCenter, { width: size, height: size }]}>{children}</View>
      {/* Black dot riding the ring (web .ring-star, always visible) */}
      <View style={{
        position: 'absolute', left: cx - 13, top: cy - 13, width: 26, height: 26, borderRadius: 13,
        backgroundColor: dark ? '#f6f1e7' : '#211d19',
        shadowColor: '#211d19', shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4, shadowRadius: 8, elevation: 4,
      }} />
    </View>
  );
}

// Reset as a divider: line — Reset — line (web #timerReset::before/after).
function ResetDivider({ onPress, theme }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel="Reset"
      style={({ pressed }) => [styles.resetRow, { opacity: pressed ? 0.6 : 1 }]}
    >
      <View style={[styles.resetLine, { backgroundColor: theme.line }]} />
      <Text style={{ color: theme.muted, fontSize: 16, fontFamily: FONT.semi }}>Reset</Text>
      <View style={[styles.resetLine, { backgroundColor: theme.line }]} />
    </Pressable>
  );
}

function Confetti({ fireKey }) {
  const pieces = useRef(
    Array.from({ length: 70 }, (_, i) => ({
      left: Math.random() * Dimensions.get('window').width,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: Math.random() * 700,
      size: 7 + Math.random() * 6,
      anim: new Animated.Value(-30),
    }))
  ).current;
  useEffect(() => {
    if (!fireKey) return;
    const h = Dimensions.get('window').height;
    const anims = pieces.map(p => {
      p.anim.setValue(-30);
      return Animated.timing(p.anim, { toValue: h + 40, duration: 2600, delay: p.delay, useNativeDriver: true });
    });
    Animated.parallel(anims).start();
  }, [fireKey, pieces]);
  if (!fireKey) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => (
        <Animated.View key={i} style={{
          position: 'absolute', left: p.left, width: p.size, height: p.size * 0.6,
          backgroundColor: p.color, transform: [{ translateY: p.anim }, { rotate: (i * 37) % 360 + 'deg' }],
        }} />
      ))}
    </View>
  );
}

export default function Timer({ theme, dark, onSettings, toast }) {
  usePlayback();
  const [total, setTotal] = useState(25 * 60);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [task, setTask] = useState('');
  const [fadeOut, setFadeOut] = useState(true);
  const [full, setFull] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const endAtRef = useRef(null);
  const tickRef = useRef(null);
  const fadeRef = useRef(fadeOut);
  fadeRef.current = fadeOut;

  const stopTick = () => { if (tickRef.current) clearInterval(tickRef.current); tickRef.current = null; };

  const done = () => {
    stopTick();
    setRunning(false);
    setLeft(0);
    chime();
    setConfettiKey(k => k + 1);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    toast('Done. Nice work — that counted.');
    if (fadeRef.current && activeIds().length) {
      const master = getMaster(), ctx = getCtx();
      if (master && ctx) {
        master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 6);
        setTimeout(() => { stopAll(); const m = getMaster(); if (m) m.gain.value = 1; }, 6500);
      }
    }
  };

  const toggle = () => {
    if (running) {
      setLeft(Math.max(0, (endAtRef.current - Date.now()) / 1000));
      setRunning(false);
      stopTick();
      return;
    }
    const startLeft = left <= 0 ? total : left;
    if (left <= 0) setLeft(total);
    endAtRef.current = Date.now() + startLeft * 1000;
    setRunning(true);
    stopTick();
    tickRef.current = setInterval(() => {
      const l = (endAtRef.current - Date.now()) / 1000;
      if (l <= 0) { done(); return; }
      setLeft(l);
    }, 250);
  };

  const startFromTab = () => { if (!running) { toggle(); setFull(true); } else toggle(); };
  const reset = () => { stopTick(); setRunning(false); setLeft(total); };
  const pickPreset = (m) => { stopTick(); setRunning(false); setTotal(m * 60); setLeft(m * 60); };

  useEffect(() => stopTick, []);

  const progress = total ? 1 - left / total : 0;
  const btnLabel = running ? 'Pause' : (left < total && left > 0 ? 'Resume' : 'Start');

  // Subtext matches web renderTimer(): running + task shows the task,
  // otherwise "One small step at a time" (the "until your break" in the
  // web HTML is overwritten on load). Full-screen web text is static.
  const ringBlock = (size, big) => (
    <Ring size={size} progress={progress} theme={theme} dark={dark}>
      <Text style={{ fontSize: big ? 56 : 50, fontFamily: FONT.serif, color: theme.ink, letterSpacing: -1 }}>{fmt(left)}</Text>
      <Text style={{ color: theme.muted, fontFamily: FONT.body, fontSize: 14.5, marginTop: 4, textAlign: 'center', paddingHorizontal: 36 }}>
        {big ? 'One small step at a time' : (running && task.trim() ? task.trim() : 'One small step\nat a time')}
      </Text>
      <DiscSparkle />
    </Ring>
  );

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <ScreenHeader title="Focus" theme={theme} onSettings={onSettings} lede="One small step at a time." />
      <View style={{ marginVertical: 18 }}>{ringBlock(272, false)}</View>

      <View style={styles.chips}>
        {PRESET_MINS.map(m => {
          const active = total === m * 60;
          return (
            <Pressable
              key={m}
              onPress={() => pickPreset(m)}
              style={[
                styles.chip,
                active
                  ? {
                      backgroundColor: dark ? theme.primary : '#211d19',
                      shadowColor: '#f5d67a', shadowOpacity: 0.55,
                      shadowOffset: { width: 0, height: 10 }, shadowRadius: 22, elevation: 6,
                    }
                  : { backgroundColor: dark ? theme.card : '#ffffff' },
              ]}
            >
              <Text style={{ color: active ? (dark ? theme.onPrimary : '#ffffff') : theme.ink, fontFamily: FONT.semi, fontSize: 13.5 }}>{m} min</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.taskBar, { backgroundColor: dark ? theme.card : '#ffffff' }]}>
        <Icon name="book" size={24} color={theme.muted} />
        <TextInput
          value={task}
          onChangeText={setTask}
          placeholder="Study for exam"
          placeholderTextColor={theme.muted}
          maxLength={60}
          accessibilityLabel="Task"
          style={[styles.taskInput, { color: theme.ink }]}
        />
        <Icon name="chev" size={18} color={theme.muted} />
      </View>
      <PrimaryButton title={btnLabel} onPress={startFromTab} theme={theme} style={{ marginTop: 12 }} />
      <ResetDivider onPress={reset} theme={theme} />

      <View style={[styles.toggleRow, { backgroundColor: theme.card, borderColor: theme.line }]}>
        <Text style={{ flex: 1, color: theme.ink, fontFamily: FONT.body, fontSize: 15 }}>Fade sound out when timer ends</Text>
        <Switch value={fadeOut} onValueChange={setFadeOut} trackColor={{ true: theme.primary, false: theme.switchOff }} thumbColor="#fff" />
      </View>
      <Text style={[styles.footNote, { color: theme.muted }]}>One sound, one step. You got this.</Text>

      <Modal visible={full} animationType="fade" onRequestClose={() => setFull(false)}>
        <View style={{ flex: 1, backgroundColor: theme.bg, padding: 20 }}>
          <Pressable onPress={() => setFull(false)} accessibilityLabel="Exit full screen" style={styles.exitBtn}>
            <Icon name="close" size={24} color={theme.ink} />
          </Pressable>
          <Text style={[styles.fullTask, { color: theme.ink }]}>{task.trim() || 'Focus'}</Text>
          <View style={{ marginTop: 30 }}>{ringBlock(300, true)}</View>
          <View style={{ marginTop: 38, gap: 4 }}>
            <PrimaryButton title={btnLabel} onPress={toggle} theme={theme} />
            <ResetDivider onPress={reset} theme={theme} />
          </View>
        </View>
        <Confetti fireKey={confettiKey} />
      </Modal>
      <Confetti fireKey={!full ? confettiKey : 0} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  ringCenter: { position: 'absolute', left: 0, top: 0, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 14 },
  chip: {
    borderRadius: 999, paddingHorizontal: 15, paddingVertical: 9,
    shadowColor: '#211d19', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10, shadowRadius: 20, elevation: 3,
  },
  taskBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 20,
    paddingHorizontal: 16, marginTop: 14, marginBottom: 4,
    shadowColor: '#211d19', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08, shadowRadius: 20, elevation: 3,
  },
  taskInput: { flex: 1, paddingVertical: 16, fontSize: 16.5, fontFamily: FONT.body },
  resetRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 14, width: '100%', paddingVertical: 10,
  },
  resetLine: { width: 74, height: 1 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 18, padding: 14, marginTop: 10, gap: 10 },
  footNote: { textAlign: 'center', fontSize: 13.5, fontFamily: FONT.body, marginTop: 18 },
  exitBtn: { alignSelf: 'flex-end', padding: 8 },
  fullTask: { fontSize: 21, fontFamily: FONT.serif, textAlign: 'center', marginTop: 6 },
});
