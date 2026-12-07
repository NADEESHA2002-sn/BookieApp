import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { DailyCharacterMeta } from '../../features/characters/dailyCharacterLogic';
import { COLORS } from '../../theme/theme';
import {
  BlinkingEyes,
  BookStackPerch,
  OpenStorybookProp,
  SparkleAccent,
} from './CharacterParts';
import { CompanionAnimationValues } from './useCompanionAnimation';

interface AnimatedCharacterProps {
  characterId: DailyCharacterMeta['id'];
  anim: CompanionAnimationValues;
}

const NECK_PIVOT_Y = 34;

/**
 * Articulated 2D storybook companion built from separate body, props,
 * and neck-pivoted head layers so each character physically bows its head,
 * blinks, and breathes smoothly.
 */
export default function AnimatedCharacter({
  characterId,
  anim,
}: AnimatedCharacterProps) {
  // Combine greeting forward-bow tilt and gentle idle head sway
  const combinedAngle = Animated.add(
    anim.headBow.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 15],
    }),
    anim.idleHeadSway.interpolate({
      inputRange: [-1, 1],
      outputRange: [-2.4, 2.4],
    })
  );

  const headRotate = combinedAngle.interpolate({
    inputRange: [-20, 20],
    outputRange: ['-20deg', '20deg'],
  });

  const headNodDrop = anim.headNodY.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 14],
  });

  const bodyBreathScaleY = anim.bodyBreath.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.032],
  });

  const bodyBreathY = anim.bodyBreath.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -1.5],
  });

  const accentSwing = anim.accentMotion.interpolate({
    inputRange: [0, 1],
    outputRange: ['-6deg', '7deg'],
  });

  const accentLift = anim.accentMotion.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -4],
  });

  const softGlowOpacity = anim.accentMotion.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.72],
  });

  const headAnimatedStyle = {
    transform: [
      { translateY: headNodDrop },
      { translateY: NECK_PIVOT_Y },
      { rotate: headRotate },
      { translateY: -NECK_PIVOT_Y },
      { scaleY: anim.headScaleY },
    ],
  };

  const bodyAnimatedStyle = {
    transform: [{ translateY: bodyBreathY }, { scaleY: bodyBreathScaleY }],
  };

  const renderCompanion = () => {
    switch (characterId) {
      case 'pippin-owl':
        return (
          <View style={styles.stage}>
            <Animated.View
              style={[styles.sparkleTopLeft, { opacity: softGlowOpacity }]}
            >
              <SparkleAccent size={11} />
            </Animated.View>

            {/* Head Layer */}
            <Animated.View style={[styles.headLayer, headAnimatedStyle]}>
              <View style={styles.owlTuftLeft} />
              <View style={styles.owlTuftRight} />
              <View style={styles.owlHead}>
                <View style={styles.owlFaceDisc}>
                  <BlinkingEyes
                    eyeScaleY={anim.eyeScaleY}
                    withGlasses
                    spacing={22}
                    eyeSize={10}
                  />
                  <View style={styles.owlBeak} />
                </View>
              </View>
            </Animated.View>

            {/* Body Layer */}
            <Animated.View style={[styles.bodyLayer, bodyAnimatedStyle]}>
              <View style={styles.owlBody}>
                <View style={styles.owlBelly} />
                <View style={styles.owlScarf}>
                  <View style={styles.owlScarfTail} />
                </View>
                {/* Wing holding golden quill */}
                <Animated.View
                  style={[
                    styles.owlWingRight,
                    { transform: [{ rotate: accentSwing }] },
                  ]}
                >
                  <View style={styles.quillStem} />
                  <View style={styles.quillFeather} />
                </Animated.View>
              </View>
            </Animated.View>

            {/* Grounded Book Perch */}
            <View style={styles.perchLayer}>
              <BookStackPerch />
            </View>
          </View>
        );

      case 'bramble-fox':
        return (
          <View style={styles.stage}>
            {/* Tail swaying behind body */}
            <Animated.View
              style={[
                styles.foxTail,
                { transform: [{ rotate: accentSwing }] },
              ]}
            >
              <View style={styles.foxTailTip} />
            </Animated.View>

            {/* Head Layer */}
            <Animated.View style={[styles.headLayer, headAnimatedStyle]}>
              <View style={styles.foxEarLeft}>
                <View style={styles.foxEarInner} />
              </View>
              <View style={styles.foxEarRight}>
                <View style={styles.foxEarInner} />
              </View>
              <View style={styles.foxHead}>
                <View style={styles.foxCheeksFur} />
                <BlinkingEyes
                  eyeScaleY={anim.eyeScaleY}
                  spacing={24}
                  eyeSize={11}
                />
                <View style={styles.foxNose} />
                <View style={styles.smallSmile} />
              </View>
            </Animated.View>

            {/* Body Layer */}
            <Animated.View style={[styles.bodyLayer, bodyAnimatedStyle]}>
              <View style={styles.foxBody}>
                <View style={styles.foxVest}>
                  <View style={styles.vestButton} />
                  <View style={styles.vestButton} />
                </View>
                <View style={styles.foxHeldBook}>
                  <OpenStorybookProp
                    coverColor="#7B5038"
                    glowOpacity={softGlowOpacity}
                  />
                </View>
              </View>
            </Animated.View>

            <View style={styles.groundShadow} />
          </View>
        );

      case 'luma-sprite':
        return (
          <View style={styles.stage}>
            {/* Fairy wings behind body */}
            <Animated.View
              style={[
                styles.spriteWingsWrap,
                { transform: [{ translateY: accentLift }] },
              ]}
            >
              <View style={[styles.spriteWing, styles.spriteWingLeft]} />
              <View style={[styles.spriteWing, styles.spriteWingRight]} />
            </Animated.View>

            {/* Head Layer */}
            <Animated.View style={[styles.headLayer, headAnimatedStyle]}>
              <View style={styles.spriteEarLeft} />
              <View style={styles.spriteEarRight} />
              <View style={styles.spriteHead}>
                <View style={styles.spriteLeafHair} />
                <View style={styles.spriteLeafTip} />
                <BlinkingEyes
                  eyeScaleY={anim.eyeScaleY}
                  spacing={22}
                  eyeSize={10}
                />
                <View style={styles.smallSmile} />
              </View>
            </Animated.View>

            {/* Body Layer */}
            <Animated.View style={[styles.bodyLayer, bodyAnimatedStyle]}>
              <View style={styles.spriteCloak}>
                <View style={styles.spriteCloakCollar} />
                {/* Lantern */}
                <Animated.View
                  style={[
                    styles.lanternWrap,
                    { transform: [{ rotate: accentSwing }] },
                  ]}
                >
                  <View style={styles.lanternRing} />
                  <View style={styles.lanternBody}>
                    <Animated.View
                      style={[
                        styles.lanternGlow,
                        { opacity: softGlowOpacity },
                      ]}
                    />
                  </View>
                </Animated.View>
                {/* Green mini book */}
                <View style={styles.spriteMiniBook} />
              </View>
            </Animated.View>

            <View style={styles.groundShadow} />
          </View>
        );

      case 'clover-hedgehog':
        return (
          <View style={styles.stage}>
            {/* Spiky cozy quill shell behind */}
            <Animated.View style={[styles.quillShell, bodyAnimatedStyle]} />

            {/* Head Layer */}
            <Animated.View style={[styles.headLayer, headAnimatedStyle]}>
              <View style={styles.roundEarLeft} />
              <View style={styles.roundEarRight} />
              <View style={styles.hedgehogHead}>
                <BlinkingEyes
                  eyeScaleY={anim.eyeScaleY}
                  spacing={22}
                  eyeSize={11}
                />
                <View style={styles.hedgehogNose} />
                <View style={styles.smallSmile} />
              </View>
            </Animated.View>

            {/* Body Layer */}
            <Animated.View style={[styles.bodyLayer, bodyAnimatedStyle]}>
              <View style={styles.hedgehogBody}>
                {/* Soft-gold bow tie */}
                <View style={styles.bowTieWrap}>
                  <View style={styles.bowTieLeft} />
                  <View style={styles.bowTieKnot} />
                  <View style={styles.bowTieRight} />
                </View>
                {/* Mini forest book */}
                <View style={styles.hedgehogBook} />
                {/* Steaming teacup */}
                <View style={styles.teacup}>
                  <Animated.View
                    style={[
                      styles.teaSteam,
                      {
                        opacity: softGlowOpacity,
                        transform: [{ translateY: accentLift }],
                      },
                    ]}
                  />
                </View>
              </View>
            </Animated.View>

            {/* Grounded green inkwell */}
            <View style={styles.inkwell}>
              <View style={styles.inkwellNeck} />
            </View>
            <View style={styles.groundShadow} />
          </View>
        );

      case 'thistle-badger':
        return (
          <View style={styles.stage}>
            {/* Floating golden ribbon */}
            <Animated.View
              style={[
                styles.sparkleTopRight,
                {
                  opacity: softGlowOpacity,
                  transform: [{ translateY: accentLift }],
                },
              ]}
            >
              <SparkleAccent size={12} />
            </Animated.View>

            {/* Head Layer */}
            <Animated.View style={[styles.headLayer, headAnimatedStyle]}>
              <View style={styles.badgerEarLeft} />
              <View style={styles.badgerEarRight} />
              <View style={styles.badgerHead}>
                {/* Forehead spectacles resting on brow */}
                <View style={styles.foreheadGlasses}>
                  <View style={styles.miniGlassLens} />
                  <View style={styles.miniGlassBridge} />
                  <View style={styles.miniGlassLens} />
                </View>
                <BlinkingEyes
                  eyeScaleY={anim.eyeScaleY}
                  withDarkPatches
                  spacing={24}
                  eyeSize={10}
                />
                <View style={styles.badgerNose} />
                <View style={styles.smallSmile} />
              </View>
            </Animated.View>

            {/* Body Layer */}
            <Animated.View style={[styles.bodyLayer, bodyAnimatedStyle]}>
              <View style={styles.badgerBody}>
                <View style={styles.badgerCardigan}>
                  <View style={styles.cardiganPlacket}>
                    <View style={styles.vestButton} />
                    <View style={styles.vestButton} />
                  </View>
                </View>
              </View>
            </Animated.View>

            {/* Grounded open parchment map-book */}
            <View style={styles.perchLayer}>
              <OpenStorybookProp coverColor="#7D5C43" />
            </View>
          </View>
        );

      case 'harry-potter':
        return (
          <View style={styles.stage}>
            <Animated.View
              style={[styles.sparkleTopRight, { opacity: softGlowOpacity }]}
            >
              <SparkleAccent size={11} />
            </Animated.View>

            {/* Head Layer */}
            <Animated.View style={[styles.headLayer, headAnimatedStyle]}>
              <View style={styles.hpEarLeft} />
              <View style={styles.hpEarRight} />
              {/* Messy black hair crown & tufts */}
              <View style={styles.hpHairCrown} />
              <View style={styles.hpHairSpikeLeft} />
              <View style={styles.hpHairSpikeCenter} />
              <View style={styles.hpHairSpikeRight} />

              <View style={styles.hpHead}>
                {/* Parted bangs & lightning forehead scar */}
                <View style={styles.hpBangLeft} />
                <View style={styles.hpBangRight} />
                <View style={styles.hpScar}>
                  <View style={styles.hpScarTop} />
                  <View style={styles.hpScarBottom} />
                </View>

                <BlinkingEyes
                  eyeScaleY={anim.eyeScaleY}
                  withGlasses
                  glassesColor={OUTLINE}
                  spacing={22}
                  eyeSize={10}
                />
                <View style={styles.smallSmile} />
              </View>
            </Animated.View>

            {/* Body Layer */}
            <Animated.View style={[styles.bodyLayer, bodyAnimatedStyle]}>
              <View style={styles.hpRobe}>
                <View style={styles.hpSweaterV} />
                <View style={styles.hpScarf}>
                  <View style={styles.hpScarfTail}>
                    <View style={styles.hpScarfStripe} />
                    <View style={styles.hpScarfStripe} />
                  </View>
                </View>
                {/* Magic wand with soft gold sparkle */}
                <Animated.View
                  style={[
                    styles.hpWandArm,
                    { transform: [{ rotate: accentSwing }] },
                  ]}
                >
                  <View style={styles.hpWandStick} />
                  <Animated.View
                    style={[
                      styles.hpWandTipGlow,
                      { opacity: softGlowOpacity },
                    ]}
                  >
                    <SparkleAccent size={12} />
                  </Animated.View>
                </Animated.View>
              </View>
            </Animated.View>

            <View style={styles.groundShadow} />
          </View>
        );

      case 'tinker-bell':
      default:
        return (
          <View style={styles.stage}>
            {/* Delicate fairy wings fluttering gently behind */}
            <Animated.View
              style={[
                styles.tinkWingsWrap,
                { transform: [{ translateY: accentLift }] },
              ]}
            >
              <View style={[styles.tinkWingUpper, styles.tinkWingLeft]} />
              <View style={[styles.tinkWingUpper, styles.tinkWingRight]} />
              <View style={[styles.tinkWingLower, styles.tinkWingLowerLeft]} />
              <View style={[styles.tinkWingLower, styles.tinkWingLowerRight]} />
            </Animated.View>

            <Animated.View
              style={[styles.sparkleTopLeft, { opacity: softGlowOpacity }]}
            >
              <SparkleAccent size={11} />
            </Animated.View>

            {/* Head Layer */}
            <Animated.View style={[styles.headLayer, headAnimatedStyle]}>
              <View style={styles.spriteEarLeft} />
              <View style={styles.spriteEarRight} />
              {/* Blonde hair bun with green ribbon */}
              <View style={styles.tinkBun} />
              <View style={styles.tinkRibbon} />

              <View style={styles.tinkHead}>
                <View style={styles.tinkHairCrown} />
                <View style={styles.tinkBangLeft} />
                <View style={styles.tinkBangRight} />
                <BlinkingEyes
                  eyeScaleY={anim.eyeScaleY}
                  spacing={22}
                  eyeSize={10}
                />
                <View style={styles.smallSmile} />
              </View>
            </Animated.View>

            {/* Body Layer */}
            <Animated.View style={[styles.bodyLayer, bodyAnimatedStyle]}>
              <View style={styles.tinkDress}>
                <View style={styles.tinkBodice} />
                <View style={styles.tinkSkirtPetalLeft} />
                <View style={styles.tinkSkirtPetalRight} />
                {/* Fairy wand */}
                <Animated.View
                  style={[
                    styles.tinkWandArm,
                    { transform: [{ rotate: accentSwing }] },
                  ]}
                >
                  <View style={styles.tinkWandStick} />
                  <Animated.View
                    style={[
                      styles.hpWandTipGlow,
                      { opacity: softGlowOpacity },
                    ]}
                  >
                    <SparkleAccent size={11} />
                  </Animated.View>
                </Animated.View>
              </View>
            </Animated.View>

            <View style={styles.groundShadow} />
          </View>
        );
    }
  };

  return (
    <Animated.View style={{ opacity: anim.entranceOpacity }}>
      {renderCompanion()}
    </Animated.View>
  );
}

