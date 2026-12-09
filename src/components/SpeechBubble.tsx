import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../hooks/useAppTheme';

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
  const { colors, radius, shadows, spacing, typography } = useAppTheme();

  return (
    <View style={[styles.wrapper, { marginTop: spacing.xs }]}>
      <View style={[styles.pointerOuter, { borderBottomColor: colors.border }]} />
      <View
        style={[styles.pointerInner, { borderBottomColor: colors.surface }]}
      />

      <View
        style={[
          styles.bubble,
          {
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            borderColor: colors.border,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm + 2,
            ...shadows.sm,
          },
        ]}
      >
        <View style={[styles.speakerRow, { gap: spacing.xs, marginBottom: 4 }]}>
          <View style={[styles.goldDot, { backgroundColor: colors.accent }]} />
          <Text
            style={[
              typography.caption,
              {
                fontWeight: '700',
                color: colors.forestGreen,
                letterSpacing: 0.2,
              },
            ]}
          >
            {speakerName}
            {speakerTitle ? ` · ${speakerTitle}` : ''}
          </Text>
        </View>
        <Text
          style={[
            typography.bodySmall,
            { color: colors.text, lineHeight: 20 },
          ]}
        >
          {message}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
  },
  pointerOuter: {
    width: 0,
    height: 0,
    borderLeftWidth: 11,
    borderRightWidth: 11,
    borderBottomWidth: 11,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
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
    zIndex: 1,
  },
  bubble: {
    width: '100%',
    borderWidth: 1,
  },
  speakerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  goldDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
});
