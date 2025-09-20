import { useState, useRef, useCallback, useEffect } from 'react';

export type AccentLevel = 'None' | 'Medium' | 'Loud';

const useMetronome = (initialBpm = 120, initialTimeSignature = 4) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(initialBpm);
  const [timeSignature, setTimeSignature] = useState(initialTimeSignature);
  const [currentBeat, setCurrentBeat] = useState(0); // 0 when stopped, 1-N when playing
  const [accentLevel, setAccentLevel] = useState<AccentLevel>('Medium');
  const [volume, setVolume] = useState(0.8); // Volume from 0.0 to 1.0
  const [accentedBeat, setAccentedBeat] = useState(1);

  const audioContextRef = useRef<AudioContext | null>(null);
  const nextNoteTimeRef = useRef(0.0);
  const beatNumberRef = useRef(1);
  const schedulerTimerRef = useRef<number | null>(null);
  const noteTimeoutRefs = useRef<number[]>([]);

  const previousBpmRef = useRef(bpm);
  const previousTimeSignatureRef = useRef(timeSignature);

  // Refs for state values that need to be accessed inside the audio scheduler callback
  const volumeRef = useRef(volume);
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  const accentLevelRef = useRef(accentLevel);
  useEffect(() => {
    accentLevelRef.current = accentLevel;
  }, [accentLevel]);

  const accentedBeatRef = useRef(accentedBeat);
  useEffect(() => {
    accentedBeatRef.current = accentedBeat;
  }, [accentedBeat]);

  useEffect(() => {
    if (accentedBeat > timeSignature) {
        setAccentedBeat(1);
    }
  }, [timeSignature, accentedBeat]);

  const scheduleNote = useCallback((beat: number, time: number) => {
    if (!audioContextRef.current) return;
    
    const osc = audioContextRef.current.createOscillator();
    const gain = audioContextRef.current.createGain();
    
    const isAccentedBeat = beat === accentedBeatRef.current;
    let freq = 2000; // High frequency for a sharp "tick"
    let volMultiplier = 0.8;

    if (isAccentedBeat) {
        switch (accentLevelRef.current) {
            case 'Medium':
                freq = 3000; // Higher pitch for medium accent
                volMultiplier = 1.0;
                break;
            case 'Loud':
                freq = 4000; // Highest pitch for loud accent
                volMultiplier = 1.2; // A bit louder
                break;
            case 'None':
            default:
                // No change for no accent
                break;
        }
    }
    
    const finalVolume = volMultiplier * volumeRef.current;

    // A sine wave is a clean basis for a click
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    
    // Very fast attack and decay to create the "click"
    gain.gain.setValueAtTime(finalVolume, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.02); // 20ms decay, very sharp

    osc.connect(gain);
    gain.connect(audioContextRef.current.destination);

    osc.start(time);
    osc.stop(time + 0.02);
  }, []); // Empty dependency array because we use refs for dynamic values

  const stop = useCallback(() => {
    if (!isPlaying) return;
    setIsPlaying(false);
    setCurrentBeat(0);
    beatNumberRef.current = 1;

    if (schedulerTimerRef.current) {
      window.clearTimeout(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
     noteTimeoutRefs.current.forEach(clearTimeout);
     noteTimeoutRefs.current = [];
  }, [isPlaying]);

  useEffect(() => {
      const hasChanged = previousBpmRef.current !== bpm || previousTimeSignatureRef.current !== timeSignature;
      if (hasChanged && isPlaying) {
          stop();
      }
      previousBpmRef.current = bpm;
      previousTimeSignatureRef.current = timeSignature;
  }, [bpm, timeSignature, isPlaying, stop]);

  const scheduler = useCallback(() => {
    if (!audioContextRef.current) return;
    
    while (nextNoteTimeRef.current < audioContextRef.current.currentTime + 0.1) {
      const beat = beatNumberRef.current;
      const time = nextNoteTimeRef.current;
      
      scheduleNote(beat, time);
      
      const timeUntilNote = (time - audioContextRef.current.currentTime) * 1000;
      const timeoutId = window.setTimeout(() => {
        setCurrentBeat(beat);
        noteTimeoutRefs.current = noteTimeoutRefs.current.filter(id => id !== timeoutId);
      }, timeUntilNote);
      noteTimeoutRefs.current.push(timeoutId);


      const secondsPerBeat = 60.0 / bpm;
      nextNoteTimeRef.current += secondsPerBeat;
      beatNumberRef.current = (beat % timeSignature) + 1;
    }
    schedulerTimerRef.current = window.setTimeout(scheduler, 25.0);
  }, [bpm, timeSignature, scheduleNote]);

  const start = useCallback(() => {
    if (isPlaying) return;

    const runScheduler = () => {
        if (!audioContextRef.current) return;
        setIsPlaying(true);
        beatNumberRef.current = 1;
        nextNoteTimeRef.current = audioContextRef.current.currentTime + 0.1;
        scheduler();
    };

    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const ac = audioContextRef.current;

    if (ac.state === 'suspended') {
      ac.resume().then(runScheduler);
    } else {
      runScheduler();
    }
  }, [isPlaying, scheduler]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      start();
    }
  }, [isPlaying, start, stop]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return { isPlaying, bpm, setBpm, timeSignature, setTimeSignature, currentBeat, togglePlay, accentLevel, setAccentLevel, volume, setVolume, accentedBeat, setAccentedBeat };
};

export default useMetronome;