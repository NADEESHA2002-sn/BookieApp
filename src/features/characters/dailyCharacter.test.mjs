import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  DAILY_CHARACTERS,
  getCompanionGreetingMessage,
  getDailyCharacter,
  getDailyCharacterIndex,
  getLocalDateKey,
  getTimeBasedGreeting,
} from './dailyCharacterLogic.ts';

test('has 7 characters with Harry Potter and Tinker Bell replacing Fern and Alder', () => {
  assert.equal(DAILY_CHARACTERS.length, 7);
  const ids = DAILY_CHARACTERS.map((c) => c.id);
  assert.deepEqual(ids, [
    'pippin-owl',
    'bramble-fox',
    'luma-sprite',
    'clover-hedgehog',
    'thistle-badger',
    'harry-potter',
    'tinker-bell',
  ]);
  assert.equal(new Set(ids).size, 7);

  for (const id of ids) {
    const assetPath = path.resolve('assets/images/characters', `${id}.png`);
    assert.ok(fs.existsSync(assetPath), `Missing local character image: ${assetPath}`);
  }

  assert.equal(
    fs.existsSync(path.resolve('assets/images/characters/fern-cat.png')),
    false
  );
  assert.equal(
    fs.existsSync(path.resolve('assets/images/characters/alder-bear.png')),
    false
  );

  const mappingSource = fs.readFileSync(
    path.resolve('src/features/characters/dailyCharacter.ts'),
    'utf8'
  );
  assert.doesNotMatch(mappingSource, /fern-cat|alder-bear/i);
  assert.match(mappingSource, /harry-potter\.png/);
  assert.match(mappingSource, /tinker-bell\.png/);
});

test('keeps the exact same character throughout the same local day', () => {
  const earlyMorning = new Date(2026, 11, 7, 0, 1, 0);
  const midday = new Date(2026, 11, 7, 13, 30, 0);
  const lateNight = new Date(2026, 11, 7, 23, 59, 59);

  const c1 = getDailyCharacter(earlyMorning);
  const c2 = getDailyCharacter(midday);
  const c3 = getDailyCharacter(lateNight);

  assert.equal(c1.id, c2.id);
  assert.equal(c2.id, c3.id);
  assert.equal(getLocalDateKey(earlyMorning), getLocalDateKey(lateNight));
});

test('automatically changes character on the next local calendar day', () => {
  const day1 = new Date(2026, 11, 7, 23, 59, 0);
  const day2 = new Date(2026, 11, 8, 0, 1, 0);

  const first = getDailyCharacter(day1);
  const second = getDailyCharacter(day2);

  assert.notEqual(first.id, second.id);
});

test('rotates across 7 consecutive days without repeats, including leap-year boundary', () => {
  const seen = new Set();
  // Feb 26 .. Mar 3, 2024 (includes leap day Feb 29 -> Mar 1)
  for (let offset = 0; offset < 7; offset++) {
    const date = new Date(2024, 1, 26 + offset, 10, 0, 0);
    const character = getDailyCharacter(date);
    seen.add(character.id);
  }
  assert.equal(seen.size, 7);

  // Day 8 wraps back to Day 1
  const day1Idx = getDailyCharacterIndex(new Date(2024, 1, 26, 10, 0, 0));
  const day8Idx = getDailyCharacterIndex(new Date(2024, 2, 4, 10, 0, 0));
  assert.equal(day1Idx, day8Idx);
});

test('formats local time greetings with user first name and safe fallback', () => {
  assert.equal(
    getTimeBasedGreeting('Nadee', new Date(2026, 11, 7, 8, 15)),
    'Good morning, Nadee!'
  );
  assert.equal(
    getTimeBasedGreeting('Nadee', new Date(2026, 11, 7, 14, 0)),
    'Good afternoon, Nadee!'
  );
  assert.equal(
    getTimeBasedGreeting('Nadee', new Date(2026, 11, 7, 19, 30)),
    'Good evening, Nadee!'
  );
  assert.equal(
    getTimeBasedGreeting('Nadee', new Date(2026, 11, 7, 22, 45)),
    'Good night, Nadee!'
  );
  assert.equal(
    getTimeBasedGreeting('   ', new Date(2026, 11, 7, 9, 0)),
    'Good morning, Reader!'
  );
});

test('personalizes companion speech bubble greeting message', () => {
  const owl = DAILY_CHARACTERS[0];
  const msg = getCompanionGreetingMessage(owl, 'Nadee');
  assert.match(msg, /^Hello, Nadee! Welcome back\./);
  assert.ok(msg.includes(owl.message));

  const fallbackMsg = getCompanionGreetingMessage(owl, undefined);
  assert.match(fallbackMsg, /^Hello, Reader! Welcome back\./);
});
