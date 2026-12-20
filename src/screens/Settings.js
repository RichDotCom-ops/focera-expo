// Settings sheet — icon-tile rows exactly like the web app:
// Your name, Dark mode (iOS switch), Replay welcome screens, Help
// tour, Share, About — plus the audio engine status (build 8).
import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Switch, Share, TextInput } from 'react-native';
import Icon from '../components/Icon';
import { Sheet, IconTile } from '../components/ui';
import { FONT } from '../theme';
import { store, getStartChoice, setUserName } from '../store';
import { getAudioStatus } from '../engine';

export default function Settings({ visible, onClose, theme, dark, onToggleDark, onReplay, onTour, onPickStart }) {
  const startLabel = store.start ? (getStartChoice()?.label || '') : '';
  const [nameField, setNameField] = useState(store.userName || '');
  const audio = getAudioStatus();
  const shareApp = async () => {
    const url = 'https://richdotcom-ops.github.io/focera-app-/';
    try {
      await Share.share({ title: 'Focera', message: 'Focera — calm down, focus, sleep. Made for ADHD brains. ' + url, url });
    } catch (e) {}
  };

  const Row = ({ icon, colors, title, sub, right, onPress }) => (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.75 : 1 }]}
    >
      <IconTile icon={icon} colors={colors} size={44} iconSize={22} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={[styles.rowTitle, { color: theme.ink }]}>{title}</Text>
        <Text style={[styles.rowSub, { color: theme.muted }]}>{sub}</Text>
      </View>
      {right || <Icon name="chev" size={19} color={theme.muted} />}
    </Pressable>
  );

  return (
    <Sheet visible={visible} onClose={onClose} theme={theme}>
      <Text style={[styles.title, { color: theme.ink }]}>Settings</Text>
      <View style={styles.row}>
        <IconTile icon="heart" colors={['#f6ddd2', '#f6ddd2']} size={44} iconSize={22} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.rowTitle, { color: theme.ink }]}>Your name</Text>
          <TextInput
            value={nameField}
            onChangeText={t => { setNameField(t); setUserName(t); }}
            placeholder="What should Focera call you?"
            placeholderTextColor={theme.muted}
            autoCorrect={false}
            maxLength={30}
            returnKeyType="done"
            accessibilityLabel="Your name"
            style={[styles.nameInput, { color: theme.ink, borderColor: theme.line, backgroundColor: theme.card }]}
          />
        </View>
      </View>
      <Row
        icon="moon"
        colors={['#f6ddd2', '#f6ddd2']}
        title="Dark mode"
        sub="Easy on the eyes at night"
        right={
          <Switch value={dark} onValueChange={onToggleDark} trackColor={{ true: theme.primary, false: theme.switchOff }} thumbColor="#fff" />
        }
      />
      <Pressable
        onPress={() => { onClose(); onPickStart(); }}
        style={({ pressed }) => [styles.row, { opacity: pressed ? 0.75 : 1 }]}
      >
        <IconTile icon="play" colors={['#b9cfe0', '#b9cfe0']} size={44} iconSize={22} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.rowTitle, { color: theme.ink }]}>My start sound</Text>
          <Text style={[styles.rowSub, { color: theme.muted }]}>{startLabel ? 'Start: ' + startLabel : 'Pick what the Home play button starts'}</Text>
        </View>
        <Icon name="chev" size={19} color={theme.muted} />
      </Pressable>
      <Row
        icon="replay"
        colors={['#cfc9ec', '#cfc9ec']}
        title="Replay welcome screens"
        sub="See the intro and tour again"
        onPress={() => { onClose(); onReplay(); }}
      />
      <Row
        icon="sparkle"
        colors={['#f5d67a', '#f5d67a']}
        title="Help — show me around"
        sub="A 20-second tour of the app"
        onPress={() => { onClose(); onTour(); }}
      />
      <Row
        icon="share"
        colors={['#b9cfe0', '#b9cfe0']}
        title="Share Focera"
        sub="Send it to a friend who needs calm"
        onPress={shareApp}
      />
      <Text style={[styles.about, { color: theme.muted }]}>
        Focera — music that moves with your mind.{'\n'}110 sounds, made for ADHD brains. No streaks, no scores.
      </Text>
      {audio.status === 'unavailable' && (
        <Text style={[styles.audioWarn, { color: theme.muted }]}>
          Sound is unavailable on this device{audio.error ? ` (${audio.error})` : ''}. Try closing and reopening Focera.
        </Text>
      )}
      <Pressable onPress={onClose} style={[styles.done, { backgroundColor: theme.softTile }]}>
        <Text style={{ color: theme.ink, fontFamily: FONT.bold, fontSize: 16 }}>Done</Text>
      </Pressable>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontFamily: FONT.serif, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  rowTitle: { fontSize: 16, fontFamily: FONT.semi },
  rowSub: { fontSize: 12.5, fontFamily: FONT.body, marginTop: 1 },
  nameInput: {
    fontSize: 14, fontFamily: FONT.body, borderWidth: 1, borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 7, marginTop: 4,
  },
  about: { textAlign: 'center', fontSize: 12.5, fontFamily: FONT.body, lineHeight: 18, marginTop: 16 },
  audioWarn: { textAlign: 'center', fontSize: 12.5, fontFamily: FONT.body, lineHeight: 18, marginTop: 8 },
  done: { borderRadius: 18, paddingVertical: 14, alignItems: 'center', marginTop: 14 },
});
