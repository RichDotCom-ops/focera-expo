// StartPicker — "My start sound" sheet (web parity): pick a saved mix or
// any of the 110 sounds as the personal start that Home's big play button
// plays. Persisted via store.setStart (AsyncStorage 'focera-start').
import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import Icon from '../components/Icon';
import { Sheet, IconTile } from '../components/ui';
import { SOUNDS, CAT_GRAD, byId } from '../data';
import { store, setStart } from '../store';
import { usePlayback } from '../hooks';
import { FONT } from '../theme';

function OptRow({ icon, colors, title, sub, current, onPress, theme }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.75 : 1 }]}>
      <IconTile icon={icon} colors={colors} size={44} iconSize={22} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={[styles.rowTitle, { color: theme.ink }]} numberOfLines={1}>{title}</Text>
        <Text style={[styles.rowSub, { color: theme.muted }]} numberOfLines={1}>{sub}</Text>
      </View>
      {current && <Icon name="check" size={20} color={theme.ink} />}
    </Pressable>
  );
}

export default function StartPicker({ visible, onClose, theme, toast }) {
  usePlayback();
  const cur = store.start;
  const isCurSound = id => !!(cur && cur.type === 'sound' && cur.id === id);
  const isCurMix = name => !!(cur && cur.type === 'mix' && cur.name === name);

  const pickSound = (s) => { setStart({ type: 'sound', id: s.id }); onClose(); toast('Start sound: ' + s.name); };
  const pickMix = (m) => { setStart({ type: 'mix', name: m.name, mix: m.mix.map(([id, v]) => [id, v]) }); onClose(); toast('Start mix: ' + m.name); };

  return (
    <Sheet visible={visible} onClose={onClose} theme={theme}>
      <Text style={[styles.title, { color: theme.ink }]}>My start sound</Text>
      <Text style={[styles.lede, { color: theme.muted }]}>
        The big play button on Home plays this — your choice, every time.
      </Text>
      <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
        {store.saved.length > 0 && (
          <>
            <Text style={[styles.groupTitle, { color: theme.muted }]}>Your saved mixes</Text>
            {store.saved.map((m, i) => (
              <OptRow
                key={'mix-' + i}
                icon="heart"
                colors={['#cfc9ec', '#cfc9ec']}
                title={m.name}
                sub={m.mix.map(x => byId[x[0]]?.name).filter(Boolean).join(' + ')}
                current={isCurMix(m.name)}
                theme={theme}
                onPress={() => pickMix(m)}
              />
            ))}
          </>
        )}
        <Text style={[styles.groupTitle, { color: theme.muted }]}>Sounds</Text>
        {SOUNDS.map(s => (
          <OptRow
            key={s.id}
            icon={s.icon}
            colors={CAT_GRAD[s.cat]}
            title={s.name}
            sub={s.cat + ' · ' + s.desc}
            current={isCurSound(s.id)}
            theme={theme}
            onPress={() => pickSound(s)}
          />
        ))}
      </ScrollView>
      {!!cur && (
        <Pressable
          onPress={() => { setStart(null); onClose(); toast('Start cleared — Home shows your last played'); }}
          style={[styles.clearBtn, { backgroundColor: theme.softTile }]}
        >
          <Text style={{ color: theme.danger, fontFamily: FONT.semi, fontSize: 15 }}>Clear my start (use last played)</Text>
        </Pressable>
      )}
      <Pressable onPress={onClose} style={[styles.done, { backgroundColor: theme.softTile }]}>
        <Text style={{ color: theme.ink, fontFamily: FONT.bold, fontSize: 16 }}>Done</Text>
      </Pressable>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontFamily: FONT.serif, textAlign: 'center' },
  lede: { fontSize: 13, fontFamily: FONT.body, textAlign: 'center', marginTop: 6, marginBottom: 6, lineHeight: 18 },
  groupTitle: { fontSize: 12, fontFamily: FONT.bold, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 12, marginBottom: 2 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  rowTitle: { fontSize: 16, fontFamily: FONT.semi },
  rowSub: { fontSize: 12.5, fontFamily: FONT.body, marginTop: 1 },
  clearBtn: { borderRadius: 18, paddingVertical: 13, alignItems: 'center', marginTop: 12 },
  done: { borderRadius: 18, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
});
