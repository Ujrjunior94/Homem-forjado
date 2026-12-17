import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {shortPlans, planProgress, continuePlan, comfortThemes, verseOfDay, whatsappShareURL} from '../src/journey.js';

test('short plans cover their books exactly once, in order', () => {
  const expected = {'jesus-30': 30, 'evangelhos-45': 89, 'salmos-proverbios-60': 181};
  for (const plan of shortPlans) {
    const chapters = plan.days.flat();
    assert.equal(chapters.length, expected[plan.id], plan.id);
    assert.ok(plan.days.every(day => day.length >= 1), plan.id);
    const keys = chapters.map(r => `${r.book}:${r.chapter}`);
    assert.equal(new Set(keys).size, keys.length, plan.id);
  }
  assert.deepEqual(shortPlans[0].days[0], [{book: 43, chapter: 1}]);
  assert.deepEqual(shortPlans[0].days.at(-1), [{book: 44, chapter: 9}]);
});

test('plan progress and continue point at the next unfinished day', () => {
  const plan = shortPlans[0];
  assert.deepEqual(planProgress(plan, {}), {total: 30, completed: 0, nextIndex: 0, percent: 0});
  const done = {'jesus-30:0': true, 'jesus-30:1': true, 'jesus-30:3': true};
  const prog = planProgress(plan, done);
  assert.equal(prog.completed, 3);
  assert.equal(prog.nextIndex, 2);
  assert.equal(continuePlan(done).plan.id, 'jesus-30');
  assert.equal(continuePlan({}), null);
  const all = Object.fromEntries(plan.days.map((_, i) => [`jesus-30:${i}`, true]));
  assert.equal(planProgress(plan, all).nextIndex, -1);
  assert.equal(continuePlan(all), null);
});

test('comfort verses and verse of the day exist in the included Bible text', async () => {
  const books = JSON.parse(await readFile('dist/data/bible.json', 'utf8'));
  const exists = ([book, chapter, verse]) =>
    books.find(b => b.id === book)?.chapters[chapter - 1]?.some(v => v.n === verse);
  assert.equal(comfortThemes.length, 5);
  for (const theme of comfortThemes) {
    assert.ok(theme.verses.length >= 4, theme.id);
    assert.ok(theme.prayer.length > 20, theme.id);
    for (const ref of theme.verses) assert.ok(exists(ref), `${theme.id} ${ref}`);
  }
  for (let day = 1; day <= 31; day++) {
    const vd = verseOfDay(`2026-12-${String(day).padStart(2, '0')}`);
    assert.ok(exists([vd.book, vd.chapter, vd.verse]), JSON.stringify(vd));
  }
  assert.deepEqual(verseOfDay('2026-12-17'), verseOfDay('2026-12-17'));
});

test('whatsapp share link encodes the verse text', () => {
  const url = whatsappShareURL('Texto & referência\nSalmos 23:1');
  assert.ok(url.startsWith('https://wa.me/?text='));
  assert.equal(decodeURIComponent(url.slice('https://wa.me/?text='.length)), 'Texto & referência\nSalmos 23:1');
});

import {buildStudyShareText, readingStreak, completionsThisWeek, encouragementFor, reflectionForDay} from '../src/journey.js';

test('study share text is ready for WhatsApp', () => {
  const text = buildStudyShareText({planTitle: 'Conhecendo Jesus em 30 dias', dayNumber: 3, totalDays: 30,
    readings: ['João 3'], verseText: 'Texto do versículo', verseRef: 'Salmos 23:1', reflection: reflectionForDay(2)});
  assert.match(text, /Estudo do dia/);
  assert.match(text, /Dia 3 de 30/);
  assert.match(text, /Leitura de hoje: João 3/);
  assert.match(text, /Salmos 23:1/);
  assert.match(text, /homem-forjado\.vercel\.app\/#planos/);
});

test('streak and weekly goal count completion dates', () => {
  const dates = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-16'];
  assert.equal(readingStreak(dates, '2026-12-17'), 3); // ontem conta, hoje ainda não
  assert.equal(readingStreak([...dates, '2026-12-17'], '2026-12-17'), 4);
  assert.equal(readingStreak(['2026-12-10'], '2026-12-17'), 0);
  assert.equal(completionsThisWeek(dates, '2026-12-17'), 3); // semana de seg 14 a dom 20
  assert.ok(encouragementFor(1).length > 10);
});
