import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { COLORS } from '../theme/theme';

interface SparkleSpec {
  id: string;
  top: number;
  left: string;
  size: number;
  color: string;
  delay: number;
  duration: number;
  kind: 'star' | 'dot';
}

const SPARKLES: SparkleSpec[] = [
  { id: 's1', top: 18, left: '16%', size: 10, color: COLORS.softGold, delay: 0, duration: 2200, kind: 'star' },
  { id: 's2', top: 54, left: '81%', size: 8, color: COLORS.sageGreen, delay: 320, duration: 2400, kind: 'star' },
  { id: 's3', top: 102, left: '12%', size: 6, color: COLORS.sageGreen, delay: 550, duration: 2000, kind: 'dot' },
  { id: 's4', top: 8, left: '66%', size: 9, color: COLORS.softGold, delay: 220, duration: 2500, kind: 'star' },
  { id: 's5', top: 128, left: '86%', size: 6, color: COLORS.softGold, delay: 700, duration: 2100, kind: 'dot' },
  { id: 's6', top: 162, left: '20%', size: 8, color: COLORS.softGold, delay: 400, duration: 2300, kind: 'star' },
  { id: 's7', top: 185, left: '76%', size: 7, color: COLORS.sageGreen, delay: 150, duration: 2600, kind: 'dot' },
];

function FourPointStar({ size, color }: { size: number; color: string }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          width: size,
          height: Math.max(2, size * 0.28),
          borderRadius: size,
          backgroundColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: Math.max(2, size * 0.28),
          height: size,
          borderRadius: size,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

/**
 * Ambient floating golden and sage-green sparkles for the splash stage.
 */
export default function MagicalSparkles() {
  const anims = useRef(SPARKLES.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const loops = anims.map((anim, index) => {
      const { delay, duration } = SPARKLES[index];
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: duration / 2,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: duration / 2,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );
    });

    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [anims]);

  return (
    <View style={styles.container} pointerEvents="none">
      {SPARKLES.map((item, idx) => {
        const progress = anims[idx];
        const opacity = progress.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0.2, 0.95, 0.25],
        });
        const scale = progress.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0.75, 1.2, 0.8],
        });
        const translateY = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [4, -8],
        });

        return (
          <Animated.View
            key={item.id}
            style={[
              styles.sparkleItem,
              {
                top: item.top,
                left: item.left as `${number}%`,
                opacity,
                transform: [{ translateY }, { scale }],
              },
            ]}
          >
            {item.kind === 'star' ? (
              <FourPointStar size={item.size} color={item.color} />
            ) : (
              <View
                style={{
                  width: item.size,
                  height: item.size,
                  borderRadius: item.size / 2,
                  backgroundColor: item.color,
                }}
              />
            )}
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sparkleItem: {
    position: 'absolute',
  },
});
