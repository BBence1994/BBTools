import React, { useState, useMemo } from 'react';
import Card from './Card';
import { HANDPAN_SCALES } from '../constants';
import type { HandpanScale } from '../constants';
import { useNotePlayer } from '../hooks/useNotePlayer';

const noteToMidi: { [key: string]: number } = {
    'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4,
    'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9,
    'A#': 10, 'Bb': 10, 'B': 11, 'H': 11
};

const noteToFreq = (note: string): number => {
    const nameWithAccidental = note.slice(0, -1).replace('b', 'b').replace('#', '#');
    const name = nameWithAccidental.charAt(0).toUpperCase() + nameWithAccidental.slice(1);
    const octave = parseInt(note.slice(-1));
    const midi = noteToMidi[name] + (octave + 1) * 12;
    return 440 * Math.pow(2, (midi - 69) / 12);
};


const Handpan: React.FC = () => {
  const [selectedScale, setSelectedScale] = useState<HandpanScale>(HANDPAN_SCALES[0]);
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const { playNote } = useNotePlayer();

  const groupedScales = useMemo(() => {
      return HANDPAN_SCALES.reduce((acc, scale) => {
          const key = scale.key;
          if (!acc[key]) {
              acc[key] = [];
          }
          acc[key].push(scale);
          return acc;
      }, {} as Record<string, HandpanScale[]>);
  }, []);

  const handleNoteClick = (note: string) => {
      playNote({ frequency: noteToFreq(note), instrument: 'handpan' });
      setActiveNote(note);
      setTimeout(() => setActiveNote(null), 200);
  };
  
  const layoutNotes = useMemo(() => {
    if (!selectedScale) return [];
    
    // Create a mutable copy of the notes array
    const notes = [...selectedScale.notes];
    
    // The center note is always the first one
    const centerNote = notes.shift(); 
    if (!centerNote) return [];

    // Separate notes into evens and odds for zig-zag layout
    const evens = notes.filter((_, i) => i % 2 === 0); // 1st, 3rd, 5th... side notes
    const odds = notes.filter((_, i) => i % 2 !== 0);  // 2nd, 4th, 6th... side notes
    
    // The final layout order is center, then evens ascending, then odds descending
    const orderedSideNotes = [...evens, ...odds.reverse()];

    return [centerNote, ...orderedSideNotes];
  }, [selectedScale]);

  return (
    <Card title="Handpan" icon="fa-solid fa-compact-disc">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 space-y-4">
                <div>
                    <label htmlFor="scale-select" className="block text-sm font-medium text-gray-400 mb-1">Skála</label>
                    <select
                        id="scale-select"
                        value={selectedScale.name}
                        onChange={(e) => setSelectedScale(HANDPAN_SCALES.find(s => s.name === e.target.value) || HANDPAN_SCALES[0])}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-teal-500 focus:border-teal-500 transition"
                    >
                        {Object.entries(groupedScales).map(([key, scales]) => (
                            <optgroup label={`${key} hangnem`} key={key}>
                                {scales.map(scale => (
                                    <option key={scale.name} value={scale.name}>{scale.name}</option>
                                ))}
                            </optgroup>
                        ))}
                    </select>
                </div>
                {selectedScale && (
                    <div className="p-4 bg-gray-900/40 rounded-lg border border-slate-700/50 space-y-3">
                        <div>
                            <h4 className="font-bold text-teal-300">Leírás</h4>
                            <p className="text-sm text-gray-300">{selectedScale.description}</p>
                        </div>
                         <div>
                            <h4 className="font-bold text-teal-300">Hangulat</h4>
                            <p className="text-sm text-gray-300">{selectedScale.feel}</p>
                        </div>
                        <div>
                            <h4 className="font-bold text-teal-300">Eredet</h4>
                            <p className="text-sm text-gray-300">{selectedScale.origin}</p>
                        </div>
                    </div>
                )}
            </div>

            <div className="md:col-span-2 flex items-center justify-center min-h-[400px]">
                <div className="relative w-[350px] h-[350px] sm:w-[400px] sm:h-[400px]">
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full shadow-2xl border-4 border-slate-600"></div>
                    {layoutNotes.map((note, index) => {
                        const isCenter = index === 0;
                        const sideNoteIndex = index - 1;
                        const totalSideNotes = layoutNotes.length - 1;
                        
                        // Calculate position
                        const angle = isCenter ? 0 : (sideNoteIndex / totalSideNotes) * 2 * Math.PI - Math.PI / 2;
                        const radius = isCenter ? 0 : 130;
                        const x = isCenter ? 175 : 175 + radius * Math.cos(angle);
                        const y = isCenter ? 175 : 175 + radius * Math.sin(angle);
                        
                        const size = isCenter ? 100 : 70;
                        
                        return (
                            <button
                                key={note}
                                onClick={() => handleNoteClick(note)}
                                className="absolute rounded-full flex items-center justify-center transition-all duration-150"
                                style={{
                                    width: `${size}px`,
                                    height: `${size}px`,
                                    left: `${x - size / 2}px`,
                                    top: `${y - size / 2}px`,
                                    transform: activeNote === note ? 'scale(1.05)' : 'scale(1)'
                                }}
                            >
                                <div className={`w-full h-full rounded-full transition-colors duration-150 ${activeNote === note ? 'bg-teal-400/30' : 'bg-transparent'}`}>
                                    <div className="w-full h-full bg-slate-900/40 rounded-full" style={{ clipPath: 'ellipse(35% 35% at 50% 50%)' }}></div>
                                </div>
                                <span className="absolute text-white font-semibold text-lg">{note.slice(0, -1)}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    </Card>
  );
};

export default Handpan;