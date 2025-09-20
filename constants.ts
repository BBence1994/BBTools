// types.ts might be a better place for these interfaces, but putting them here to avoid creating new files.
export interface Scale {
    intervals: number[];
    degreeFormula: string;
    category?: string;
    brightness?: number;
    modeOrder?: number;
    notesFromC?: string;
    shortName?: string;
}

export interface ChordData {
    intervals: number[];
    formula: string;
}

export interface ChordShape {
    name: string;
    frets: (number | 'x')[];
    fingers: (number | 'x' | 0)[];
    baseFret?: number;
}

export interface HandpanScale {
    name: string;
    key: string;
    notes: string[];
    main: string;
    sub: string;
    description: string;
    feel: string;
    origin: string;
}


// From ChordGenerator.tsx
export const MUSIC_KEYS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'H'];
export const MUSIC_SCALES = ['Dúr', 'Moll (Természetes)', 'Moll (Harmonikus)', 'Moll (Dallamos)'];
export const MUSIC_MOODS = ['Vidám', 'Szomorú', 'Energikus', 'Nyugodt', 'Rejtélyes', 'Epikus'];

// From useTuner.ts, FretboardVisualizer.tsx, GuitarChords.tsx, services/chordParser.ts
export const NOTE_NAMES_SHARP_HU = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'H'];
export const NOTE_NAMES_SHARP_INTL = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const NOTE_NAMES_FLAT_HU = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'B', 'H'];
export const NOTE_NAMES_FLAT_INTL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];


// From TheoryGuide.tsx and FretboardVisualizer.tsx
export const SCALES: Record<string, Scale> = {
    'Dúr (Ión)': { intervals: [0, 2, 4, 5, 7, 9, 11], degreeFormula: '1-2-3-4-5-6-7', category: 'Dúr móduszai', brightness: 3, modeOrder: 1, notesFromC: 'C-D-E-F-G-A-H', shortName: 'Dúr' },
    'Dór': { intervals: [0, 2, 3, 5, 7, 9, 10], degreeFormula: '1-2-b3-4-5-6-b7', category: 'Dúr móduszai', brightness: 2, modeOrder: 2, notesFromC: 'C-D-Eb-F-G-A-Bb', shortName: 'Dór' },
    'Fríg': { intervals: [0, 1, 3, 5, 7, 8, 10], degreeFormula: '1-b2-b3-4-5-b6-b7', category: 'Dúr móduszai', brightness: -2, modeOrder: 3, notesFromC: 'C-Db-Eb-F-G-Ab-Bb', shortName: 'Fríg' },
    'Líd': { intervals: [0, 2, 4, 6, 7, 9, 11], degreeFormula: '1-2-3-#4-5-6-7', category: 'Dúr móduszai', brightness: 4, modeOrder: 4, notesFromC: 'C-D-E-F#-G-A-H', shortName: 'Líd' },
    'Mixolíd': { intervals: [0, 2, 4, 5, 7, 9, 10], degreeFormula: '1-2-3-4-5-6-b7', category: 'Dúr móduszai', brightness: 1, modeOrder: 5, notesFromC: 'C-D-E-F-G-A-Bb', shortName: 'Mixolíd' },
    'Moll (Eol)': { intervals: [0, 2, 3, 5, 7, 8, 10], degreeFormula: '1-2-b3-4-5-b6-b7', category: 'Dúr móduszai', brightness: -1, modeOrder: 6, notesFromC: 'C-D-Eb-F-G-Ab-Bb', shortName: 'Term. Moll' },
    'Lokriszi': { intervals: [0, 1, 3, 5, 6, 8, 10], degreeFormula: '1-b2-b3-4-b5-b6-b7', category: 'Dúr móduszai', brightness: -4, modeOrder: 7, notesFromC: 'C-Db-Eb-F-Gb-Ab-Bb', shortName: 'Lokriszi' },
    'Dallamos Moll': { intervals: [0, 2, 3, 5, 7, 9, 11], degreeFormula: '1-2-b3-4-5-6-7', category: 'Dallamos moll móduszai', brightness: 0, modeOrder: 1, notesFromC: 'C-D-Eb-F-G-A-H', shortName: 'Dall. Moll' },
    'Fríg #6': { intervals: [0, 1, 3, 5, 7, 9, 10], degreeFormula: '1-b2-b3-4-5-6-b7', category: 'Dallamos moll móduszai', brightness: -3, modeOrder: 2, notesFromC: 'C-Db-Eb-F-G-A-Bb', shortName: 'Fríg #6' },
    'Líd #5': { intervals: [0, 2, 4, 6, 8, 9, 11], degreeFormula: '1-2-3-#4-#5-6-7', category: 'Dallamos moll móduszai', brightness: 5, modeOrder: 3, notesFromC: 'C-D-E-F#-G#-A-H', shortName: 'Líd #5' },
    'Mixolíd b6': { intervals: [0, 2, 4, 5, 7, 8, 10], degreeFormula: '1-2-3-4-5-b6-b7', category: 'Dallamos moll móduszai', brightness: -1, modeOrder: 5, notesFromC: 'C-D-E-F-G-Ab-Bb', shortName: 'Mixolíd b6' },
    'Lokriszi #2': { intervals: [0, 2, 3, 5, 6, 8, 10], degreeFormula: '1-2-b3-4-b5-b6-b7', category: 'Dallamos moll móduszai', brightness: -3, modeOrder: 6, notesFromC: 'C-D-Eb-F-Gb-Ab-Bb', shortName: 'Lokriszi #2' },
    'Alterált': { intervals: [0, 1, 3, 4, 6, 8, 10], degreeFormula: '1-b2-b3-3-b5-b6-b7', category: 'Dallamos moll móduszai', brightness: -5, modeOrder: 7, notesFromC: 'C-Db-Eb-E-Gb-Ab-Bb', shortName: 'Alterált' },
    'Összhangzatos Moll': { intervals: [0, 2, 3, 5, 7, 8, 11], degreeFormula: '1-2-b3-4-5-b6-7', category: 'Összhangzatos moll móduszai', brightness: -1, modeOrder: 1, notesFromC: 'C-D-Eb-F-G-Ab-H', shortName: 'Harm. Moll' },
    'Spanyol Fríg': { intervals: [0, 1, 4, 5, 7, 8, 10], degreeFormula: '1-b2-3-4-5-b6-b7', category: 'Összhangzatos moll móduszai', brightness: 0, modeOrder: 5, notesFromC: 'C-Db-E-F-G-Ab-Bb', shortName: 'Spanyol Fríg' },
    'Pentaton Dúr': { intervals: [0, 2, 4, 7, 9], degreeFormula: '1-2-3-5-6', category: 'Egyéb', notesFromC: 'C-D-E-G-A', shortName: 'Dúr Pent.' },
    'Pentaton Moll': { intervals: [0, 3, 5, 7, 10], degreeFormula: '1-b3-4-5-b7', category: 'Egyéb', notesFromC: 'C-Eb-F-G-Bb', shortName: 'Moll Pent.' },
    'Blues': { intervals: [0, 3, 5, 6, 7, 10], degreeFormula: '1-b3-4-b5-5-b7', category: 'Egyéb', notesFromC: 'C-Eb-F-F#-G-Bb', shortName: 'Blues' },
};

