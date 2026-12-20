// Focera — calm-down button for a loud ADHD brain.
// Shell: splash -> onboarding (first launch) -> tabbed app
// (Home / Sounds / Mix / Timer) + Now Playing, Settings sheet,
// guided tour, mini-player, shared-mix deep links.
// Ported 1:1 from the web app in ~/workspace/focera-app.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Animated, Appearance } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import { useFonts, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import {
  Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold,
} from '@expo-google-fonts/outfit';
import Icon from './src/components/Icon';
import BrandLogo from './src/components/BrandLogo';
import MiniPlayer from './src/components/MiniPlayer';
import { Sheet, SheetButton } from './src/components/ui';
import Home from './src/screens/Home';
import Sounds from './src/screens/Sounds';
import Mix from './src/screens/Mix';
import Timer from './src/screens/Timer';
import Player from './src/screens/Player';
import Settings from './src/screens/Settings';
import StartPicker from './src/screens/StartPicker';
import Onboarding from './src/screens/Onboarding';
import Tour, { TOUR } from './src/screens/Tour';
import { LIGHT, DARK, FONT } from './src/theme';
import { hydrate, playMix, parseMixLink, wireLockScreenControls } from './src/store';
import { initAudio, onAudioUnavailable } from './src/engine';
import { byId } from './src/data';

// Hold the native splash screen until the app is ready (or fonts fail —
// see the gate in App below), so it can never sit frozen forever.
// Recommended pattern: call in global scope, without awaiting.
try {
  const p = SplashScreen.preventAutoHideAsync();
  if (p && typeof p.catch === 'function') p.catch(() => {});
} catch {}

const TABS = [
  { view: 'home', label: 'Home', icon: 'home' },
  { view: 'sounds', label: 'Sounds', icon: 'music' },
  { view: 'mixes', label: 'Mix', icon: 'layers' },
  { view: 'timer', label: 'Timer', icon: 'clock' },
];

