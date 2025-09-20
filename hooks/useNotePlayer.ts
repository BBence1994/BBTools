import { useRef, useCallback } from 'react';

/**
 * A custom hook for playing musical notes using the Web Audio API.
 * Encapsulates AudioContext creation and provides simple functions to play single notes or sequences.
 */

export interface PlayNoteOptions {
    frequency: number;
    duration?: number;
    instrument?: 'sine' | 'piano' | 'guitar' | 'handpan';
    volume?: number;
}

export const useNotePlayer = () => {
    const audioContextRef = useRef<AudioContext | null>(null);

    /**
     * Ensures the AudioContext is initialized and resumed.
     */
    const initAudioContext = useCallback(() => {
        if (typeof window === 'undefined') return null;
        if (!audioContextRef.current) {
            try {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            } catch (e) {
                console.error("Web Audio API is not supported in this browser");
                return null;
            }
        }
        
        const ac = audioContextRef.current;
        if (ac.state === 'suspended') {
            ac.resume();
        }
        return ac;
    }, []);

    /**
     * Plays a single note with a given frequency, duration, and instrument timbre.
     */
    const playNote = useCallback((options: PlayNoteOptions) => {
        const { frequency, duration = 1.5, instrument = 'sine', volume = 0.5 } = options;
        const ac = initAudioContext();
        if (!ac) return;

        const now = ac.currentTime;
        const mainGain = ac.createGain();
        mainGain.connect(ac.destination);
        const stopTime = now + duration + 1; // Add a tail to allow for decay

        switch (instrument) {
            case 'handpan':
                mainGain.gain.setValueAtTime(0, now);
                mainGain.gain.linearRampToValueAtTime(volume * 1.2, now + 0.01);
                mainGain.gain.exponentialRampToValueAtTime(volume * 0.1, now + 2);
                mainGain.gain.linearRampToValueAtTime(0, now + 5);

                const osc1 = ac.createOscillator(); osc1.type = 'sine'; osc1.frequency.setValueAtTime(frequency, now);
                const osc2 = ac.createOscillator(); osc2.type = 'triangle'; osc2.frequency.setValueAtTime(frequency * 2, now);
                const osc3 = ac.createOscillator(); osc3.type = 'sine'; osc3.frequency.setValueAtTime(frequency * 3, now);

                const gain1 = ac.createGain(); gain1.gain.setValueAtTime(0.6, now);
                const gain2 = ac.createGain(); gain2.gain.setValueAtTime(0.3, now);
                const gain3 = ac.createGain(); gain3.gain.setValueAtTime(0.1, now);

                osc1.connect(gain1).connect(mainGain);
                osc2.connect(gain2).connect(mainGain);
                osc3.connect(gain3).connect(mainGain);
                
                osc1.start(now); osc2.start(now); osc3.start(now);
                osc1.stop(now + 5); osc2.stop(now + 5); osc3.stop(now + 5);
                break;

            case 'piano':
                // Richer piano sound using additive synthesis and a more complex envelope
                mainGain.gain.setValueAtTime(0, now);
                mainGain.gain.linearRampToValueAtTime(volume, now + 0.01); // Fast attack
                mainGain.gain.setTargetAtTime(volume * 0.6, now + 0.015, 0.1); // Initial "hammer" decay
                mainGain.gain.setTargetAtTime(0.0001, now + 0.15, duration * 0.5); // Slower sustain decay

                // Harmonics for a more piano-like timbre
                const p_oscs = [
                    { freqMult: 1, gain: 0.6, type: 'sine' },
                    { freqMult: 2, gain: 0.2, type: 'triangle' },
                    { freqMult: 3, gain: 0.1, type: 'sine' },
                    { freqMult: 4, gain: 0.05, type: 'sine' },
                ];
                
                p_oscs.forEach(o => {
                    const osc = ac.createOscillator();
                    osc.type = o.type as OscillatorType;
                    osc.frequency.setValueAtTime(frequency * o.freqMult, now);
                    const g = ac.createGain();
                    g.gain.setValueAtTime(o.gain, now);
                    osc.connect(g).connect(mainGain);
                    osc.start(now);
                    osc.stop(stopTime);
                });
                break;
            
            case 'guitar':
                // Plucked string sound
                mainGain.gain.setValueAtTime(0, now);
                mainGain.gain.linearRampToValueAtTime(volume, now + 0.02); // Quick attack
                mainGain.gain.exponentialRampToValueAtTime(volume * 0.1, now + 0.8);
                mainGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

                // A mix of triangle and sine for a richer tone
                const g_osc1 = ac.createOscillator(); g_osc1.type = 'triangle'; g_osc1.frequency.setValueAtTime(frequency, now);
                const g_osc2 = ac.createOscillator(); g_osc2.type = 'sine'; g_osc2.frequency.setValueAtTime(frequency * 2, now);

                const g_gain1 = ac.createGain(); g_gain1.gain.setValueAtTime(0.7, now);
                const g_gain2 = ac.createGain(); g_gain2.gain.setValueAtTime(0.3, now);

                g_osc1.connect(g_gain1).connect(mainGain);
                g_osc2.connect(g_gain2).connect(mainGain);

                g_osc1.start(now); g_osc2.start(now);
                g_osc1.stop(stopTime); g_osc2.stop(stopTime);
                break;

            case 'sine':
            default:
                mainGain.gain.setValueAtTime(0, now);
                mainGain.gain.linearRampToValueAtTime(volume, now + 0.01);
                mainGain.gain.exponentialRampToValueAtTime(0.0001, now + (duration * 0.8));

                const s_osc = ac.createOscillator();
                s_osc.type = 'sine';
                s_osc.frequency.setValueAtTime(frequency, now);
                s_osc.connect(mainGain);
                
                s_osc.start(now);
                s_osc.stop(now + duration);
                break;
        }
    }, [initAudioContext]);
    
    /**
     * Plays a sequence of notes, either as an arpeggio or a chord.
     */
    const playNotes = useCallback((
        frequencies: number[], 
        mode: 'arpeggio' | 'chord' = 'arpeggio', 
        noteDuration: number = 300,
        instrument: PlayNoteOptions['instrument'] = 'piano'
    ): Promise<void> => {
        return new Promise(resolve => {
            const ac = initAudioContext();
            if (!ac || frequencies.length === 0) {
                resolve();
                return;
            }

            if (mode === 'chord') {
                frequencies.forEach(freq => playNote({ frequency: freq, duration: (noteDuration / 1000) * 2.5, instrument }));
                setTimeout(resolve, noteDuration * 2.5);
            } else {
                frequencies.forEach((freq, index) => {
                    setTimeout(() => {
                        playNote({ frequency: freq, duration: (noteDuration / 1000) * 1.5, instrument });
                        if (index === frequencies.length - 1) {
                            setTimeout(resolve, noteDuration);
                        }
                    }, index * noteDuration);
                });
            }
        });
    }, [initAudioContext, playNote]);


    return { playNote, playNotes };
};