const OUTLINE = '#3B2F26';

const styles = StyleSheet.create({
  stage: {
    width: 186,
    height: 184,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  headLayer: {
    position: 'absolute',
    top: 16,
    zIndex: 4,
    alignItems: 'center',
  },
  bodyLayer: {
    position: 'absolute',
    bottom: 24,
    zIndex: 2,
    alignItems: 'center',
  },
  perchLayer: {
    position: 'absolute',
    bottom: 8,
    zIndex: 1,
    alignItems: 'center',
  },
  groundShadow: {
    position: 'absolute',
    bottom: 14,
    width: 108,
    height: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(24, 63, 50, 0.14)',
    zIndex: 0,
  },
  sparkleTopLeft: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 5,
  },
  sparkleTopRight: {
    position: 'absolute',
    top: 14,
    right: 16,
    zIndex: 5,
  },
  smallSmile: {
    marginTop: 3,
    width: 14,
    height: 7,
    borderBottomWidth: 2,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: OUTLINE,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },

  /* --- 1. Pippin Owl --- */
  owlTuftLeft: {
    position: 'absolute',
    top: -4,
    left: 10,
    width: 16,
    height: 16,
    borderRadius: 4,
    backgroundColor: '#8CA786',
    borderWidth: 2,
    borderColor: OUTLINE,
    transform: [{ rotate: '-20deg' }],
  },
  owlTuftRight: {
    position: 'absolute',
    top: -4,
    right: 10,
    width: 16,
    height: 16,
    borderRadius: 4,
    backgroundColor: '#8CA786',
    borderWidth: 2,
    borderColor: OUTLINE,
    transform: [{ rotate: '20deg' }],
  },
  owlHead: {
    width: 86,
    height: 70,
    borderRadius: 38,
    backgroundColor: '#96B290',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  owlFaceDisc: {
    width: 72,
    height: 52,
    borderRadius: 28,
    backgroundColor: '#F6EEDF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  owlBeak: {
    marginTop: 3,
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#DF9D3B',
  },
  owlBody: {
    width: 78,
    height: 66,
    borderRadius: 36,
    backgroundColor: '#8CA786',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    marginBottom: 14,
  },
  owlBelly: {
    marginTop: 14,
    width: 52,
    height: 46,
    borderRadius: 24,
    backgroundColor: '#F6EEDF',
  },
  owlScarf: {
    position: 'absolute',
    top: 4,
    width: 68,
    height: 15,
    borderRadius: 8,
    backgroundColor: COLORS.forestGreen,
    borderWidth: 1.5,
    borderColor: OUTLINE,
  },
  owlScarfTail: {
    position: 'absolute',
    right: 10,
    top: 10,
    width: 13,
    height: 22,
    borderRadius: 4,
    backgroundColor: COLORS.forestGreen,
    borderWidth: 1.5,
    borderColor: OUTLINE,
  },
  owlWingRight: {
    position: 'absolute',
    right: -12,
    top: 16,
    width: 22,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#7B9876',
    borderWidth: 1.5,
    borderColor: OUTLINE,
    alignItems: 'center',
  },
  quillStem: {
    position: 'absolute',
    top: -16,
    right: 2,
    width: 2.5,
    height: 22,
    backgroundColor: '#C59A3D',
    transform: [{ rotate: '18deg' }],
  },
  quillFeather: {
    position: 'absolute',
    top: -26,
    right: -4,
    width: 11,
    height: 18,
    borderRadius: 6,
    backgroundColor: COLORS.softGold,
    borderWidth: 1,
    borderColor: OUTLINE,
    transform: [{ rotate: '22deg' }],
  },

  /* --- 2. Bramble Fox --- */
  foxTail: {
    position: 'absolute',
    right: 16,
    bottom: 28,
    width: 48,
    height: 24,
    borderRadius: 14,
    backgroundColor: '#D67C43',
    borderWidth: 2,
    borderColor: OUTLINE,
    zIndex: 1,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  foxTailTip: {
    width: 16,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.creamBackground,
  },
  foxEarLeft: {
    position: 'absolute',
    top: -14,
    left: 6,
    width: 26,
    height: 30,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 12,
    backgroundColor: '#D67C43',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-14deg' }],
  },
  foxEarRight: {
    position: 'absolute',
    top: -14,
    right: 6,
    width: 26,
    height: 30,
    borderTopRightRadius: 6,
    borderTopLeftRadius: 16,
    borderBottomRightRadius: 12,
    backgroundColor: '#D67C43',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '14deg' }],
  },
  foxEarInner: {
    width: 12,
    height: 16,
    borderRadius: 6,
    backgroundColor: '#F5E7D3',
  },
  foxHead: {
    width: 88,
    height: 70,
    borderRadius: 38,
    backgroundColor: '#D67C43',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  foxCheeksFur: {
    position: 'absolute',
    bottom: -6,
    width: 84,
    height: 36,
    borderRadius: 24,
    backgroundColor: '#F7EFE0',
  },
  foxNose: {
    marginTop: 4,
    width: 11,
    height: 8,
    borderRadius: 5,
    backgroundColor: OUTLINE,
  },
  foxBody: {
    width: 74,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#D67C43',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
  },
  foxVest: {
    marginTop: 8,
    width: 56,
    height: 46,
    borderRadius: 18,
    backgroundColor: COLORS.forestGreen,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  vestButton: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.softGold,
  },
  foxHeldBook: {
    position: 'absolute',
    bottom: -4,
  },

  /* --- 3. Luma Sprite --- */
  spriteWingsWrap: {
    position: 'absolute',
    bottom: 58,
    width: 136,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 1,
  },
  spriteWing: {
    width: 38,
    height: 44,
    borderRadius: 20,
    backgroundColor: 'rgba(231, 200, 117, 0.45)',
    borderWidth: 1.5,
    borderColor: COLORS.softGold,
  },
  spriteWingLeft: {
    transform: [{ rotate: '-22deg' }],
  },
  spriteWingRight: {
    transform: [{ rotate: '22deg' }],
  },
  spriteEarLeft: {
    position: 'absolute',
    left: -10,
    top: 26,
    width: 18,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#F2D2BC',
    borderWidth: 1.5,
    borderColor: OUTLINE,
    transform: [{ rotate: '-18deg' }],
  },
  spriteEarRight: {
    position: 'absolute',
    right: -10,
    top: 26,
    width: 18,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#F2D2BC',
    borderWidth: 1.5,
    borderColor: OUTLINE,
    transform: [{ rotate: '18deg' }],
  },
  spriteHead: {
    width: 78,
    height: 70,
    borderRadius: 38,
    backgroundColor: '#F6DCC8',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
  },
  spriteLeafHair: {
    position: 'absolute',
    top: -8,
    width: 82,
    height: 30,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: COLORS.sageGreen,
    borderWidth: 2,
    borderColor: OUTLINE,
  },
  spriteLeafTip: {
    position: 'absolute',
    top: -16,
    width: 14,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.forestGreen,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    transform: [{ rotate: '16deg' }],
  },
  spriteCloak: {
    width: 76,
    height: 66,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    backgroundColor: COLORS.deepGreen,
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
  },
  spriteCloakCollar: {
    width: 68,
    height: 14,
    borderRadius: 8,
    backgroundColor: COLORS.forestGreen,
    borderBottomWidth: 1.5,
    borderColor: OUTLINE,
  },
  lanternWrap: {
    position: 'absolute',
    left: -20,
    top: 14,
    alignItems: 'center',
  },
  lanternRing: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#C59A3D',
  },
  lanternBody: {
    width: 18,
    height: 24,
    borderRadius: 5,
    backgroundColor: '#56432F',
    borderWidth: 1.5,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lanternGlow: {
    width: 12,
    height: 16,
    borderRadius: 4,
    backgroundColor: COLORS.softGold,
  },
  spriteMiniBook: {
    position: 'absolute',
    right: -12,
    top: 22,
    width: 24,
    height: 28,
    borderRadius: 5,
    backgroundColor: COLORS.forestGreen,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    transform: [{ rotate: '-10deg' }],
  },

  /* --- 4. Clover Hedgehog --- */
  quillShell: {
    position: 'absolute',
    bottom: 22,
    width: 104,
    height: 102,
    borderRadius: 50,
    backgroundColor: '#7A5138',
    borderWidth: 2,
    borderColor: OUTLINE,
    zIndex: 1,
  },
  roundEarLeft: {
    position: 'absolute',
    top: 2,
    left: 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F3DFC6',
    borderWidth: 2,
    borderColor: OUTLINE,
  },
  roundEarRight: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F3DFC6',
    borderWidth: 2,
    borderColor: OUTLINE,
  },
  hedgehogHead: {
    width: 82,
    height: 68,
    borderRadius: 36,
    backgroundColor: '#F8ECDA',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hedgehogNose: {
    marginTop: 4,
    width: 11,
    height: 8,
    borderRadius: 5,
    backgroundColor: OUTLINE,
  },
  hedgehogBody: {
    width: 76,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F8ECDA',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
  },
  bowTieWrap: {
    marginTop: 7,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bowTieLeft: {
    width: 12,
    height: 10,
    borderRadius: 3,
    backgroundColor: COLORS.softGold,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    transform: [{ rotate: '14deg' }],
  },
  bowTieKnot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#D6AD4D',
    borderWidth: 1.5,
    borderColor: OUTLINE,
    marginHorizontal: -2,
    zIndex: 1,
  },
  bowTieRight: {
    width: 12,
    height: 10,
    borderRadius: 3,
    backgroundColor: COLORS.softGold,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    transform: [{ rotate: '-14deg' }],
  },
  hedgehogBook: {
    position: 'absolute',
    left: -8,
    bottom: 8,
    width: 26,
    height: 32,
    borderRadius: 5,
    backgroundColor: COLORS.forestGreen,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    transform: [{ rotate: '12deg' }],
  },
  teacup: {
    position: 'absolute',
    right: -12,
    bottom: 14,
    width: 20,
    height: 16,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    alignItems: 'center',
  },
  teaSteam: {
    position: 'absolute',
    top: -10,
    width: 6,
    height: 8,
    borderRadius: 3,
    backgroundColor: COLORS.sageGreen,
  },
  inkwell: {
    position: 'absolute',
    right: 18,
    bottom: 16,
    width: 18,
    height: 20,
    borderRadius: 5,
    backgroundColor: COLORS.forestGreen,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    zIndex: 3,
    alignItems: 'center',
  },
  inkwellNeck: {
    position: 'absolute',
    top: -5,
    width: 10,
    height: 5,
    borderRadius: 2,
    backgroundColor: COLORS.sageGreen,
    borderWidth: 1,
    borderColor: OUTLINE,
  },

  /* --- 5. Thistle Badger --- */
  badgerEarLeft: {
    position: 'absolute',
    top: -2,
    left: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#3D4842',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  badgerEarRight: {
    position: 'absolute',
    top: -2,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#3D4842',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  badgerHead: {
    width: 84,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#F5F0E4',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foreheadGlasses: {
    position: 'absolute',
    top: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniGlassLens: {
    width: 14,
    height: 11,
    borderRadius: 6,
    borderWidth: 1.8,
    borderColor: '#C59A3D',
  },
  miniGlassBridge: {
    width: 6,
    height: 1.8,
    backgroundColor: '#C59A3D',
  },
  badgerNose: {
    marginTop: 4,
    width: 12,
    height: 8,
    borderRadius: 5,
    backgroundColor: OUTLINE,
  },
  badgerBody: {
    width: 80,
    height: 66,
    borderRadius: 32,
    backgroundColor: '#4A544E',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    marginBottom: 12,
  },
  badgerCardigan: {
    width: 78,
    height: 60,
    borderRadius: 28,
    backgroundColor: COLORS.sageGreen,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardiganPlacket: {
    width: 14,
    height: 44,
    borderRadius: 6,
    backgroundColor: COLORS.forestGreen,
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },

  /* --- 6. Harry Potter --- */
  hpEarLeft: {
    position: 'absolute',
    left: -6,
    top: 28,
    width: 14,
    height: 18,
    borderRadius: 7,
    backgroundColor: '#F7D7C0',
    borderWidth: 1.5,
    borderColor: OUTLINE,
  },
  hpEarRight: {
    position: 'absolute',
    right: -6,
    top: 28,
    width: 14,
    height: 18,
    borderRadius: 7,
    backgroundColor: '#F7D7C0',
    borderWidth: 1.5,
    borderColor: OUTLINE,
  },
  hpHairCrown: {
    position: 'absolute',
    top: -10,
    width: 82,
    height: 36,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    backgroundColor: '#232429',
    borderWidth: 2,
    borderColor: OUTLINE,
  },
  hpHairSpikeLeft: {
    position: 'absolute',
    top: -15,
    left: 10,
    width: 14,
    height: 14,
    backgroundColor: '#232429',
    borderTopLeftRadius: 3,
    transform: [{ rotate: '-28deg' }],
  },
  hpHairSpikeCenter: {
    position: 'absolute',
    top: -17,
    width: 16,
    height: 16,
    backgroundColor: '#232429',
    borderTopLeftRadius: 3,
    transform: [{ rotate: '40deg' }],
  },
  hpHairSpikeRight: {
    position: 'absolute',
    top: -14,
    right: 10,
    width: 14,
    height: 14,
    backgroundColor: '#232429',
    borderTopRightRadius: 3,
    transform: [{ rotate: '28deg' }],
  },
  hpHead: {
    width: 78,
    height: 70,
    borderRadius: 37,
    backgroundColor: '#F7D7C0',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 12,
    overflow: 'hidden',
  },
  hpBangLeft: {
    position: 'absolute',
    top: -2,
    left: -2,
    width: 34,
    height: 20,
    borderBottomRightRadius: 14,
    backgroundColor: '#232429',
  },
  hpBangRight: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 30,
    height: 20,
    borderBottomLeftRadius: 14,
    backgroundColor: '#232429',
  },
  hpScar: {
    position: 'absolute',
    top: 8,
    right: 29,
    width: 8,
    height: 13,
    alignItems: 'center',
  },
  hpScarTop: {
    width: 3,
    height: 7,
    backgroundColor: '#C85D3B',
    transform: [{ rotate: '24deg' }],
  },
  hpScarBottom: {
    marginTop: -2,
    width: 3,
    height: 7,
    backgroundColor: '#C85D3B',
    transform: [{ rotate: '-24deg' }],
  },
  hpRobe: {
    width: 74,
    height: 70,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: '#2B2F36',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
  },
  hpSweaterV: {
    marginTop: 6,
    width: 24,
    height: 22,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    backgroundColor: '#565D66',
  },
  hpScarf: {
    position: 'absolute',
    top: -2,
    width: 66,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.forestGreen,
    borderWidth: 1.5,
    borderColor: OUTLINE,
  },
  hpScarfTail: {
    position: 'absolute',
    right: 8,
    top: 9,
    width: 14,
    height: 30,
    borderRadius: 4,
    backgroundColor: COLORS.forestGreen,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    justifyContent: 'space-evenly',
    paddingVertical: 3,
  },
  hpScarfStripe: {
    height: 4,
    width: '100%',
    backgroundColor: COLORS.softGold,
  },
  hpWandArm: {
    position: 'absolute',
    left: -18,
    top: 16,
    width: 22,
    height: 28,
    alignItems: 'center',
  },
  hpWandStick: {
    width: 3.5,
    height: 30,
    borderRadius: 2,
    backgroundColor: '#6E4830',
    transform: [{ rotate: '-28deg' }],
  },
  hpWandTipGlow: {
    position: 'absolute',
    top: -9,
    left: -2,
  },

  /* --- 7. Tinker Bell --- */
  tinkWingsWrap: {
    position: 'absolute',
    bottom: 54,
    width: 150,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  tinkWingUpper: {
    position: 'absolute',
    top: 0,
    width: 52,
    height: 44,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    backgroundColor: 'rgba(229, 238, 226, 0.78)',
    borderWidth: 1.5,
    borderColor: COLORS.sageGreen,
  },
  tinkWingLeft: {
    left: 2,
    transform: [{ rotate: '-28deg' }],
  },
  tinkWingRight: {
    right: 2,
    transform: [{ rotate: '28deg' }],
  },
  tinkWingLower: {
    position: 'absolute',
    bottom: 4,
    width: 40,
    height: 30,
    borderRadius: 18,
    backgroundColor: 'rgba(229, 238, 226, 0.65)',
    borderWidth: 1.5,
    borderColor: COLORS.sageGreen,
  },
  tinkWingLowerLeft: {
    left: 14,
    transform: [{ rotate: '16deg' }],
  },
  tinkWingLowerRight: {
    right: 14,
    transform: [{ rotate: '-16deg' }],
  },
  tinkBun: {
    position: 'absolute',
    top: -22,
    width: 34,
    height: 28,
    borderRadius: 16,
    backgroundColor: '#F0CF6E',
    borderWidth: 2,
    borderColor: OUTLINE,
  },
  tinkRibbon: {
    position: 'absolute',
    top: -3,
    width: 32,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.forestGreen,
    borderWidth: 1.5,
    borderColor: OUTLINE,
    zIndex: 2,
  },
  tinkHead: {
    width: 76,
    height: 68,
    borderRadius: 36,
    backgroundColor: '#F8DEC9',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
    overflow: 'hidden',
  },
  tinkHairCrown: {
    position: 'absolute',
    top: -4,
    width: 78,
    height: 26,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: '#F0CF6E',
  },
  tinkBangLeft: {
    position: 'absolute',
    top: 4,
    left: 0,
    width: 38,
    height: 18,
    borderBottomRightRadius: 16,
    backgroundColor: '#F0CF6E',
  },
  tinkBangRight: {
    position: 'absolute',
    top: 4,
    right: 0,
    width: 36,
    height: 18,
    borderBottomLeftRadius: 16,
    backgroundColor: '#F0CF6E',
  },
  tinkDress: {
    width: 68,
    height: 68,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: '#48885E',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
  },
  tinkBodice: {
    width: 44,
    height: 26,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: COLORS.forestGreen,
    borderBottomWidth: 1.5,
    borderColor: OUTLINE,
  },
  tinkSkirtPetalLeft: {
    position: 'absolute',
    bottom: -5,
    left: 4,
    width: 24,
    height: 14,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: '#48885E',
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderColor: OUTLINE,
  },
  tinkSkirtPetalRight: {
    position: 'absolute',
    bottom: -5,
    right: 4,
    width: 24,
    height: 14,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: '#48885E',
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderColor: OUTLINE,
  },
  tinkWandArm: {
    position: 'absolute',
    right: -18,
    top: 14,
    width: 22,
    height: 28,
    alignItems: 'center',
  },
  tinkWandStick: {
    width: 3,
    height: 28,
    borderRadius: 2,
    backgroundColor: '#A9833C',
    transform: [{ rotate: '26deg' }],
  },
});
