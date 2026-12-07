import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { COLORS } from '../../theme/theme';

interface BlinkingEyesProps {
  eyeScaleY: Animated.Value;
  eyeColor?: string;
  spacing?: number;
  eyeSize?: number;
  withGlasses?: boolean;
  glassesColor?: string;
  withDarkPatches?: boolean;
}

/**
 * Animated blinking eye pair with white catchlights and soft rosy cheeks.
 */
export function BlinkingEyes({
  eyeScaleY,
  eyeColor = COLORS.deepGreen,
  spacing = 24,
  eyeSize = 11,
  withGlasses = false,
  glassesColor = '#C59A3D',
  withDarkPatches = false,
}: BlinkingEyesProps) {
  return (
    <View style={styles.faceBand}>
      {/* Rosy cheeks */}
      <View style={[styles.cheek, styles.cheekLeft]} />
      <View style={[styles.cheek, styles.cheekRight]} />

      <View style={[styles.eyesRow, { gap: spacing }]}>
        {[0, 1].map((side) => (
          <View key={side} style={styles.eyeSocket}>
            {withDarkPatches && (
              <View
                style={[
                  styles.badgerPatch,
                  {
                    transform: [{ rotate: side === 0 ? '-12deg' : '12deg' }],
                  },
                ]}
              />
            )}
            <Animated.View
              style={[
                styles.eye,
                {
                  width: eyeSize,
                  height: eyeSize + 1,
                  borderRadius: eyeSize / 2 + 1,
                  backgroundColor: eyeColor,
                  transform: [{ scaleY: eyeScaleY }],
                },
              ]}
            >
              <View
                style={[
                  styles.catchlight,
                  {
                    width: Math.max(3, eyeSize * 0.34),
                    height: Math.max(3, eyeSize * 0.34),
                    borderRadius: 4,
                  },
                ]}
              />
            </Animated.View>
            {withGlasses && (
              <View style={[styles.glassesRim, { borderColor: glassesColor }]} />
            )}
          </View>
        ))}

        {withGlasses && (
          <View
            style={[styles.glassesBridge, { backgroundColor: glassesColor }]}
          />
        )}
      </View>
    </View>
  );
}

/**
 * Grounded stack of two library books with a hanging golden bookmark.
 */
export function BookStackPerch() {
  return (
    <View style={styles.perchWrapper}>
      <View style={styles.perchShadow} />
      {/* Bottom book */}
      <View style={[styles.bookBase, styles.bookBottom]}>
        <View style={styles.bookPages} />
        <View style={styles.bookBookmark} />
      </View>
      {/* Top book */}
      <View style={[styles.bookBase, styles.bookTop]}>
        <View style={styles.bookPagesTop} />
      </View>
    </View>
  );
}

/**
 * Compact open magical storybook held by companions.
 */
export function OpenStorybookProp({
  coverColor = COLORS.forestGreen,
  glowOpacity,
}: {
  coverColor?: string;
  glowOpacity?: Animated.AnimatedInterpolation<number>;
}) {
  return (
    <View style={styles.heldBookWrap}>
      {glowOpacity && (
        <Animated.View
          style={[styles.heldBookGlow, { opacity: glowOpacity }]}
        />
      )}
      <View style={[styles.heldBookCover, { backgroundColor: coverColor }]}>
        <View style={styles.heldPageLeft} />
        <View style={styles.heldSpine} />
        <View style={styles.heldPageRight} />
      </View>
    </View>
  );
}

/**
 * Small 4-point golden sparkle accent.
 */
export function SparkleAccent({
  size = 10,
  color = COLORS.softGold,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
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

const styles = StyleSheet.create({
  faceBand: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeSocket: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  eye: {
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    paddingTop: 2,
    paddingLeft: 2,
  },
  catchlight: {
    backgroundColor: COLORS.white,
  },
  cheek: {
    position: 'absolute',
    bottom: -9,
    width: 13,
    height: 7,
    borderRadius: 6,
    backgroundColor: 'rgba(235, 148, 134, 0.55)',
  },
  cheekLeft: {
    left: 11,
  },
  cheekRight: {
    right: 11,
  },
  glassesRim: {
    position: 'absolute',
    width: 23,
    height: 23,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#C59A3D',
  },
  glassesBridge: {
    position: 'absolute',
    width: 10,
    height: 2,
    backgroundColor: '#C59A3D',
  },
  badgerPatch: {
    position: 'absolute',
    width: 20,
    height: 25,
    borderRadius: 10,
    backgroundColor: '#3D4842',
  },
  perchWrapper: {
    width: 128,
    alignItems: 'center',
  },
  perchShadow: {
    position: 'absolute',
    bottom: -3,
    width: 118,
    height: 11,
    borderRadius: 8,
    backgroundColor: 'rgba(24, 63, 50, 0.14)',
  },
  bookBase: {
    height: 16,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#3B2F26',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  bookBottom: {
    width: 120,
    backgroundColor: '#7A543E',
    marginTop: -2,
  },
  bookTop: {
    position: 'absolute',
    top: -13,
    width: 106,
    backgroundColor: COLORS.forestGreen,
  },
  bookPages: {
    height: 8,
    borderRadius: 2,
    backgroundColor: COLORS.creamBackground,
  },
  bookPagesTop: {
    height: 7,
    borderRadius: 2,
    backgroundColor: COLORS.white,
  },
  bookBookmark: {
    position: 'absolute',
    right: 14,
    bottom: -7,
    width: 7,
    height: 12,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: COLORS.softGold,
    borderWidth: 1,
    borderColor: '#3B2F26',
  },
  heldBookWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heldBookGlow: {
    position: 'absolute',
    top: -12,
    width: 52,
    height: 28,
    borderRadius: 16,
    backgroundColor: COLORS.softGold,
  },
  heldBookCover: {
    width: 58,
    height: 36,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#3B2F26',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
    gap: 2,
  },
  heldPageLeft: {
    flex: 1,
    height: '100%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
  },
  heldSpine: {
    width: 2,
    height: '100%',
    backgroundColor: COLORS.softGold,
  },
  heldPageRight: {
    flex: 1,
    height: '100%',
    backgroundColor: COLORS.creamBackground,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
});
