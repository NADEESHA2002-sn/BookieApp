import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useAppTheme } from '../hooks/useAppTheme';
import { COLORS } from '../theme/theme';

interface StorybookIllustrationProps {
  scale?: number;
  animated?: boolean;
}

/**
 * Refined illustrated open storybook with layered forest-green covers,
 * curved ivory pages, subtle golden trim, and soft magical light halos.
 */
export default function StorybookIllustration({
  scale = 1,
  animated = true,
}: StorybookIllustrationProps) {
  const { colors } = useAppTheme();
  const glowPulse = useRef(new Animated.Value(0)).current;
  const bookFloat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) {
      return;
    }

    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bookFloat, {
          toValue: 1,
          duration: 2100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bookFloat, {
          toValue: 0,
          duration: 2100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    glowLoop.start();
    floatLoop.start();

    return () => {
      glowLoop.stop();
      floatLoop.stop();
    };
  }, [animated, bookFloat, glowPulse]);

  const auraScale = glowPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 1.07],
  });

  const auraOpacity = glowPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 0.9],
  });

  const floatTranslateY = bookFloat.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -4],
  });

  return (
    <View style={[styles.wrapper, { transform: [{ scale }] }]}>
      {/* Soft sage-green ambient halo behind the storybook */}
      <Animated.View
        style={[
          styles.greenAura,
          {
            backgroundColor: colors.surfaceElevated,
            opacity: auraOpacity,
            transform: [{ scale: auraScale }],
          },
        ]}
      />

      {/* Warm golden core light rising from the open pages */}
      <Animated.View
        style={[
          styles.goldAura,
          {
            backgroundColor: colors.accentSoft,
            opacity: auraOpacity,
            transform: [{ scale: auraScale }],
          },
        ]}
      />

      <Animated.View
        style={[
          styles.bookContainer,
          { transform: [{ translateY: floatTranslateY }] },
        ]}
      >
        {/* Hardcover base */}
        <View style={styles.coverBase}>
          <View style={styles.goldTrimLeft} />
          <View style={styles.goldTrimRight} />
        </View>

        {/* Subtle stacked page depth */}
        <View style={styles.pageStackLeft} />
        <View style={styles.pageStackRight} />

        {/* Left open page */}
        <View style={styles.leftPage}>
          <View style={[styles.pageLine, styles.lineLong]} />
          <View style={[styles.pageLine, styles.lineMedium]} />
          <View style={[styles.pageLine, styles.lineLong]} />
          <View style={[styles.pageLine, styles.lineShort]} />
          <View style={styles.pageStarAccent} />
        </View>

        {/* Right open page */}
        <View style={styles.rightPage}>
          <View style={styles.pageEmblem} />
          <View style={[styles.pageLine, styles.lineMedium]} />
          <View style={[styles.pageLine, styles.lineLong]} />
          <View style={[styles.pageLine, styles.lineShort]} />
        </View>

        {/* Center spine crease & golden light seam */}
        <View style={styles.spineShadow} />
        <View style={styles.spineCenterPin} />

        {/* Golden ribbon bookmark */}
        <View style={styles.bookmarkRibbon}>
          <View
            style={[
              styles.bookmarkNotch,
              { borderBottomColor: colors.background },
            ]}
          />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: 170,
    height: 118,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greenAura: {
    position: 'absolute',
    width: 156,
    height: 106,
    borderRadius: 78,
    backgroundColor: COLORS.lightSage,
    top: 4,
  },
  goldAura: {
    position: 'absolute',
    width: 96,
    height: 70,
    borderRadius: 48,
    backgroundColor: COLORS.accentSoft,
    top: 10,
  },
  bookContainer: {
    width: 136,
    height: 82,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverBase: {
    position: 'absolute',
    bottom: 2,
    width: 134,
    height: 68,
    backgroundColor: COLORS.deepGreen,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.forestGreen,
    shadowColor: COLORS.deepGreen,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 6,
  },
  goldTrimLeft: {
    position: 'absolute',
    top: 5,
    left: 5,
    width: 10,
    height: 10,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderColor: COLORS.softGold,
    borderTopLeftRadius: 3,
  },
  goldTrimRight: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 10,
    height: 10,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: COLORS.softGold,
    borderTopRightRadius: 3,
  },
  pageStackLeft: {
    position: 'absolute',
    bottom: 7,
    left: 7,
    width: 59,
    height: 62,
    backgroundColor: COLORS.lightSage,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.sageGreen,
  },
  pageStackRight: {
    position: 'absolute',
    bottom: 7,
    right: 7,
    width: 59,
    height: 62,
    backgroundColor: COLORS.lightSage,
    borderTopRightRadius: 6,
    borderTopLeftRadius: 12,
    borderBottomRightRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.sageGreen,
  },
  leftPage: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    width: 57,
    height: 61,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 13,
    borderBottomLeftRadius: 5,
    paddingTop: 14,
    paddingHorizontal: 9,
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rightPage: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 57,
    height: 61,
    backgroundColor: COLORS.creamBackground,
    borderTopRightRadius: 5,
    borderTopLeftRadius: 13,
    borderBottomRightRadius: 5,
    paddingTop: 12,
    paddingHorizontal: 9,
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pageLine: {
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.sageGreen,
    opacity: 0.75,
  },
  lineLong: {
    width: '92%',
  },
  lineMedium: {
    width: '74%',
  },
  lineShort: {
    width: '54%',
  },
  pageStarAccent: {
    width: 7,
    height: 7,
    borderRadius: 1.5,
    backgroundColor: COLORS.softGold,
    transform: [{ rotate: '45deg' }],
    alignSelf: 'flex-end',
    marginTop: 2,
  },
  pageEmblem: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1.2,
    borderColor: COLORS.softGold,
    alignSelf: 'center',
    marginBottom: 1,
  },
  spineShadow: {
    position: 'absolute',
    bottom: 9,
    width: 6,
    height: 62,
    borderRadius: 3,
    backgroundColor: COLORS.sageGreen,
    opacity: 0.45,
  },
  spineCenterPin: {
    position: 'absolute',
    bottom: 3,
    width: 14,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.forestGreen,
    borderWidth: 1,
    borderColor: COLORS.softGold,
  },
  bookmarkRibbon: {
    position: 'absolute',
    bottom: -7,
    width: 8,
    height: 15,
    backgroundColor: COLORS.softGold,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bookmarkNotch: {
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderBottomWidth: 4,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: COLORS.creamBackground,
  },
});
