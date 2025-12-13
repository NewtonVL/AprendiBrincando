import React, { useState, useEffect, useRef } from 'react';

interface BalloonGameProps {
  onBack: () => void;
}

interface Balloon {
  id: number;
  colorName: string; // 'red', 'blue', etc.
  colorHex: string;
  left: number; // Porcentagem 0-100
  speed: number; // Segundos para subir
  isPopped: boolean;
}

// CORES MAIS VIVAS (Tons 500 são mais brilhantes/neon)
const COLORS = [
  { name: 'vermelho', hex: 'bg-red-500', spoken: 'vermelhos' },
  { name: 'azul', hex: 'bg-blue-500', spoken: 'azuis' },
  { name: 'verde', hex: 'bg-green-500', spoken: 'verdes' },
  { name: 'amarelo', hex: 'bg-yellow-400', spoken: 'amarelos' }, // 400 é melhor p/ amarelo
  { name: 'roxo', hex: 'bg-purple-500', spoken: 'roxos' },
  { name: 'laranja', hex: 'bg-orange-500', spoken: 'laranjas' },
  { name: 'rosa', hex: 'bg-pink-500', spoken: 'rosas' },
  { name: 'marrom', hex: 'bg-amber-700', spoken: 'marrons' },
  { name: 'cinza', hex: 'bg-gray-500', spoken: 'cinzas' },
];

const SPEEDS = [
  { value: 0.5, label: '🐢 Lento', color: 'bg-green-100 text-green-800 border-green-300' },
  { value: 1.0, label: '🙂 Normal', color: 'bg-blue-100 text-blue-800 border-blue-300' },
  { value: 1.5, label: '🐇 Rápido', color: 'bg-orange-100 text-orange-800 border-orange-300' },
  { value: 2.0, label: '🚀 Turbo', color: 'bg-red-100 text-red-800 border-red-300' },
];

