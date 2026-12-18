// Now Playing — breathing brand artwork, breathe cue, big play/pause,
// Adjust mix, Sleep timer sheet, Save mix, Share, Stop. Web parity.
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Animated, Share } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Icon from '../components/Icon';
import { PlayerArtwork } from '../components/BrandLogo';
import { Sheet, SheetButton } from '../components/ui';
import { store, activeIds, volOf, togglePauseAll, stopAll, isPlaying, setSleepTimer, clearSleepTimer, sleepTimerActive, mixLink, setStart } from '../store';
import { byId } from '../data';
import { FONT } from '../theme';
import { usePlayback } from '../hooks';

export default function Player({ theme, go, onSettings, toast }) {
  usePlayback();
  const [breatheIn, setBreatheIn] = useState(true);
  const [sleepOpen, setSleepOpen] = useState(false);
  const [sleepSet, setSleepSet] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.loop(Animated.sequence([
      Animated.timing(scale, { toValue: 1.07, duration: 4000, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 4000, useNativeDriver: true }),
    ]));
    anim.start();
    const iv = setInterval(() => setBreatheIn(b => !b), 4000);
    return () => { anim.stop(); clearInterval(iv); };
  }, [scale]);

  const ids = activeIds();
  const names = ids.map(id => byId[id].name).join(' + ');
  const playing = isPlaying();

  const share = async () => {
    const url = mixLink();
    if (!url) { toast('Play some sounds first, then share your mix'); return; }
    try { await Share.share({ title: 'Focera', message: 'My Focera mix: ' + (store.nowName || 'My Mix') + ' ' + url, url }); } catch (e) {}
  };

  const pickSleep = (mins) => {
    setSleepOpen(false);
    if (mins === 0) { clearSleepTimer(); setSleepSet(false); toast('Sleep timer off'); return; }
    setSleepTimer(mins, () => setSleepSet(false));
    setSleepSet(true);
    toast('Sleep timer: ' + mins + ' minutes');
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.navRow}>
        <Pressable onPress={() => go('home')} accessibilityLabel="Back" style={styles.navBtn}>
          <Icon name="back" size={24} color={theme.ink} />
        </Pressable>
        <Text style={[styles.navTitle, { color: theme.ink }]}>Now Playing</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Pressable onPress={onSettings} accessibilityLabel="Settings" style={styles.navBtn}>
            <Icon name="gear" size={22} color={theme.ink} />
          </Pressable>
          <Pressable
            onPress={() => { stopAll(); toast('Stopped'); }}
            accessibilityLabel="Stop"
            style={styles.navBtn}
          >
            <Text style={{ color: theme.primary, fontFamily: FONT.bold, fontSize: 16 }}>Stop</Text>
          </Pressable>
        </View>
      </View>

      <View style={[styles.heroPanel, { backgroundColor: theme.softTile }]}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <PlayerArtwork size={210} />
        </Animated.View>
      </View>

      <Text style={[styles.title, { color: theme.ink }]} numberOfLines={1}>{store.nowName || 'Your mix'}</Text>
      <Text style={[styles.sub, { color: theme.muted }]} numberOfLines={2}>{names || 'Nothing playing'}</Text>
      <Text style={[styles.breathe, { color: theme.primary }]}>{breatheIn ? 'Breathe in…' : '…breathe out'}</Text>

      <View style={styles.controls}>
        <Pressable onPress={() => go('mixes')} style={[styles.pill, { backgroundColor: theme.card, borderColor: theme.line }]}>
          <Text style={[styles.pillText, { color: theme.ink }]}>Adjust mix</Text>
        </Pressable>
        <Pressable
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); togglePauseAll(); }}
          accessibilityLabel={playing ? 'Pause' : 'Play'}
        >
          <LinearGradient colors={theme.primaryGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.playBtn}>
            <Icon name={playing ? 'pause' : 'play'} size={30} color={theme.onPrimary} />
          </LinearGradient>
        </Pressable>
        <Pressable onPress={() => setSleepOpen(true)} style={[styles.pill, { backgroundColor: theme.card, borderColor: theme.line }]}>
          <Text style={[styles.pillText, { color: theme.ink }]}>Sleep timer</Text>
        </Pressable>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => { go('mixes'); toast('Name your mix and tap Save'); }}
          style={[styles.savePill, { backgroundColor: theme.card, borderColor: theme.line }]}
        >
          <Icon name="heart" size={18} color={theme.primary} />
          <Text style={[styles.pillText, { color: theme.ink }]}>Save mix</Text>
        </Pressable>
        <Pressable onPress={share} style={[styles.savePill, { backgroundColor: theme.card, borderColor: theme.line }]}>
          <Icon name="share" size={18} color={theme.primary} />
          <Text style={[styles.pillText, { color: theme.ink }]}>Share</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            if (!ids.length) { toast('Play something first, then set it as your start'); return; }
            if (ids.length === 1) setStart({ type: 'sound', id: ids[0] });
            else setStart({ type: 'mix', name: store.nowName || 'Your mix', mix: ids.map(id => [id, volOf(id)]) });
            toast('Set as your start — find it on Home');
          }}
          style={[styles.savePill, { backgroundColor: theme.card, borderColor: theme.line }]}
        >
          <Icon name="sparkle" size={18} color={theme.primary} />
          <Text style={[styles.pillText, { color: theme.ink }]}>Set as my start</Text>
        </Pressable>
      </View>
      {sleepSet && <Text style={{ color: theme.muted, fontFamily: FONT.body, marginTop: 16, fontSize: 13.5 }}>Sleep timer is on — sound will fade out gently.</Text>}

      <Sheet visible={sleepOpen} onClose={() => setSleepOpen(false)} theme={theme}>
        <Text style={[styles.sheetTitle, { color: theme.ink }]}>Sleep timer</Text>
        <Text style={{ color: theme.muted, fontFamily: FONT.body, textAlign: 'center', marginBottom: 6 }}>Sound fades out gently, then stops.</Text>
        {[15, 30, 45, 60].map(m => (
          <SheetButton key={m} title={m + ' minutes'} theme={theme} onPress={() => pickSleep(m)} />
        ))}
        {sleepTimerActive() && <SheetButton title="Turn off sleep timer" danger theme={theme} onPress={() => pickSleep(0)} />}
        <SheetButton title="Cancel" theme={theme} onPress={() => setSleepOpen(false)} />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 20, alignItems: 'center' },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch' },
  navBtn: { padding: 8, minWidth: 44, alignItems: 'center' },
  navTitle: { fontSize: 17, fontFamily: FONT.semi },
  heroPanel: { marginTop: 18, borderRadius: 28, width: '100%', alignItems: 'center', paddingVertical: 26 },
  title: { fontSize: 27, fontFamily: FONT.serif, letterSpacing: -0.4, marginTop: 22, textAlign: 'center' },
  sub: { fontSize: 15, fontFamily: FONT.body, marginTop: 5, textAlign: 'center', paddingHorizontal: 12 },
  breathe: { fontSize: 16, fontFamily: FONT.semi, marginTop: 14 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 22 },
  pill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 13 },
  pillText: { fontSize: 15, fontFamily: FONT.semi },
  playBtn: { width: 74, height: 74, borderRadius: 37, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 18 },
  savePill: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 12 },
  sheetTitle: { fontSize: 19, fontFamily: FONT.serif, textAlign: 'center', marginBottom: 6 },
});
