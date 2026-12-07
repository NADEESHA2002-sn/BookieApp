export interface DailyCharacterMeta {
  id:
    | 'pippin-owl'
    | 'bramble-fox'
    | 'luma-sprite'
    | 'clover-hedgehog'
    | 'thistle-badger'
    | 'harry-potter'
    | 'tinker-bell';
  name: string;
  title: string;
  message: string;
}

const MS_PER_DAY = 86_400_000;

export const DAILY_CHARACTERS: readonly DailyCharacterMeta[] = [
  {
    id: 'pippin-owl',
    name: 'Pippin',
    title: 'The Mossy Owl',
    message:
      'Ready to turn a fresh page? I saved a quiet perch for your next story.',
  },
  {
    id: 'bramble-fox',
    name: 'Bramble',
    title: 'The Story Fox',
    message:
      "Every chapter holds a hidden trail. Let's wander into a new book today!",
  },
  {
    id: 'luma-sprite',
    name: 'Luma',
    title: 'The Lantern Sprite',
    message:
      'My lantern is lit for cosy reading—what magical world shall we explore?',
  },
  {
    id: 'clover-hedgehog',
    name: 'Clover',
    title: 'The Inkwell Hedgehog',
    message:
      'Tea is steeped and pages are waiting. Take a peaceful moment to read.',
  },
  {
    id: 'thistle-badger',
    name: 'Thistle',
    title: 'The Parchment Badger',
    message:
      'I marked the finest tales in the archive just for you. Happy discovering!',
  },
  {
    id: 'harry-potter',
    name: 'Harry Potter',
    title: 'The Boy Wizard',
    message:
      'Every great story holds a little magic—let us discover a spellbinding read today!',
  },
  {
    id: 'tinker-bell',
    name: 'Tinker Bell',
    title: 'The Pixie Fairy',
    message:
      'A sprinkle of pixie dust and a cosy chapter—where shall our imagination fly today?',
  },
] as const;

/**
 * Returns a local YYYY-MM-DD key so callers can detect when the local day rolls over.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes a deterministic 0..6 index from the user's local calendar date.
 * Using UTC epoch days of (localYear, localMonth, localDate) guarantees:
 * - Same character all day regardless of hour or DST changes
 * - Guaranteed advance to the next character across month/leap-year boundaries
 */
export function getDailyCharacterIndex(
  date: Date = new Date(),
  totalCharacters: number = DAILY_CHARACTERS.length
): number {
  const utcDayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY
  );
  return ((utcDayNumber % totalCharacters) + totalCharacters) % totalCharacters;
}

/**
 * Selects today's reading companion based on the local calendar date.
 */
export function getDailyCharacter(
  date: Date = new Date()
): DailyCharacterMeta {
  const index = getDailyCharacterIndex(date, DAILY_CHARACTERS.length);
  return DAILY_CHARACTERS[index];
}

/**
 * Formats a local-time-aware greeting using the authenticated user's first name.
 */
export function getTimeBasedGreeting(
  firstName?: string | null,
  date: Date = new Date()
): string {
  const hour = date.getHours();
  let salutation: string;

  if (hour >= 5 && hour < 12) {
    salutation = 'Good morning';
  } else if (hour >= 12 && hour < 17) {
    salutation = 'Good afternoon';
  } else if (hour >= 17 && hour < 21) {
    salutation = 'Good evening';
  } else {
    salutation = 'Good night';
  }

  const trimmed = firstName?.trim();
  const displayName = trimmed && trimmed.length > 0 ? trimmed : 'Reader';

  return `${salutation}, ${displayName}!`;
}

/**
 * Formats the companion's personalized speech bubble greeting message.
 */
export function getCompanionGreetingMessage(
  character: DailyCharacterMeta,
  firstName?: string | null
): string {
  const trimmed = firstName?.trim();
  const displayName = trimmed && trimmed.length > 0 ? trimmed : 'Reader';

  return `Hello, ${displayName}! Welcome back. ${character.message}`;
}
