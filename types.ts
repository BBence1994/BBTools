export enum Tab {
  Chords = 'Akkordmenet',
  Ideas = 'Ötletek',
  Quiz = 'Kvíz',
  Metronome = 'Metronóm',
  Theory = 'Elmélet',
  Tuner = 'Hangoló',
  Fretboard = 'Hangszeres Vizualizáció',
  Handpan = 'Handpan',
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface Chord {
  name: string;
  voicing: string;
}