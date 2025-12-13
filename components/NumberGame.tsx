import React, { useState, useEffect, useRef } from 'react';

interface NumberGameProps {
  onBack: () => void;
}

// Números de 1 a 20
const numbers = Array.from({ length: 20 }, (_, i) => i + 1);

const NumberGame: React.FC<NumberGameProps> = ({ onBack }) => {
  const [isGameActive, setIsGameActive] = useState(false);
  const [foundNumbers, setFoundNumbers] = useState<number[]>([]);
  const [targetNumber, setTargetNumber] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false); // Estado para controlar a dica
  
  // Referência para o contexto de áudio
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Timer para a dica visual (20 segundos)
  useEffect(() => {
    let hintTimer: ReturnType<typeof setTimeout>;
    
    if (isGameActive && targetNumber) {
      setShowHint(false); // Reseta a dica ao mudar o número
      hintTimer = setTimeout(() => {
        setShowHint(true); // Ativa a dica após 20s
        // Opcional: Áudio de ajuda sutil
        // speak("Olha bem para os números..."); 
      }, 20000); 
    }

    return () => clearTimeout(hintTimer);
  }, [targetNumber, isGameActive]);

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
    playNote(523.25, now, 0.1);       
    playNote(659.25, now + 0.1, 0.1); 
    playNote(783.99, now + 0.2, 0.1); 
    playNote(1046.50, now + 0.3, 0.4); 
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

  const speak = (text: string | number) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.toString());
    utterance.lang = 'pt-BR';
    utterance.pitch = 1.2; 
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const pickNextNumber = (currentFound: number[]) => {
    const available = numbers.filter(n => !currentFound.includes(n));
    
    if (available.length === 0) {
      setTargetNumber(null);
      playVictorySound();
      speak("Parabéns! Você encontrou todos os números! Você é demais!");
      setTimeout(() => setIsGameActive(false), 5000);
      return;
    }

    const next = available[Math.floor(Math.random() * available.length)];
    setTargetNumber(next);
    
    setTimeout(() => {
      speak(`Onde está o número ${next}?`);
    }, 500);
  };

  const startBingo = () => {
    setIsGameActive(true);
    setFoundNumbers([]);
    initAudio();
    pickNextNumber([]);
  };

  const stopBingo = () => {
    setIsGameActive(false);
    setFoundNumbers([]);
    setTargetNumber(null);
    speak("Vamos brincar de novo depois.");
  };

  const handleGridNumberClick = (clickedNum: number) => {
    if (!isGameActive) {
      speak(clickedNum);
      return;
    }

    if (clickedNum === targetNumber) {
      playCorrectSound();
      const newFound = [...foundNumbers, clickedNum];
      setFoundNumbers(newFound);
      speak(`Muito bem!`);
      pickNextNumber(newFound);
    } else if (foundNumbers.includes(clickedNum)) {
      speak("Você já achou esse!");
    } else {
      speak(`Esse é o ${clickedNum}. Procure o número ${targetNumber}.`);
    }
  };

  return (
    <div className="min-h-screen bg-blue-100 p-4 pb-20">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <button 
            onClick={onBack}
            className="bg-white text-blue-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
          >
            ⬅ Voltar
          </button>
          
          {!isGameActive ? (
            <button 
              onClick={startBingo}
              className="bg-green-500 text-white px-6 py-2 rounded-xl font-bold shadow-lg animate-bounce hover:bg-green-600 transition-all"
            >
              🎲 Começar Jogo
            </button>
          ) : (
            <button 
              onClick={stopBingo}
              className="bg-red-400 text-white px-4 py-2 rounded-xl font-bold shadow-md hover:bg-red-500"
            >
              🛑 Parar
            </button>
          )}
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-blue-500 text-center mb-4">
          {isGameActive 
            ? "Encontre o número abaixo:" 
            : "Toque nos números para aprender!"}
        </h2>

        {/* Área de Destaque (Alvo) */}
        {isGameActive && targetNumber && (
          <div className="sticky top-2 z-10 flex flex-col items-center animate-fade-in mb-8">
             <div className="bg-white/90 backdrop-blur-md p-4 rounded-3xl shadow-xl border-4 border-yellow-400 flex flex-col items-center gap-2 max-w-sm w-full">
                <div className="flex items-center gap-4">
                  <span className="text-xl font-bold text-blue-400 hidden sm:inline">Procure:</span>
                  <button
                    onClick={() => speak(targetNumber)}
                    className="w-20 h-20 sm:w-24 sm:h-24 bg-yellow-300 rounded-full border-8 border-yellow-500 shadow-[0_4px_0_rgb(202,138,4)] flex items-center justify-center transform hover:scale-105 transition-all animate-bounce"
                  >
                    <span className="text-5xl sm:text-6xl font-bold text-yellow-900">{targetNumber}</span>
                  </button>
                  <span className="text-3xl animate-pulse">👇</span>
                </div>
                
                {/* Pedagogico: Representação Visual da Quantidade */}
                <div className="flex flex-wrap justify-center gap-1 max-w-[200px]">
                  {Array.from({ length: targetNumber }).map((_, idx) => (
                    <div 
                      key={idx} 
                      className="w-3 h-3 sm:w-4 sm:h-4 bg-blue-500 rounded-full animate-pulse"
                      style={{ animationDelay: `${idx * 0.1}s` }}
                    />
                  ))}
                </div>
             </div>
          </div>
        )}

        {/* Grade de Números Interativa */}
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-4">
          {numbers.map((num) => {
            const isFound = foundNumbers.includes(num);
            // Dica visual: Se for o número alvo e a dica estiver ativa, aplica estilo de destaque
            const isHintTarget = isGameActive && showHint && num === targetNumber;
            
            return (
              <button
                key={num}
                onClick={() => handleGridNumberClick(num)}
                disabled={isGameActive && isFound}
                className={`
                  aspect-square rounded-2xl flex items-center justify-center transition-all duration-300 relative overflow-hidden
                  ${isFound 
                    ? 'bg-green-500 border-green-600 scale-95 opacity-60' 
                    : 'bg-white border-blue-200 hover:bg-blue-50 shadow-[0_6px_0_rgb(59,130,246)] active:translate-y-1 active:shadow-none'
                  }
                  ${isHintTarget ? 'ring-4 ring-orange-400 ring-offset-2 animate-pulse bg-yellow-50' : ''} 
                  border-b-4 sm:border-b-8 border-2
                `}
              >
                <span className={`text-4xl sm:text-5xl font-bold ${isFound ? 'text-white' : 'text-blue-500'}`}>
                  {num}
                </span>
                
                {isFound && (
                   <div className="absolute inset-0 flex items-center justify-center bg-green-500/20">
                     <span className="text-4xl animate-ping">⭐</span>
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

export default NumberGame;