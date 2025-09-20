import React, { useState, useCallback, useEffect, useRef } from 'react';
import useMetronome, { AccentLevel } from '../hooks/useMetronome';
import { useStopwatch } from '../hooks/useStopwatch';
import Card from './Card';

const getTempoMarking = (bpm: number): string => {
    if (bpm < 40) return 'Grave';
    if (bpm <= 60) return 'Largo';
    if (bpm <= 66) return 'Larghetto';
    if (bpm <= 76) return 'Adagio';
    if (bpm <= 108) return 'Andante';
    if (bpm <= 120) return 'Moderato';
    if (bpm <= 168) return 'Allegro';
    if (bpm <= 200) return 'Presto';
    return 'Prestissimo';
}

type NoteDivision = 'whole' | 'half' | 'dotted-half' | 'quarter' | 'dotted-quarter' | 'eighth' | 'dotted-eighth' | 'triplet' | 'sixteenth' | 'thirtysecond';

const noteDivisionFactors: Record<NoteDivision, number> = {
    'whole': 4,
    'dotted-half': 3,
    'half': 2,
    'dotted-quarter': 1.5,
    'quarter': 1,
    'dotted-eighth': 0.75,
    'eighth': 0.5,
    'triplet': 2 / 3,
    'sixteenth': 0.25,
    'thirtysecond': 0.125,
};

const PingPongVisualizer = ({ position, fb, delayMs }: { position: string; fb: number; delayMs: number }) => {
    const echoCount = Math.min(5, Math.floor(fb / 18));

    return (
        <div className="relative h-8 bg-gray-900/50 rounded-lg overflow-hidden my-2 border border-slate-700/50">
            <div 
                className="absolute w-2.5 h-2.5 bg-teal-300 rounded-full top-1/2 -translate-y-1/2 shadow-[0_0_8px_rgba(50,215,185,0.7)]"
                style={{ left: position, transition: `left ${delayMs / 1000}s ease-in-out` }}
            />
            {[...Array(echoCount)].map((_, i) => (
                <div 
                    key={i}
                    className="absolute w-2.5 h-2.5 bg-teal-300/70 rounded-full top-1/2 -translate-y-1/2"
                    style={{ 
                        left: position, 
                        opacity: Math.pow(fb / 100, i + 1) * 0.8,
                        transition: `left ${delayMs / 1000}s ease-in-out ${ (delayMs / 2000) * (i + 1)}s`
                    }}
                />
            ))}
        </div>
    );
};

