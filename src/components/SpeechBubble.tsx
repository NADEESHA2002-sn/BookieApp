import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../theme/theme';

interface SpeechBubbleProps {
  speakerName: string;
  speakerTitle?: string;
  message: string;
}

/**
 * Reusable storybook speech bubble with an upward pointer toward the companion.
 */
export default function SpeechBubble({
  speakerName,
  speakerTitle,
  message,
}: SpeechBubbleProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.pointerOuter} />
      <View style={styles.pointerInner} />

      <View style={styles.bubble}>
        <View style={styles.speakerRow}>
          <View style={styles.goldDot} />
          <Text style={styles.speakerText}>
            {speakerName}
            {speakerTitle ? ` · ${speakerTitle}` : ''}
          </Text>
        </View>
        <Text style={styles.messageText}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  pointerOuter: {
    width: 0,
    height: 0,
    borderLeftWidth: 11,
    borderRightWidth: 11,
    borderBottomWidth: 11,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: COLORS.border,
  },
  pointerInner: {
    width: 0,
    height: 0,
    marginTop: -9.5,
    borderLeftWidth: 9.5,
    borderRightWidth: 9.5,
    borderBottomWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: COLORS.white,
    zIndex: 1,
  },
  bubble: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    ...SHADOWS.sm,
  },
  speakerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xxs,
  },
  goldDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.softGold,
  },
  speakerText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.forestGreen,
    letterSpacing: 0.2,
  },
  messageText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.mainText,
    lineHeight: 20,
  },
});
