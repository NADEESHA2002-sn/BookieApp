import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import MagicalSparkles from '../../components/MagicalSparkles';
import StorybookIllustration from '../../components/StorybookIllustration';
import { useAppTheme } from '../../hooks/useAppTheme';
import { RootStackParamList } from '../../navigation/navigationTypes';
import { COLORS, TYPOGRAPHY } from '../../theme/theme';

const LETTERS = ['B', 'O', 'O', 'K', 'I', 'E'] as const;

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'> & {
  onSplashComplete?: () => void;
};

/**
 * Animated opening screen for Bookie.
 * Reveals B -> O -> O -> K -> I -> E sequentially with subtle golden glow
 * over an illustrated open storybook, then transitions once to Login.
 */
export default function SplashScreen({ navigation, onSplashComplete }: Props) {
  const { colors } = useAppTheme();
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const bookOpacity = useRef(new Animated.Value(0)).current;
  const bookScale = useRef(new Animated.Value(0.88)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineTranslateY = useRef(new Animated.Value(8)).current;
  const dividerScaleX = useRef(new Animated.Value(0)).current;

  const letterAnims = useRef(
    LETTERS.map(() => ({
      opacity: new Animated.Value(0),
      scale: new Animated.Value(0.72),
      translateY: new Animated.Value(10),
      glow: new Animated.Value(0),
    }))
  ).current;

  const hasFinishedRef = useRef(false);

  useEffect(() => {
    const letterSequences = letterAnims.map((anim) =>
      Animated.parallel([
        Animated.timing(anim.opacity, {
          toValue: 1,
          duration: 280,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(anim.scale, {
            toValue: 1.08,
            duration: 210,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(anim.scale, {
            toValue: 1,
            duration: 150,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(anim.translateY, {
          toValue: 0,
          duration: 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(anim.glow, {
            toValue: 1,
            duration: 210,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(anim.glow, {
            toValue: 0.16,
            duration: 260,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    const masterSequence = Animated.sequence([
      // 1. Gently reveal the illustrated open storybook
      Animated.parallel([
        Animated.timing(bookOpacity, {
          toValue: 1,
          duration: 340,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(bookScale, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.back(1.15)),
          useNativeDriver: true,
        }),
      ]),

      // 2. Reveal B -> O -> O -> K -> I -> E sequentially
      Animated.stagger(155, letterSequences),

      // 3. Reveal golden divider and tagline
      Animated.parallel([
        Animated.timing(dividerScaleX, {
          toValue: 1,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(taglineTranslateY, {
          toValue: 0,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),

      // 4. Brief settle pause before smooth cross-fade
      Animated.delay(520),

      // 5. Smooth fade out into Login
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 280,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ]);

    masterSequence.start(({ finished }) => {
      if (finished && !hasFinishedRef.current) {
        hasFinishedRef.current = true;
        onSplashComplete?.();
        navigation.replace('Login');
      }
    });

    return () => {
      masterSequence.stop();
    };
  }, [
    bookOpacity,
    bookScale,
    dividerScaleX,
    letterAnims,
    navigation,
    onSplashComplete,
    screenOpacity,
    taglineOpacity,
    taglineTranslateY,
  ]);

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: screenOpacity, backgroundColor: colors.background },
      ]}
    >
      {/* Soft ambient green & gold background washes */}
      <View
        style={[
          styles.topSageGlow,
          { backgroundColor: colors.surfaceElevated },
        ]}
      />
      <View
        style={[
          styles.centerGoldGlow,
          { backgroundColor: colors.accentSoft },
        ]}
      />
      <View
        style={[
          styles.bottomSageGlow,
          { backgroundColor: colors.surfaceElevated },
        ]}
      />

      <View style={styles.stage}>
        <MagicalSparkles />

        {/* Illustrated Open Storybook */}
        <Animated.View
          style={[
            styles.bookHolder,
            {
              opacity: bookOpacity,
              transform: [{ scale: bookScale }],
            },
          ]}
        >
          <StorybookIllustration scale={1.04} animated />
        </Animated.View>

        {/* BOOKIE sequential letter reveal */}
        <View style={styles.wordmarkRow} accessibilityLabel="BOOKIE">
          {LETTERS.map((char, index) => {
            const anim = letterAnims[index];
            const sparkleOpacity = anim.glow.interpolate({
              inputRange: [0, 0.2, 1],
              outputRange: [0, 0, 0.95],
            });
            const sparkleScale = anim.glow.interpolate({
              inputRange: [0, 1],
              outputRange: [0.5, 1.15],
            });

            return (
              <Animated.View
                key={`${char}-${index}`}
                style={[
                  styles.letterSlot,
                  {
                    opacity: anim.opacity,
                    transform: [
                      { translateY: anim.translateY },
                      { scale: anim.scale },
                    ],
                  },
                ]}
              >
                {/* Soft golden glow behind each letter */}
                <Animated.View
                  style={[
                    styles.letterGlow,
                    { opacity: anim.glow },
                  ]}
                />

                {/* Micro golden sparkle accent on arrival */}
                <Animated.View
                  style={[
                    styles.letterSparkle,
                    {
                      opacity: sparkleOpacity,
                      transform: [
                        { rotate: '45deg' },
                        { scale: sparkleScale },
                      ],
                    },
                  ]}
                />

                <Text style={[styles.letter, { color: colors.heading }]}>
                  {char}
                </Text>
                <View style={styles.letterGoldAccent} />
              </Animated.View>
            );
          })}
        </View>

        {/* Golden flourish line */}
        <Animated.View
          style={[
            styles.flourishLine,
            { transform: [{ scaleX: dividerScaleX }] },
          ]}
        />

        {/* Tagline */}
        <Animated.Text
          style={[
            styles.tagline,
            {
              color: colors.forestGreen,
              opacity: taglineOpacity,
              transform: [{ translateY: taglineTranslateY }],
            },
          ]}
        >
          Every book opens a new world.
        </Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.creamBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topSageGlow: {
    position: 'absolute',
    top: -70,
    right: -50,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: COLORS.lightSage,
    opacity: 0.65,
  },
  centerGoldGlow: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: COLORS.accentSoft,
    opacity: 0.75,
  },
  bottomSageGlow: {
    position: 'absolute',
    bottom: -90,
    left: -60,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: COLORS.lightSage,
    opacity: 0.5,
  },
  stage: {
    width: '88%',
    maxWidth: 360,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  bookHolder: {
    marginBottom: 14,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  letterSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    paddingVertical: 2,
  },
  letterGlow: {
    position: 'absolute',
    width: 42,
    height: 48,
    borderRadius: 21,
    backgroundColor: COLORS.softGold,
  },
  letterSparkle: {
    position: 'absolute',
    top: -4,
    right: 0,
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: COLORS.softGold,
  },
  letter: {
    ...TYPOGRAPHY.brandDisplay,
    fontSize: 44,
    letterSpacing: 1,
    color: COLORS.deepGreen,
    textShadowColor: COLORS.softGold,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  letterGoldAccent: {
    width: 12,
    height: 2,
    borderRadius: 1,
    backgroundColor: COLORS.softGold,
    opacity: 0.75,
    marginTop: 2,
  },
  flourishLine: {
    width: 92,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: COLORS.softGold,
    marginTop: 18,
    marginBottom: 14,
  },
  tagline: {
    ...TYPOGRAPHY.tagline,
    fontSize: 16,
    color: COLORS.forestGreen,
    textAlign: 'center',
  },
});