const Metronome: React.FC = () => {
  const { isPlaying, bpm, setBpm, timeSignature, setTimeSignature, currentBeat, togglePlay, accentLevel, setAccentLevel, volume, setVolume, accentedBeat, setAccentedBeat } = useMetronome(120, 4);
  const [tapTimestamps, setTapTimestamps] = useState<number[]>([]);
  const { formattedTime, start: startStopwatch, pause: pauseStopwatch, reset: resetStopwatch } = useStopwatch();

  const [showDelay, setShowDelay] = useState(true);
  const [noteDivision, setNoteDivision] = useState<NoteDivision>('quarter');
  const [delayMs, setDelayMs] = useState(500);
  const [feedback, setFeedback] = useState(50);
  
  const [isManualDelayRunning, setIsManualDelayRunning] = useState(false);
  const [visualizerPosition, setVisualizerPosition] = useState('50%');
  const visualizerIntervalRef = useRef<number | null>(null);
  const visualizerTimeoutRef = useRef<number | null>(null);
  const nextVisualizerPositionRef = useRef<'10%' | '90%'>('90%');

  const calculateDelay = useCallback((currentBpm: number, division: NoteDivision): number => {
      if (currentBpm < 20 || currentBpm > 280) return 500;
      const quarterNoteTime = 60000 / currentBpm;
      return Math.round(quarterNoteTime * noteDivisionFactors[division]);
  }, []);
  
  useEffect(() => {
      setDelayMs(calculateDelay(bpm, noteDivision));
  }, [bpm, noteDivision, calculateDelay]);

  const stopVisualizerAnimation = useCallback(() => {
    if (visualizerIntervalRef.current) {
        clearInterval(visualizerIntervalRef.current);
        visualizerIntervalRef.current = null;
    }
    if (visualizerTimeoutRef.current) {
        clearTimeout(visualizerTimeoutRef.current);
        visualizerTimeoutRef.current = null;
    }
    setVisualizerPosition('50%');
    nextVisualizerPositionRef.current = '90%';
  }, []);

  const startManualVisualizerAnimation = useCallback(() => {
      stopVisualizerAnimation();
      visualizerTimeoutRef.current = window.setTimeout(() => {
          setVisualizerPosition(nextVisualizerPositionRef.current);
          nextVisualizerPositionRef.current = nextVisualizerPositionRef.current === '90%' ? '10%' : '90%';
          visualizerIntervalRef.current = window.setInterval(() => {
              setVisualizerPosition(nextVisualizerPositionRef.current);
              nextVisualizerPositionRef.current = nextVisualizerPositionRef.current === '90%' ? '10%' : '90%';
          }, delayMs);
      }, 10);
  }, [delayMs, stopVisualizerAnimation]);

  const handleManualDelayToggle = () => {
    if (isManualDelayRunning) {
        stopVisualizerAnimation();
    } else {
        startManualVisualizerAnimation();
    }
    setIsManualDelayRunning(p => !p);
  };
  
  useEffect(() => {
    if (!isPlaying) {
        if (!isManualDelayRunning) {
            stopVisualizerAnimation();
        }
        return;
    }

    if (isManualDelayRunning) {
        setIsManualDelayRunning(false);
    }
    stopVisualizerAnimation();

    let animationFrameId: number;
    const startTime = performance.now();
    let nextTickTime = startTime + 10;
    let tickCount = 0;

    const animationLoop = (currentTime: number) => {
        if (!isPlaying) return;

        if (currentTime >= nextTickTime) {
            const newPosition = (tickCount % 2 === 0) ? '90%' : '10%';
            setVisualizerPosition(newPosition);
            nextTickTime += delayMs;
            tickCount++;
        }
        animationFrameId = requestAnimationFrame(animationLoop);
    };

    animationFrameId = requestAnimationFrame(animationLoop);

    return () => {
        cancelAnimationFrame(animationFrameId);
        stopVisualizerAnimation();
    };
  }, [isPlaying, delayMs, isManualDelayRunning, stopVisualizerAnimation]);

  useEffect(() => {
    if (isPlaying) {
      startStopwatch();
    } else {
      pauseStopwatch();
    }
  }, [isPlaying, startStopwatch, pauseStopwatch]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement || event.target instanceof HTMLSelectElement) return;
      if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay]);

  const handleBpmChange = (newBpm: number) => {
    if (newBpm >= 20 && newBpm <= 280) {
      setBpm(newBpm);
    }
  };

  const handleTap = useCallback(() => {
    const now = Date.now();
    const newTimestamps = [...tapTimestamps, now].slice(-4);
    if (newTimestamps.length > 1) {
      const intervals = newTimestamps.slice(1).map((ts, i) => ts - newTimestamps[i]);
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      if (avgInterval > 0) handleBpmChange(Math.round(60000 / avgInterval));
    }
    setTapTimestamps(newTimestamps);
  }, [tapTimestamps]);
  
  const pendulumAnimationDuration = isPlaying ? (60 / bpm) * 2 : 0;
  const weightPosition = 80 - ((bpm - 40) / (240 - 40)) * 70;

  return (
    <Card title="Metronóm" icon="fa-solid fa-stopwatch">
        <style>
        {`
            @keyframes swing { 0% { transform: rotate(-35deg); } 50% { transform: rotate(35deg); } 100% { transform: rotate(-35deg); } }
            .pendulum-animate { animation: swing ${pendulumAnimationDuration}s ease-in-out infinite; }
        `}
        </style>

        <div className="relative flex flex-col items-center">
            <div className="w-full max-w-xs md:max-w-sm mb-8 bg-gray-900/50 rounded-lg border border-slate-700/50">
                <button onClick={() => setShowDelay(!showDelay)} className="w-full p-3 flex justify-between items-center font-semibold text-teal-300">
                    <span><i className="fa-solid fa-clock-rotate-left mr-2"></i>Delay Kalkulátor</span>
                    <i className={`fa-solid fa-chevron-down transform transition-transform duration-300 ${showDelay ? 'rotate-180' : ''}`}></i>
                </button>
                {showDelay && (
                    <div className="p-4 border-t border-slate-700/50">
                        <div className="grid grid-cols-2 gap-4 mb-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Hangjegy</label>
                                 <select value={noteDivision} onChange={e => setNoteDivision(e.target.value as NoteDivision)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm">
                                     <option value="whole">Egész</option> <option value="dotted-half">Pontozott Fél</option> <option value="half">Fél</option> <option value="dotted-quarter">Pontozott Negyed</option> <option value="quarter">Negyed</option> <option value="triplet">Triola (negyed)</option> <option value="dotted-eighth">Pontozott Nyolcad</option> <option value="eighth">Nyolcad</option> <option value="sixteenth">Tizenhatod</option>
                                 </select>
                            </div>
                            <div className="p-2 bg-gray-800 rounded-lg text-center flex flex-col justify-center">
                                <p className="text-xs text-gray-400">Delay Idő</p>
                                <p className="text-2xl font-bold font-mono text-teal-300">{delayMs} ms</p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <div className="flex-grow">
                                <PingPongVisualizer position={visualizerPosition} fb={feedback} delayMs={delayMs} />
                            </div>
                            {!isPlaying && (
                                <button
                                    onClick={handleManualDelayToggle}
                                    className={`w-10 h-10 flex-shrink-0 rounded-full text-white text-lg flex items-center justify-center transition-colors shadow-md ${isManualDelayRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-teal-600 hover:bg-teal-700'}`}
                                    aria-label={isManualDelayRunning ? "Delay vizualizáció leállítása" : "Delay vizualizáció indítása"}
                                >
                                    <i className={`fa-solid ${isManualDelayRunning ? 'fa-stop' : 'fa-play'}`}></i>
                                </button>
                            )}
                        </div>

                        <div className="mt-4">
                            <button onClick={handleTap} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105 duration-300">
                                <i className="fa-solid fa-hand-pointer mr-2"></i>Tap Tempo
                            </button>
                        </div>
                        
                        <div className="mt-4">
                            <label className="block text-xs font-medium text-gray-400 mb-1">Visszacsatolás (Vizuális)</label>
                            <input type="range" min="0" max="100" value={feedback} onChange={(e) => setFeedback(parseInt(e.target.value, 10))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
                        </div>
                    </div>
                )}
            </div>

            <div className="h-60 sm:h-72 w-full flex justify-center items-start mb-2 sm:mb-4 overflow-hidden">
                <div className={`relative w-2 h-full bg-gray-600 rounded-full origin-top ${isPlaying ? 'pendulum-animate' : ''}`} style={{ transform: 'rotate(0deg)' }}>
                    <div className="absolute left-1/2 -translate-x-1/2 w-10 h-6 bg-teal-400 rounded-md shadow-lg transition-all duration-200" style={{ top: `${weightPosition}%` }}></div>
                </div>
            </div>

            <div className="text-center -mt-16 sm:-mt-12 mb-6 z-10">
                <p className="text-6xl sm:text-7xl font-bold font-mono text-white">{bpm}</p>
                <p className="text-base sm:text-lg text-teal-300">{getTempoMarking(bpm)}</p>
                <div className="flex justify-center items-center gap-3 h-6 mt-2">
                    {Array.from({ length: timeSignature }).map((_, i) => {
                        const beat = i + 1;
                        const isActive = isPlaying && currentBeat === beat;
                        const isAccented = beat === accentedBeat;

                        return (
                            <button
                                key={i}
                                onClick={() => setAccentedBeat(beat)}
                                aria-label={`Hangsúly a(z) ${beat}. ütésre`}
                                className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-700/50 transition-colors"
                            >
                                {isAccented ? (
                                    <i className={`fa-solid fa-check text-xl transition-colors duration-100 ${isActive ? 'text-teal-400' : 'text-gray-600'}`}></i>
                                ) : (
                                    <div className={`w-3 h-3 rounded-full transition-colors duration-100 ${isActive ? 'bg-teal-400' : 'bg-gray-600'}`}></div>
                                )}
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center justify-center gap-2 mt-4">
                    <span className="text-sm font-medium text-gray-400">Hangsúly</span>
                    <button
                        onClick={() => setAccentLevel(accentLevel === 'Medium' ? 'None' : 'Medium')}
                        role="switch"
                        aria-checked={accentLevel === 'Medium'}
                        className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-teal-500 ${accentLevel === 'Medium' ? 'bg-teal-600' : 'bg-gray-700'}`}
                    >
                        <span
                            className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ${accentLevel === 'Medium' ? 'translate-x-6' : 'translate-x-1'}`}
                        />
                    </button>
                </div>
            </div>
            
            <div className="w-full max-w-sm flex items-center gap-4 mb-6">
                <button onClick={togglePlay} className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full text-white font-bold text-2xl sm:text-3xl flex items-center justify-center transition-all duration-300 shadow-lg flex-shrink-0 ${isPlaying ? 'bg-red-600 hover:bg-red-700' : 'bg-teal-600 hover:bg-teal-700'}`} aria-label={isPlaying ? 'Pause Metronome' : 'Start Metronome'}>
                    {isPlaying ? <i className="fa-solid fa-pause"></i> : <i className="fa-solid fa-play"></i>}
                </button>
                <div className="flex-grow">
                    <input type="range" min="40" max="240" value={bpm} onChange={(e) => handleBpmChange(parseInt(e.target.value, 10))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
                     <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>40</span>
                        <span>240</span>
                    </div>
                </div>
            </div>

            <div className="w-full max-w-md p-4 bg-gray-900/50 rounded-lg border border-slate-700/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-6">
                        <div className="text-center">
                            <p className="font-semibold text-gray-400 mb-2">Ütemmutató</p>
                            <div className="flex justify-center gap-2 flex-wrap">
                                {[2, 3, 4, 5, 6, 7, 8].map(ts => ( <button key={ts} onClick={() => setTimeSignature(ts)} className={`w-9 h-9 sm:w-10 sm:h-10 font-bold rounded ${timeSignature === ts ? 'bg-teal-500 text-white' : 'bg-gray-700 text-gray-300'}`}>{ts}</button>))}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="text-center">
                            <p className="font-semibold text-gray-400 mb-2">Hangerő</p>
                            <div className="w-full flex items-center gap-2 sm:gap-3 px-2">
                                <i className="fa-solid fa-volume-off text-gray-400"></i>
                                <input type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
                                <i className="fa-solid fa-volume-high text-gray-400"></i>
                            </div>
                        </div>
                        <div className="text-center">
                            <p className="font-semibold text-gray-400 mb-2">Stopper</p>
                            <div className="flex items-center justify-center gap-4">
                                <span className="text-2xl sm:text-3xl font-mono text-gray-300">{formattedTime}</span>
                                <button onClick={() => { resetStopwatch(); if (isPlaying) startStopwatch(); }} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg text-sm">Reset</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </Card>
  );
};

export default Metronome;