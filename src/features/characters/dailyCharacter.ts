import { ImageSourcePropType } from 'react-native';

import {
  DAILY_CHARACTERS,
  DailyCharacterMeta,
  getCompanionGreetingMessage,
  getDailyCharacter as getDailyCharacterMeta,
  getDailyCharacterIndex,
  getLocalDateKey,
  getTimeBasedGreeting,
} from './dailyCharacterLogic';

export interface DailyCharacter extends DailyCharacterMeta {
  image: ImageSourcePropType;
}

export const CHARACTER_IMAGES: Record<
  DailyCharacterMeta['id'],
  ImageSourcePropType
> = {
  'pippin-owl': require('../../../assets/images/characters/pippin-owl.png'),
  'bramble-fox': require('../../../assets/images/characters/bramble-fox.png'),
  'luma-sprite': require('../../../assets/images/characters/luma-sprite.png'),
  'clover-hedgehog': require('../../../assets/images/characters/clover-hedgehog.png'),
  'thistle-badger': require('../../../assets/images/characters/thistle-badger.png'),
  'harry-potter': require('../../../assets/images/characters/harry-potter.png'),
  'tinker-bell': require('../../../assets/images/characters/tinker-bell.png'),
};

export function getDailyCharacter(date: Date = new Date()): DailyCharacter {
  const meta = getDailyCharacterMeta(date);
  return {
    ...meta,
    image: CHARACTER_IMAGES[meta.id],
  };
}

export function getAllDailyCharacters(): DailyCharacter[] {
  return DAILY_CHARACTERS.map((meta) => ({
    ...meta,
    image: CHARACTER_IMAGES[meta.id],
  }));
}

export {
  DAILY_CHARACTERS,
  getCompanionGreetingMessage,
  getDailyCharacterIndex,
  getLocalDateKey,
  getTimeBasedGreeting,
};

export type { DailyCharacterMeta };
