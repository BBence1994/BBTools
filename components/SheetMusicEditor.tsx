import React, { useEffect, useRef, useState, useCallback } from 'react';
import Card from './Card';

// TypeScript declaration for the alphaTab library loaded from a script tag.
declare const alphaTab: any;

const defaultTex = `\\title "C-Dúr Skála"
\\tempo 120
.
c d e f g a b c'
`;

const SheetMusicEditor: React.FC = () => {
    const alphaTabRef = useRef<any>(null); // To hold the alphaTab API instance
    const editorContainerRef = useRef<HTMLDivElement>(null);
    const [texInput, setTexInput] = useState(defaultTex);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isReady, setIsReady] = useState(false); // New state to track if alphaTab is ready
    const [error, setError] = useState<string | null>(null);

    const handleRenderScore = useCallback(() => {
        if (alphaTabRef.current && isReady) {
            try {
                alphaTabRef.current.tex(texInput);
                setError(null);
            } catch (e) {
                console.error("AlphaTab rendering failed:", e);
                setError("Hiba a kotta feldolgozása közben. Ellenőrizd a kódot.");
            }
        }
    }, [texInput, isReady]);

    useEffect(() => {
        // Initialize alphaTab
        if (editorContainerRef.current && !alphaTabRef.current) {
            try {
                const settings = {
                    core: {
                        fontDirectory: 'https://cdn.jsdelivr.net/npm/@coderline/alphatab@1.6.3/dist/font/'
                    },
                    player: {
                        enablePlayer: true,
                        soundFont: 'https://cdn.jsdelivr.net/npm/@coderline/alphatab@1.6.3/soundfonts/sgex.sf2',
                        scrollElement: editorContainerRef.current,
                    },
                };
                alphaTabRef.current = new alphaTab.AlphaTabApi(editorContainerRef.current, settings);

                // FIX: Wait for the player to be fully ready before rendering.
                // This is crucial as it ensures soundfonts and fonts are loaded.
                alphaTabRef.current.player.ready.on(() => {
                    try {
                        alphaTabRef.current.tex(defaultTex);
                        setIsReady(true);
                    } catch (e) {
                         console.error("AlphaTab initial rendering failed:", e);
                         setError("Hiba a kotta kezdeti betöltésekor.");
                    }
                });
                
                alphaTabRef.current.player.playerStateChanged.on((e: any) => {
                    setIsPlaying(e.state === 1); // 1 means playing
                });
                
            } catch (e) {
                console.error("AlphaTab initialization failed:", e);
                setError("A kotta megjelenítő betöltése sikertelen volt.");
            }
        }

        // Cleanup on unmount
        return () => {
            if (alphaTabRef.current) {
                alphaTabRef.current.destroy();
                alphaTabRef.current = null;
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run only once on mount

    const handlePlayPause = () => {
        if (alphaTabRef.current && isReady) {
            alphaTabRef.current.player.playPause();
        }
    };

    const handleStop = () => {
        if (alphaTabRef.current && isReady) {
            alphaTabRef.current.player.stop();
        }
    };

    return (
        <Card title="Kotta Szerkesztő" icon="fa-solid fa-file-signature">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                    <h3 className="text-lg font-semibold mb-2 text-teal-300">AlphaTex Kód</h3>
                    <textarea
                        value={texInput}
                        onChange={(e) => setTexInput(e.target.value)}
                        className="w-full h-80 bg-gray-900/50 border border-gray-700 rounded-lg p-3 font-mono text-sm text-gray-200 focus:ring-teal-500 focus:border-teal-500 transition"
                        placeholder="Írd ide az AlphaTex kódot..."
                    />
                     <button
                        onClick={handleRenderScore}
                        disabled={!isReady}
                        className="w-full mt-4 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105 disabled:bg-gray-500 disabled:cursor-not-allowed"
                    >
                        {isReady ? 'Kotta Megjelenítése' : 'Betöltés...'}
                    </button>
                </div>
                <div>
                    <h3 className="text-lg font-semibold mb-2 text-teal-300">Kotta Előnézet</h3>
                     <div className="flex items-center justify-center gap-3 mb-4 p-2 bg-gray-900/50 rounded-lg">
                        <button onClick={handlePlayPause} disabled={!isReady} className="w-12 h-12 text-xl bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center transition-colors disabled:opacity-50">
                            <i className={`fa-solid ${isPlaying ? 'fa-pause' : 'fa-play'}`}></i>
                        </button>
                        <button onClick={handleStop} disabled={!isReady} className="w-12 h-12 text-xl bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center transition-colors disabled:opacity-50">
                             <i className="fa-solid fa-stop"></i>
                        </button>
                    </div>

                    {error ? (
                         <div className="h-80 flex items-center justify-center bg-gray-900/50 border border-red-500/50 rounded-lg p-4">
                            <p className="text-center text-red-400">{error}</p>
                         </div>
                    ) : (
                        <div
                            ref={editorContainerRef}
                            className="at-viewport h-80 border border-gray-700 rounded-lg bg-white overflow-y-auto"
                        >
                            {!isReady && <div className="flex items-center justify-center h-full text-gray-500">Betöltés...</div>}
                            {/* alphaTab renders here */}
                        </div>
                    )}
                </div>
            </div>
        </Card>
    );
};

export default SheetMusicEditor;