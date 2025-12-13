import React, { useState, useEffect, useRef } from 'react';

interface ShadowGameProps {
  onBack: () => void;
}

// ITENS DO JOGO (Grande variedade)
const NUMBERS = Array.from({ length: 9 }, (_, i) => (i + 1).toString()); // 1-9
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ".split("");
const ANIMALS = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵'];
const FRUITS = ['🍎','🍌','🍇','🍉','🍓','🍍','🥭','🍑','🍒','🥝','🍅','🥥'];
const VEHICLES = ['🚗','🚕','🚙','🚌','🏎️','🚓','🚑','🚒','🚲','🏍️','✈️','🚀','🛸','🚁'];
const WEATHER = ['☀️','🌙','⭐','☁️','⛈️','❄️','🔥','💧','🌈'];

// Junta tudo num grande caldeirão de possibilidades
const ALL_POSSIBLE_ITEMS = [
  ...NUMBERS,
  ...LETTERS,
  ...ANIMALS, 
  ...FRUITS,
  ...VEHICLES,
  ...WEATHER
];

interface GameItem {
  id: string; // Identificador único (ex: "A-1") para lidar com duplicatas se houver
  value: string; // Valor exibido ("A", "5", "🐶")
  matched: boolean;
}

const ShadowGame: React.FC<ShadowGameProps> = ({ onBack }) => {
  const [targetItems, setTargetItems] = useState<GameItem[]>([]);
  const [draggableItems, setDraggableItems] = useState<GameItem[]>([]);
  const [score, setScore] = useState(0);
  const [showWinModal, setShowWinModal] = useState(false);
  const [draggedItem, setDraggedItem] = useState<GameItem | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);

  // Inicializa o jogo ao montar
  useEffect(() => {
    startNewRound();
    return () => {
       if (audioContextRef.current) audioContextRef.current.close();
       window.speechSynthesis.cancel();
    };
  }, []);

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const playSnapSound = () => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  };

  const playWinSound = () => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    // Pequena melodia
    const now = ctx.currentTime;
    [400, 500, 600, 800].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.1, now + i*0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i*0.1 + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i*0.1);
        osc.stop(now + i*0.1 + 0.1);
    });
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.1;
    // Tenta detectar se é apenas emoji para não falar nada estranho, 
    // mas a maioria dos TTS modernos lê emojis (ex: "Cara de cachorro").
    window.speechSynthesis.speak(utterance);
  };

  const startNewRound = () => {
    setShowWinModal(false);
    setScore(0);
    
    // Seleciona 5 itens aleatórios do universo expandido
    const shuffled = [...ALL_POSSIBLE_ITEMS].sort(() => 0.5 - Math.random());
    const selectedValues = shuffled.slice(0, 5);

    // Cria objetos de jogo
    const items: GameItem[] = selectedValues.map((val, idx) => ({
      id: `${val}-${idx}-${Date.now()}`,
      value: val,
      matched: false
    }));

    setTargetItems(items);
    // Embaralha os itens arrastáveis
    setDraggableItems([...items].sort(() => 0.5 - Math.random()));
    
    speak("Encaixe as figuras nas sombras!");
  };

  const handleDragStart = (e: React.DragEvent, item: GameItem) => {
    e.dataTransfer.setData("itemId", item.id);
    e.dataTransfer.effectAllowed = "move";
    setDraggedItem(item);
    speak(item.value);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessário para permitir o drop
  };

  const handleDrop = (e: React.DragEvent, target: GameItem) => {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData("itemId");
    
    if (droppedId === target.id) {
      handleMatch(target);
    }
    setDraggedItem(null);
  };

  // Handler para Touch / Clique (Mais acessível para crianças pequenas)
  const [selectedDraggable, setSelectedDraggable] = useState<string | null>(null);

  const handleDraggableClick = (item: GameItem) => {
    if (item.matched) return;
    speak(item.value);
    setSelectedDraggable(item.id);
  };

  const handleTargetClick = (target: GameItem) => {
    if (target.matched) return;
    
    if (selectedDraggable === target.id) {
      handleMatch(target);
      setSelectedDraggable(null);
    } else if (selectedDraggable) {
      speak("Não é aqui.");
      setSelectedDraggable(null);
    }
  };

  const handleMatch = (item: GameItem) => {
    playSnapSound();
    // speak(`Muito bem!`); // Feedback sonoro basta, fala pode cansar
    
    // Atualiza estado
    setTargetItems(prev => prev.map(i => i.id === item.id ? { ...i, matched: true } : i));
    setDraggableItems(prev => prev.map(i => i.id === item.id ? { ...i, matched: true } : i));
    
    setScore(s => {
      const newScore = s + 1;
      if (newScore === 5) {
        setTimeout(() => {
            playWinSound();
            setShowWinModal(true);
            speak("Você completou! Incrível!");
        }, 1000);
      }
      return newScore;
    });
  };

  return (
    <div className="min-h-screen bg-purple-100 p-4 pb-20 select-none">
      <div className="max-w-4xl mx-auto flex flex-col h-full">
        <div className="flex justify-between items-center mb-6">
          <button 
            onClick={onBack}
            className="bg-white text-purple-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
          >
            ⬅ Voltar
          </button>
          <div className="text-purple-600 font-bold text-xl">
             Encaixe: {score}/5
          </div>
        </div>

        <h2 className="text-2xl font-bold text-purple-500 text-center mb-8">
          Encaixe Mágico
        </h2>

        {/* Área das Sombras (Alvos) */}
        <div className="flex justify-center gap-4 mb-12 flex-wrap">
          {targetItems.map((item) => (
            <div
              key={item.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, item)}
              onClick={() => handleTargetClick(item)}
              className={`
                w-20 h-24 sm:w-24 sm:h-32 rounded-2xl flex items-center justify-center border-4 border-dashed transition-all
                ${item.matched 
                  ? 'bg-white border-green-400 border-solid shadow-lg scale-110' 
                  : 'bg-gray-200 border-gray-400'
                }
                ${selectedDraggable === item.id ? 'bg-purple-50' : ''}
              `}
            >
              <span className={`text-5xl font-bold ${item.matched ? 'text-purple-600' : 'text-gray-300 filter grayscale brightness-50 opacity-50'}`}>
                {item.value}
              </span>
            </div>
          ))}
        </div>

        <div className="flex-1 flex items-center justify-center">
             <div className="bg-white/50 w-full h-1 rounded-full mb-8"></div>
        </div>

        {/* Área das Peças (Arrastáveis) */}
        <div className="flex justify-center gap-4 flex-wrap pb-10">
          {draggableItems.map((item) => (
            <div
              key={item.id}
              draggable={!item.matched}
              onDragStart={(e) => handleDragStart(e, item)}
              onClick={() => handleDraggableClick(item)}
              className={`
                w-20 h-24 sm:w-24 sm:h-32 rounded-2xl flex items-center justify-center shadow-[0_6px_0_rgba(0,0,0,0.2)] border-2 border-white
                transition-all duration-300 cursor-pointer
                ${item.matched 
                  ? 'opacity-0 pointer-events-none scale-0' 
                  : 'bg-purple-500 hover:scale-105 hover:bg-purple-400 active:scale-95 active:shadow-none'
                }
                ${selectedDraggable === item.id ? 'ring-4 ring-yellow-400 -translate-y-2' : ''}
              `}
              style={{ touchAction: 'none' }} 
            >
              <span className="text-5xl font-bold text-white shadow-sm">
                {item.value}
              </span>
            </div>
          ))}
        </div>

        <p className="text-center text-purple-400 text-sm mt-4">
            Toque na figura colorida e depois na sombra cinza!
        </p>

        {/* Modal de Vitória */}
        {showWinModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
             <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-bounce-in text-center border-4 border-purple-300">
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="text-2xl font-bold text-purple-600 mb-2">Muito bem!</h3>
                <p className="text-gray-600 mb-6">Você completou o desafio!</p>
                
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={startNewRound}
                    className="bg-green-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-green-600 active:translate-y-1"
                  >
                    Jogar Novamente 🔄
                  </button>
                  <button 
                    onClick={onBack}
                    className="bg-gray-100 text-gray-600 px-6 py-3 rounded-xl font-bold hover:bg-gray-200"
                  >
                    Voltar ao Menu
                  </button>
                </div>
             </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ShadowGame;