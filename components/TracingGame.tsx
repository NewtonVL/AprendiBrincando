import React, { useState, useEffect, useRef } from 'react';

interface TracingGameProps {
  onBack: () => void;
}

const CHARACTERS = [
  // Letras
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
  // Números
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  // Formas e Símbolos
  '⭕', '🟥', '🔺', '⭐', '❤️', '☁️', '🌙', '☀️'
];

const TracingGame: React.FC<TracingGameProps> = ({ onBack }) => {
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  
  // Cores de giz
  const colors = ['#ffffff', '#ff9aa2', '#e2f0cb', '#b5ead7', '#c7ceea'];
  const [selectedColor, setSelectedColor] = useState(colors[0]);

  const audioContextRef = useRef<AudioContext | null>(null);

  const currentChar = CHARACTERS[currentCharIndex];

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    speak(`Vamos desenhar o ${currentChar.length > 1 ? 'símbolo' : 'letra ou número'} ${currentChar}`);
    return () => {
        window.removeEventListener('resize', resizeCanvas);
        window.speechSynthesis.cancel();
        if (audioContextRef.current) audioContextRef.current.close();
    };
  }, [currentCharIndex]);

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const playSoundEffect = (type: 'success' | 'celebration') => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'success') {
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(800, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    } else if (type === 'celebration') {
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = 'triangle';
            o.frequency.value = freq;
            g.gain.setValueAtTime(0.1, now + i*0.15);
            g.gain.exponentialRampToValueAtTime(0.001, now + i*0.15 + 0.3);
            o.connect(g);
            g.connect(ctx.destination);
            o.start(now + i*0.15);
            o.stop(now + i*0.15 + 0.3);
        });
        return;
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.5);
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    window.speechSynthesis.speak(utterance);
  };

  const resizeCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        clearCanvas(); // Limpa ao redimensionar
      }
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  const getCoordinates = (event: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in event) {
      clientX = event.touches[0].clientX;
      clientY = event.touches[0].clientY;
    } else {
      clientX = (event as React.MouseEvent).clientX;
      clientY = (event as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = selectedColor;
      // Sombra para parecer giz
      ctx.shadowBlur = 4;
      ctx.shadowColor = selectedColor;
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault(); // Evita scroll no celular
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleNext = () => {
    setShowCelebration(true);
    playSoundEffect('success');
    speak("Muito bem! Ficou lindo!");
    
    const newCount = completedCount + 1;
    setCompletedCount(newCount);

    setTimeout(() => {
        setShowCelebration(false);
        
        if (newCount > 0 && newCount % 5 === 0) {
            playSoundEffect('celebration');
            setShowLevelUp(true);
            speak(`Uau! Você desenhou ${newCount} coisas! Quer continuar?`);
        } else {
            setCurrentCharIndex(prev => (prev + 1) % CHARACTERS.length);
            clearCanvas();
        }
    }, 1500);
  };

  const handleLevelUpContinue = () => {
      setShowLevelUp(false);
      setCurrentCharIndex(prev => (prev + 1) % CHARACTERS.length);
      clearCanvas();
  };

  const handlePrev = () => {
    setCurrentCharIndex(prev => (prev - 1 + CHARACTERS.length) % CHARACTERS.length);
    clearCanvas();
  };

  return (
    <div className="min-h-screen bg-sky-50 p-4 pb-20 select-none flex flex-col items-center">
      
      <div className="w-full flex justify-between items-center mb-4 max-w-2xl">
        <button 
          onClick={onBack}
          className="bg-white text-sky-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
        >
          ⬅ Voltar
        </button>
        
        {/* Color Picker */}
        <div className="flex gap-2 bg-white p-2 rounded-xl shadow-sm">
            {colors.map(c => (
                <button
                   key={c}
                   onClick={() => setSelectedColor(c)}
                   className={`w-8 h-8 rounded-full border-2 ${selectedColor === c ? 'scale-125 border-gray-400' : 'border-transparent'}`}
                   style={{ backgroundColor: c }}
                />
            ))}
        </div>
      </div>

      <h2 className="text-3xl font-bold text-sky-600 mb-2">Lousa Mágica ✏️</h2>
      <p className="text-gray-500 mb-4">Passe o dedinho por cima!</p>

      {/* LOUSA AREA */}
      <div className="relative w-full max-w-sm aspect-[3/4] bg-slate-800 rounded-3xl border-8 border-amber-700 shadow-2xl overflow-hidden touch-none">
          {/* Background Dotted Character */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
              <span 
                className="text-[200px] sm:text-[250px] font-bold text-white opacity-20" 
                style={{ fontFamily: 'monospace', lineHeight: 1 }}
              >
                  {currentChar}
              </span>
          </div>

          {/* Canvas Layer */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 z-10 cursor-crosshair touch-none"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
          />

          {/* Celebration Overlay (Small) */}
          {showCelebration && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                  <span className="text-8xl animate-bounce">⭐</span>
              </div>
          )}
      </div>

      {/* Controls */}
      <div className="flex gap-4 mt-8 w-full max-w-sm">
         <button 
            onClick={handlePrev}
            className="flex-1 bg-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-300"
         >
            ◀ Anterior
         </button>
         
         <button 
            onClick={clearCanvas}
            className="flex-1 bg-red-100 text-red-500 py-3 rounded-xl font-bold hover:bg-red-200"
         >
            🗑️ Limpar
         </button>

         <button 
            onClick={handleNext}
            className="flex-1 bg-green-500 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-green-600 active:translate-y-1"
         >
            Pronto! ▶
         </button>
      </div>

      {/* MODAL DE CELEBRAÇÃO (Level Up) */}
      {showLevelUp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
           <div className="text-center animate-bounce-in bg-white p-8 rounded-3xl border-4 border-sky-400 shadow-2xl relative max-w-sm mx-4">
              <div className="text-8xl mb-4 animate-spin-slow">🎨</div>
              <h2 className="text-4xl font-black text-sky-600 drop-shadow-sm mb-2">ARTISTA!</h2>
              <p className="text-xl text-gray-600 font-bold">Você desenhou {completedCount} vezes!</p>
              
              <div className="flex justify-center gap-2 mt-6">
                 {['🖍️','✏️','🖌️','🖼️'].map((emoji, i) => (
                    <span key={i} className="text-4xl animate-bounce" style={{animationDelay: `${i*0.1}s`}}>{emoji}</span>
                 ))}
              </div>
              <button 
                 onClick={handleLevelUpContinue}
                 className="mt-6 bg-green-500 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-green-600 active:translate-y-1 w-full text-xl"
              >
                 Continuar Brincando 🚀
              </button>
           </div>
        </div>
      )}

    </div>
  );
};

export default TracingGame;