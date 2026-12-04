/**
 * Historical Wehrmacht Enigma I Cipher Engine (3-Rotor + Reflector + Plugboard)
 * Pure ES Module with zero external dependencies.
 * Produces full step-by-step signal traces for educational visualization.
 */

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const ROTOR_SPECS = {
  I:   { id: 'I',   wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notch: 'Q' },
  II:  { id: 'II',  wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notch: 'E' },
  III: { id: 'III', wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notch: 'V' },
  IV:  { id: 'IV',  wiring: 'ESOVPZJAYQUIRHXLNFTGKDCMWB', notch: 'J' },
  V:   { id: 'V',   wiring: 'VZBRGITYUPSDNHLXAWMJQOFECK', notch: 'Z' },
};

export const REFLECTOR_SPECS = {
  B: { id: 'B', name: 'UKW-B', wiring: 'YRUHQSLDPXNGOKMIEBFZCWVJAT' },
  C: { id: 'C', name: 'UKW-C', wiring: 'FVPJIAOYEDRZXWGCTKUQSBNMHL' },
};

const TR_CHAR_MAP = {
  'Ç': 'C', 'ç': 'C',
  'Ğ': 'G', 'ğ': 'G',
  'İ': 'I', 'ı': 'I',
  'Ö': 'O', 'ö': 'O',
  'Ş': 'S', 'ş': 'S',
  'Ü': 'U', 'ü': 'U',
};

export function normalizeChar(ch) {
  if (!ch) return '';
  const mapped = TR_CHAR_MAP[ch] || ch.toUpperCase();
  return ALPHABET.includes(mapped) ? mapped : '';
}

export function normalizeText(text) {
  let out = '';
  for (const ch of String(text || '')) {
    if (ch === ' ') {
      out += ' ';
    } else {
      const norm = normalizeChar(ch);
      if (norm) out += norm;
    }
  }
  return out;
}

function charToIdx(ch) {
  return ch.charCodeAt(0) - 65;
}

function idxToChar(idx) {
  return String.fromCharCode(((idx % 26) + 26) % 26 + 65);
}

function buildRotorMaps(spec) {
  const forward = new Array(26);
  const backward = new Array(26);
  for (let i = 0; i < 26; i++) {
    const out = charToIdx(spec.wiring[i]);
    forward[i] = out;
    backward[out] = i;
  }
  return { ...spec, notchIdx: charToIdx(spec.notch), forward, backward };
}

/**
 * Parses plugboard string like "AK ST BQ" or array ["AK", "ST"] into validated pair list & 26-entry map.
 */
export function parsePlugboard(input = '') {
  const tokens = Array.isArray(input)
    ? input
    : String(input).trim().split(/[\s,;-]+/).filter(Boolean);

  const map = Array.from({ length: 26 }, (_, i) => i);
  const used = new Set();
  const pairs = [];

  for (const raw of tokens) {
    const clean = Array.from(raw).map(normalizeChar).join('');
    if (clean.length !== 2) {
      return { valid: false, error: 'PAIR_LENGTH', token: raw, pairs: [], map };
    }
    const [a, b] = [clean[0], clean[1]];
    if (a === b) {
      return { valid: false, error: 'SELF_PLUG', token: clean, pairs: [], map };
    }
    if (used.has(a) || used.has(b)) {
      return { valid: false, error: 'DUPLICATE_LETTER', token: clean, pairs: [], map };
    }
    used.add(a);
    used.add(b);
    const ia = charToIdx(a);
    const ib = charToIdx(b);
    map[ia] = ib;
    map[ib] = ia;
    pairs.push(`${a}${b}`);
  }

  return { valid: true, error: null, pairs, map };
}

function passRotorForward(idx, rotor, pos, ring) {
  const shift = (pos - ring + 26) % 26;
  const contactIn = (idx + shift) % 26;
  const contactOut = rotor.forward[contactIn];
  return (contactOut - shift + 26) % 26;
}

function passRotorBackward(idx, rotor, pos, ring) {
  const shift = (pos - ring + 26) % 26;
  const contactIn = (idx + shift) % 26;
  const contactOut = rotor.backward[contactIn];
  return (contactOut - shift + 26) % 26;
}

export class EnigmaMachine {
  /**
   * @param {Object} config
   * @param {[string, string, string]} [config.rotors=['I','II','III']] - Left, Middle, Right rotor IDs
   * @param {[string, string, string]} [config.positions=['A','A','A']] - Initial window letters (Grundstellung)
   * @param {[string, string, string]} [config.rings=['A','A','A']] - Ring settings (Ringstellung)
   * @param {string} [config.reflector='B'] - Reflector ID ('B' or 'C')
   * @param {string|string[]} [config.plugboard=''] - Plugboard pairs e.g. 'AK ST'
   */
  constructor(config = {}) {
    this.configure(config);
  }

