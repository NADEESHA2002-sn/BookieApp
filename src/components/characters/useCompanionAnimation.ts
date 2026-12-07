import { useCallback, useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

const GREETING_COOLDOWN_MS = 10_000;

export interface CompanionAnimationValues {
  entranceOpacity: Animated.Value;
  headBow: Animated.Value;
  headNodY: Animated.Value;
  headScaleY: Animated.Value;
  idleHeadSway: Animated.Value;
  eyeScaleY: Animated.Value;
  bodyBreath: Animated.Value;
  accentMotion: Animated.Value;
  triggerGreeting: () => void;
}

/**
 * Orchestrates the 6-step companion greeting choreography:
 * 1. Normal resting posture
 * 2. Gentle forward head bow around the neck
 * 3. Brief hold at the bow
 * 4. Smooth raise back to upright posture
 * 5. Friendly eye blink
 * 6. Continuous gentle breathing, micro-sway, and periodic natural blinks
 */
export function useCompanionAnimation(
  characterId: string,
  isFocused: boolean
): CompanionAnimationValues {
  const entranceOpacity = useRef(new Animated.Value(0)).current;
  const headBow = useRef(new Animated.Value(0)).current;
  const headNodY = useRef(new Animated.Value(0)).current;
  const headScaleY = useRef(new Animated.Value(1)).current;
  const idleHeadSway = useRef(new Animated.Value(0)).current;
  const eyeScaleY = useRef(new Animated.Value(1)).current;
  const bodyBreath = useRef(new Animated.Value(0)).current;
  const accentMotion = useRef(new Animated.Value(0)).current;

  const isGreetingRunningRef = useRef(false);
  const lastGreetedAtRef = useRef<number>(0);
  const lastCharacterIdRef = useRef<string | null>(null);
  const wasFocusedRef = useRef<boolean>(isFocused);

  const greetingAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const idleAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const blinkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  const clearTimers = useCallback(() => {
    if (blinkTimerRef.current) {
      clearTimeout(blinkTimerRef.current);
      blinkTimerRef.current = null;
    }
  }, []);

  const stopAllAnimations = useCallback(() => {
    clearTimers();
    greetingAnimRef.current?.stop();
    idleAnimRef.current?.stop();
    greetingAnimRef.current = null;
    idleAnimRef.current = null;
    isGreetingRunningRef.current = false;
  }, [clearTimers]);

  const scheduleNextIdleBlink = useCallback(() => {
    clearTimers();
    if (!isMountedRef.current) {
      return;
    }

    const nextDelay = 3000 + Math.floor(Math.random() * 1600);
    blinkTimerRef.current = setTimeout(() => {
      if (!isMountedRef.current || isGreetingRunningRef.current) {
        scheduleNextIdleBlink();
        return;
      }

      Animated.sequence([
        Animated.timing(eyeScaleY, {
          toValue: 0.08,
          duration: 95,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(eyeScaleY, {
          toValue: 1,
          duration: 110,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished && isMountedRef.current) {
          scheduleNextIdleBlink();
        }
      });
    }, nextDelay);
  }, [clearTimers, eyeScaleY]);

  const startIdleLoops = useCallback(() => {
    idleAnimRef.current?.stop();

    const breathLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bodyBreath, {
          toValue: 1,
          duration: 1900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bodyBreath, {
          toValue: 0,
          duration: 1900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const swayLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(idleHeadSway, {
          toValue: 1,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(idleHeadSway, {
          toValue: -1,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(idleHeadSway, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const accentLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(accentMotion, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(accentMotion, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const combinedIdle = Animated.parallel([breathLoop, swayLoop, accentLoop]);
    idleAnimRef.current = combinedIdle;
    combinedIdle.start();
    scheduleNextIdleBlink();
  }, [accentMotion, bodyBreath, idleHeadSway, scheduleNextIdleBlink]);

  const triggerGreeting = useCallback(() => {
    if (isGreetingRunningRef.current || !isMountedRef.current) {
      return;
    }

    isGreetingRunningRef.current = true;
    lastGreetedAtRef.current = Date.now();

    // Pause idle sway cleanly during the bow so the greeting reads crisply
    clearTimers();
    idleAnimRef.current?.stop();
    idleHeadSway.setValue(0);
    headBow.setValue(0);
    headNodY.setValue(0);
    headScaleY.setValue(1);
    eyeScaleY.setValue(1);

    const bowSequence = Animated.sequence([
      // Step 1: Settle cleanly into view
      Animated.timing(entranceOpacity, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.delay(140),

      // Step 2: Gently bend head forward around the neck
      Animated.parallel([
        Animated.timing(headBow, {
          toValue: 1,
          duration: 500,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(headNodY, {
          toValue: 1,
          duration: 500,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(headScaleY, {
          toValue: 0.92,
          duration: 500,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),

      // Step 3: Hold the bow briefly
      Animated.delay(340),

      // Step 4: Raise head smoothly back to normal posture
      Animated.parallel([
        Animated.timing(headBow, {
          toValue: 0,
          duration: 480,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(headNodY, {
          toValue: 0,
          duration: 480,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(headScaleY, {
          toValue: 1,
          duration: 480,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),

      // Step 5: Friendly blink after raising head
      Animated.delay(120),
      Animated.timing(eyeScaleY, {
        toValue: 0.06,
        duration: 95,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(eyeScaleY, {
        toValue: 1,
        duration: 115,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    greetingAnimRef.current = bowSequence;
    bowSequence.start(({ finished }) => {
      isGreetingRunningRef.current = false;
      if (finished && isMountedRef.current) {
        // Step 6: Transition into gentle idle breathing, sway, and natural blinks
        startIdleLoops();
      }
    });
  }, [
    clearTimers,
    entranceOpacity,
    eyeScaleY,
    headBow,
    headNodY,
    headScaleY,
    idleHeadSway,
    startIdleLoops,
  ]);

  // Play initial greeting on mount or when the daily character changes
  useEffect(() => {
    isMountedRef.current = true;
    const isNewCharacter = lastCharacterIdRef.current !== characterId;

    if (isNewCharacter) {
      lastCharacterIdRef.current = characterId;
      stopAllAnimations();
      triggerGreeting();
    }

    return () => {
      isMountedRef.current = false;
      stopAllAnimations();
    };
  }, [characterId, stopAllAnimations, triggerGreeting]);

  // Replay greeting when returning to Home after leaving (respecting cooldown)
  useEffect(() => {
    const returnedToHome = !wasFocusedRef.current && isFocused;
    wasFocusedRef.current = isFocused;

    if (returnedToHome) {
      const elapsed = Date.now() - lastGreetedAtRef.current;
      if (elapsed >= GREETING_COOLDOWN_MS) {
        triggerGreeting();
      }
    }
  }, [isFocused, triggerGreeting]);

  return {
    entranceOpacity,
    headBow,
    headNodY,
    headScaleY,
    idleHeadSway,
    eyeScaleY,
    bodyBreath,
    accentMotion,
    triggerGreeting,
  };
}
