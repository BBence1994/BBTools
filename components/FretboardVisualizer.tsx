import React, { useState, useMemo, useEffect, useRef } from 'react';
import Card from './Card';
import { SCALES, CHORDS, NOTE_NAMES_SHARP_HU, NOTE_NAMES_SHARP_INTL, NOTE_NAMES_FLAT_HU, NOTE_NAMES_FLAT_INTL, CHORD_LIBRARY, chordTypes } from '../constants';
import { useNotePlayer } from '../hooks/useNotePlayer';

const FRET_COUNT = 15;

const GUITAR_TUNING = [
    { note: 'E', midi: 64 }, { note: 'H', midi: 59 }, { note: 'G', midi: 55 },
    { note: 'D', midi: 50 }, { note: 'A', midi: 45 }, { note: 'E', midi: 40 },
];
const BASS_4_STRING_TUNING = [
    { note: 'G', midi: 55 }, { note: 'D', midi: 50 }, { note: 'A', midi: 45 }, { note: 'E', midi: 40 },
];
const BASS_5_STRING_TUNING = [
    { note: 'G', midi: 55 }, { note: 'D', midi: 50 }, { note: 'A', midi: 45 }, { note: 'E', midi: 40 }, { note: 'H', midi: 35 },
];
const INSTRUMENT_TUNINGS_HU = { 'Gitár': GUITAR_TUNING, 'Bass (4 húr)': BASS_4_STRING_TUNING, 'Bass (5 húr)': BASS_5_STRING_TUNING };
const INSTRUMENT_TUNINGS_INTL = {
    'Gitár': GUITAR_TUNING.map(t => ({...t, note: t.note === 'H' ? 'B' : t.note})),
    'Bass (4 húr)': BASS_4_STRING_TUNING.map(t => ({...t, note: t.note === 'H' ? 'B' : t.note})),
    'Bass (5 húr)': BASS_5_STRING_TUNING.map(t => ({...t, note: t.note === 'H' ? 'B' : t.note})),
};
type Instrument = keyof typeof INSTRUMENT_TUNINGS_HU;
type DisplayRange = 'all' | 'one-octave' | 'position' | 'manual' | 'two-octaves';


const noteToMidi: { [key: string]: number } = {
    'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'Fb': 4, 'E#': 5,
    'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9,
    'A#': 10, 'Bb': 10, 'H': 11, 'Cb': 11, 'B': 11, 'H#': 0,
    'Cx': 1, 'Dx': 3, 'Ex': 5, 'Fx': 7, 'Gx': 9, 'Ax': 11,
};
const getNoteMidi = (noteName: string): number => noteToMidi[noteName] ?? -1;
const midiToFreq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

const MAJOR_SCALES_BY_ROOT_HU: Record<string, string[]> = {
    'C':  ['C', 'D', 'E', 'F', 'G', 'A', 'H'], 'C#': ['C#', 'D#', 'E#', 'F#', 'G#', 'A#', 'H#'],
    'Db': ['Db', 'Eb', 'F', 'Gb', 'Ab', 'Bb', 'C'], 'D':  ['D', 'E', 'F#', 'G', 'A', 'H', 'C#'],
    'Eb': ['Eb', 'F', 'G', 'Ab', 'Bb', 'C', 'D'], 'E':  ['E', 'F#', 'G#', 'A', 'H', 'C#', 'D#'],
    'F':  ['F', 'G', 'A', 'Bb', 'C', 'D', 'E'], 'F#': ['F#', 'G#', 'A#', 'H', 'C#', 'D#', 'E#'],
    'Gb': ['Gb', 'Ab', 'Bb', 'Cb', 'Db', 'Eb', 'F'], 'G':  ['G', 'A', 'H', 'C', 'D', 'E', 'F#'],
    'Ab': ['Ab', 'Bb', 'C', 'Db', 'Eb', 'F', 'G'], 'A':  ['A', 'H', 'C#', 'D', 'E', 'F#', 'G#'],
    'Bb': ['Bb', 'C', 'D', 'Eb', 'F', 'G', 'A'], 'H':  ['H', 'C#', 'D#', 'E', 'F#', 'G#', 'A#'],
};
const MAJOR_SCALES_BY_ROOT_INTL: Record<string, string[]> = Object.fromEntries(
    Object.entries(MAJOR_SCALES_BY_ROOT_HU).map(([key, value]) => [ key === 'H' ? 'B' : key, value.map(note => note.replace('H', 'B')) ])
);

const midiToNoteName = (midi: number, requiredLetter: string): string => {
    midi = (midi + 12) % 12;
    const naturalMidi = getNoteMidi(requiredLetter);
    let diff = midi - naturalMidi;
    if (diff > 6) diff -= 12; if (diff < -6) diff += 12;
    const alterations: { [key: number]: string } = { [-2]: 'bb', [-1]: 'b', [0]: '', [1]: '#', [2]: 'x' };
    return requiredLetter + (alterations[diff] || '');
};