const BalloonGame: React.FC<BalloonGameProps> = ({ onBack }) => {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [targetColor, setTargetColor] = useState(COLORS[0]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3); // Sistema de 3 vidas
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [showColorChangeModal, setShowColorChangeModal] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const gameLoopRef = useRef<number | null>(null);
  const speedRef = useRef(1.0); 

  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    return () => {
      stopGame();
      if (audioContextRef.current) audioContextRef.current.close();
      window.speechSynthesis.cancel();
    };
  }, []);

  // Monitora vidas para Game Over
  useEffect(() => {
    if (isPlaying && lives <= 0) {
        handleGameOver();
    }
  }, [lives, isPlaying]);

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const playPopSound = () => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  };

  const playErrorSound = () => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.2);
    
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  };

  const playGameOverSound = () => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    
    // Som descendente triste
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.linearRampToValueAtTime(100, now + 1.0);
    
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 1.0);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 1.0);
  };

  const playLevelUpSound = () => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    
    [300, 400, 500, 600, 800].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0.1, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.2);
    });
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const startGame = () => {
    setIsPlaying(true);
    setScore(0);
    setLives(3); // Reinicia as vidas
    setBalloons([]);
    setShowColorChangeModal(false);
    
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    setTargetColor(randomColor);
    speak(`Estoure os balões ${randomColor.spoken}!`);

    const spawnRate = Math.max(500, 1200 / speedRef.current);
    
    gameLoopRef.current = window.setInterval(() => {
      spawnBalloon();
    }, spawnRate);
  };

  const stopGame = () => {
    setIsPlaying(false);
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    setBalloons([]);
    window.speechSynthesis.cancel();
  };

  const handleGameOver = () => {
    stopGame();
    playGameOverSound();
    speak("Ah não! Acabaram as chances. Vamos tentar de novo!");
  };

  const spawnBalloon = () => {
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    const randomLeft = Math.random() * 80 + 10; 
    
    const baseSpeed = Math.random() * 3 + 4; 
    const adjustedSpeed = baseSpeed / speedRef.current;

    const newBalloon: Balloon = {
      id: Date.now(),
      colorName: randomColor.name,
      colorHex: randomColor.hex,
      left: randomLeft,
      speed: adjustedSpeed,
      isPopped: false
    };

    setBalloons(prev => [...prev, newBalloon]);

    setTimeout(() => {
        setBalloons(prev => prev.filter(b => b.id !== newBalloon.id));
    }, adjustedSpeed * 1000 + 100);
  };

  const handleBalloonClick = (balloon: Balloon) => {
    if (balloon.isPopped) return;

    if (balloon.colorName === targetColor.name) {
      // ACERTO
      playPopSound();
      setBalloons(prev => prev.map(b => b.id === balloon.id ? { ...b, isPopped: true } : b));
      
      setScore(prev => {
        const newScore = prev + 1;
        if (newScore % 5 === 0) {
            const nextColor = COLORS[Math.floor(Math.random() * COLORS.length)];
            setTargetColor(nextColor);
            
            playLevelUpSound();
            setShowColorChangeModal(true);
            
            setTimeout(() => {
                setShowColorChangeModal(false);
                speak(`Agora, estoure os balões ${nextColor.spoken}!`);
            }, 2000);
        }
        return newScore;
      });

    } else {
      // ERRO
      playErrorSound();
      setLives(prev => prev - 1); // Perde uma vida
      speak(`Ops! Cuidado!`);
    }
  };

  return (
    <div className="min-h-screen bg-white overflow-hidden relative select-none">
      
      <style>{`
        @keyframes floatUp {
          0% { bottom: -150px; transform: translateX(0); }
          50% { transform: translateX(20px); }
          100% { bottom: 120vh; transform: translateX(-20px); }
        }
        .balloon-float {
          position: absolute;
          animation-name: floatUp;
          animation-timing-function: linear;
          animation-fill-mode: forwards;
        }
        .pop-effect {
          transform: scale(1.5);
          opacity: 0;
          transition: all 0.2s ease-out;
        }
      `}</style>

      {/* Header UI */}
      <div className="absolute top-0 left-0 w-full p-4 z-50 flex justify-between items-start pointer-events-none">
        <button 
          onClick={onBack}
          className="pointer-events-auto bg-slate-100 text-slate-600 border-2 border-slate-200 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-slate-200 z-50"
        >
          ⬅ Voltar
        </button>

        {isPlaying && (
          <div className="flex flex-col items-center gap-2 pointer-events-auto">
            {/* Display de Vidas */}
            <div className="bg-slate-100 px-4 py-1 rounded-full shadow-md border-2 border-red-100 flex gap-1">
                {[1, 2, 3].map(i => (
                    <span key={i} className={`text-2xl transition-all ${i <= lives ? 'opacity-100 scale-100' : 'opacity-20 grayscale scale-75'}`}>
                        ❤️
                    </span>
                ))}
            </div>

            {/* Display de Cor Alvo - Agora com fundo cinza claro para contrastar com o fundo branco da tela */}
            <div className="bg-slate-100 px-6 py-3 rounded-full shadow-lg border-2 border-slate-200 flex flex-col items-center animate-bounce-in">
                <span className="text-xs font-bold text-gray-400 uppercase">Procure:</span>
                <div className="flex items-center gap-2">
                    {/* Borda cinza na bolinha para separar se a cor for amarela/branca */}
                    <div className={`w-10 h-10 rounded-full ${targetColor.hex} border-4 border-gray-200 shadow-sm`}></div>
                    <span className={`text-2xl font-black ${targetColor.hex.replace('bg-', 'text-')}`}>
                       {targetColor.name.toUpperCase()}
                    </span>
                </div>
            </div>
          </div>
        )}

        <div className="pointer-events-auto bg-slate-100 border-2 border-slate-200 px-4 py-2 rounded-xl text-slate-600 font-bold shadow-sm z-50 flex flex-col items-end">
           <span>Pontos: {score}</span>
           {isPlaying && <span className="text-xs text-gray-400">Velocidade: {speedMultiplier}x</span>}
        </div>
      </div>

      {/* Modal Level Up */}
      {showColorChangeModal && (
        <div className={`fixed inset-0 z-[100] flex items-center justify-center ${targetColor.hex.replace('bg-', 'bg-opacity-90 bg-')} backdrop-blur-md transition-all duration-500`}>
           <div className="text-center animate-bounce-in transform scale-110">
              <h1 className="text-5xl sm:text-7xl text-white font-black drop-shadow-lg mb-6 tracking-wide animate-pulse">
                 TROCOU A COR!
              </h1>
              <div className="bg-white rounded-full w-48 h-48 mx-auto flex items-center justify-center shadow-2xl animate-spin-slow border-8 border-white/50">
                 <div className={`w-36 h-36 rounded-full ${targetColor.hex} shadow-inner`}></div>
              </div>
              <p className="text-3xl sm:text-5xl text-white font-bold mt-8 drop-shadow-md">
                 Agora é: <span className="underline decoration-wavy decoration-white">{targetColor.name.toUpperCase()}</span>!
              </p>
           </div>
           
           <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[...Array(20)].map((_, i) => (
                  <div key={i} className="absolute text-4xl animate-float-up opacity-70" style={{
                      left: `${Math.random() * 100}%`,
                      bottom: '-50px',
                      animationDuration: `${1 + Math.random()}s`,
                      animationDelay: `${Math.random() * 0.5}s`
                  }}>
                      {['🎉', '✨', '🎈', '⭐'][Math.floor(Math.random() * 4)]}
                  </div>
              ))}
           </div>
        </div>
      )}

      {/* Tela Inicial / Start */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center z-40 bg-white/80 backdrop-blur-sm p-4">
           <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-2xl text-center max-w-sm w-full border-4 border-sky-400 animate-bounce-in">
              <div className="text-8xl mb-4">🎈</div>
              <h1 className="text-3xl font-bold text-sky-600 mb-2">Festa dos Balões</h1>
              
              {lives === 0 ? (
                  <div className="mb-6 bg-red-50 p-4 rounded-xl border border-red-200">
                      <p className="text-red-500 font-bold text-lg">Acabaram as vidas!</p>
                      <p className="text-gray-500 text-sm">Mas você pode tentar de novo!</p>
                  </div>
              ) : (
                  <p className="text-gray-500 mb-6">Estoure os balões da cor certa!</p>
              )}
              
              <div className="mb-6">
                <p className="text-sky-500 font-bold mb-2">Velocidade:</p>
                <div className="grid grid-cols-2 gap-2">
                  {SPEEDS.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setSpeedMultiplier(s.value)}
                      className={`
                        py-2 rounded-lg font-bold border-2 transition-all
                        ${speedMultiplier === s.value 
                          ? `${s.color} ring-2 ring-sky-400 ring-offset-2` 
                          : 'bg-gray-50 text-gray-400 border-gray-200 hover:bg-gray-100'
                        }
                      `}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={startGame}
                className="w-full bg-green-500 hover:bg-green-600 text-white text-2xl font-bold py-4 px-8 rounded-2xl shadow-lg active:scale-95 transition-transform"
              >
                {lives === 0 ? 'Tentar de Novo 🔄' : 'Jogar! ▶️'}
              </button>
           </div>
        </div>
      )}

      {/* Área dos Balões */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
         {balloons.map(balloon => (
           <div
             key={balloon.id}
             onClick={() => handleBalloonClick(balloon)}
             className={`
                balloon-float pointer-events-auto cursor-pointer flex items-center justify-center
                ${balloon.isPopped ? 'pop-effect' : ''}
             `}
             style={{
               left: `${balloon.left}%`,
               animationDuration: `${balloon.speed}s`,
               bottom: '-150px' // Start position
             }}
           >
              {/* Balão Visual */}
              <div className={`
                 w-24 h-32 rounded-full ${balloon.colorHex} shadow-inner relative
                 flex items-center justify-center
                 before:content-[''] before:absolute before:top-4 before:left-4 before:w-4 before:h-8 before:bg-white/30 before:rounded-full before:rotate-[-45deg]
                 after:content-[''] after:absolute after:bottom-[-10px] after:left-1/2 after:translate-x-[-50%] after:w-0 after:h-0 after:border-l-[10px] after:border-l-transparent after:border-r-[10px] after:border-r-transparent after:border-t-[14px] after:border-t-${balloon.colorHex.replace('bg-', '')}
              `}>
                  {/* Cordão - cor mais escura para aparecer no branco */}
                  <div className="absolute top-[100%] left-1/2 w-[2px] h-12 bg-slate-400 origin-top animate-pulse"></div>
                  
                  {/* Texto de Explosão */}
                  {balloon.isPopped && (
                    <span className="absolute text-4xl font-black text-white drop-shadow-md">POP!</span>
                  )}
              </div>
           </div>
         ))}
      </div>

    </div>
  );
};

export default BalloonGame;