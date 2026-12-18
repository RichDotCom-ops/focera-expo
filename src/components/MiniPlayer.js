// Mini-player — sits above the tab bar whenever sound plays and the
// player screen isn't open. Logo, mix name, pause/play, stop.
// Theme v4.1: white card radius 28, ink play/pause, lavender stop.
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from './Icon';
import BrandLogo from './BrandLogo';
import { store, activeIds, togglePauseAll, stopAll, isPlaying } from '../store';
import { byId } from '../data';
import { usePlayback } from '../hooks';
import { FONT } from '../theme';

export default function MiniPlayer({ theme, go, toast }) {
  usePlayback();
  const ids = activeIds();
  if (!ids.length) return null;
  const names = ids.map(id => byId[id].name).join(' + ');
  const playing = isPlaying();
  return (
    <Pressable
      onPress={() => go('player')}
      style={[styles.wrap, { backgroundColor: theme.card, borderColor: theme.line }]}
    >
      <BrandLogo size={38} />
      <View style={{ flex: 1, marginLeft: 11 }}>
        <Text style={[styles.title, { color: theme.ink }]} numberOfLines={1}>{store.nowName || 'Your mix'}</Text>
        <Text style={[styles.sub, { color: theme.muted }]} numberOfLines={1}>{names}</Text>
      </View>
      <Pressable
        onPress={togglePauseAll}
        accessibilityLabel={playing ? 'Pause' : 'Play'}
        style={[styles.btn, { backgroundColor: theme.primary }]}
      >
        <Icon name={playing ? 'pause' : 'play'} size={18} color={theme.onPrimary} />
      </Pressable>
      <Pressable
        onPress={() => { stopAll(); toast('Stopped'); }}
        accessibilityLabel="Stop"
        style={[styles.btn, { backgroundColor: '#cfc9ec' }]}
      >
        <Icon name="stop" size={16} color="#211d19" />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 12, marginBottom: 8,
    borderWidth: 1, borderRadius: 28, padding: 10,
    shadowColor: '#211d19', shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.16, shadowRadius: 40, elevation: 8,
  },
  title: { fontSize: 15, fontFamily: FONT.bold },
  sub: { fontSize: 12, fontFamily: FONT.body, marginTop: 1 },
  btn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
});
