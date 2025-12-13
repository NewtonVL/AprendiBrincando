import React, { useState, useEffect, useRef } from 'react';

interface ShapeKitchenProps {
  onBack: () => void;
}

type ShapeType = 'circle' | 'square' | 'triangle' | 'rectangle';

interface FoodItem {
  id: string;
  emoji: string;
  name: string;
  shape: ShapeType;
  color: string;
}

// LISTA DE ITENS
const FOODS: FoodItem[] = [
  // --- CÍRCULOS (Redondos) ---
  { id: 'cookie', emoji: '🍪', name: 'Biscoito', shape: 'circle', color: 'bg-amber-100' },
  { id: 'donut', emoji: '🍩', name: 'Rosquinha', shape: 'circle', color: 'bg-pink-100' },
  { id: 'orange', emoji: '🍊', name: 'Laranja', shape: 'circle', color: 'bg-orange-100' },
  { id: 'tomato', emoji: '🍅', name: 'Tomate', shape: 'circle', color: 'bg-red-100' },
  { id: 'burger', emoji: '🍔', name: 'Hambúrguer', shape: 'circle', color: 'bg-yellow-100' },
  { id: 'pancake', emoji: '🥞', name: 'Panqueca', shape: 'circle', color: 'bg-amber-50' },
  { id: 'egg', emoji: '🍳', name: 'Ovo Frito', shape: 'circle', color: 'bg-white' },
  { id: 'plate', emoji: '🍽️', name: 'Prato', shape: 'circle', color: 'bg-gray-100' },
  { id: 'lollipop', emoji: '🍭', name: 'Pirulito', shape: 'circle', color: 'bg-pink-200' },
  { id: 'coconut', emoji: '🥥', name: 'Coco', shape: 'circle', color: 'bg-stone-100' },
  { id: 'ball', emoji: '⚽', name: 'Bola', shape: 'circle', color: 'bg-white' },
  { id: 'clock', emoji: '🕰️', name: 'Relógio', shape: 'circle', color: 'bg-yellow-100' },
  { id: 'moon', emoji: '🌕', name: 'Lua Cheia', shape: 'circle', color: 'bg-slate-200' },
  { id: 'cd', emoji: '💿', name: 'CD', shape: 'circle', color: 'bg-cyan-100' },
  { id: 'wheel', emoji: '🛞', name: 'Roda', shape: 'circle', color: 'bg-gray-300' },
  { id: 'button', emoji: '🔘', name: 'Botão', shape: 'circle', color: 'bg-blue-100' },

  // --- QUADRADOS (Lados iguais) ---
  { id: 'toast', emoji: '🍞', name: 'Torrada', shape: 'square', color: 'bg-yellow-100' },
  { id: 'waffle', emoji: '🧇', name: 'Waffle', shape: 'square', color: 'bg-orange-50' },
  { id: 'ice', emoji: '🧊', name: 'Gelo', shape: 'square', color: 'bg-cyan-50' },
  { id: 'gift', emoji: '🎁', name: 'Presente', shape: 'square', color: 'bg-red-100' },
  { id: 'frame', emoji: '🖼️', name: 'Quadro', shape: 'square', color: 'bg-amber-100' },
  { id: 'box', emoji: '📦', name: 'Caixa', shape: 'square', color: 'bg-amber-200' },
  { id: 'dice', emoji: '🎲', name: 'Dado', shape: 'square', color: 'bg-white' },
  { id: 'window', emoji: '🪟', name: 'Janela', shape: 'square', color: 'bg-blue-50' },
  { id: 'notebook', emoji: '📓', name: 'Caderno', shape: 'square', color: 'bg-gray-100' },
  { id: 'tile', emoji: '🧱', name: 'Tijolo', shape: 'square', color: 'bg-red-200' },
  
  // --- TRIÂNGULOS (Três pontas) ---
  { id: 'pizza_slice', emoji: '🍕', name: 'Fatia Pizza', shape: 'triangle', color: 'bg-yellow-100' },
  { id: 'watermelon', emoji: '🍉', name: 'Melancia', shape: 'triangle', color: 'bg-red-100' },
  { id: 'sandwich', emoji: '🥪', name: 'Sanduíche', shape: 'triangle', color: 'bg-green-100' },
  { id: 'icecream_cone', emoji: '🍦', name: 'Sorvete', shape: 'triangle', color: 'bg-pink-100' },
  { id: 'cake_slice', emoji: '🍰', name: 'Bolo', shape: 'triangle', color: 'bg-pink-50' },
  { id: 'onigiri', emoji: '🍙', name: 'Bolinho', shape: 'triangle', color: 'bg-white' },
  { id: 'cheese', emoji: '🧀', name: 'Queijo', shape: 'triangle', color: 'bg-yellow-200' },
  { id: 'partyhat', emoji: '🎉', name: 'Chapéu', shape: 'triangle', color: 'bg-purple-100' },
  { id: 'mountain', emoji: '🗻', name: 'Monte', shape: 'triangle', color: 'bg-blue-50' },
  { id: 'warning', emoji: '⚠️', name: 'Placa', shape: 'triangle', color: 'bg-yellow-100' },
  { id: 'tree', emoji: '🌲', name: 'Pinheiro', shape: 'triangle', color: 'bg-green-100' },

  // --- RETÂNGULOS (Compridos) ---
  { id: 'chocolate_bar', emoji: '🍫', name: 'Chocolate', shape: 'rectangle', color: 'bg-amber-800 text-white' },
  { id: 'juice_box', emoji: '🧃', name: 'Suco', shape: 'rectangle', color: 'bg-purple-100' },
  { id: 'butter', emoji: '🧈', name: 'Manteiga', shape: 'rectangle', color: 'bg-yellow-100' },
  { id: 'milk', emoji: '🥛', name: 'Leite', shape: 'rectangle', color: 'bg-blue-50' },
  { id: 'envelope', emoji: '✉️', name: 'Carta', shape: 'rectangle', color: 'bg-white' },
  { id: 'sponge', emoji: '🧽', name: 'Esponja', shape: 'rectangle', color: 'bg-yellow-200' },
  { id: 'soap', emoji: '🧼', name: 'Sabonete', shape: 'rectangle', color: 'bg-teal-100' },
  { id: 'ruler', emoji: '📏', name: 'Régua', shape: 'rectangle', color: 'bg-yellow-50' },
  { id: 'canned', emoji: '🥫', name: 'Lata', shape: 'rectangle', color: 'bg-red-200' },
  { id: 'phone', emoji: '📱', name: 'Celular', shape: 'rectangle', color: 'bg-gray-800 text-white' },
  { id: 'bus', emoji: '🚌', name: 'Ônibus', shape: 'rectangle', color: 'bg-yellow-300' },
  { id: 'money', emoji: '💵', name: 'Dinheiro', shape: 'rectangle', color: 'bg-green-100' }
];

