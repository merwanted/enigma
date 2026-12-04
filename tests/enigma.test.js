import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { EnigmaMachine, parsePlugboard } from '../src/core/enigma.js';
import { I18N } from '../src/data/i18n.js';

test('Historical Vector 1: Rotors I-II-III, UKW-B, Pos AAA, Ring AAA -> AAAAA = BDZGO', () => {
  const machine = new EnigmaMachine({
    rotors: ['I', 'II', 'III'],
    positions: ['A', 'A', 'A'],
    rings: ['A', 'A', 'A'],
    reflector: 'B',
  });
  const res = machine.processText('AAAAA');
  assert.equal(res.output, 'BDZGO');
  assert.deepEqual(machine.getPositions(), ['A', 'A', 'F']);

  // Verify exact signal trace of 1st 'A' -> 'B'
  assert.deepEqual(res.traces[0].steps, {
    key: 'A',
    plugIn: 'A',
    r3Fwd: 'C',
    r2Fwd: 'D',
    r1Fwd: 'F',
    reflector: 'S',
    r1Back: 'S',
    r2Back: 'E',
    r3Back: 'B',
    plugOut: 'B',
  });
});

test('Historical Vector 2: Ring settings BBB -> AAAAA = EWTYX', () => {
  const machine = new EnigmaMachine({
    rotors: ['I', 'II', 'III'],
    positions: ['A', 'A', 'A'],
    rings: ['B', 'B', 'B'],
    reflector: 'B',
  });
  assert.equal(machine.processText('AAAAA').output, 'EWTYX');
});

test('Authentic mechanical double-stepping: ADV -> AEW -> BFX -> BFY', () => {
  const machine = new EnigmaMachine({
    rotors: ['I', 'II', 'III'],
    positions: ['A', 'D', 'V'], // III notch = V, II notch = E
  });
  const t1 = machine.pressKey('A');
  assert.deepEqual(t1.positionsAfter, ['A', 'E', 'W']);
  assert.deepEqual(t1.steppedRotors, [false, true, true]);

  const t2 = machine.pressKey('A');
  assert.deepEqual(t2.positionsAfter, ['B', 'F', 'X']);
  assert.deepEqual(t2.steppedRotors, [true, true, true]);
  assert.equal(t2.doubleStepped, true);

  const t3 = machine.pressKey('A');
  assert.deepEqual(t3.positionsAfter, ['B', 'F', 'Y']);
  assert.deepEqual(t3.steppedRotors, [false, false, true]);
});

test('Reciprocal symmetry & Turkish character normalization with Plugboard', () => {
  const cfg = {
    rotors: ['IV', 'II', 'V'],
    positions: ['M', 'E', 'R'],
    rings: ['C', 'A', 'N'],
    reflector: 'B',
    plugboard: 'AK ST PL ZY OW',
  };
  const sender = new EnigmaMachine(cfg);
  const enc = sender.processText('ŞİFRELİ MESAJ ÇÖZÜLDÜ');
  assert.equal(enc.input, 'SIFRELI MESAJ COZULDU');

  const receiver = new EnigmaMachine(cfg);
  const dec = receiver.processText(enc.output);
  assert.equal(dec.output, 'SIFRELI MESAJ COZULDU');
});

test('Fundamental Enigma flaw: no letter ever encrypts to itself across 2,000 steps', () => {
  const machine = new EnigmaMachine({
    rotors: ['I', 'II', 'III'],
    positions: ['Q', 'E', 'V'],
    plugboard: 'AB CD EF GH IJ KL',
  });
  for (let i = 0; i < 2000; i++) {
    const ch = String.fromCharCode(65 + (i % 26));
    const trace = machine.pressKey(ch);
    assert.notEqual(trace.output, trace.input, `Self-encryption occurred at step ${i}`);
  }
});

test('Plugboard validation catches self-plugs and duplicate letters', () => {
  assert.equal(parsePlugboard('AK ST').valid, true);
  assert.equal(parsePlugboard('AA').error, 'SELF_PLUG');
  assert.equal(parsePlugboard('AK AT').error, 'DUPLICATE_LETTER');
  assert.equal(parsePlugboard('ABC').error, 'PAIR_LENGTH');
});

test('UI & Asset Integrity: all HTML data-i18n keys, DOM IDs, and 3D assets exist', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

  // 1. Every data-i18n / data-i18n-placeholder key exists in both TR and EN
  const i18nMatches = [...html.matchAll(/data-i18n(?:-placeholder)?="([^"]+)"/g)];
  assert.ok(i18nMatches.length > 30);
  for (const [, key] of i18nMatches) {
    assert.ok(key in I18N.tr, `Missing TR key: ${key}`);
    assert.ok(key in I18N.en, `Missing EN key: ${key}`);
  }

  // 2. Every getElementById(...) across JS files exists in index.html
  const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const rel of ['src/main.js', 'src/ui/simulator.js', 'src/scene/enigmaScene.js']) {
    const code = fs.readFileSync(path.join(root, rel), 'utf8');
    for (const [, id] of code.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)) {
      assert.ok(htmlIds.has(id), `Missing #${id} in index.html (referenced in ${rel})`);
    }
  }

  // 3. Optimized GLB & footer attribution exist
  assert.ok(fs.existsSync(path.join(root, 'public/models/enigma_opt.glb')));
  assert.ok(html.includes('Mert Özemir'));
  assert.ok(html.includes('mert65ozemir@proton.me'));

  // 4. Responsive CSS rules & animations exist
  const css = fs.readFileSync(path.join(root, 'src/styles/main.css'), 'utf8');
  assert.ok(css.includes('@media (max-width: 980px)'));
  assert.ok(css.includes('@media (max-width: 640px)'));
  assert.ok(css.includes('.mobile-subnav'));
  assert.ok(css.includes('@keyframes sparkTravel'));
  assert.ok(css.includes('@keyframes drumSnap'));
});

test('Manual Clear & Reset Decryption Workflow: typing ciphertext after resetToStartPositions restores plaintext', () => {
  const m = new EnigmaMachine({
    rotors: ['I', 'II', 'III'],
    positions: ['M', 'E', 'R'],
    plugboard: 'AK ST',
  });
  m.saveStartPositions();

  // User types MERHABA -> rotors advance 7 times
  const encrypted = m.processText('MERHABA').output;
  assert.notEqual(encrypted, 'MERHABA');
  assert.notDeepEqual(m.getPositions(), ['M', 'E', 'R']);

  // User clicks "Temizle & Başa Al" -> resetToStartPositions() restores M-E-R
  m.resetToStartPositions();
  assert.deepEqual(m.getPositions(), ['M', 'E', 'R']);

  // User manually types encrypted characters one by one -> outputs MERHABA
  let manualOut = '';
  for (const ch of encrypted) {
    manualOut += m.pressKey(ch).output;
  }
  assert.equal(manualOut, 'MERHABA');
});