const getDiatonicChords = (scaleNotes: { name: string, midi: number }[]): {
    id: string;
    name: string;
    notes: { name: string; midi: number }[];
    notesMidiMod12: number[];
    type: 'triad' | 'seventh';
}[] => {
    if (scaleNotes.length !== 7) return [];
    const chords = [];
    const baseRoman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    for (let i = 0; i < 7; i++) {
        const root = scaleNotes[i]; const third = scaleNotes[(i + 2) % 7]; const fifth = scaleNotes[(i + 4) % 7]; const seventh = scaleNotes[(i + 6) % 7];
        
        const intervalToThird = (third.midi - root.midi + 12) % 12; const intervalToFifth = (fifth.midi - root.midi + 12) % 12; const intervalToSeventh = (seventh.midi - root.midi + 12) % 12;
        let quality = ''; let romanNumeral = baseRoman[i];
        if (intervalToThird === 4 && intervalToFifth === 7) quality = 'dúr';
        else if (intervalToThird === 3 && intervalToFifth === 7) { quality = 'moll'; romanNumeral = romanNumeral.toLowerCase(); }
        else if (intervalToThird === 3 && intervalToFifth === 6) { quality = 'szűkített'; romanNumeral = `${romanNumeral.toLowerCase()}°`; }
        else if (intervalToThird === 4 && intervalToFifth === 8) { quality = 'bővített'; romanNumeral = `${romanNumeral}+`; }
        let finalSuffix = '';
        if (quality === 'dúr' && intervalToSeventh === 11) finalSuffix = 'maj7'; else if (quality === 'dúr' && intervalToSeventh === 10) finalSuffix = '7'; else if (quality === 'moll' && intervalToSeventh === 10) finalSuffix = 'm7';
        else if (quality === 'szűkített' && intervalToSeventh === 10) { finalSuffix = 'm7♭5'; romanNumeral = `${romanNumeral.replace('°', '')}ø7`; } else if (quality === 'szűkített' && intervalToSeventh === 9) { finalSuffix = 'dim7'; romanNumeral = `${romanNumeral}°7`; }
        else if (quality === 'moll' && intervalToSeventh === 11) finalSuffix = 'm(maj7)'; else if (quality === 'bővített' && intervalToSeventh === 11) finalSuffix = 'maj7#5';
        
        if (quality) {
            const isSeventh = finalSuffix.includes('7') || finalSuffix.includes('dim');
            const chordNotes = isSeventh ? [root, third, fifth, seventh] : [root, third, fifth];
            chords.push({
                id: `${i}`,
                name: `${romanNumeral} - ${root.name}${finalSuffix}`,
                notes: chordNotes,
                notesMidiMod12: chordNotes.map(n => n.midi % 12),
                type: isSeventh ? 'seventh' : 'triad'
            });
        }
    }
    return chords;
};

const PianoRoll: React.FC<{ 
    notesToDisplay: { name: string; midi: number }[]; 
    primaryNoteMidi: number; 
    highlightedChordNotes: number[]; 
    playNote: (midi: number) => void; 
    showRootNoteHighlight: boolean;
    displayRange: DisplayRange;
    rootNoteMidiForRange: number;
}> = (props) => {
    const { notesToDisplay, primaryNoteMidi, highlightedChordNotes, playNote, showRootNoteHighlight, displayRange, rootNoteMidiForRange } = props;
    const containerRef = useRef<HTMLDivElement>(null);
    const [containerWidth, setContainerWidth] = useState(0);

    useEffect(() => {
        const checkSize = () => {
            if (containerRef.current) {
                const style = window.getComputedStyle(containerRef.current);
                const paddingX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
                setContainerWidth(containerRef.current.offsetWidth - paddingX);
            }
        };

        checkSize();
        const resizeObserver = new ResizeObserver(checkSize);
        if (containerRef.current) {
            resizeObserver.observe(containerRef.current);
        }
        return () => resizeObserver.disconnect();
    }, []);
    
    const { startMidi, endMidi } = useMemo(() => {
        const isMobile = containerWidth > 0 && containerWidth < 500;
        const defaultRange = { startMidi: 48, endMidi: isMobile ? 60 : 72 };
        
        if (displayRange === 'all' || containerWidth === 0) return defaultRange;

        const referenceNotes = notesToDisplay.filter(n => n.midi % 12 === (rootNoteMidiForRange % 12));
        const referenceMidi = referenceNotes.length > 0 
            ? Math.min(...referenceNotes.map(n => n.midi)) 
            : (notesToDisplay.length > 0 ? Math.min(...notesToDisplay.map(n => n.midi)) : 60);

        if (referenceMidi === Infinity) return defaultRange;
        
        const rootOctaveStartMidi = Math.floor(referenceMidi / 12) * 12;

        switch(displayRange) {
            case 'one-octave':
                return { startMidi: rootOctaveStartMidi, endMidi: rootOctaveStartMidi + 12 };
            case 'two-octaves':
                return { startMidi: rootOctaveStartMidi, endMidi: rootOctaveStartMidi + 24 };
            default:
                return defaultRange;
        }
    }, [displayRange, rootNoteMidiForRange, notesToDisplay, containerWidth]);


    const whiteKeyIndices = [0, 2, 4, 5, 7, 9, 11];
    const numWhiteKeys = useMemo(() => {
        return Array.from({ length: endMidi - startMidi + 1 }, (_, i) => startMidi + i)
            .filter(m => whiteKeyIndices.includes(m % 12)).length;
    }, [startMidi, endMidi]);

    const whiteKeyWidth = containerWidth > 0 ? containerWidth / numWhiteKeys : 0;
    const blackKeyWidth = whiteKeyWidth * 0.6;

    const renderKeys = () => {
        if (containerWidth === 0) return null;

        const keys = [];
        let whiteKeyCounter = 0;
        for (let midi = startMidi; midi <= endMidi; midi++) {
            const noteMod12 = midi % 12;
            const isBlack = !whiteKeyIndices.includes(noteMod12);

            const noteInSet = notesToDisplay.find(n => n.midi % 12 === noteMod12);
            let keyClasses = '';
            let noteName = '';

            if (noteInSet) {
                noteName = noteInSet.name;
                const isPrimary = showRootNoteHighlight && noteMod12 === primaryNoteMidi;
                const isHighlightedChordNote = highlightedChordNotes.includes(noteMod12);

                if (isPrimary) keyClasses = 'bg-teal-400 border-teal-200 text-gray-900';
                else if (isHighlightedChordNote) keyClasses = 'bg-yellow-400 border-yellow-200 text-gray-900';
                else keyClasses = 'bg-gray-300 border-gray-400 text-black';
            }

            if (isBlack) {
                const defaultClasses = 'bg-gray-800 border-gray-900 text-gray-300';
                keys.push(<button key={midi} onClick={() => playNote(midi)} className={`absolute h-2/3 border rounded-b-md z-10 flex items-end justify-center pb-1 text-xs font-semibold transition-colors ${keyClasses || defaultClasses} hover:opacity-80 active:opacity-100`} style={{ width: `${blackKeyWidth}px`, left: `${(whiteKeyCounter * whiteKeyWidth) - (blackKeyWidth / 2)}px` }}>{noteName}</button>);
            } else {
                const defaultClasses = 'bg-white border-gray-300 text-gray-600';
                keys.push(<button key={midi} onClick={() => playNote(midi)} className={`h-full border-r border-b border-gray-400 rounded-b-md flex items-end justify-center pb-2 font-semibold transition-colors relative ${keyClasses || defaultClasses} hover:opacity-80 active:opacity-100`} style={{ width: `${whiteKeyWidth}px` }}>{noteName}</button>);
                whiteKeyCounter++;
            }
        }
        return keys;
    };

    return (
        <div ref={containerRef} className="mt-6 bg-gray-800/50 p-2 sm:p-4 rounded-lg shadow-inner">
            <div className="relative h-48 flex" style={{ width: '100%' }}>
                {renderKeys()}
            </div>
        </div>
    );
};