const SHAPES_INFO = {
  circle: { name: 'REDONDO', label: 'Círculo', emoji: '⭕' },
  square: { name: 'QUADRADO', label: 'Quadrado', emoji: '🟥' },
  triangle: { name: 'TRIANGULAR', label: 'Triângulo', emoji: '🔺' },
  rectangle: { name: 'RETANGULAR', label: 'Retângulo', emoji: '▬' }
};

const ShapeKitchen: React.FC<ShapeKitchenProps> = ({ onBack }) => {
  const [targetShape, setTargetShape] = useState<ShapeType>('circle');
  const [availableFoods, setAvailableFoods] = useState<FoodItem[]>([]);
  const [score, setScore] = useState(0);
  const [chefState, setChefState] = useState<'idle' | 'happy' | 'eating' | 'wrong'>('idle');
  const [showCelebration, setShowCelebration] = useState(false);
  const [milestoneCount, setMilestoneCount] = useState(0); // Conta quantas vezes completou 5
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    startRound();
    return () => {
        window.speechSynthesis.cancel();
        if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const playSoundEffect = (type: 'correct' | 'wrong' | 'celebration') => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'correct') {
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(800, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    } else if (type === 'wrong') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
    } else if (type === 'celebration') {
        // Melodia simples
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
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const startRound = () => {
    // Escolhe uma forma alvo aleatória
    const shapes: ShapeType[] = ['circle', 'square', 'triangle', 'rectangle'];
    // Tenta não repetir a mesma forma imediatamente para dar variedade
    let newTarget = shapes[Math.floor(Math.random() * shapes.length)];
    
    setTargetShape(newTarget);

    // Prepara as opções de comida (mistura corretas e incorretas)
    const correctFoods = FOODS.filter(f => f.shape === newTarget);
    const wrongFoods = FOODS.filter(f => f.shape !== newTarget);

    // Pega 2 corretas e 4 erradas para compor a mesa
    const selectedCorrect = correctFoods.sort(() => 0.5 - Math.random()).slice(0, 2);
    const selectedWrong = wrongFoods.sort(() => 0.5 - Math.random()).slice(0, 4);

    const roundFoods = [...selectedCorrect, ...selectedWrong].sort(() => 0.5 - Math.random());
    setAvailableFoods(roundFoods);
    setChefState('idle');

    speak(`Procure algo ${SHAPES_INFO[newTarget].name}!`);
  };

  const handleFoodClick = (food: FoodItem) => {
    if (showCelebration || chefState === 'eating') return;

    if (food.shape === targetShape) {
      // Acerto Visual
      setChefState('eating');
      playSoundEffect('correct');
      const newScore = score + 1;
      setScore(newScore);
      // Remove visualmente o item imediatamente
      setAvailableFoods(prev => prev.filter(f => f.id !== food.id));

      // Feedback Verbal com Controle de Evento
      // Cancela qualquer fala anterior
      window.speechSynthesis.cancel();
      
      const successText = `Isso! O ${food.name} é ${SHAPES_INFO[targetShape].name}!`;
      const utterance = new SpeechSynthesisUtterance(successText);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.0;

      // SÓ AVANÇA DEPOIS QUE TERMINAR DE FALAR
      utterance.onend = () => {
        // Pequena pausa natural após a fala antes de mudar o estado
        setTimeout(() => {
            setChefState('happy');
            
            // Verifica se completou 5 (Celebração maior)
            if (newScore > 0 && newScore % 5 === 0) {
                // Incrementa o contador de "ciclos de 5"
                const newMilestone = milestoneCount + 1;
                setMilestoneCount(newMilestone);
                
                playSoundEffect('celebration');
                setShowCelebration(true);

                // Se completou 3 ciclos de 5 (15 pontos), oferece a troca
                if (newMilestone % 3 === 0) {
                     speak(`Uau! Você brincou bastante! Quer continuar ou escolher outro jogo?`);
                } else {
                     speak(`Parabéns! Você é um mestre das formas!`);
                }
            } else {
                // Nova rodada imediata
                startRound();
            }
        }, 500);
      };

      window.speechSynthesis.speak(utterance);

    } else {
      // Erro
      setChefState('wrong');
      playSoundEffect('wrong');
      speak(`Ops! Isso não é ${SHAPES_INFO[targetShape].label}. Tente de novo!`);
      setTimeout(() => setChefState('idle'), 1500);
    }
  };

  const handleContinue = () => {
    setShowCelebration(false);
    startRound();
  };

  // Verifica se é o "Grande Marco" (Múltiplo de 3 ciclos de 5)
  const isBigMilestone = milestoneCount > 0 && milestoneCount % 3 === 0;

  return (
    <div className="min-h-screen bg-amber-50 p-4 pb-20 select-none flex flex-col items-center">
      
      <div className="w-full flex justify-between items-center mb-4">
        <button 
          onClick={onBack}
          className="bg-white text-amber-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
        >
          ⬅ Voltar
        </button>
        <div className="bg-white px-4 py-2 rounded-xl text-amber-600 font-bold shadow-sm">
           Pontos: {score}
        </div>
      </div>

      <h2 className="text-3xl font-bold text-amber-600 mb-2">Cozinha das Formas 👨‍🍳</h2>
      
      {/* CHEF AREA */}
      <div className="relative mt-4 mb-8 flex flex-col items-center">
         {/* Balão de Fala */}
         <div className="bg-white p-4 rounded-2xl border-2 border-amber-300 shadow-md mb-2 relative animate-bounce-in max-w-xs text-center">
            <p className="text-lg font-bold text-gray-700">
               Quero algo: <br/>
               <span className="text-2xl text-amber-600 font-black">{SHAPES_INFO[targetShape].name}</span> {SHAPES_INFO[targetShape].emoji}
            </p>
            <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b-2 border-r-2 border-amber-300 rotate-45"></div>
         </div>

         {/* Chef Emoji Grande */}
         <div className={`text-9xl transition-transform duration-300 ${chefState === 'eating' ? 'scale-110' : ''}`}>
             {chefState === 'idle' && '👨‍🍳'}
             {chefState === 'happy' && '😋'}
             {chefState === 'eating' && '😮'}
             {chefState === 'wrong' && '🤢'}
         </div>
      </div>

      {/* MESA (GRID DE COMIDAS) */}
      <div className="bg-white/80 p-6 rounded-3xl border-4 border-amber-200 shadow-xl w-full max-w-2xl">
         <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {availableFoods.map((food) => (
                <button
                   key={food.id}
                   onClick={() => handleFoodClick(food)}
                   className={`
                      aspect-square rounded-2xl flex flex-col items-center justify-center p-2
                      shadow-[0_4px_0_rgba(0,0,0,0.1)] transition-all active:translate-y-1 active:shadow-none
                      hover:scale-105 border-2 border-white relative
                      ${food.color}
                   `}
                >
                    <span className="text-6xl drop-shadow-sm mb-1">{food.emoji}</span>
                    <span className="text-sm font-bold text-gray-600 bg-white/50 px-2 rounded-full">{food.name}</span>
                </button>
            ))}
         </div>
      </div>

      {/* MODAL DE CELEBRAÇÃO */}
      {showCelebration && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
           <div className="text-center animate-bounce-in bg-white p-8 rounded-3xl border-4 border-amber-400 shadow-2xl relative max-w-sm mx-4">
              <div className="text-8xl mb-4 animate-spin-slow">🏆</div>
              <h2 className="text-4xl font-black text-amber-600 drop-shadow-sm mb-2">
                  {isBigMilestone ? "UAU! INCRÍVEL!" : "PARABÉNS!"}
              </h2>
              <p className="text-xl text-gray-600 font-bold">
                  {isBigMilestone 
                     ? "Você brincou muito bem!" 
                     : `Chef feliz com ${score} comidas!`
                  }
              </p>
              
              <div className="flex justify-center gap-2 mt-6">
                 {['🍕','🍔','🍩','🍪'].map((emoji, i) => (
                    <span key={i} className="text-4xl animate-bounce" style={{animationDelay: `${i*0.1}s`}}>{emoji}</span>
                 ))}
              </div>

              {/* Botões Condicionais */}
              {isBigMilestone ? (
                  <div className="flex flex-col gap-3 mt-6 w-full">
                      <button 
                         onClick={handleContinue}
                         className="bg-green-500 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-green-600 active:translate-y-1 w-full text-lg"
                      >
                         Continuar na Cozinha 👨‍🍳
                      </button>
                      <button 
                         onClick={onBack}
                         className="bg-blue-500 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-blue-600 active:translate-y-1 w-full text-lg"
                      >
                         Escolher Outro Jogo 🎮
                      </button>
                  </div>
              ) : (
                  <button 
                     onClick={handleContinue}
                     className="mt-6 bg-green-500 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-green-600 active:translate-y-1 w-full text-xl"
                  >
                     Continuar Brincando 🚀
                  </button>
              )}
           </div>
        </div>
      )}

    </div>
  );
};

export default ShapeKitchen;