  configure({
    rotors = ['I', 'II', 'III'],
    positions = ['A', 'A', 'A'],
    rings = ['A', 'A', 'A'],
    reflector = 'B',
    plugboard = '',
  } = {}) {
    this.rotorIds = [...rotors];
    this.rotors = this.rotorIds.map((id) => {
      const spec = ROTOR_SPECS[id];
      if (!spec) throw new Error(`Unknown rotor: ${id}`);
      return buildRotorMaps(spec);
    });

    const refSpec = REFLECTOR_SPECS[reflector];
    if (!refSpec) throw new Error(`Unknown reflector: ${reflector}`);
    this.reflectorId = reflector;
    this.reflectorMap = Array.from(refSpec.wiring, charToIdx);

    this.setRings(rings);
    this.setPositions(positions);
    this.initialPositions = [...this.getPositions()];
    this.setPlugboard(plugboard);
  }

  setPositions(positions) {
    this.positions = positions.map((ch) => {
      const norm = normalizeChar(ch) || 'A';
      return charToIdx(norm);
    });
  }

  saveStartPositions() {
    this.initialPositions = [...this.getPositions()];
  }

  resetToStartPositions() {
    this.setPositions(this.initialPositions);
  }

  getPositions() {
    return this.positions.map(idxToChar);
  }

  setRings(rings) {
    this.rings = rings.map((ch) => {
      const norm = normalizeChar(ch) || 'A';
      return charToIdx(norm);
    });
  }

  getRings() {
    return this.rings.map(idxToChar);
  }

  setPlugboard(plugboard) {
    const res = parsePlugboard(plugboard);
    if (!res.valid) {
      throw new Error(`Invalid plugboard (${res.error}): ${res.token}`);
    }
    this.plugboardPairs = res.pairs;
    this.plugboardMap = res.map;
  }

  /**
   * Advances rotors by 1 keypress using authentic mechanical pawl-and-ratchet double-stepping.
   */
  stepRotors() {
    const midAtNotch = this.positions[1] === this.rotors[1].notchIdx;
    const rightAtNotch = this.positions[2] === this.rotors[2].notchIdx;

    const stepped = [false, false, true];
    let doubleStepped = false;

    if (midAtNotch) {
      this.positions[0] = (this.positions[0] + 1) % 26;
      this.positions[1] = (this.positions[1] + 1) % 26;
      stepped[0] = true;
      stepped[1] = true;
      doubleStepped = !rightAtNotch;
    } else if (rightAtNotch) {
      this.positions[1] = (this.positions[1] + 1) % 26;
      stepped[1] = true;
    }

    this.positions[2] = (this.positions[2] + 1) % 26;
    return { stepped, doubleStepped };
  }

  /**
   * Processes a single character press and returns output + complete electrical signal path.
   */
  pressKey(rawChar) {
    const norm = normalizeChar(rawChar);
    if (!norm) return null;

    const positionsBefore = this.getPositions();
    const { stepped, doubleStepped } = this.stepRotors();
    const positionsAfter = this.getPositions();

    const c0 = charToIdx(norm);
    const cPlugIn = this.plugboardMap[c0];

    // Forward: Right (2) -> Middle (1) -> Left (0)
    const cR3Fwd = passRotorForward(cPlugIn, this.rotors[2], this.positions[2], this.rings[2]);
    const cR2Fwd = passRotorForward(cR3Fwd, this.rotors[1], this.positions[1], this.rings[1]);
    const cR1Fwd = passRotorForward(cR2Fwd, this.rotors[0], this.positions[0], this.rings[0]);

    // Reflector
    const cRef = this.reflectorMap[cR1Fwd];

    // Backward: Left (0) -> Middle (1) -> Right (2)
    const cR1Back = passRotorBackward(cRef, this.rotors[0], this.positions[0], this.rings[0]);
    const cR2Back = passRotorBackward(cR1Back, this.rotors[1], this.positions[1], this.rings[1]);
    const cR3Back = passRotorBackward(cR2Back, this.rotors[2], this.positions[2], this.rings[2]);

    // Plugboard exit
    const cPlugOut = this.plugboardMap[cR3Back];
    const output = idxToChar(cPlugOut);

    return {
      input: norm,
      output,
      positionsBefore,
      positionsAfter,
      steppedRotors: stepped,
      doubleStepped,
      steps: {
        key: norm,
        plugIn: idxToChar(cPlugIn),
        r3Fwd: idxToChar(cR3Fwd),
        r2Fwd: idxToChar(cR2Fwd),
        r1Fwd: idxToChar(cR1Fwd),
        reflector: idxToChar(cRef),
        r1Back: idxToChar(cR1Back),
        r2Back: idxToChar(cR2Back),
        r3Back: idxToChar(cR3Back),
        plugOut: output,
      },
    };
  }

  /**
   * Encrypts/decrypts a string while preserving spaces. Returns output text and trace array.
   */
  processText(text) {
    let output = '';
    let normalizedInput = '';
    const traces = [];

    for (const ch of String(text || '')) {
      if (ch === ' ') {
        output += ' ';
        normalizedInput += ' ';
        continue;
      }
      const trace = this.pressKey(ch);
      if (trace) {
        normalizedInput += trace.input;
        output += trace.output;
        traces.push(trace);
      }
    }

    return { input: normalizedInput, output, traces };
  }
}
