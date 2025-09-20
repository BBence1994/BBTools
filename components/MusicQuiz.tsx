
import React, { useState, useEffect, useCallback } from 'react';
import { generateQuizQuestion } from '../services/geminiService';
import type { QuizQuestion } from '../types';
import Spinner from './Spinner';
import Card from './Card';

const MusicQuiz: React.FC = () => {
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestion = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setSelectedAnswer(null);
    setIsCorrect(null);
    try {
      const newQuestion = await generateQuizQuestion();
      setQuestion(newQuestion);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAnswer = (answer: string) => {
    if (selectedAnswer) return;

    setSelectedAnswer(answer);
    setQuestionsAnswered(prev => prev + 1);
    if (answer === question?.correctAnswer) {
      setIsCorrect(true);
      setScore(prev => prev + 1);
    } else {
      setIsCorrect(false);
    }
  };

  const getButtonClass = (option: string) => {
    if (!selectedAnswer) {
      return 'bg-gray-700 hover:bg-gray-600';
    }
    if (option === question?.correctAnswer) {
      return 'bg-green-600';
    }
    if (option === selectedAnswer && option !== question?.correctAnswer) {
      return 'bg-red-600';
    }
    return 'bg-gray-700 opacity-50';
  };

  if (isLoading) return <Card><Spinner /></Card>;
  if (error) return <Card><p className="text-center text-red-400">{error}</p></Card>;

  return (
    <Card title="Zeneelmélet Kvíz" icon="fa-solid fa-question-circle">
        <div className="flex justify-between items-center mb-6 text-lg">
            <span className="font-bold text-teal-400">Pontszám: {score} / {questionsAnswered}</span>
        </div>
      {question && (
        <div>
          <h3 className="text-xl md:text-2xl font-semibold mb-6 text-center text-gray-200">{question.question}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {question.options.map((option) => (
              <button
                key={option}
                onClick={() => handleAnswer(option)}
                disabled={!!selectedAnswer}
                className={`w-full p-4 rounded-lg text-white font-semibold transition-all duration-300 ${getButtonClass(option)}`}
              >
                {option}
              </button>
            ))}
          </div>
          {selectedAnswer && (
            <div className="mt-6 text-center">
                 <p className={`text-xl font-bold ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                    {isCorrect ? 'Helyes!' : 'Helytelen!'}
                </p>
                {!isCorrect && <p className="text-gray-300 mt-2">A helyes válasz: <span className="font-semibold text-green-400">{question.correctAnswer}</span></p>}
                <button
                    onClick={fetchQuestion}
                    className="mt-4 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-6 rounded-lg transition-transform transform hover:scale-105"
                >
                    Következő Kérdés
                </button>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};

export default MusicQuiz;
