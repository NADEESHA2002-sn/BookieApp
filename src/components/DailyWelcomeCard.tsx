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
import {
  COLORS,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../theme/theme';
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

    // Refresh automatically shortly after local midnight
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
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.greetingPill}>
          <Text style={styles.greetingPillText}>DAILY COMPANION</Text>
        </View>
        <Text style={styles.companionTag}>{character.name}</Text>
      </View>

      <Text style={styles.greetingText}>{greeting}</Text>

      <Pressable
        style={styles.stageFrame}
        onPress={companionAnim.triggerGreeting}
        accessibilityRole="button"
        accessibilityLabel={`${character.name}, ${character.title}. Tap to greet again.`}
      >
        <View style={styles.sageBackdrop} />
        <View style={styles.goldGlowBackdrop} />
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
    backgroundColor: COLORS.lightSage,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.md + 2,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...SHADOWS.md,
  },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  greetingPill: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  greetingPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.9,
    color: COLORS.forestGreen,
  },
  companionTag: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    color: COLORS.forestGreen,
  },
  greetingText: {
    ...TYPOGRAPHY.h2,
    color: COLORS.deepGreen,
    alignSelf: 'flex-start',
    marginBottom: SPACING.sm,
  },
  stageFrame: {
    width: 204,
    height: 204,
    borderRadius: 102,
    backgroundColor: COLORS.creamBackground,
    borderWidth: 2,
    borderColor: COLORS.softGold,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  sageBackdrop: {
    position: 'absolute',
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: COLORS.lightSage,
    opacity: 0.65,
  },
  goldGlowBackdrop: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.accentSoft,
  },
});
