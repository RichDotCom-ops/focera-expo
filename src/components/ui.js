// Shared UI pieces matching the web app's Theme v4 design system:
// off-white cards on cream, pastel icon tiles with ink glyphs, solid ink
// primary actions, one soft shadow, Fraunces headlines + Outfit body.
import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Modal, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from './Icon';
import { RADIUS, SHADOW, FONT } from '../theme';

export function GradientTile({ colors, size = 46, radius = 14, children, style }) {
  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[{ width: size, height: size, borderRadius: radius, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      {children}
    </LinearGradient>
  );
}

// Pastel category/settings tile — solid pastel fill, ink icon (web parity).
export function IconTile({ icon, colors, size = 46, iconSize = 24, style, iconColor = '#211d19' }) {
  return (
    <GradientTile colors={colors} size={size} radius={14} style={style}>
      <Icon name={icon} size={iconSize} color={iconColor} />
    </GradientTile>
  );
}

export function PrimaryButton({ title, onPress, theme, style, small }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryBtn,
        small && styles.primaryBtnSmall,
        { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
        style,
      ]}
    >
      <Text style={[styles.primaryBtnText, { color: theme.onPrimary }]}>{title}</Text>
    </Pressable>
  );
}

export function GhostButton({ title, onPress, theme, style }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }, style]}>
      <Text style={{ color: theme.muted, fontSize: 16, fontFamily: FONT.semi, textAlign: 'center', paddingVertical: 10 }}>{title}</Text>
    </Pressable>
  );
}

export function GearButton({ onPress, theme }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel="Settings"
      style={({ pressed }) => [styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.line, opacity: pressed ? 0.7 : 1 }]}
    >
      <Icon name="gear" size={21} color={theme.ink} />
    </Pressable>
  );
}

export function SectionTitle({ children, theme }) {
  return <Text style={[styles.sectionTitle, { color: theme.muted }]}>{children}</Text>;
}

export function ScreenHeader({ title, theme, onSettings, lede }) {
  return (
    <View>
      <View style={styles.headerRow}>
        <Text style={[styles.largeTitle, { color: theme.ink }]}>{title}</Text>
        <GearButton onPress={onSettings} theme={theme} />
      </View>
      {!!lede && <Text style={[styles.lede, { color: theme.muted }]}>{lede}</Text>}
    </View>
  );
}

// Bottom sheet (iOS-style) used for Settings / Sleep timer / Tour / Shared mix.
// Safe-area aware like the web app: the backdrop keeps a gap above the sheet
// (top inset + 12) so the sheet can never slide under the status bar/notch,
// the sheet is capped at the remaining height, and its content scrolls
// internally — it always opens scrolled to the very top.
export function Sheet({ visible, onClose, theme, children }) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  useEffect(() => {
    if (visible && scrollRef.current) scrollRef.current.scrollTo({ y: 0, animated: false });
  }, [visible]);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={[styles.sheetBackdrop, { paddingTop: insets.top + 12 }]} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: theme.card }]} onPress={() => {}}>
          <View style={[styles.sheetGrab, { backgroundColor: theme.line }]} />
          <Pressable
            onPress={onClose}
            accessibilityLabel="Close"
            hitSlop={8}
            style={({ pressed }) => [styles.sheetClose, { backgroundColor: theme.softTile, opacity: pressed ? 0.65 : 1 }]}
          >
            <Icon name="close" size={17} color={theme.ink} />
          </Pressable>
          <ScrollView ref={scrollRef} style={{ flexShrink: 1 }} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function SheetButton({ title, onPress, theme, primary, danger }) {
  if (primary) return <PrimaryButton title={title} onPress={onPress} theme={theme} style={{ marginTop: 10 }} />;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.sheetBtn, { backgroundColor: theme.softTile, opacity: pressed ? 0.7 : 1 }]}
    >
      <Text style={{ color: danger ? theme.danger : theme.ink, fontSize: 16, fontFamily: FONT.semi }}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primaryBtn: { borderRadius: RADIUS.tile, paddingVertical: 15, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', minHeight: 52 },
  primaryBtnSmall: { paddingVertical: 10, minHeight: 44 },
  primaryBtnText: { fontSize: 16, fontFamily: FONT.bold },
  iconBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center', ...SHADOW },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  largeTitle: { fontSize: 30, fontFamily: FONT.serif, letterSpacing: -0.5 },
  lede: { fontSize: 15, fontFamily: FONT.body, marginTop: 6, marginBottom: 14, lineHeight: 21 },
  sectionTitle: { fontSize: 13, fontFamily: FONT.bold, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 22, marginBottom: 10 },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(33,29,25,0.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 20, paddingBottom: 34, paddingTop: 10, maxHeight: '100%' },
  sheetGrab: { width: 40, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: 14 },
  sheetClose: { position: 'absolute', top: 8, right: 16, width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  sheetBtn: { borderRadius: RADIUS.tile, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
});