export const CHORDS: Record<string, ChordData> = {
    'Dúr hármas': { intervals: [0, 4, 7], formula: '1-3-5' },
    'Moll hármas': { intervals: [0, 3, 7], formula: '1-b3-5' },
    'Szűkített hármas': { intervals: [0, 3, 6], formula: '1-b3-b5' },
    'Bővített hármas': { intervals: [0, 4, 8], formula: '1-3-#5' },
    'Domináns szeptim (7)': { intervals: [0, 4, 7, 10], formula: '1-3-5-b7' },
    'Major szeptim (maj7)': { intervals: [0, 4, 7, 11], formula: '1-3-5-7' },
    'Moll szeptim (m7)': { intervals: [0, 3, 7, 10], formula: '1-b3-5-b7' },
    'Félszűkített szeptim (m7♭5)': { intervals: [0, 3, 6, 10], formula: '1-b3-b5-b7' },
    'Szűkített szeptim (dim7)': { intervals: [0, 3, 6, 9], formula: '1-b3-b5-bb7' },
};

export const CHORD_LIBRARY: Record<string, Record<string, ChordShape[]>> = {
    'C': {
        'Major': [
            { name: 'C Major', frets: ['x', 3, 2, 0, 1, 0], fingers: ['x', 3, 2, 0, 1, 0] },
            { name: 'C Major (barre)', frets: [8, 10, 10, 9, 8, 8], fingers: [1, 3, 4, 2, 1, 1], baseFret: 8 },
        ],
        'Minor': [
            { name: 'C Minor', frets: ['x', 3, 5, 5, 4, 3], fingers: ['x', 1, 3, 4, 2, 1], baseFret: 3 },
            { name: 'C Minor (barre)', frets: [8, 10, 10, 8, 8, 8], fingers: [1, 3, 4, 1, 1, 1], baseFret: 8 },
        ],
        '7': [
            { name: 'C 7', frets: ['x', 3, 2, 3, 1, 0], fingers: ['x', 3, 2, 4, 1, 0] },
            { name: 'C 7 (barre)', frets: [8, 10, 8, 9, 8, 8], fingers: [1, 3, 1, 2, 1, 1], baseFret: 8 },
        ],
        'maj7': [
            { name: 'C maj7', frets: ['x', 3, 2, 0, 0, 0], fingers: ['x', 2, 1, 0, 0, 0] },
            { name: 'C maj7', frets: [8, 10, 9, 9, 8, 'x'], fingers: [1, 3, 2, 2, 1, 'x'], baseFret: 8 },
        ],
        'm7': [{ name: 'C m7', frets: [8, 10, 8, 8, 8, 8], fingers: [1, 3, 1, 1, 1, 1], baseFret: 8 }],
        'dim7': [{ name: 'C dim7', frets: ['x', 3, 4, 2, 4, 'x'], fingers: ['x', 2, 3, 1, 4, 'x'] }],
        'sus2': [{ name: 'C sus2', frets: ['x', 3, 5, 5, 3, 3], fingers: ['x', 1, 3, 4, 1, 1], baseFret: 3 }],
        'sus4': [{ name: 'C sus4', frets: ['x', 3, 3, 0, 1, 1], fingers: ['x', 3, 4, 0, 1, 2] }],
        'add9': [{ name: 'C add9', frets: ['x', 3, 2, 0, 3, 0], fingers: ['x', 2, 1, 0, 3, 0] }],
    },
    'C#': {
        'Major': [{ name: 'C# Major', frets: ['x', 4, 6, 6, 6, 4], fingers: ['x', 1, 3, 2, 4, 1], baseFret: 4 }],
        'Minor': [{ name: 'C# Minor', frets: ['x', 4, 6, 6, 5, 4], fingers: ['x', 1, 3, 4, 2, 1], baseFret: 4 }],
        'm7': [{ name: 'C# m7', frets: ['x', 4, 6, 4, 5, 4], fingers: ['x', 1, 3, 1, 2, 1], baseFret: 4 }],
    },
    'D': {
        'Major': [
            { name: 'D Major', frets: ['x', 'x', 0, 2, 3, 2], fingers: ['x', 'x', 0, 1, 3, 2] },
            { name: 'D Major (barre)', frets: [10, 12, 12, 11, 10, 10], fingers: [1, 3, 4, 2, 1, 1], baseFret: 10 },
        ],
        'Minor': [
            { name: 'D Minor', frets: ['x', 'x', 0, 2, 3, 1], fingers: ['x', 'x', 0, 2, 3, 1] },
            { name: 'D Minor (barre)', frets: [10, 12, 12, 10, 10, 10], fingers: [1, 3, 4, 1, 1, 1], baseFret: 10 },
        ],
        '7': [
            { name: 'D 7', frets: ['x', 'x', 0, 2, 1, 2], fingers: ['x', 'x', 0, 2, 1, 3] },
        ],
        'maj7': [{ name: 'D maj7', frets: ['x', 'x', 0, 2, 2, 2], fingers: ['x', 'x', 0, 1, 2, 3] }],
        'm7': [{ name: 'D m7', frets: ['x', 5, 7, 5, 6, 5], fingers: ['x', 1, 3, 1, 2, 1], baseFret: 5 }],
    },
    'D#': {
        'Major': [{ name: 'D# Major', frets: ['x', 6, 8, 8, 8, 6], fingers: ['x', 1, 3, 2, 4, 1], baseFret: 6 }],
        'Minor': [{ name: 'D# Minor', frets: ['x', 6, 8, 8, 7, 6], fingers: ['x', 1, 3, 4, 2, 1], baseFret: 6 }],
    },
    'E': {
        'Major': [
            { name: 'E Major', frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
        ],
        'Minor': [
            { name: 'E Minor', frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
        ],
        '7': [
            { name: 'E 7', frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] },
            { name: 'E 7', frets: [0, 2, 2, 1, 3, 0], fingers: [0, 2, 3, 1, 4, 0] },
        ],
        'maj7': [{ name: 'E maj7', frets: [0, 2, 1, 1, 0, 0], fingers: [0, 2, 1, 1, 0, 0] }],
        'm7': [{ name: 'E m7', frets: [0, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0] }],
        'm7b5': [{ name: 'E m7b5', frets: [0, 1, 0, 0, 'x', 'x'], fingers: [0, 1, 0, 0, 'x', 'x'] }],
    },
    'F': {
        'Major': [{ name: 'F Major', frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], baseFret: 1 }],
        'Minor': [{ name: 'F Minor', frets: [1, 3, 3, 1, 1, 1], fingers: [1, 3, 4, 1, 1, 1], baseFret: 1 }],
        'maj7': [{ name: 'F maj7', frets: [1, 3, 2, 2, 1, 1], fingers: [1, 4, 2, 3, 1, 1], baseFret: 1 }],
    },
    'F#': {
        'Major': [{ name: 'F# Major', frets: [2, 4, 4, 3, 2, 2], fingers: [1, 3, 4, 2, 1, 1], baseFret: 2 }],
        'Minor': [{ name: 'F# Minor', frets: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1], baseFret: 2 }],
        'm7': [{ name: 'F# m7', frets: [2, 4, 2, 2, 2, 2], fingers: [1, 3, 1, 1, 1, 1], baseFret: 2 }],
    },
    'G': {
        'Major': [
            { name: 'G Major', frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
            { name: 'G Major', frets: [3, 2, 0, 0, 3, 3], fingers: [2, 1, 0, 0, 3, 4] },
            { name: 'G Major (barre)', frets: [3, 5, 5, 4, 3, 3], fingers: [1, 3, 4, 2, 1, 1], baseFret: 3 },
        ],
        'Minor': [{ name: 'G Minor', frets: [3, 5, 5, 3, 3, 3], fingers: [1, 3, 4, 1, 1, 1], baseFret: 3 }],
        '7': [{ name: 'G 7', frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] }],
        'maj7': [{ name: 'G maj7', frets: [3, 2, 0, 0, 0, 2], fingers: [3, 2, 0, 0, 0, 1] }],
        'm7': [{ name: 'G m7', frets: [3, 5, 3, 3, 3, 3], fingers: [1, 3, 1, 1, 1, 1], baseFret: 3 }],
        'add9': [{ name: 'G add9', frets: [3, 2, 0, 2, 0, 3], fingers: [2, 1, 0, 3, 0, 4] }],
    },
    'G#': {
        'Major': [{ name: 'G# Major', frets: [4, 6, 6, 5, 4, 4], fingers: [1, 3, 4, 2, 1, 1], baseFret: 4 }],
        'Minor': [{ name: 'G# Minor', frets: [4, 6, 6, 4, 4, 4], fingers: [1, 3, 4, 1, 1, 1], baseFret: 4 }],
    },
    'A': {
        'Major': [
            { name: 'A Major', frets: ['x', 0, 2, 2, 2, 0], fingers: ['x', 0, 1, 2, 3, 0] },
            { name: 'A Major (barre)', frets: [5, 7, 7, 6, 5, 5], fingers: [1, 3, 4, 2, 1, 1], baseFret: 5 },
        ],
        'Minor': [
            { name: 'A Minor', frets: ['x', 0, 2, 2, 1, 0], fingers: ['x', 0, 2, 3, 1, 0] },
            { name: 'A Minor (barre)', frets: [5, 7, 7, 5, 5, 5], fingers: [1, 3, 4, 1, 1, 1], baseFret: 5 },
        ],
        '7': [
            { name: 'A 7', frets: ['x', 0, 2, 0, 2, 0], fingers: ['x', 0, 2, 0, 3, 0] },
            { name: 'A 7', frets: [5, 7, 5, 6, 5, 5], fingers: [1, 3, 1, 2, 1, 1], baseFret: 5 },
        ],
        'maj7': [{ name: 'A maj7', frets: ['x', 0, 2, 1, 2, 0], fingers: ['x', 0, 2, 1, 3, 0] }],
        'm7': [{ name: 'A m7', frets: ['x', 0, 2, 0, 1, 0], fingers: ['x', 0, 2, 0, 1, 0] }],
        'sus2': [{ name: 'A sus2', frets: ['x', 0, 2, 2, 0, 0], fingers: ['x', 0, 2, 3, 0, 0] }],
        'sus4': [{ name: 'A sus4', frets: ['x', 0, 2, 2, 3, 0], fingers: ['x', 0, 1, 2, 3, 0] }],
    },
    'A#': {
        'Major': [{ name: 'A# Major', frets: [6, 8, 8, 7, 6, 6], fingers: [1, 3, 4, 2, 1, 1], baseFret: 6 }],
        'Minor': [{ name: 'A# Minor', frets: [6, 8, 8, 6, 6, 6], fingers: [1, 3, 4, 1, 1, 1], baseFret: 6 }],
    },
    'H': {
        'Major': [
            { name: 'H Major', frets: ['x', 2, 4, 4, 4, 2], fingers: ['x', 1, 3, 2, 4, 1], baseFret: 2 },
            { name: 'H Major (barre)', frets: [7, 9, 9, 8, 7, 7], fingers: [1, 3, 4, 2, 1, 1], baseFret: 7 },
        ],
        'Minor': [
            { name: 'H Minor', frets: ['x', 2, 4, 4, 3, 2], fingers: ['x', 1, 3, 4, 2, 1], baseFret: 2 },
            { name: 'H Minor (barre)', frets: [7, 9, 9, 7, 7, 7], fingers: [1, 3, 4, 1, 1, 1], baseFret: 7 },
        ],
        '7': [
            { name: 'H 7', frets: ['x', 2, 1, 2, 0, 2], fingers: ['x', 2, 1, 3, 0, 4] },
            { name: 'H 7 (barre)', frets: [7, 9, 7, 8, 7, 7], fingers: [1, 3, 1, 2, 1, 1], baseFret: 7 }],
        'm7': [{ name: 'H m7', frets: ['x', 2, 4, 2, 3, 2], fingers: ['x', 1, 3, 1, 2, 1], baseFret: 2 }],
    },
};

