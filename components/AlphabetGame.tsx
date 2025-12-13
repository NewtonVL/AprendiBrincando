import React, { useState, useEffect, useRef } from 'react';
import { generateThreeWords } from '../services/geminiService';

interface AlphabetGameProps {
  onBack: () => void;
}

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const AlphabetGame: React.FC<AlphabetGameProps> = ({ onBack }) => {
  // Estados do Modo Exploração/Modal
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [words, setWords] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Estados do Modo Jogo
  const [isGameActive, setIsGameActive] = useState(false);
  const [foundLetters, setFoundLetters] = useState<string[]>([]);
  const [targetLetter, setTargetLetter] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Referência de áudio
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    let hintTimer: ReturnType<typeof setTimeout>;
    if (isGameActive && targetLetter && !selectedLetter) {
      setShowHint(false);
      hintTimer = setTimeout(() => {
        setShowHint(true);
      }, 20000); 
    }
    return () => clearTimeout(hintTimer);
  }, [targetLetter, isGameActive, selectedLetter]);

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const playVictorySound = () => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const playNote = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      gain.gain.exponentialRampToValueAtTime(0.00001, start + duration);
      osc.stop(start + duration);
    };
    const now = ctx.currentTime;
    playNote(523.25, now, 0.1); playNote(659.25, now + 0.1, 0.1); 
    playNote(783.99, now + 0.2, 0.1); playNote(1046.50, now + 0.3, 0.4); 
  };

  const playCorrectSound = () => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(500, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel(); // Impede sobreposição
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.0;
    utterance.pitch = 1.1;
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
  };

  const pickNextLetter = (currentFound: string[]) => {
    const available = alphabet.filter(l => !currentFound.includes(l));
    
    if (available.length === 0) {
      setTargetLetter(null);
      playVictorySound();
      speak("Parabéns! Você completou todo o alfabeto! Incrível!");
      setTimeout(() => setIsGameActive(false), 5000);
      return;
    }

    const next = available[Math.floor(Math.random() * available.length)];
    setTargetLetter(next);
    
    setTimeout(() => {
      speak(`Onde está a letra ${next}?`);
    }, 500);
  };

  const startGame = () => {
    setIsGameActive(true);
    setFoundLetters([]);
    setWords([]);
    setSelectedLetter(null);
    initAudio();
    pickNextLetter([]);
  };

  const stopGame = () => {
    setIsGameActive(false);
    setFoundLetters([]);
    setTargetLetter(null);
    setSelectedLetter(null);
    speak("Vamos brincar de novo depois.");
  };

  const openExplanationModal = async (letter: string) => {
    stopSpeaking();
    setSelectedLetter(letter);
    setWords([]);
    setIsLoading(true);

    // No modal, fala "Letra A" e depois as palavras
    speak(`Letra ${letter}`);

    const resultWords = await generateThreeWords(letter);
    setWords(resultWords);
    setIsLoading(false);
    
    // Lê as palavras automaticamente
    setTimeout(() => {
        speak(`Palavras com ${letter}: ${resultWords.join(', ')}`);
    }, 1000);
  };

  const handleLetterClick = (letter: string) => {
    // Apenas fala a letra ao clicar na grade
    if (!selectedLetter) {
        speak(letter);
    }

    // 1. Modo Exploração
    if (!isGameActive) {
      openExplanationModal(letter);
      return;
    }

    // 2. Modo Jogo
    if (letter === targetLetter) {
      playCorrectSound();
      const newFound = [...foundLetters, letter];
      setFoundLetters(newFound);
      
      speak(`Isso! Letra ${letter}.`);
      openExplanationModal(letter); 
      
    } else if (foundLetters.includes(letter)) {
       // Não faz nada ou fala breve
    } else {
       // Feedback breve de erro
       // speak(letter);
    }
  };

  const handleCloseModal = () => {
    stopSpeaking();
    setSelectedLetter(null);

    if (isGameActive && targetLetter) {
      setTimeout(() => {
        pickNextLetter(foundLetters);
      }, 500);
    }
  };

  const handleModalAction = () => {
    if (isGameActive) {
      handleCloseModal();
    } else {
      if (!selectedLetter) return;
      const currentIndex = alphabet.indexOf(selectedLetter);
      const nextIndex = (currentIndex + 1) % alphabet.length;
      openExplanationModal(alphabet[nextIndex]);
    }
  };

  const handleBack = () => {
    stopSpeaking();
    onBack();
  };

  return (
    <div className="min-h-screen bg-red-100 p-4 pb-20">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <button 
            onClick={handleBack}
            className="bg-white text-red-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
          >
            ⬅ Voltar
          </button>

          {!isGameActive ? (
            <button 
              onClick={startGame}
              className="bg-green-500 text-white px-6 py-2 rounded-xl font-bold shadow-lg animate-bounce hover:bg-green-600 transition-all"
            >
              🎲 Começar Jogo
            </button>
          ) : (
            <button 
              onClick={stopGame}
              className="bg-red-400 text-white px-4 py-2 rounded-xl font-bold shadow-md hover:bg-red-500"
            >
              🛑 Parar
            </button>
          )}
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-red-500 text-center mb-6">
          {isGameActive ? "Caça às Letras!" : "Alfabeto Divertido"}
        </h2>

        {/* --- Destaque do Alvo (Modo Jogo) --- */}
        {isGameActive && targetLetter && !selectedLetter && (
          <div className="sticky top-2 z-10 flex flex-col items-center animate-fade-in mb-8">
             <div className="bg-white/90 backdrop-blur-md p-4 rounded-3xl shadow-xl border-4 border-yellow-400 flex items-center gap-4">
                <span className="text-xl font-bold text-red-400 hidden sm:inline">Procure:</span>
                <button
                  onClick={() => speak(targetLetter)}
                  className="w-20 h-20 sm:w-24 sm:h-24 bg-yellow-300 rounded-full border-8 border-yellow-500 shadow-[0_4px_0_rgb(202,138,4)] flex items-center justify-center transform hover:scale-105 transition-all animate-bounce"
                >
                  <span className="text-6xl font-bold text-yellow-900">{targetLetter}</span>
                </button>
                <span className="text-3xl animate-pulse">👇</span>
             </div>
          </div>
        )}

        {/* --- Modal de Explicação --- */}
        {selectedLetter ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl animate-bounce-in relative">
              <button 
                onClick={handleCloseModal}
                className="absolute top-4 right-4 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full w-10 h-10 font-bold"
              >
                ✕
              </button>
              
              <div className="text-center">
                <span className="text-9xl font-bold text-red-500 block mb-6">{selectedLetter}</span>
                
                {isLoading ? (
                  <p className="text-gray-500 animate-pulse">Pensando em palavras...</p>
                ) : (
                  <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-200">
                    <h3 className="text-gray-500 text-sm font-bold uppercase mb-4">Palavras com {selectedLetter}:</h3>
                    <div className="flex flex-col gap-2">
                        {words.map((word, idx) => (
                            <div key={idx} className="text-2xl font-bold text-red-600 bg-white p-3 rounded-lg shadow-sm border border-red-100">
                                {word}
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col gap-3 mt-6">
                      <button 
                        onClick={handleModalAction}
                        className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-full font-bold shadow-lg transform hover:scale-105 transition-all animate-bounce mt-2"
                      >
                        {isGameActive ? "➡ Continuar Jogo" : "➡ Próxima Letra"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {/* --- Grade de Letras --- */}
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-4">
          {alphabet.map((letter) => {
            const isFound = foundLetters.includes(letter);
            const isHintTarget = isGameActive && showHint && letter === targetLetter;

            return (
              <button
                key={letter}
                onClick={() => handleLetterClick(letter)}
                disabled={isGameActive && isFound}
                className={`
                  aspect-square rounded-2xl flex items-center justify-center transition-all duration-300 relative overflow-hidden
                  ${isFound 
                    ? 'bg-green-500 border-green-600 scale-95 opacity-60' 
                    : 'bg-white border-red-100 hover:bg-red-50 shadow-[0_4px_0_rgb(239,68,68)] active:translate-y-1 active:shadow-none'
                  }
                  ${isHintTarget ? 'ring-4 ring-orange-400 ring-offset-2 animate-pulse bg-yellow-50' : ''}
                  border-2
                `}
              >
                <span className={`text-4xl font-bold ${isFound ? 'text-white' : 'text-red-500'}`}>
                  {letter}
                </span>
                 {isFound && (
                   <div className="absolute inset-0 flex items-center justify-center bg-green-500/20">
                     <span className="text-4xl animate-ping">✨</span>
                   </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AlphabetGame;