function Splash() {
  return (
    <View style={styles.splash}>
      <BrandLogo size={132} />
      <Text style={styles.splashName}>Focera</Text>
      <Text style={styles.splashSub}>Music that moves with your mind</Text>
    </View>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_600SemiBold,
    Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold,
  });
  // The UI must never gate forever on fonts: a load error (or a load
  // that never settles) proceeds with system fonts instead of leaving
  // the app stuck on the splash screen.
  const [fontWaitExpired, setFontWaitExpired] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setFontWaitExpired(true), 4000);
    return () => clearTimeout(t);
  }, []);
  const fontsReady = fontsLoaded || !!fontError || fontWaitExpired;
  useEffect(() => {
    if (fontError) console.warn('[focera] font loading failed; continuing with system fonts', fontError);
    if (fontsReady) {
      try {
        const p = SplashScreen.hideAsync();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch {}
    }
  }, [fontsReady, fontError]);
  const [booted, setBooted] = useState(false);
  const [splash, setSplash] = useState(true);
  const [dark, setDark] = useState(false);
  const [view, setView] = useState('home');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [startPickerOpen, setStartPickerOpen] = useState(false);
  const [onboarding, setOnboarding] = useState(false);
  const [tourStep, setTourStep] = useState(null);
  const [sharedMix, setSharedMix] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const toastAnim = useRef(new Animated.Value(0)).current;
  const toastTimer = useRef(null);

  const theme = dark ? DARK : LIGHT;

  const toast = useCallback((msg) => {
    setToastMsg(msg);
    Animated.timing(toastAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      Animated.timing(toastAnim, { toValue: 0, duration: 250, useNativeDriver: true }).start();
    }, 2600);
  }, [toastAnim]);

  const go = useCallback((v) => setView(v), []);
  const openSettings = useCallback(() => setSettingsOpen(true), []);

  // Build 8: initialize the audio engine shortly AFTER first render —
  // never at module scope (build 6 launch crash) and never inside a
  // tap handler (build 7: silent no-audio + stalls). The library is
  // still lazy-required inside the engine; this only schedules the
  // async init once the UI is up.
  useEffect(() => {
    if (!booted || !fontsReady) return;
    const t = setTimeout(() => { initAudio().catch(() => {}); }, 900);
    return () => clearTimeout(t);
  }, [booted, fontsReady]);

  // If audio genuinely can't run on this device, say so once instead
  // of build 7's silent nothing (details live in Settings).
  useEffect(() => onAudioUnavailable(() => {
    toast('Sound could not start on this device — see Settings');
  }), [toast]);

  useEffect(() => {
    (async () => {
      await hydrate();
      wireLockScreenControls();
      let themePref = null, onboarded = null;
      try {
        themePref = await AsyncStorage.getItem('focera-theme');
        onboarded = await AsyncStorage.getItem('focera-onboarded');
      } catch (e) {}
      setDark(themePref ? themePref === 'dark' : Appearance.getColorScheme() === 'dark');
      setOnboarding(!onboarded);
      setBooted(true);
      setTimeout(() => setSplash(false), 2100);

      const handleUrl = (url) => {
        const parsed = parseMixLink(url);
        if (parsed) {
          AsyncStorage.setItem('focera-onboarded', '1').catch(() => {});
          setOnboarding(false);
          setSharedMix(parsed);
        }
      };
      const initial = await Linking.getInitialURL();
      if (initial) handleUrl(initial);
      Linking.addEventListener('url', e => handleUrl(e.url));
    })();
  }, []);

  const toggleDark = useCallback((val) => {
    setDark(prev => {
      const next = typeof val === 'boolean' ? val : !prev;
      AsyncStorage.setItem('focera-theme', next ? 'dark' : 'light').catch(() => {});
      return next;
    });
  }, []);

  const finishOnboarding = useCallback(() => {
    AsyncStorage.setItem('focera-onboarded', '1').catch(() => {});
    setOnboarding(false);
  }, []);

  const startTour = useCallback(() => { setTourStep(0); setView(TOUR[0].view); }, []);
  const tourNext = useCallback(() => {
    setTourStep(s => {
      const n = Math.min(s + 1, TOUR.length - 1);
      setView(TOUR[n].view);
      return n;
    });
  }, []);
  const tourEnd = useCallback(() => { setTourStep(null); setView('home'); }, []);

  if (!booted || splash || !fontsReady) return <Splash />;

  if (onboarding) {
    return (
      <SafeAreaProvider>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Onboarding theme={theme} onDone={finishOnboarding} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={['top', 'left', 'right']}>
        <View style={{ flex: 1, backgroundColor: theme.bg }}>
          {view === 'home' && (
            <Home theme={theme} dark={dark} go={go} onSettings={openSettings}
              onToggleDark={() => toggleDark()} onPickStart={() => setStartPickerOpen(true)}
              toast={toast} />
          )}
          {view === 'sounds' && <Sounds theme={theme} onSettings={openSettings} />}
          {view === 'mixes' && <Mix theme={theme} go={go} onSettings={openSettings} toast={toast} />}
          {view === 'timer' && <Timer theme={theme} dark={dark} onSettings={openSettings} toast={toast} />}
          {view === 'player' && <Player theme={theme} go={go} onSettings={openSettings} toast={toast} />}
        </View>

        {view !== 'player' && <MiniPlayer theme={theme} go={go} toast={toast} />}

        <View style={[styles.tabbar, { backgroundColor: theme.tabBar, borderColor: dark ? theme.line : 'rgba(255,255,255,0.65)' }]}>
          {TABS.map(t => {
            const active = view === t.view;
            return (
              <Pressable
                key={t.view}
                onPress={() => go(t.view)}
                style={[styles.tab, active && { backgroundColor: theme.primary }]}
                accessibilityLabel={t.label}
              >
                <Icon name={t.icon} size={23} color={active ? theme.onPrimary : theme.muted} />
                <Text style={{ fontSize: 11, fontFamily: FONT.semi, color: active ? theme.onPrimary : theme.muted, marginTop: 2 }}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Settings
          visible={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          theme={theme}
          dark={dark}
          onToggleDark={toggleDark}
          onReplay={() => setOnboarding(true)}
          onTour={startTour}
          onPickStart={() => setStartPickerOpen(true)}
        />
        <StartPicker
          visible={startPickerOpen}
          onClose={() => setStartPickerOpen(false)}
          theme={theme}
          toast={toast}
        />
        <Tour step={tourStep} theme={theme} onNext={tourNext} onSkip={tourEnd} toast={toast} />

        <Sheet visible={!!sharedMix} onClose={() => setSharedMix(null)} theme={theme}>
          <Text style={[styles.sheetTitle, { color: theme.ink }]}>Someone shared a mix with you</Text>
          {!!sharedMix && (
            <Text style={{ color: theme.muted, fontFamily: FONT.body, textAlign: 'center', lineHeight: 21, marginBottom: 4 }}>
              <Text style={{ fontFamily: FONT.bold, color: theme.ink }}>{sharedMix.name}</Text>{'\n'}
              {sharedMix.mix.map(x => byId[x[0]]?.name).filter(Boolean).join(' + ')}
            </Text>
          )}
          <SheetButton
            title="Play this mix"
            primary
            theme={theme}
            onPress={() => { const m = sharedMix; setSharedMix(null); playMix(m.mix, m.name); go('player'); }}
          />
          <SheetButton title="Not now" theme={theme} onPress={() => setSharedMix(null)} />
        </Sheet>

        {!!toastMsg && (
          <Animated.View style={[styles.toast, { opacity: toastAnim }]}>
            <Text style={styles.toastText}>{toastMsg}</Text>
          </Animated.View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: '#f6f1e7', alignItems: 'center', justifyContent: 'center' },
  splashName: { color: '#211d19', fontSize: 46, fontFamily: FONT.serif, letterSpacing: -0.5, marginTop: 20 },
  splashSub: { color: '#8a8178', fontSize: 16, fontFamily: FONT.semi, marginTop: 5 },
  // Theme v4.1: floating tab bar, radius 28, side/bottom margins.
  // Bottom margin clears the home indicator (web: 10px + safe-area).
  tabbar: {
    flexDirection: 'row', borderWidth: 1, borderRadius: 28,
    marginHorizontal: 14, marginBottom: 24,
    paddingHorizontal: 10, paddingTop: 8, paddingBottom: 8,
    shadowColor: '#211d19', shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.14, shadowRadius: 36, elevation: 8,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: 20 },
  sheetTitle: { fontSize: 19, fontFamily: FONT.serif, textAlign: 'center', marginBottom: 8 },
  toast: {
    position: 'absolute', bottom: 110, alignSelf: 'center', backgroundColor: '#211d19',
    paddingHorizontal: 18, paddingVertical: 11, borderRadius: 999, maxWidth: '86%',
  },
  toastText: { color: '#f6f1e7', fontSize: 14, fontFamily: FONT.semi },
});