export const chordTypes: Record<string, string> = {
    'Major': 'Dúr',
    'Minor': 'Moll',
    '7': '7 (Domináns)',
    'maj7': 'maj7 (Major)',
    'm7': 'm7 (Moll)',
    'm7b5': 'm7b5 (Félszűkített)',
    'dim7': 'dim7 (Szűkített)',
    '6': '6 (Dúr)',
    'm6': 'm6 (Moll)',
    'add9': 'add9',
    'sus2': 'sus2',
    'sus4': 'sus4',
};

// Data from HandFlow project
export const HANDPAN_SCALES: HandpanScale[] = [
    {
        name: 'Celtic Minor', key: 'Am', notes: ['A3', 'E4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'], main: 'Am', sub: 'Celtic',
        description: 'A minor variation of the Celtic scale, with a slightly more melancholic feel. It\'s versatile and can be used for a wide range of musical styles.',
        feel: 'Melancholic, Versatile', origin: 'European'
    },
    {
        name: 'Kurd', key: 'Am', notes: ['A3', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5'], main: 'Am', sub: 'Kurd',
        description: 'A popular scale in Middle Eastern music, known for its exotic and mysterious sound. It\'s often used in folk and traditional music.',
        feel: 'Exotic, Mysterious', origin: 'Middle Eastern'
    },
    {
        name: 'Equinox', key: 'E', notes: ['E3', 'G3', 'B3', 'D4', 'E4', 'F#4', 'G4', 'B4'], main: 'E', sub: 'Equinox',
        description: 'A bright and uplifting scale, with a sense of hope and optimism. It\'s perfect for creating a positive and joyful atmosphere.',
        feel: 'Bright, Uplifting', origin: 'Modern'
    },
    {
        name: 'Pygmy', key: 'G', notes: ['G3', 'A#3', 'C4', 'D4', 'F4', 'G4', 'A#4', 'C5'], main: 'G', sub: 'Pygmy',
        description: 'A scale inspired by the music of the Pygmy people of Central Africa. It has a unique and enchanting sound, with a strong rhythmic quality.',
        feel: 'Enchanting, Rhythmic', origin: 'African'
    },
    {
        name: 'Integral', key: 'F', notes: ['F3', 'G#3', 'C4', 'C#4', 'E4', 'F4', 'G#4', 'C5'], main: 'F', sub: 'Integral',
        description: 'A balanced and harmonious scale, with a sense of completeness and wholeness. It\'s perfect for creating a peaceful and meditative atmosphere.',
        feel: 'Balanced, Harmonious', origin: 'Modern'
    },
    {
        name: 'Akebono', key: 'C#', notes: ['C#4', 'D#4', 'E4', 'G#4', 'A#4', 'C#5', 'D#5', 'E5'], main: 'C#', sub: 'Akebono',
        description: 'A traditional Japanese scale, known for its beautiful and serene sound. It\'s often used in folk music and meditation.',
        feel: 'Serene, Meditative', origin: 'Japanese'
    },
];