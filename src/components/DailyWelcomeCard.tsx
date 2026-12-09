import React, { useEffect, useMemo, useState } from 'react';
import {
  AppState,
  AppStateStatus,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';

import {
  getCompanionGreetingMessage,
  getDailyCharacter,
  getLocalDateKey,
  getTimeBasedGreeting,
} from '../features/characters/dailyCharacter';
import { useAppTheme } from '../hooks/useAppTheme';
import AnimatedCharacter from './characters/AnimatedCharacter';
import { useCompanionAnimation } from './characters/useCompanionAnimation';
import SpeechBubble from './SpeechBubble';

interface DailyWelcomeCardProps {
  firstName?: string | null;
}

/**
 * Displays today's articulated animated reading companion selected by local
 * calendar date, a time-aware greeting with the user's first name, and a
 * friendly storybook speech bubble.
 */
export default function DailyWelcomeCard({ firstName }: DailyWelcomeCardProps) {
  const { colors, radius, shadows, spacing, typography } = useAppTheme();
  const isFocused = useIsFocused();
  const [now, setNow] = useState<Date>(() => new Date());

  const dateKey = getLocalDateKey(now);
  const character = useMemo(() => getDailyCharacter(now), [dateKey, now]);
  const greeting = getTimeBasedGreeting(firstName, now);
  const speechMessage = getCompanionGreetingMessage(character, firstName);

  const companionAnim = useCompanionAnimation(character.id, isFocused);

  useEffect(() => {
    const syncTime = () => setNow(new Date());

    const subscription = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        if (nextState === 'active') {
          syncTime();
        }
      }
    );

    const current = new Date();
    const nextMidnight = new Date(
      current.getFullYear(),
      current.getMonth(),
      current.getDate() + 1,
      0,
      0,
      2
    );
    const msUntilMidnight = Math.max(
      1000,
      nextMidnight.getTime() - current.getTime()
    );
    const midnightTimer = setTimeout(syncTime, msUntilMidnight);

    return () => {
      subscription.remove();
      clearTimeout(midnightTimer);
    };
  }, [dateKey]);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceElevated,
          marginHorizontal: spacing.lg,
          marginBottom: spacing.lg,
          padding: spacing.md + 2,
          borderRadius: radius.xl,
          borderColor: colors.border,
          ...shadows.md,
        },
      ]}
    >
      <View style={[styles.headerRow, { marginBottom: spacing.xs }]}>
        <View
          style={[
            styles.greetingPill,
            {
              backgroundColor: colors.surface,
              paddingHorizontal: spacing.sm,
              paddingVertical: spacing.xxs,
              borderRadius: radius.pill,
              borderColor: colors.border,
            },
          ]}
        >
          <Text
            style={[styles.greetingPillText, { color: colors.forestGreen }]}
          >
            DAILY COMPANION
          </Text>
        </View>
        <Text
          style={[
            typography.caption,
            { fontWeight: '600', color: colors.forestGreen },
          ]}
        >
          {character.name}
        </Text>
      </View>

      <Text
        style={[
          typography.h2,
          {
            color: colors.heading,
            alignSelf: 'flex-start',
            marginBottom: spacing.sm,
          },
        ]}
      >
        {greeting}
      </Text>

      <Pressable
        style={[
          styles.stageFrame,
          {
            backgroundColor: colors.background,
            borderColor: colors.accent,
            ...shadows.sm,
          },
        ]}
        onPress={companionAnim.triggerGreeting}
        accessibilityRole="button"
        accessibilityLabel={`${character.name}, ${character.title}. Tap to greet again.`}
      >
        <View
          style={[
            styles.sageBackdrop,
            { backgroundColor: colors.surfaceElevated },
          ]}
        />
        <View
          style={[
            styles.goldGlowBackdrop,
            { backgroundColor: colors.accentSoft },
          ]}
        />
        <AnimatedCharacter characterId={character.id} anim={companionAnim} />
      </Pressable>

      <SpeechBubble
        speakerName={character.name}
        speakerTitle={character.title}
        message={speechMessage}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    alignItems: 'center',
  },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greetingPill: {
    borderWidth: 1,
  },
  greetingPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  stageFrame: {
    width: 204,
    height: 204,
    borderRadius: 102,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sageBackdrop: {
    position: 'absolute',
    width: 176,
    height: 176,
    borderRadius: 88,
    opacity: 0.65,
  },
  goldGlowBackdrop: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
  },
});