const FretboardVisualizer: React.FC = () => {
    const [view, setView] = useState<'Fogólap' | 'Zongora'>('Fogólap');
    const [visualizationType, setVisualizationType] = useState<'Skálák' | 'Akkordok'>('Skálák');
    const [selectedItem, setSelectedItem] = useState('Dúr (Ión)');
    const [rootNote, setRootNote] = useState('C');
    const [highlightedChordId, setHighlightedChordId] = useState<string | null>(null);
    const [isSortedByBrightness, setIsSortedByBrightness] = useState(false);
    const [instrument, setInstrument] = useState<Instrument>('Gitár');
    const [useHungarianNotation, setUseHungarianNotation] = useState(true);
    const [useSharpNotation, setUseSharpNotation] = useState(true);
    const [voicingIndex, setVoicingIndex] = useState(0);
    const [isSequencePlaying, setIsSequencePlaying] = useState(false);
    const [showRootNoteHighlight, setShowRootNoteHighlight] = useState(true);
    const [selectedVoicingDegrees, setSelectedVoicingDegrees] = useState<number[]>([]);
    const [displayRange, setDisplayRange] = useState<DisplayRange>('all');
    const [manualFretRange, setManualFretRange] = useState<{ start: number; end: number } | null>(null);
    const [firstFretSelection, setFirstFretSelection] = useState<number | null>(null);
    const { playNote, playNotes } = useNotePlayer();
    const [activeStrings, setActiveStrings] = useState<boolean[]>(INSTRUMENT_TUNINGS_HU[instrument].map(() => true));

    useEffect(() => {
        const tuning = useHungarianNotation ? INSTRUMENT_TUNINGS_HU[instrument] : INSTRUMENT_TUNINGS_INTL[instrument];
        setActiveStrings(tuning.map(() => true));
    }, [instrument, useHungarianNotation]);

    const handleToggleString = (indexToToggle: number) => {
        setActiveStrings(prev => prev.map((isActive, index) => (index === indexToToggle ? !isActive : isActive)));
    };

    useEffect(() => {
        setDisplayRange('all');
        setManualFretRange(null);
        setFirstFretSelection(null);
    }, [view]);

    const currentMajorScales = useMemo(() => useHungarianNotation ? MAJOR_SCALES_BY_ROOT_HU : MAJOR_SCALES_BY_ROOT_INTL, [useHungarianNotation]);

    const getEnharmonicallyCorrectNotes = useMemo(() => {
        const sharpToFlatMap: Record<string, string> = { 'C#':'Db', 'D#':'Eb', 'F#':'Gb', 'G#':'Ab', 'A#':'Bb', 'E#':'F', 'H#':'C' };
        const flatToSharpMap: Record<string, string> = { 'Db':'C#', 'Eb':'D#', 'Gb':'F#', 'Ab':'G#', 'Bb':'A#', 'Cb': 'H', 'Fb': 'E' };

        return (root: string, intervals: number[], degreeFormula: string): { name: string; midi: number }[] => {
            const rootMidiValue = getNoteMidi(root);
            if (rootMidiValue === -1) return [];

            let referenceScaleKey = root;
            if (!currentMajorScales[referenceScaleKey]) {
                referenceScaleKey = useSharpNotation 
                    ? flatToSharpMap[referenceScaleKey] || referenceScaleKey 
                    : sharpToFlatMap[referenceScaleKey] || referenceScaleKey;
            }
            if (!currentMajorScales[referenceScaleKey]) {
                 referenceScaleKey = sharpToFlatMap[referenceScaleKey] || referenceScaleKey;
            }

            const majorScaleNames = currentMajorScales[referenceScaleKey];
            if (!majorScaleNames) {
                console.warn(`Could not find reference major scale for ${referenceScaleKey}`);
                return [];
            }
            
            const formulaDegrees = degreeFormula.split('-').map(d => parseInt(d.replace(/[b#x]/g, ''), 10));

            return intervals.map((interval, i) => {
                const degreeNum = formulaDegrees[i];
                if (!degreeNum || degreeNum < 1 || degreeNum > majorScaleNames.length) return { name: '?', midi: 0 };
                const baseNoteName = majorScaleNames[degreeNum - 1];
                const requiredLetter = baseNoteName.charAt(0);
                
                const finalMidi = rootMidiValue + interval;
                const name = midiToNoteName(finalMidi, requiredLetter);
                return { name, midi: finalMidi + 48 };
            });
        };
    }, [currentMajorScales, useSharpNotation]);
    
    const availableRootNotes = useMemo(() => {
        if (view === 'Zongora') {
            return useSharpNotation ? (useHungarianNotation ? NOTE_NAMES_SHARP_HU : NOTE_NAMES_SHARP_INTL) : (useHungarianNotation ? NOTE_NAMES_FLAT_HU : NOTE_NAMES_FLAT_INTL);
        }
        const sharpRoots = Object.keys(CHORD_LIBRARY);
        let displayRoots = sharpRoots;

        if (!useSharpNotation) {
            const sharpToFlatMap: Record<string, string> = { 'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 'G#': 'Ab', 'A#': 'Bb' };
            displayRoots = sharpRoots.map(n => sharpToFlatMap[n] || n);
        }
        
        if (!useHungarianNotation) {
            displayRoots = displayRoots.map(n => n === 'H' ? 'B' : n);
        }
        
        return displayRoots;
    }, [useHungarianNotation, view, useSharpNotation]);

    const rootKeyForLibrary = useMemo(() => {
        let key = rootNote;
        if (key === 'B') key = 'H';
        if (!useSharpNotation) {
            const flatToSharpMap: Record<string, string> = { 'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#' };
            key = flatToSharpMap[key] || key;
        }
        return key;
    }, [rootNote, useSharpNotation]);

    useEffect(() => {
        const sharpToFlatMap: Record<string, string> = { 'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 'G#': 'Ab', 'A#': 'Bb' };
        const flatToSharpMap: Record<string, string> = { 'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#' };
        
        if (!useSharpNotation) {
            const newRoot = sharpToFlatMap[rootNote];
            if (newRoot) setRootNote(newRoot);
        } else {
            const newRoot = flatToSharpMap[rootNote];
            if (newRoot) setRootNote(newRoot);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [useSharpNotation]);

    const groupedScales = useMemo(() => {
        const categoryOrder = ['Dúr móduszai', 'Dallamos moll móduszai', 'Összhangzatos moll móduszai', 'Egyéb'];
        const grouped = Object.entries(SCALES).reduce((acc, [name, data]) => {
            const category = data.category || 'Egyéb';
            if (!acc[category]) { acc[category] = []; }
            acc[category].push([name, data] as [string, typeof SCALES[string]]);
            return acc;
        }, {} as Record<string, [string, typeof SCALES[string]][]>);
        for (const category in grouped) {
            if (isSortedByBrightness) { grouped[category].sort(([, aData], [, bData]) => (bData.brightness ?? 0) - (aData.brightness ?? 0)); }
            else { grouped[category].sort(([, aData], [, bData]) => (aData.modeOrder ?? 99) - (bData.modeOrder ?? 99)); }
        }
        return Object.fromEntries(Object.entries(grouped).sort(([catA], [catB]) => { const indexA = categoryOrder.indexOf(catA); const indexB = categoryOrder.indexOf(catB); return indexA === -1 ? 1 : indexB === -1 ? -1 : indexA - indexB; }));
    }, [isSortedByBrightness]);

    useEffect(() => {
        setVoicingIndex(0);
        setSelectedVoicingDegrees([]);
        if (visualizationType === 'Skálák') { setSelectedItem('Dúr (Ión)'); }
        else { 
            if (view === 'Fogólap') {
                setSelectedItem(Object.keys(CHORD_LIBRARY[rootKeyForLibrary] || CHORD_LIBRARY['C'])[0]);
            } else {
                setSelectedItem(Object.keys(CHORDS)[0]);
            }
        }
    }, [visualizationType, rootNote, rootKeyForLibrary, view]);

    useEffect(() => { setVoicingIndex(0); }, [selectedItem]);
    useEffect(() => { if (useHungarianNotation && rootNote === 'B') { setRootNote('H'); } else if (!useHungarianNotation && rootNote === 'H') { setRootNote('B'); } }, [useHungarianNotation, rootNote]);
    useEffect(() => { setHighlightedChordId(null); }, [rootNote, selectedItem, visualizationType, view]);
    
    const { availableQualities, availableVoicings, selectedChordShape } = useMemo(() => {
        if (visualizationType !== 'Akkordok' || view !== 'Fogólap') return { availableQualities: [], availableVoicings: [], selectedChordShape: null };
        const rootChords = CHORD_LIBRARY[rootKeyForLibrary];
        if (!rootChords) return { availableQualities: [], availableVoicings: [], selectedChordShape: null };
        const qualities = Object.keys(rootChords);
        const voicings = rootChords[selectedItem] || [];
        const shape = voicings[voicingIndex] || null;
        return { availableQualities: qualities, availableVoicings: voicings, selectedChordShape: shape };
    }, [visualizationType, rootKeyForLibrary, selectedItem, voicingIndex, view]);

    const { notesToDisplay, primaryNoteMidi, scaleInfo, fullScaleNotes, detailedDiatonicChords } = useMemo(() => {
        const rootMidiValue = getNoteMidi(rootNote);
        if (rootMidiValue === -1) return { notesToDisplay: [], primaryNoteMidi: -1, scaleInfo: null, fullScaleNotes: [], detailedDiatonicChords: [] };
        
        let notes: { name: string; midi: number }[] = []; 
        let currentFullScaleNotes: { name: string; midi: number }[] = [];
        let info = null;
        let primaryMidi = rootMidiValue % 12;
        let diatonicChordsResult: ReturnType<typeof getDiatonicChords> = [];

        if (visualizationType === 'Skálák') {
            info = SCALES[selectedItem as keyof typeof SCALES]; 
            if (info) {
                currentFullScaleNotes = getEnharmonicallyCorrectNotes(rootNote, info.intervals, info.degreeFormula);
                diatonicChordsResult = getDiatonicChords(currentFullScaleNotes);
                const selectedDiatonicChord = diatonicChordsResult.find(c => c.id === highlightedChordId);
                
                if (selectedDiatonicChord) {
                    notes = currentFullScaleNotes;
                    primaryMidi = selectedDiatonicChord.notes[0].midi % 12;
                } else if (selectedVoicingDegrees.length > 0) {
                    notes = currentFullScaleNotes.filter((_, index) => selectedVoicingDegrees.includes(index + 1));
                    primaryMidi = rootMidiValue % 12;
                } else {
                    notes = currentFullScaleNotes;
                    primaryMidi = rootMidiValue % 12;
                }
            }
        } else {
            let chordData;
            if (view === 'Fogólap') {
                const chordKey = (chordTypes[selectedItem] || selectedItem).split(' ')[0];
                const chordDataEntry = Object.entries(CHORDS).find(([name]) => name.startsWith(chordKey));
                chordData = chordDataEntry ? chordDataEntry[1] : null;
            } else {
                chordData = CHORDS[selectedItem as keyof typeof CHORDS];
            }
            if (chordData) {
                notes = getEnharmonicallyCorrectNotes(rootNote, chordData.intervals, chordData.formula);
            }
        }
        return { notesToDisplay: notes, primaryNoteMidi: primaryMidi, scaleInfo: info, fullScaleNotes: currentFullScaleNotes, detailedDiatonicChords: diatonicChordsResult };
    }, [visualizationType, selectedItem, rootNote, view, getEnharmonicallyCorrectNotes, highlightedChordId, selectedVoicingDegrees]);
    
    const highlightedChordNotes = useMemo(() => {
        if (visualizationType !== 'Skálák') return [];
        const selectedDiatonicChord = detailedDiatonicChords.find(c => c.id === highlightedChordId);
        if (!selectedDiatonicChord) return [];

        if (selectedVoicingDegrees.length > 0) {
            const chordNotes = selectedDiatonicChord.notes;
            const degreeToIndexMap = { 1: 0, 3: 1, 5: 2, 7: 3 };
            return selectedVoicingDegrees
                .map(degree => chordNotes[degreeToIndexMap[degree as keyof typeof degreeToIndexMap]])
                .filter(Boolean)
                .map(note => note.midi % 12);
        }
        return selectedDiatonicChord.notesMidiMod12;
    }, [visualizationType, detailedDiatonicChords, highlightedChordId, selectedVoicingDegrees]);
    
    const handlePlaySequence = () => {
        let notesToPlayMidi: number[] = []; let isChord = false;
        
        if (visualizationType === 'Skálák') {
            const selectedDiatonicChord = detailedDiatonicChords.find(c => c.id === highlightedChordId);
            if (selectedDiatonicChord) {
                isChord = true;
                if (selectedVoicingDegrees.length > 0) {
                     const degreeToIndexMap = { 1: 0, 3: 1, 5: 2, 7: 3 };
                     notesToPlayMidi = selectedVoicingDegrees
                        .map(degree => selectedDiatonicChord.notes[degreeToIndexMap[degree as keyof typeof degreeToIndexMap]])
                        .filter(Boolean)
                        .map(note => note.midi);
                } else {
                    notesToPlayMidi = selectedDiatonicChord.notes.map(n => n.midi);
                }
            } else if (notesToDisplay.length > 0) {
                notesToPlayMidi = notesToDisplay.map(n => n.midi);
                isChord = selectedVoicingDegrees.length > 0;
                if (!isChord) { notesToPlayMidi.push(notesToDisplay[0].midi + 12); }
            }
        } else if (visualizationType === 'Akkordok') {
            isChord = true;
            if (view === 'Fogólap' && selectedChordShape) {
                const tuning = useHungarianNotation ? INSTRUMENT_TUNINGS_HU[instrument] : INSTRUMENT_TUNINGS_INTL[instrument];
                const chordMidiNotes = selectedChordShape.frets
                    .map((fret, i) => (activeStrings[i] && typeof fret === 'number' ? tuning[i].midi + fret : -1))
                    .filter(midi => midi !== -1);
                notesToPlayMidi = [...new Set(chordMidiNotes)].sort((a, b) => a - b);
            } else if (view === 'Zongora') {
                 notesToPlayMidi = notesToDisplay.map(n => n.midi);
            }
        }

        if (notesToPlayMidi.length === 0) return; 
        setIsSequencePlaying(true);
        const instrumentType = view === 'Zongora' ? 'piano' : 'guitar';
        playNotes(notesToPlayMidi.map(midiToFreq), isChord ? 'chord' : 'arpeggio', 300, instrumentType).then(() => { setIsSequencePlaying(false); });
    };
    
    const handlePlayNote = (midi: number) => {
        playNote({
            frequency: midiToFreq(midi),
            instrument: view === 'Zongora' ? 'piano' : 'guitar'
        });
    };

    const handleVoicingDegreeToggle = (degree: number) => {
        setSelectedVoicingDegrees(prev =>
            prev.includes(degree)
                ? prev.filter(d => d !== degree)
                : [...prev, degree].sort((a, b) => a - b)
        );
    };

    const handleVoicingPresetClick = (degrees: number[]) => {
        setSelectedVoicingDegrees(degrees);
    };

    const handleDiatonicChordClick = (chordId: string) => {
        setSelectedVoicingDegrees([]);
        setHighlightedChordId(prev => (prev === chordId ? null : chordId));
    };
    
    const handleFretNumberClick = (fret: number) => {
        if (displayRange !== 'manual') return;

        if (firstFretSelection === null) {
            setFirstFretSelection(fret);
            setManualFretRange({ start: fret, end: fret });
        } else {
            const start = Math.min(firstFretSelection, fret);
            const end = Math.max(firstFretSelection, fret);
            setManualFretRange({ start, end });
            setFirstFretSelection(null);
        }
    };

    const handleClearManualRange = () => {
        setManualFretRange(null);
        setFirstFretSelection(null);
    };

    const renderFretboard = () => {
        const frets = Array.from({ length: FRET_COUNT + 1 }, (_, i) => i);
        const fretMarkers = [3, 5, 7, 9, 12];
        const tuning = useHungarianNotation ? INSTRUMENT_TUNINGS_HU[instrument] : INSTRUMENT_TUNINGS_INTL[instrument];
        const baseFretForChord = selectedChordShape?.baseFret ?? 1;

        let fretRange: { min: number, max: number } | null = null;
        let octaveRange: { min: number, max: number } | null = null;

        if (displayRange === 'position' || displayRange === 'one-octave') {
            let lowestRootMidi = Infinity;
            let lowestRootFret = Infinity;

            tuning.forEach((stringInfo, stringIndex) => {
                if (!activeStrings[stringIndex]) return;
                for (let fret = 0; fret <= FRET_COUNT; fret++) {
                    const noteMidiValue = stringInfo.midi + fret;
                    if (noteMidiValue % 12 === primaryNoteMidi) {
                        if (noteMidiValue < lowestRootMidi) {
                            lowestRootMidi = noteMidiValue;
                            lowestRootFret = fret;
                        }
                    }
                }
            });
            
            if (lowestRootMidi !== Infinity) {
                if (displayRange === 'position') {
                    const startFret = lowestRootFret === 0 ? 1 : lowestRootFret;
                    fretRange = { min: startFret, max: startFret + 4 };
                }
                
                if (displayRange === 'one-octave') {
                    const startFret = lowestRootFret === 0 ? 1 : lowestRootFret;
                    fretRange = { min: startFret, max: startFret + 4 };
                    octaveRange = { min: lowestRootMidi, max: lowestRootMidi + 12 };
                }
            }
        }

        return (
            <div className="mt-6 bg-gray-800/50 p-2 sm:p-4 rounded-lg overflow-x-auto shadow-inner">
                <div className="relative inline-block min-w-[1100px] font-sans">
                    <div className="flex"><div style={{width: '40px'}} className="text-center font-bold text-lg text-gray-400">{visualizationType === 'Akkordok' && baseFretForChord > 1 && baseFretForChord}</div>{frets.slice(1).map(fret => {
                        const isSelected = manualFretRange && fret >= manualFretRange.start && fret <= manualFretRange.end;
                        const isPendingSelection = firstFretSelection === fret;
                        return (<div key={`num-${fret}`} style={{width: '70px'}} className="text-center text-xs text-gray-400 pb-1">
                             <button 
                                onClick={() => handleFretNumberClick(fret)}
                                disabled={displayRange !== 'manual'}
                                className={`w-full h-full rounded-md py-1 transition-colors ${displayRange === 'manual' ? 'cursor-pointer hover:bg-gray-700' : 'cursor-default'} ${isSelected ? 'bg-teal-600 text-white' : ''} ${isPendingSelection ? 'bg-yellow-500 text-black' : ''}`}
                            >
                                {fretMarkers.includes(fret) ? fret : ''}
                            </button>
                        </div>);
                    })}</div>
                    <div className="relative bg-gradient-to-b from-gray-700 to-gray-800 rounded-md">
                        <div className="flex absolute top-0 left-0 right-0 bottom-0" style={{ paddingLeft: '40px' }}>{frets.slice(1).map(fret => (<div key={`wire-${fret}`} className="relative border-r border-gray-500/60" style={{width: '70px'}}>{fretMarkers.includes(fret) && fret !== 12 && ( <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-gray-900/60 rounded-full"></div> )}{fret === 12 && ( <> <div className="absolute left-1/2 -translate-x-1/2 top-1/3 -translate-y-1/2 w-2.5 h-2.5 bg-gray-900/60 rounded-full"></div> <div className="absolute left-1/2 -translate-x-1/2 top-2/3 -translate-y-1/2 w-2.5 h-2.5 bg-gray-900/60 rounded-full"></div> </> )}</div>))}</div>
                        {manualFretRange && displayRange === 'manual' && (
                            <div 
                                className="absolute top-0 bottom-0 bg-teal-500/10"
                                style={{
                                    left: `${40 + (manualFretRange.start - 1) * 70}px`,
                                    width: `${(manualFretRange.end - manualFretRange.start + 1) * 70}px`,
                                }}
                            ></div>
                        )}
                        {visualizationType === 'Akkordok' && baseFretForChord === 1 && <div className="absolute top-0 bottom-0 left-[36px] w-1.5 bg-slate-300 rounded-sm"></div>}
                        <div className="relative z-10">{tuning.map((stringInfo, stringIndex) => {
                            const isActive = activeStrings[stringIndex];
                            return (<div key={stringIndex} className="relative flex items-center h-10"><div className={`absolute w-full ${isActive ? 'bg-gray-400/50' : 'bg-gray-700/50'}`} style={{ height: `${1 + (tuning.length - 1 - stringIndex) * 0.3}px` }}></div><div className="flex w-full items-center">{frets.map(fret => {
                            const cellWidth = fret === 0 ? '40px' : '70px';
                            return (<div key={`${stringIndex}-${fret}`} className="relative flex justify-center items-center" style={{ width: cellWidth }}>{(() => {
                                if (fret === 0) {
                                    return (
                                        <button onClick={() => handleToggleString(stringIndex)} className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${isActive ? 'bg-teal-600 text-white' : 'bg-gray-700 text-gray-400'}`} title={isActive ? 'Húr kikapcsolása' : 'Húr bekapcsolása'}>
                                            {stringInfo.note}
                                        </button>
                                    );
                                }
                                
                                if (!isActive) return null;

                                const noteMidiValue = stringInfo.midi + fret;
                                if (fretRange && fret > 0 && (fret < fretRange.min || fret > fretRange.max)) return null;
                                if (octaveRange && (noteMidiValue < octaveRange.min || noteMidiValue > octaveRange.max)) return null;
                                if (displayRange === 'manual' && manualFretRange && fret > 0 && (fret < manualFretRange.start || fret > manualFretRange.end)) return null;

                                if (visualizationType === 'Skálák') {
                                    const noteInSet = notesToDisplay.find(n => n.midi % 12 === noteMidiValue % 12);
                                    if (!noteInSet) return null;
                                    const noteName = noteInSet.name;
                                    const isPrimaryNote = showRootNoteHighlight && noteMidiValue % 12 === primaryNoteMidi;
                                    const isHighlightedChordNote = highlightedChordNotes.includes(noteMidiValue % 12);
                                    let noteClasses = 'bg-slate-300 text-gray-800 border-slate-400';
                                    if (isPrimaryNote) { noteClasses = 'bg-teal-400 text-gray-900 border-teal-200'; } else if (isHighlightedChordNote) { noteClasses = 'bg-yellow-400 text-gray-900 border-yellow-200'; }
                                    return (<button onClick={() => handlePlayNote(noteMidiValue)} className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-200 shadow-md border-2 ${noteClasses} hover:scale-110 active:scale-100`}>{noteName}</button>);
                                } else {
                                    if (!selectedChordShape) return null;
                                    const fretForString = selectedChordShape.frets[stringIndex];
                                    if (fret === 0) {
                                        if (fretForString === 'x') return <span className="text-red-400 text-2xl font-bold">×</span>;
                                        if (fretForString === 0) return <button onClick={() => handlePlayNote(stringInfo.midi)} className="w-5 h-5 border-2 border-gray-300 rounded-full hover:bg-gray-300/20"></button>;
                                        return null;
                                    }
                                    if (fretForString === fret) {
                                        const finger = selectedChordShape.fingers[stringIndex];
                                        return (<button onClick={() => handlePlayNote(noteMidiValue)} className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold bg-teal-400 text-gray-900 border-2 border-teal-200 shadow-md hover:scale-110 active:scale-100">{finger !== 0 && finger !== 'x' ? finger : ''}</button>);
                                    }
                                    return null;
                                }
                            })()}</div>);
                        })}</div></div>);
                        })}</div>
                    </div>
                </div>
            </div>
        );
    };

    const Select = ({ label, value, onChange, children, ...props }: { label: string, value: string, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void, children: React.ReactNode, [key: string]: any }) => (
        <div className="flex flex-col gap-2"><label className="text-sm font-medium text-gray-400">{label}</label><select value={value} onChange={onChange} className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-teal-500 focus:border-teal-500 transition" {...props}>{children}</select></div>
    );
    
    const VoicingSelector = () => {
        const selectedDiatonicChord = detailedDiatonicChords.find(c => c.id === highlightedChordId);
        let availableDegrees: number[] = [];
        let presets: Record<string, number[]> = {};

        if (selectedDiatonicChord) {
            if (selectedDiatonicChord.type === 'seventh') {
                availableDegrees = [1, 3, 5, 7];
                presets = { 'Hármas (1-3-5)': [1, 3, 5], 'Négyes (1-3-5-7)': [1, 3, 5, 7], 'Shell (1-3-7)': [1, 3, 7] };
            } else {
                availableDegrees = [1, 3, 5];
                presets = { 'Hármas (1-3-5)': [1, 3, 5] };
            }
        } else if (visualizationType === 'Skálák' && scaleInfo) {
            const degreeCount = scaleInfo.degreeFormula.split('-').length;
            availableDegrees = Array.from({ length: degreeCount }, (_, i) => i + 1);
            presets = { 'Hármas (1-3-5)': [1, 3, 5], 'Négyes (1-3-5-7)': [1, 3, 5, 7], 'Shell (1-3-7)': [1, 3, 7] };
        } else {
            return null;
        }

        return (
            <div className="md:col-span-3 lg:col-span-4 mt-4 p-4 bg-gray-900/40 rounded-lg border border-slate-700/50">
                <h4 className="text-lg font-semibold mb-3 text-teal-300">Felrakás (Voicing)</h4>
                <div className="flex flex-wrap gap-2 mb-3">
                    {availableDegrees.map(degree => (
                        <button key={degree} onClick={() => handleVoicingDegreeToggle(degree)} className={`w-10 h-10 font-bold rounded transition-colors ${selectedVoicingDegrees.includes(degree) ? 'bg-yellow-400 text-gray-900' : 'bg-gray-700 text-gray-200 hover:bg-gray-600'}`}>
                            {degree}
                        </button>
                    ))}
                </div>
                <div className="flex flex-wrap gap-2">
                    <button onClick={() => handleVoicingPresetClick([])} className="px-3 py-1 rounded-md text-sm font-semibold bg-gray-600 hover:bg-gray-500">Törlés</button>
                    {Object.entries(presets).map(([name, degrees]) => ( <button key={name} onClick={() => handleVoicingPresetClick(degrees)} className="px-3 py-1 rounded-md text-sm font-semibold bg-gray-600 hover:bg-gray-500">{name}</button>))}
                </div>
            </div>
        );
    };

    return (
        <Card title="Hangszeres Vizualizáció" icon="fa-solid fa-table-cells">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-400">Nézet</label>
                    <div className="flex bg-gray-700 rounded-lg border border-gray-600 p-1">
                        <button onClick={() => setView('Fogólap')} className={`w-1/2 py-1 rounded-md text-sm font-semibold transition ${view === 'Fogólap' ? 'bg-teal-500 text-white' : 'text-gray-300 hover:bg-gray-600'}`}>Fogólap</button>
                        <button onClick={() => setView('Zongora')} className={`w-1/2 py-1 rounded-md text-sm font-semibold transition ${view === 'Zongora' ? 'bg-teal-500 text-white' : 'text-gray-300 hover:bg-gray-600'}`}>Zongora</button>
                    </div>
                </div>
                <Select label="Alaphang" value={rootNote} onChange={e => setRootNote(e.target.value)}>{availableRootNotes.map(option => <option key={option} value={option}>{option}</option>)}</Select>
                {view === 'Fogólap' && <Select label="Hangszer" value={instrument} onChange={e => setInstrument(e.target.value as Instrument)}>{Object.keys(INSTRUMENT_TUNINGS_HU).map(inst => <option key={inst} value={inst}>{inst}</option>)}</Select>}
                <Select label="Típus" value={visualizationType} onChange={e => setVisualizationType(e.target.value as 'Skálák' | 'Akkordok')}><option value="Skálák">Skálák</option><option value="Akkordok">Akkordok</option></Select>
                <Select label={visualizationType === 'Skálák' ? 'Skála' : 'Akkord'} value={selectedItem} onChange={e => setSelectedItem(e.target.value)}>
                    {visualizationType === 'Akkordok' && view === 'Fogólap' && availableQualities.map(key => <option key={key} value={key}>{chordTypes[key] || key}</option>)}
                    {visualizationType === 'Akkordok' && view === 'Zongora' && Object.keys(CHORDS).map(key => <option key={key} value={key}>{key}</option>)}
                    {visualizationType === 'Skálák' && groupedScales && Object.entries(groupedScales).map(([category, scales]) => ( <optgroup label={category} key={category}>{scales.map(([name]) => <option key={name} value={name}>{name}</option>)}</optgroup> ))}
                </Select>
                 <Select label="Látható tartomány" value={displayRange} onChange={e => {
                    const newRange = e.target.value as DisplayRange;
                    if (newRange !== 'manual') {
                        setManualFretRange(null);
                        setFirstFretSelection(null);
                    }
                    setDisplayRange(newRange);
                 }}>
                    {view === 'Fogólap' ? (
                        <>
                            <option value="all">Teljes Fogólap</option>
                            <option value="one-octave">Egy Oktáv (Fekvés)</option>
                            <option value="position">Teljes Fekvés</option>
                            <option value="manual">Manuális Kijelölés</option>
                        </>
                    ) : (
                        <>
                            <option value="all">Teljes Zongora</option>
                            <option value="one-octave">Egy Oktáv</option>
                            <option value="two-octaves">Két Oktáv</option>
                        </>
                    )}
                </Select>
                <div className="flex flex-col gap-2"><label className="text-sm font-medium text-gray-400">Jelölésrendszer</label><button onClick={() => setUseHungarianNotation(prev => !prev)} className={`w-full border rounded-lg px-3 py-2 text-white focus:ring-teal-500 focus:border-teal-500 transition text-left font-semibold bg-gray-700 border-gray-600`}><i className="fa-solid fa-language mr-2"></i>{useHungarianNotation ? 'Magyar (H)' : 'Nemzetközi (B)'}</button></div>
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-400">Előjegyzés</label>
                    <button onClick={() => setUseSharpNotation(prev => !prev)} className={`w-full border rounded-lg px-3 py-2 text-white focus:ring-teal-500 focus:border-teal-500 transition text-left font-semibold bg-gray-700 border-gray-600`}>
                        <i className="fa-solid fa-music mr-2"></i>
                        {useSharpNotation ? 'Keresztes (♯)' : 'Bés (♭)'}
                    </button>
                </div>
                 <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-400">Alaphang Kiemelés</label>
                    <button onClick={() => setShowRootNoteHighlight(prev => !prev)} className={`w-full border rounded-lg px-3 py-2 text-white focus:ring-teal-500 focus:border-teal-500 transition text-left font-semibold ${showRootNoteHighlight ? 'bg-teal-600 border-teal-500' : 'bg-gray-700 border-gray-600'}`}>
                        <i className={`fa-regular ${showRootNoteHighlight ? 'fa-check-square' : 'fa-square'} mr-2`}></i>
                        {showRootNoteHighlight ? 'Bekapcsolva' : 'Kikapcsolva'}
                    </button>
                </div>
                {visualizationType === 'Skálák' && ( <div className="flex flex-col gap-2"><label className="text-sm font-medium text-gray-400">Rendezés</label><button onClick={() => setIsSortedByBrightness(prev => !prev)} className={`w-full border rounded-lg px-3 py-2 text-white focus:ring-teal-500 focus:border-teal-500 transition text-left font-semibold ${isSortedByBrightness ? 'bg-teal-600 border-teal-500' : 'bg-gray-700 border-gray-600'}`}><i className={`fa-regular ${isSortedByBrightness ? 'fa-check-square' : 'fa-square'} mr-2`}></i>Rendezés világostól sötétig</button></div> )}
                <VoicingSelector />
                
                {view === 'Fogólap' && displayRange === 'manual' && (
                    <div className="md:col-span-3 lg:col-span-4 mt-4 p-3 bg-gray-900/40 rounded-lg border border-slate-700/50 flex items-center justify-between gap-4">
                        <p className="text-sm text-gray-300">
                            <i className="fa-solid fa-hand-pointer mr-2"></i>
                            {firstFretSelection === null 
                                ? 'Kattints egy bund számára a kijelölés megkezdéséhez.' 
                                : `Jelöld ki a tartomány végét. Jelenlegi: ${firstFretSelection}. bund.`}
                        </p>
                        {manualFretRange && (
                            <button onClick={handleClearManualRange} className="px-3 py-1 rounded-md text-sm font-semibold bg-red-600 hover:bg-red-500 text-white flex-shrink-0">
                                Kijelölés Törlése
                            </button>
                        )}
                    </div>
                )}
            </div>
            {visualizationType === 'Akkordok' && view === 'Fogólap' && (<div className="mt-6"><div className="flex items-center justify-center gap-4"><button onClick={() => setVoicingIndex(p => (p - 1 + availableVoicings.length) % availableVoicings.length)} disabled={availableVoicings.length <= 1} className="px-4 py-2 bg-gray-700 rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed">Előző</button><span className="font-mono text-gray-400 text-sm">Fekvés: {availableVoicings.length > 0 ? `${voicingIndex + 1} / ${availableVoicings.length}` : 'N/A'}</span><button onClick={() => setVoicingIndex(p => (p + 1) % availableVoicings.length)} disabled={availableVoicings.length <= 1} className="px-4 py-2 bg-gray-700 rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed">Következő</button></div></div>)}
            {visualizationType === 'Skálák' && detailedDiatonicChords.length > 0 && (<div className="mt-6"><h4 className="text-lg font-semibold mb-2 text-teal-300">Skála Akkordjai (Négyeshangzatok)</h4><div className="flex flex-wrap gap-2 p-3 bg-gray-900/40 rounded-lg">{detailedDiatonicChords.map(chord => (<button key={chord.id} onClick={() => handleDiatonicChordClick(chord.id)} className={`px-3 py-1 rounded-md text-sm font-semibold transition-all duration-200 border-2 ${highlightedChordId === chord.id ? 'bg-yellow-400 text-gray-900 border-yellow-200' : 'bg-gray-700 text-gray-200 border-gray-600 hover:bg-gray-600'}`}>{chord.name}</button>))} {highlightedChordId && ( <button onClick={() => setHighlightedChordId(null)} className="text-gray-400 hover:text-white transition-colors text-xs p-2"><i className="fa-solid fa-times mr-1"></i> Törlés</button> )}</div></div>)}
            {((visualizationType === 'Skálák' && scaleInfo) || (visualizationType === 'Akkordok' && notesToDisplay.length > 0)) && (<div className="mt-4 text-center p-2 bg-gray-900/40 rounded-lg flex justify-center items-center gap-4">
                    {visualizationType === 'Skálák' && scaleInfo && <><span className="text-sm text-gray-400">{scaleInfo.shortName}: </span><span className="font-mono text-teal-300">{scaleInfo.degreeFormula}</span></>}
                    {visualizationType === 'Akkordok' && view === 'Fogólap' && selectedChordShape && <span className="font-semibold text-teal-300">{selectedChordShape.name}</span>}
                     {visualizationType === 'Akkordok' && view === 'Zongora' && <span className="font-semibold text-teal-300">{rootNote} {selectedItem}</span>}
                    <button onClick={handlePlaySequence} disabled={isSequencePlaying} className="w-8 h-8 flex-shrink-0 flex items-center justify-center bg-teal-600 hover:bg-teal-700 disabled:bg-gray-500 rounded-full text-white transition" aria-label={visualizationType === 'Skálák' ? 'Skála lejátszása' : 'Akkord lejátszása'}><i className={`fa-solid ${isSequencePlaying ? 'fa-spinner fa-spin' : 'fa-play'}`}></i></button>
                </div>)}
            {view === 'Fogólap' ? renderFretboard() : <PianoRoll 
                notesToDisplay={notesToDisplay}
                primaryNoteMidi={primaryNoteMidi}
                highlightedChordNotes={highlightedChordNotes}
                playNote={handlePlayNote}
                showRootNoteHighlight={showRootNoteHighlight}
                displayRange={displayRange}
                rootNoteMidiForRange={primaryNoteMidi}
            />}
        </Card>
    );
};

export default FretboardVisualizer;