import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { type ConvoyeurPart, type ConvoyeurState, TRI_START, TRI_END } from '../system/machines';
import { PARCEL_COLORS, struckPart } from '../system/convoyeur';

function Device({ on, onColor, label }: { on: boolean; onColor: string; label: string }) {
  return (
    <View style={[styles.device, on ? { backgroundColor: onColor, borderColor: onColor } : null]}>
      <Text style={[styles.deviceText, on ? styles.deviceTextDark : null]}>
        {label}
      </Text>
    </View>
  );
}

function Pusher({ extended }: { extended: boolean }) {
  const [drop] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(drop, {
      toValue: extended ? 1 : 0,
      duration: extended ? 110 : 200,
      easing: extended ? Easing.in(Easing.cubic) : Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [extended, drop]);

  const translateY = drop.interpolate({ inputRange: [0, 1], outputRange: [0, 34] });

  return (
    <Animated.View
      style={[
        styles.pusherAsm,
        { left: `${TRI_START}%`, width: `${TRI_END - TRI_START}%` },
        { transform: [{ translateY }] },
      ]}
      pointerEvents="none"
    >
      <View style={styles.pusherRod} />
      <View style={styles.pusherHead} />
    </Animated.View>
  );
}

interface Ghost {
  key: number;
  part: ConvoyeurPart;
}

function GhostParcel({ ghost }: { ghost: Ghost }) {
  const [fall] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fall, {
      toValue: 1,
      duration: 430,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [fall]);

  const translateY = fall.interpolate({ inputRange: [0, 1], outputRange: [0, 52] });
  const opacity = fall.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] });

  return (
    <Animated.View
      style={[
        styles.box,
        ghost.part.type === 'A' ? styles.boxA : styles.boxB,
        {
          left: `${Math.max(0, Math.min(ghost.part.pos - 2, 96))}%`,
          bottom: 16,
          transform: [{ translateY }],
          opacity,
        },
      ]}
      pointerEvents="none"
    />
  );
}

export function ConveyorView({
  sys,
  outputs,
}: {
  sys: ConvoyeurState;
  outputs: Record<string, boolean>;
}) {
  const prevPartsRef = useRef<ConvoyeurPart[]>(sys.parts);
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const ghostKey = useRef(0);

  useEffect(() => {
    const prev = prevPartsRef.current;
    prevPartsRef.current = sys.parts;
    const struck = struckPart(prev, !!outputs.poussoir);
    if (!struck || sys.parts.length >= prev.length) return;
    const key = ++ghostKey.current;
    setGhosts((g) => [...g, { key, part: struck }]);
    setTimeout(() => {
      setGhosts((g) => g.filter((x) => x.key !== key));
    }, 460);
  }, [sys.parts, outputs.poussoir]);

  return (
    <View style={styles.wrap}>
      <View style={styles.beltArea}>
        <Pusher extended={!!outputs.poussoir} />
        <View style={styles.track}>
          <View style={[styles.triZone, { left: `${TRI_START}%`, width: `${TRI_END - TRI_START}%` }]}>
            <Text style={styles.zoneLabel}>tri</Text>
          </View>
          <View style={[styles.chuteMark, { left: '98%' }]}>
            <Text style={styles.zoneLabel}>B</Text>
          </View>
          {sys.parts.map((p, i) => (
            <View
              key={i}
              style={[
                styles.box,
                p.type === 'A' ? styles.boxA : styles.boxB,
                { left: `${Math.max(0, Math.min(p.pos - 2, 96))}%` },
              ]}
            />
          ))}
        </View>
        <View style={styles.beltBar} />
        {ghosts.map((g) => (
          <GhostParcel key={g.key} ghost={g} />
        ))}
      </View>
      <View style={styles.row}>
        <Device on={!!outputs.moteur} onColor="rgba(52,211,153,0.55)" label="MOTEUR" />
        <Device on={!!outputs.poussoir} onColor="rgba(239,68,68,0.7)" label="POUSSOIR" />
        <Device on={!!outputs.voyVert} onColor="rgba(52,211,153,0.55)" label="VOY. V" />
        <Device on={!!outputs.voyRouge} onColor="rgba(239,68,68,0.7)" label="VOY. R" />
      </View>
      <Text style={styles.legend}>
        {'\u2B1C'} colis normal — {'\u{1F7E7}'} fragile (type A) : à éjecter en zone de tri
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10, paddingVertical: 8 },
  beltArea: { gap: 2 },
  track: {
    flexDirection: 'row',
    height: 64,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#0E1728',
    overflow: 'hidden',
  },
  triZone: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(59,130,246,0.15)',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderLeftColor: C.accent,
    borderRightColor: C.accent,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 2,
  },
  chuteMark: { position: 'absolute', top: 0, bottom: 0, alignItems: 'center' },
  zoneLabel: { color: C.dim, fontSize: 10, fontFamily: 'monospace' },
  box: {
    position: 'absolute',
    bottom: 8,
    width: 18,
    height: 20,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: C.border,
  },
  boxA: { backgroundColor: PARCEL_COLORS.fragile },
  boxB: { backgroundColor: PARCEL_COLORS.normal },
  pusherAsm: {
    position: 'absolute',
    top: -26,
    alignItems: 'center',
    zIndex: 2,
  },
  pusherRod: { width: 6, height: 22, backgroundColor: '#B91C1C' },
  pusherHead: {
    width: 26,
    height: 16,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 1,
    borderColor: '#7F1D1D',
  },
  beltBar: { height: 6, borderRadius: 3, backgroundColor: '#1B2740' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  device: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#101A2C',
  },
  deviceText: { color: C.dim, fontSize: 12, fontWeight: '800', fontFamily: 'monospace' },
  deviceTextDark: { color: '#0B1220' },
  legend: { color: C.dim, fontSize: 11, textAlign: 'center' },
});
