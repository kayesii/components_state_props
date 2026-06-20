import { useRef, useState, useEffect } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type CounterDisplayProps = {
  count: number;
  onAdd: () => void;
  onMinus: () => void;
  onReset: () => void;
};

function CounterDisplay({ count, onAdd, onMinus, onReset }: CounterDisplayProps) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addScale = useRef(new Animated.Value(1)).current;
  const minusScale = useRef(new Animated.Value(1)).current;
  const resetScale = useRef(new Animated.Value(1)).current;
  const countScale = useRef(new Animated.Value(1)).current;
  const countColor = useRef(new Animated.Value(0)).current;

  // Steam wiggles
  const steam1 = useRef(new Animated.Value(0)).current;
  const steam2 = useRef(new Animated.Value(0)).current;
  const steam3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const makeSteam = (anim: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, { toValue: 1, duration: 1800, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
          Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      ).start();
    };
    makeSteam(steam1, 0);
    makeSteam(steam2, 600);
    makeSteam(steam3, 1200);
    return () => { steam1.stopAnimation(); steam2.stopAnimation(); steam3.stopAnimation(); };
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const animBtn = (s: Animated.Value, v: number) =>
    Animated.spring(s, { toValue: v, friction: 4, tension: 60, useNativeDriver: true }).start();

  const popCount = (dir: number) => {
    countColor.setValue(dir);
    Animated.sequence([
      Animated.spring(countScale, { toValue: 1.25, useNativeDriver: true, speed: 60, bounciness: 14 }),
      Animated.spring(countScale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 4 }),
    ]).start();
    setTimeout(() => countColor.setValue(0), 350);
  };

  const startContinuous = (action: () => void, s: Animated.Value, dir: number) => {
    animBtn(s, 0.94);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    action(); popCount(dir);
    timeoutRef.current = setTimeout(() => {
      intervalRef.current = setInterval(() => { action(); popCount(dir); }, 80);
    }, 350);
  };

  const stopContinuous = (s: Animated.Value) => {
    animBtn(s, 1);
    if (timeoutRef.current) { clearTimeout(timeoutRef.current); timeoutRef.current = null; }
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
  };

  const makeSteamStyle = (anim: Animated.Value, xOffset: number) => ({
    opacity: anim.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 1, 0.9, 0] }),
    transform: [
      { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, -36] }) },
      { translateX: anim.interpolate({ inputRange: [0, 0.3, 0.7, 1], outputRange: [xOffset, xOffset + 4, xOffset - 4, xOffset] }) },
    ],
  });

  const liquidPct = Math.min(count / 100, 1);
  const liquidH = liquidPct * 62;

  const numColor = countColor.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['#c0392b', '#111', '#1a5c0a'],
  });

  return (
    <View style={styles.childWrapper}>
      <View style={styles.childLabel}>
        <Text style={styles.childLabelText}>Child Component · Props</Text>
      </View>

      <Text style={styles.propLabel}>⬇  Data In</Text>
      <View style={styles.vertLine} />

      {/* Visualizer */}
      <View style={styles.vizCard}>
        {/* Steam */}
        <View style={styles.steamWrap}>
          {count > 10 && (
            <>
              <Animated.Text style={[styles.steamChar, makeSteamStyle(steam1, -8)]}>~</Animated.Text>
              <Animated.Text style={[styles.steamChar, makeSteamStyle(steam2, 0)]}>~</Animated.Text>
              <Animated.Text style={[styles.steamChar, makeSteamStyle(steam3, 8)]}>~</Animated.Text>
            </>
          )}
        </View>

        {/* Cup */}
        <View style={styles.cupRow}>
          <View style={styles.cupBody}>
            {/* Liquid fill */}
            <Animated.View style={[styles.liquid, { height: liquidH }]} />
            {/* Foam top */}
            {count > 5 && (
              <View style={[styles.foam, { bottom: liquidH - 4 }]} />
            )}
          </View>
          <View style={styles.cupHandle} />
        </View>

        {/* Counter */}
        <Animated.Text style={[styles.bigCount, { transform: [{ scale: countScale }], color: numColor }]}>
          {count * 1} ml
        </Animated.Text>
        {count >= 100 && (
  <Text style={[styles.pctText, { color: '#c0392b', fontWeight: '800' }]}>
    teh awat na, puno na! ☕
  </Text>
)}
{count < 100 && (
  <Text style={styles.pctText}>{count}% full</Text>
)}
      </View>

      <View style={styles.vertLine} />
      <Text style={styles.propLabel}>⬆  Callbacks</Text>

      {/* Buttons */}
      <View style={styles.btnGroup}>
        <Animated.View style={[styles.btnFlex, { transform: [{ scale: addScale }] }]}>
          <Pressable
            style={[styles.btn, styles.btnPour]}
            onPressIn={() => startContinuous(onAdd, addScale, 1)}
            onPressOut={() => stopContinuous(addScale)}
          >
            <Text style={styles.btnTxtLight}>☕ Pour</Text>
          </Pressable>
        </Animated.View>

        <Animated.View style={[styles.btnFlex, { transform: [{ scale: minusScale }] }]}>
          <Pressable
            style={[styles.btn, styles.btnSip]}
            onPressIn={() => startContinuous(onMinus, minusScale, -1)}
            onPressOut={() => stopContinuous(minusScale)}
          >
            <Text style={styles.btnTxtDark}>👄 Sip</Text>
          </Pressable>
        </Animated.View>
      </View>

      <Animated.View style={{ transform: [{ scale: resetScale }] }}>
        <Pressable
          style={[styles.btn, styles.btnRefill]}
          onPressIn={() => animBtn(resetScale, 0.96)}
          onPressOut={() => { animBtn(resetScale, 1); onReset(); }}
        >
          <Text style={styles.btnTxtLight}>↺  Refill Cup</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

export default function HomeScreen() {
  const [count, setCount] = useState(0);
  const stateScale = useRef(new Animated.Value(1)).current;

  const popState = () => {
    Animated.sequence([
      Animated.spring(stateScale, { toValue: 1.08, useNativeDriver: true, speed: 50, bounciness: 8 }),
      Animated.spring(stateScale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 4 }),
    ]).start();
  };

  const handleAdd = () => { setCount((c) => c + 1); popState(); };
  const handleMinus = () => { setCount((c) => Math.max(0, c - 1)); popState(); };
  const handleReset = () => { setCount(100); popState(); };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.parentWrapper}>
        <View style={styles.parentLabel}>
          <Text style={styles.parentLabelText}>Parent Component · State</Text>
        </View>

        <Text style={styles.parentTitle}>Caffeine Control ☕</Text>

        <View style={styles.stateBox}>
          <Text style={styles.stateBoxLabel}>STORED STATE</Text>
          <Animated.Text style={[styles.stateBoxVal, { transform: [{ scale: stateScale }] }]}>
            caffeine: {count * 1} ml ({count}%)
          </Animated.Text>
        </View>

        <CounterDisplay
          count={count}
          onAdd={handleAdd}
          onMinus={handleMinus}
          onReset={handleReset}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f0ece8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  parentWrapper: {
    width: '92%',
    borderWidth: 2,
    borderColor: '#222',
    borderRadius: 24,
    padding: 16,
    paddingTop: 30,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  parentLabel: {
    position: 'absolute',
    top: -13,
    alignSelf: 'center',
    backgroundColor: '#222',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 4,
    zIndex: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  parentLabelText: { color: '#fff', fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  parentTitle: { color: '#111', fontSize: 16, fontWeight: '800', textAlign: 'center', marginBottom: 10 },
  stateBox: {
    backgroundColor: '#1a1a1a',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  stateBoxLabel: { color: '#888', fontSize: 9, fontWeight: '700', letterSpacing: 1.5 },
  stateBoxVal: { color: '#fff', fontSize: 14, fontWeight: '900', marginTop: 2 },

  childWrapper: {
    borderWidth: 1.5,
    borderColor: '#ddd',
    borderRadius: 18,
    padding: 14,
    paddingTop: 24,
    marginTop: 12,
    backgroundColor: '#fafafa',
    position: 'relative',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  childLabel: {
    position: 'absolute',
    top: -12,
    alignSelf: 'center',
    backgroundColor: '#555',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 3,
    zIndex: 10,
  },
  childLabelText: { color: '#fff', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  propLabel: { fontSize: 10, fontWeight: '700', color: '#888', textAlign: 'center', letterSpacing: 0.3 },
  vertLine: { width: 1.5, height: 10, backgroundColor: '#ddd', alignSelf: 'center', marginVertical: 3 },

  vizCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#e8e8e8',
    padding: 12,
    alignItems: 'center',
    marginVertical: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  steamWrap: {
    flexDirection: 'row',
    height: 28,
    width: 50,
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    marginBottom: -4,
  },
  steamChar: { fontSize: 16, color: '#bbb', fontWeight: '300' },

  cupRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 6 },
  cupBody: {
    width: 68,
    height: 68,
    borderWidth: 2.5,
    borderColor: '#222',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    backgroundColor: '#f8f4f0',
    overflow: 'hidden',
    justifyContent: 'flex-end',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 2, height: 2 },
    elevation: 2,
  },
  liquid: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#3a1a08',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  foam: {
    position: 'absolute',
    left: 2,
    right: 2,
    height: 6,
    backgroundColor: '#d4a97a',
    borderRadius: 4,
  },
  cupHandle: {
    width: 20,
    height: 38,
    borderWidth: 2.5,
    borderColor: '#222',
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    marginLeft: -2.5,
    backgroundColor: '#f8f4f0',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 3,
    shadowOffset: { width: 1, height: 1 },
  },

  bigCount: { fontSize: 26, fontWeight: '900', textAlign: 'center', marginTop: 4, letterSpacing: -0.5 },
  pctText: { fontSize: 11, color: '#999', fontWeight: '600', marginTop: 1 },

  btnGroup: { flexDirection: 'row', gap: 8, marginTop: 10, marginBottom: 8 },
  btnFlex: { flex: 1 },
  btn: {
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  btnPour: { backgroundColor: '#2a1208', borderWidth: 0 },
  btnSip: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#ddd' },
  btnRefill: { backgroundColor: '#6b3a1f', borderWidth: 0 },
  btnTxtLight: { color: '#fff', fontSize: 13, fontWeight: '800' },
  btnTxtDark: { color: '#222', fontSize: 13, fontWeight: '800' },
});