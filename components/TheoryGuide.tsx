import React, { useState, useMemo } from 'react';
import Card from './Card';
import CircleOfFifths from './CircleOfFifths';
import { SCALES, CHORDS } from '../constants';

const AccordionSection: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="border border-slate-700/50 rounded-lg overflow-hidden">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full p-4 bg-slate-800 hover:bg-slate-700/50 flex justify-between items-center transition-colors"
            >
                <h3 className="text-lg font-semibold text-teal-300">{title}</h3>
                <i className={`fa-solid fa-chevron-down transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}></i>
            </button>
            <div className={`transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[5000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="p-4 bg-slate-900/30 text-gray-300 leading-relaxed">
                    {children}
                </div>
            </div>
        </div>
    );
};

const TheoryTable: React.FC<{ headers: string[], data: (string | React.ReactNode)[][] }> = ({ headers, data }) => (
    <div className="overflow-x-auto rounded-lg border border-slate-700/50 my-4">
        <table className="min-w-full divide-y divide-slate-700">
            <thead className="bg-slate-800">
                <tr>
                    {headers.map(header => <th key={header} className="px-4 py-3 text-left text-xs font-medium text-teal-300 uppercase tracking-wider">{header}</th>)}
                </tr>
            </thead>
            <tbody className="bg-slate-800/50 divide-y divide-slate-700/50">
                {data.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-700/30">
                        {row.map((cell, j) => <td key={j} className={`px-4 py-3 text-sm whitespace-nowrap align-middle`}>{cell}</td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

const NoteIcon: React.FC<{ type: string }> = ({ type }) => {
    const commonSVGProps = {
        width: "28",
        height: "32",
        viewBox: "0 0 28 32",
        className: "inline-block fill-current text-gray-300"
    };
    const commonStem = <line x1="15" y1="27" x2="15" y2="5" stroke="currentColor" strokeWidth="1.5" />;
    const quarterNoteHead = <ellipse cx="10" cy="27" rx="5" ry="3.5" />;
    const emptyNoteHead = <ellipse cx="10" cy="27" rx="5" ry="3.5" stroke="currentColor" strokeWidth="1.5" fill="none" />;

    switch (type) {
        case 'whole':
            return <svg {...commonSVGProps} viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="7" ry="4.5" stroke="currentColor" strokeWidth="1.5" fill="none" /></svg>;
        case 'half':
            return <svg {...commonSVGProps}>{emptyNoteHead}{commonStem}</svg>;
        case 'quarter':
            return <svg {...commonSVGProps}>{quarterNoteHead}{commonStem}</svg>;
        case 'eighth':
            return (
                <svg {...commonSVGProps}>
                    {quarterNoteHead}{commonStem}
                    <path d="M15 5 C 19 6, 21 9, 20 12" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
            );
        case 'sixteenth':
            return (
                <svg {...commonSVGProps}>
                    {quarterNoteHead}{commonStem}
                    <path d="M15 5 C 19 6, 21 9, 20 12" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    <path d="M15 9 C 19 10, 21 13, 20 16" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
            );
        case 'whole_rest':
            return <svg {...commonSVGProps} viewBox="0 0 24 24"><rect x="6" y="8" width="12" height="4" /></svg>;
        case 'half_rest':
            return <svg {...commonSVGProps} viewBox="0 0 24 24"><rect x="6" y="12" width="12" height="4" /></svg>;
        case 'quarter_rest':
            return <svg {...commonSVGProps} stroke="currentColor" strokeWidth="2" fill="none"><path d="M10 6 C 14 8, 6 10, 10 12 S 6 14, 10 16 C 8 18, 12 20, 10 22" strokeLinecap="round" /></svg>;
        case 'eighth_rest':
            return <svg {...commonSVGProps} stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="10" r="3" fill="currentColor" /><line x1="12" y1="13" x2="8" y2="20" strokeLinecap="round" /></svg>;
        case 'sixteenth_rest':
             return <svg {...commonSVGProps} stroke="currentColor" strokeWidth="2" fill="none"><circle cx="13" cy="8" r="3" fill="currentColor" /><circle cx="11" cy="14" r="3" fill="currentColor" /><line x1="12" y1="11" x2="8" y2="22" strokeLinecap="round" /></svg>;
        default:
            return null;
    }
};

const getSeventhChordForScale = (intervals: number[]): string => {
    if (intervals.length < 7) return '-';

    const thirdInterval = intervals[2];
    const fifthInterval = intervals[4];
    const seventhInterval = intervals[6];

    if (thirdInterval === 4 && fifthInterval === 7 && seventhInterval === 11) return 'maj7';
    if (thirdInterval === 3 && fifthInterval === 7 && seventhInterval === 10) return 'm7';
    if (thirdInterval === 4 && fifthInterval === 7 && seventhInterval === 10) return '7';
    if (thirdInterval === 3 && fifthInterval === 6 && seventhInterval === 10) return 'm7♭5';
    if (thirdInterval === 3 && fifthInterval === 6 && seventhInterval === 9) return 'dim7';
    if (thirdInterval === 3 && fifthInterval === 7 && seventhInterval === 11) return 'm(maj7)';
    if (thirdInterval === 4 && fifthInterval === 8 && seventhInterval === 11) return 'maj7#5';
    if (thirdInterval === 4 && fifthInterval === 8 && seventhInterval === 10) return '7#5';
    
    return 'N/A';
};

const getChordFormulaFromScale = (degreeFormula: string): string => {
    const degrees = degreeFormula.split('-');
    if (degrees.length < 7) {
        return ''; // Return empty string if not a 7-note scale
    }
    // Grabs the 1st, 3rd, 5th, and 7th degrees
    return `${degrees[0]}-${degrees[2]}-${degrees[4]}-${degrees[6]}`;
};

const TheoryGuide: React.FC = () => {
    const [isSortedByBrightness, setIsSortedByBrightness] = useState(false);
    
    const groupedScales = useMemo(() => {
        const categoryOrder = ['Dúr móduszai', 'Dallamos moll móduszai', 'Összhangzatos moll móduszai', 'Egyéb'];
        
        const grouped = Object.entries(SCALES).reduce((acc, [name, data]) => {
            const category = data.category || 'Egyéb';
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push({ name, ...data });
            return acc;
        }, {} as Record<string, (typeof SCALES[string] & {name: string})[]>);

        for (const category in grouped) {
             if (isSortedByBrightness) {
                grouped[category].sort((a, b) => (b.brightness ?? 0) - (a.brightness ?? 0));
            } else {
                grouped[category].sort((a, b) => (a.modeOrder ?? 99) - (b.modeOrder ?? 99));
            }
        }

        return Object.fromEntries(
            Object.entries(grouped).sort(([catA], [catB]) => {
                const indexA = categoryOrder.indexOf(catA);
                const indexB = categoryOrder.indexOf(catB);
                if (indexA === -1) return 1;
                if (indexB === -1) return -1;
                return indexA - indexB;
            })
        );
    }, [isSortedByBrightness]);

    const triads = Object.entries(CHORDS).filter(([_, data]) => data.intervals.length === 3);
    const seventhChords = Object.entries(CHORDS).filter(([_, data]) => data.intervals.length === 4);
    
    return (
        <Card title="Zeneelméleti Útmutató" icon="fa-solid fa-book-open">
            <div className="space-y-4">
                <div className="p-4 bg-slate-900/30 text-gray-300 leading-relaxed rounded-lg border border-slate-700/50">
                    <p>A nyugati zene alapvető építőelemei a különböző skálák és az azokból képzett akkordok. Fedezd fel az egyes típusokat és azok jellemzőit az alábbi interaktív útmutatóban.</p>
                    <div className="mt-4 p-3 bg-slate-800/50 rounded-lg">
                        <h4 className="font-semibold text-teal-400">Magyar hangnevek sajátosságai</h4>
                        <p className="text-sm">A magyar zenei rendszerben a H hang jelöli azt, amit más rendszerekben B-nek neveznek, míg a B (leszállított H) hang jelöli azt, amit más rendszerekben B♭ néven ismernek.</p>
                    </div>
                </div>

                <AccordionSection title="Hangközök">
                    <p>A hangköz a két zenei hang közötti magasságbeli távolság. A hangközöket a bennük lévő félhangok száma alapján mérjük. Minden hangköznek van egy száma (szekund, terc stb.) és egy minősége (tiszta, nagy, kis, bővített, szűkített).</p>
                    <TheoryTable 
                        headers={['Név', 'Rövidítés', 'Félhangok száma', 'Példa (C-től)']} 
                        data={[
                            ['Tiszta Prím', 'P1', 0, 'C – C'],
                            ['Kis Szekund', 'm2', 1, 'C – D♭'],
                            ['Nagy Szekund', 'M2', 2, 'C – D'],
                            ['Kis Terc', 'm3', 3, 'C – E♭'],
                            ['Nagy Terc', 'M3', 4, 'C – E'],
                            ['Tiszta Kvárt', 'P4', 5, 'C – F'],
                            ['Bővített Kvárt / Szűkített Kvint', 'A4 / d5', 6, 'C – F♯'],
                            ['Tiszta Kvint', 'P5', 7, 'C – G'],
                            ['Kis Szext', 'm6', 8, 'C – A♭'],
                            ['Nagy Szext', 'M6', 9, 'C – A'],
                            ['Kis Szeptim', 'm7', 10, 'C – B♭'],
                            ['Nagy Szeptim', 'M7', 11, 'C – H'],
                            ['Tiszta Oktáv', 'P8', 12, 'C – C (magasabb)'],
                        ]} 
                    />
                </AccordionSection>

                <AccordionSection title="Ritmusok és Időtartamok">
                    <p>A ritmus a zene időbeli dimenziója. A különböző hangjegyek és szünetek határozzák meg, hogy egy hang meddig szóljon, vagy meddig legyen csend.</p>
                    <h4 className="font-bold text-lg text-teal-400 mt-4 mb-2">Alapvető Hangjegyértékek</h4>
                    <TheoryTable 
                        headers={['Hangjegy', 'Név', 'Ütés (4/4-ben)', 'Szünet jele']} 
                        data={[
                            [<NoteIcon type="whole" />, 'Egész hang', '4 ütés', <NoteIcon type="whole_rest" />],
                            [<NoteIcon type="half" />, 'Fél hang', '2 ütés', <NoteIcon type="half_rest" />],
                            [<NoteIcon type="quarter" />, 'Negyed hang', '1 ütés', <NoteIcon type="quarter_rest" />],
                            [<NoteIcon type="eighth" />, 'Nyolcad hang', '1/2 ütés', <NoteIcon type="eighth_rest" />],
                            [<NoteIcon type="sixteenth" />, 'Tizenhatod hang', '1/4 ütés', <NoteIcon type="sixteenth_rest" />],
                        ]} 
                    />
                    <h4 className="font-bold text-lg text-teal-400 mt-4 mb-2">Pontozott Hangjegyek</h4>
                    <p>Ha egy hangjegy után pont áll, az az eredeti értékét a felével hosszabbítja meg. Például egy pontozott negyed hangjegy értéke 1 + 1/2 = 1.5 ütés.</p>
                    <h4 className="font-bold text-lg text-teal-400 mt-4 mb-2">Ütemmutató</h4>
                    <p>Az ütemmutató (pl. 4/4) megadja, hogy egy ütemen belül hány és milyen értékű hangjegy van. A felső szám a hangjegyek számát, az alsó a hangjegy értékét (pl. 4 = negyed) jelöli.</p>
                </AccordionSection>
                
                <AccordionSection title="Hármas- és Négyeshangzatok">
                    <h4 className="font-bold text-lg text-teal-400 mb-2">Hármashangzatok</h4>
                     <p>A hármashangzatok három hangból álló akkordok, amelyek a skála különböző fokain épülnek.</p>
                     <ul className="list-disc list-inside space-y-1 mt-2">
                        {triads.map(([name, data]) => (
                             <li key={name}><b>{name.replace(' hármas', '')}:</b> <span className="font-mono">{data.formula}</span></li>
                        ))}
                    </ul>
                     <h4 className="font-bold text-lg text-teal-400 mt-4 mb-2">Négyeshangzatok</h4>
                    <p>A négyeshangzatok négy hangból állnak, és gazdagabb harmóniát biztosítanak.</p>
                    <ul className="list-disc list-inside space-y-1 mt-2">
                         {seventhChords.map(([name, data]) => (
                            <li key={name}><b>{name.replace(' szeptim', '').replace(' (7)', ' 7').replace(' (maj7)', 'maj7').replace(' (m7)', 'm7').replace(' (m7♭5)', 'm7♭5').replace(' (dim7)', 'dim7')}:</b> <span className="font-mono">{data.formula}</span></li>
                        ))}
                    </ul>
                     <h4 className="font-bold text-lg text-teal-400 mt-6 mb-2">Akkordok a Dúr Skálában</h4>
                     <TheoryTable headers={['Fok', 'Hármashangzat', 'Négyeshangzat', 'Funkció']} data={[
                        ['I', 'Dúr (I)', 'maj7', 'Tonika'],
                        ['II', 'Moll (ii)', 'm7', 'Szubdomináns'],
                        ['III', 'Moll (iii)', 'm7', 'Tonika/Domináns'],
                        ['IV', 'Dúr (IV)', 'maj7', 'Szubdomináns'],
                        ['V', 'Dúr (V)', '7', 'Domináns'],
                        ['VI', 'Moll (vi)', 'm7', 'Tonika/Szubdomináns'],
                        ['VII', 'Szűkített (vii°)', 'm7♭5', 'Domináns'],
                    ]} />
                </AccordionSection>

                <AccordionSection title="Hangnemek és Előjegyzések">
                    <p className="text-center mb-4">A kvintkör a zeneelmélet egyik legfontosabb vizuális eszköze, amely megmutatja a 12 hangnem közötti kapcsolatot.</p>
                    <CircleOfFifths />
                    <h4 className="font-bold text-lg text-teal-400 mt-6 mb-2">Dúr hangnemek</h4>
                    <p>A C-dúr hangnemnek nincs előjegyzése, ez a kiindulópont.</p>
                     <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <h5 className="font-semibold text-center mb-2">Keresztes (♯) hangnemek</h5>
                            <TheoryTable headers={['Hangnem', 'Előjegyzés']} data={[
                                ['G-dúr', '1♯ (F♯)'], ['D-dúr', '2♯ (F♯, C♯)'], ['A-dúr', '3♯ (F♯, C♯, G♯)'], ['E-dúr', '4♯ (F♯, C♯, G♯, D♯)'], ['H-dúr', '5♯ (F♯, C♯, G♯, D♯, A♯)'], ['F♯-dúr', '6♯ (F♯, C♯, G♯, D♯, A♯, E♯)'], ['C♯-dúr', '7♯ (F♯, C♯, G♯, D♯, A♯, E♯, H♯)'],
                            ]} />
                        </div>
                        <div>
                             <h5 className="font-semibold text-center mb-2">Bés (♭) hangnemek</h5>
                             <TheoryTable headers={['Hangnem', 'Előjegyzés']} data={[
                                ['F-dúr', '1♭ (B♭)'], ['B♭-dúr', '2♭ (B♭, E♭)'], ['E♭-dúr', '3♭ (B♭, E♭, A♭)'], ['A♭-dúr', '4♭ (B♭, E♭, A♭, D♭)'], ['D♭-dúr', '5♭ (B♭, E♭, A♭, D♭, G♭)'], ['G♭-dúr', '6♭ (B♭, E♭, A♭, D♭, G♭, C♭)'], ['C♭-dúr', '7♭ (B♭, E♭, A♭, D♭, G♭, C♭, F♭)'],
                            ]} />
                        </div>
                    </div>
                     <h4 className="font-bold text-lg text-teal-400 mt-6 mb-2">Moll hangnemek</h4>
                     <p>Az a-moll hangnemnek nincs előjegyzése, ez a C-dúr párhuzamos mollja.</p>
                     <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <h5 className="font-semibold text-center mb-2">Keresztes (♯) hangnemek</h5>
                            <TheoryTable headers={['Hangnem', 'Előjegyzés']} data={[
                               ['e-moll', '1♯'], ['h-moll', '2♯'], ['f♯-moll', '3♯'], ['c♯-moll', '4♯'], ['g♯-moll', '5♯'], ['d♯-moll', '6♯'], ['a♯-moll', '7♯'],
                            ]} />
                        </div>
                        <div>
                             <h5 className="font-semibold text-center mb-2">Bés (♭) hangnemek</h5>
                             <TheoryTable headers={['Hangnem', 'Előjegyzés']} data={[
                               ['d-moll', '1♭'], ['g-moll', '2♭'], ['c-moll', '3♭'], ['f-moll', '4♭'], ['b♭-moll', '5♭'], ['e♭-moll', '6♭'], ['a♭-moll', '7♭'],
                            ]} />
                        </div>
                    </div>
                </AccordionSection>
                
                <AccordionSection title="Skálák Típusai">
                    <div className="flex justify-end mb-4">
                        <button
                            onClick={() => setIsSortedByBrightness(prev => !prev)}
                            className={`border rounded-lg px-4 py-2 text-white focus:ring-teal-500 focus:border-teal-500 transition text-sm font-semibold ${isSortedByBrightness ? 'bg-teal-600 border-teal-500' : 'bg-gray-700 border-gray-600'}`}
                        >
                            <i className={`fa-regular ${isSortedByBrightness ? 'fa-check-square' : 'fa-square'} mr-2`}></i>
                             Rendezés világosságtól sötétig
                        </button>
                    </div>
                    <div className="space-y-2">
                        {Object.entries(groupedScales).map(([category, scalesInCategory]) => (
                            <AccordionSection key={category} title={category}>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full">
                                        <thead className="bg-slate-800/50">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-teal-300 uppercase tracking-wider">Név</th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-teal-300 uppercase tracking-wider">Formula</th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-teal-300 uppercase tracking-wider">Négyeshangzat</th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-teal-300 uppercase tracking-wider">Hangok (C)</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-700/50">
                                            {scalesInCategory.map(scale => (
                                                <tr key={scale.name} className="hover:bg-slate-700/30 bg-slate-800/50">
                                                    <td className="px-4 py-3 text-sm whitespace-nowrap align-middle font-semibold text-gray-200">{scale.name}</td>
                                                    <td className="px-4 py-3 text-sm whitespace-nowrap align-middle font-mono tracking-wider text-teal-300">{scale.degreeFormula}</td>
                                                    <td className="px-4 py-3 text-sm whitespace-nowrap align-middle">
                                                         <div>
                                                            <span className="font-semibold">{getSeventhChordForScale(scale.intervals)}</span>
                                                            <span className="block font-mono text-xs text-gray-400 mt-1">{getChordFormulaFromScale(scale.degreeFormula)}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm whitespace-nowrap align-middle font-mono">{scale.notesFromC || '-'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </AccordionSection>
                        ))}
                    </div>
                </AccordionSection>
            </div>
        </Card>
    );
};

export default TheoryGuide;