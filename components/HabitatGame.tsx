import React, { useState, useEffect, useRef } from 'react';

interface HabitatGameProps {
  onBack: () => void;
}

type HabitatType = 'forest' | 'ocean' | 'sky' | 'farm';

interface Animal {
  id: string;
  emoji: string;
  name: string;
  habitat: HabitatType;
}

// LISTA GIGANTE DE ANIMAIS (+60)
const ANIMALS: Animal[] = [
  // --- FLORESTA/SELVAGEM ---
  { id: 'lion', emoji: '🦁', name: 'Leão', habitat: 'forest' },
  { id: 'monkey', emoji: '🐵', name: 'Macaco', habitat: 'forest' },
  { id: 'bear', emoji: '🐻', name: 'Urso', habitat: 'forest' },
  { id: 'snake', emoji: '🐍', name: 'Cobra', habitat: 'forest' },
  { id: 'tiger', emoji: '🐯', name: 'Tigre', habitat: 'forest' },
  { id: 'elephant', emoji: '🐘', name: 'Elefante', habitat: 'forest' },
  { id: 'fox', emoji: '🦊', name: 'Raposa', habitat: 'forest' },
  { id: 'wolf', emoji: '🐺', name: 'Lobo', habitat: 'forest' },
  { id: 'deer', emoji: '🦌', name: 'Cervo', habitat: 'forest' },
  { id: 'zebra', emoji: '🦓', name: 'Zebra', habitat: 'forest' },
  { id: 'giraffe', emoji: '🦒', name: 'Girafa', habitat: 'forest' },
  { id: 'panda', emoji: '🐼', name: 'Panda', habitat: 'forest' },
  { id: 'kangaroo', emoji: '🦘', name: 'Canguru', habitat: 'forest' },
  { id: 'koala', emoji: '🐨', name: 'Coala', habitat: 'forest' },
  { id: 'gorilla', emoji: '🦍', name: 'Gorila', habitat: 'forest' },
  { id: 'sloth', emoji: '🦥', name: 'Bicho-preguiça', habitat: 'forest' },
  { id: 'hedgehog', emoji: '🦔', name: 'Ouriço', habitat: 'forest' },

  // --- OCEANO/ÁGUA ---
  { id: 'fish', emoji: '🐠', name: 'Peixe', habitat: 'ocean' },
  { id: 'octopus', emoji: '🐙', name: 'Polvo', habitat: 'ocean' },
  { id: 'whale', emoji: '🐋', name: 'Baleia', habitat: 'ocean' },
  { id: 'crab', emoji: '🦀', name: 'Caranguejo', habitat: 'ocean' },
  { id: 'shark', emoji: '🦈', name: 'Tubarão', habitat: 'ocean' },
  { id: 'dolphin', emoji: '🐬', name: 'Golfinho', habitat: 'ocean' },
  { id: 'seahorse', emoji: ' Seahorse', name: 'Cavalo-marinho', habitat: 'ocean' }, // No emoji for seahorse, using generic or text logic if needed, but standard font might have it 🦞 is lobster. 🐠
  { id: 'turtle', emoji: '🐢', name: 'Tartaruga', habitat: 'ocean' }, // Sea turtle
  { id: 'shrimp', emoji: '🦐', name: 'Camarão', habitat: 'ocean' },
  { id: 'squid', emoji: '🦑', name: 'Lula', habitat: 'ocean' },
  { id: 'lobster', emoji: '🦞', name: 'Lagosta', habitat: 'ocean' },
  { id: 'blowfish', emoji: '🐡', name: 'Baiacu', habitat: 'ocean' },
  { id: 'shell', emoji: '🐚', name: 'Concha', habitat: 'ocean' },
  { id: 'coral', emoji: '🪸', name: 'Coral', habitat: 'ocean' },
  
  // --- CÉU/VOADORES ---
  { id: 'bird', emoji: '🐦', name: 'Pássaro', habitat: 'sky' },
  { id: 'bee', emoji: '🐝', name: 'Abelha', habitat: 'sky' },
  { id: 'butterfly', emoji: '🦋', name: 'Borboleta', habitat: 'sky' },
  { id: 'bat', emoji: '🦇', name: 'Morcego', habitat: 'sky' },
  { id: 'eagle', emoji: '🦅', name: 'Águia', habitat: 'sky' },
  { id: 'owl', emoji: '🦉', name: 'Coruja', habitat: 'sky' },
  { id: 'parrot', emoji: '🦜', name: 'Papagaio', habitat: 'sky' },
  { id: 'flamingo', emoji: '🦩', name: 'Flamingo', habitat: 'sky' },
  { id: 'swan', emoji: '🦢', name: 'Cisne', habitat: 'sky' }, // Can be water too, but flies
  { id: 'dragonfly', emoji: '蜻', name: 'Libélula', habitat: 'sky' }, // Using closest emoji or generic bug 🐞 if font fails
  { id: 'ladybug', emoji: '🐞', name: 'Joaninha', habitat: 'sky' },
  { id: 'mosquito', emoji: '🦟', name: 'Mosquito', habitat: 'sky' },
  { id: 'dove', emoji: '🕊️', name: 'Pomba', habitat: 'sky' },
  { id: 'plane', emoji: '✈️', name: 'Avião', habitat: 'sky' }, // Bonus object
  { id: 'rocket', emoji: '🚀', name: 'Foguete', habitat: 'sky' }, // Bonus object
  { id: 'balloon', emoji: '🎈', name: 'Balão', habitat: 'sky' }, // Bonus object

  // --- FAZENDA/DOMÉSTICOS ---
  { id: 'cow', emoji: '🐮', name: 'Vaca', habitat: 'farm' },
  { id: 'pig', emoji: '🐷', name: 'Porco', habitat: 'farm' },
  { id: 'chicken', emoji: '🐔', name: 'Galinha', habitat: 'farm' },
  { id: 'horse', emoji: '🐴', name: 'Cavalo', habitat: 'farm' },
  { id: 'dog', emoji: '🐶', name: 'Cachorro', habitat: 'farm' },
  { id: 'cat', emoji: '🐱', name: 'Gato', habitat: 'farm' },
  { id: 'sheep', emoji: '🐑', name: 'Ovelha', habitat: 'farm' },
  { id: 'goat', emoji: '🐐', name: 'Bode', habitat: 'farm' },
  { id: 'duck', emoji: '🦆', name: 'Pato', habitat: 'farm' },
  { id: 'rooster', emoji: '🐓', name: 'Galo', habitat: 'farm' },
  { id: 'mouse', emoji: '🐭', name: 'Rato', habitat: 'farm' },
  { id: 'rabbit', emoji: '🐰', name: 'Coelho', habitat: 'farm' },
  { id: 'chick', emoji: '🐤', name: 'Pintinho', habitat: 'farm' },
  { id: 'tractor', emoji: '🚜', name: 'Trator', habitat: 'farm' }, // Bonus object
];

const HABITATS = [
  { id: 'forest', name: 'Floresta', emoji: '🌳', color: 'bg-green-500 border-green-700' },
  { id: 'ocean', name: 'Mar', emoji: '🌊', color: 'bg-cyan-500 border-cyan-700' },
  { id: 'sky', name: 'Céu', emoji: '☁️', color: 'bg-sky-400 border-sky-600' },
  { id: 'farm', name: 'Fazenda', emoji: '🚜', color: 'bg-amber-500 border-amber-700' },
];

const HabitatGame: React.FC<HabitatGameProps> = ({ onBack }) => {
  const [currentAnimal, setCurrentAnimal] = useState<Animal | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [milestoneCount, setMilestoneCount] = useState(0); // Conta ciclos de 5
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    nextAnimal();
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
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.linearRampToValueAtTime(1000, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    } else if (type === 'wrong') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
    } else if (type === 'celebration') {
        [400, 500, 600, 800].forEach((freq, i) => {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.frequency.value = freq;
            g.gain.setValueAtTime(0.1, now + i*0.1);
            g.gain.exponentialRampToValueAtTime(0.001, now + i*0.1 + 0.2);
            o.connect(g);
            g.connect(ctx.destination);
            o.start(now + i*0.1);
            o.stop(now + i*0.1 + 0.2);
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

  const nextAnimal = () => {
    const random = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    setCurrentAnimal(random);
    setFeedback(null);
    speak(`Onde o ${random.name} mora?`);
  };

  const handleHabitatClick = (habitatId: HabitatType) => {
    if (!currentAnimal || feedback || showCelebration) return;

    if (currentAnimal.habitat === habitatId) {
      setFeedback('correct');
      playSoundEffect('correct');
      
      const newScore = score + 1;
      setScore(newScore);
      
      // Feedback imediato com controle de evento onend
      window.speechSynthesis.cancel();
      const text = `Isso! O ${currentAnimal.name} mora lá!`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.0;

      utterance.onend = () => {
        setTimeout(() => {
            if (newScore > 0 && newScore % 5 === 0) {
                // Incrementa o contador de "ciclos de 5"
                const newMilestone = milestoneCount + 1;
                setMilestoneCount(newMilestone);

                playSoundEffect('celebration');
                setShowCelebration(true);

                 // Se completou 3 ciclos de 5 (15 pontos), oferece a troca
                 if (newMilestone % 3 === 0) {
                     speak(`Que incrível! Você acertou muitos! Quer continuar ou escolher outro jogo?`);
                 } else {
                     speak(`Uau! Você acertou ${newScore} bichinhos!`);
                 }
            } else {
                nextAnimal();
            }
        }, 500); // Delay natural
      };

      window.speechSynthesis.speak(utterance);

    } else {
      setFeedback('wrong');
      playSoundEffect('wrong');
      speak(`Não não. Tente outro lugar.`);
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  const handleContinue = () => {
    setShowCelebration(false);
    nextAnimal();
  };

  // Verifica se é o "Grande Marco" (Múltiplo de 3 ciclos de 5)
  const isBigMilestone = milestoneCount > 0 && milestoneCount % 3 === 0;

  return (
    <div className="min-h-screen bg-lime-50 p-4 pb-20 select-none flex flex-col items-center">
      
      <div className="w-full flex justify-between items-center mb-4">
        <button 
          onClick={onBack}
          className="bg-white text-lime-700 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
        >
          ⬅ Voltar
        </button>
        <div className="bg-white px-4 py-2 rounded-xl text-lime-700 font-bold shadow-sm">
           Pontos: {score}
        </div>
      </div>

      <h2 className="text-3xl font-bold text-lime-700 mb-8">Onde eu moro? 🏡</h2>

      {/* ANIMAL CARD */}
      <div className="mb-10 relative">
          <div className={`
             w-48 h-48 bg-white rounded-full shadow-2xl flex items-center justify-center border-8 border-lime-200
             transition-all duration-500
             ${feedback === 'correct' ? 'scale-0 opacity-0 rotate-180' : 'scale-100'}
             ${feedback === 'wrong' ? 'animate-shake border-red-300' : ''}
          `}>
             <span className="text-8xl">{currentAnimal?.emoji}</span>
          </div>
          
          {feedback === 'correct' && (
             <div className="absolute inset-0 flex items-center justify-center animate-bounce">
                <span className="text-8xl">✅</span>
             </div>
          )}
      </div>

      <p className="text-xl font-bold text-lime-800 mb-6 text-center animate-pulse">
         Toque na casa do {currentAnimal?.name}!
      </p>

      {/* HABITATS GRID */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
         {HABITATS.map((habitat) => (
             <button
               key={habitat.id}
               onClick={() => handleHabitatClick(habitat.id as HabitatType)}
               className={`
                  h-32 rounded-2xl flex flex-col items-center justify-center shadow-lg border-b-8 transition-all active:translate-y-2 active:border-b-0
                  ${habitat.color} text-white
                  ${feedback === 'correct' && currentAnimal?.habitat === habitat.id ? 'ring-4 ring-yellow-300 scale-105' : ''}
               `}
             >
                <span className="text-5xl mb-2 filter drop-shadow-md">{habitat.emoji}</span>
                <span className="font-bold text-lg uppercase tracking-wider">{habitat.name}</span>
             </button>
         ))}
      </div>

      {/* MODAL DE CELEBRAÇÃO */}
      {showCelebration && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
           <div className="text-center animate-bounce-in bg-white p-8 rounded-3xl border-4 border-lime-400 shadow-2xl relative max-w-sm mx-4">
              <div className="text-8xl mb-4 animate-spin-slow">🌳</div>
              <h2 className="text-4xl font-black text-lime-600 drop-shadow-sm mb-2">
                 {isBigMilestone ? "QUE JORNADA!" : "MUITO BEM!"}
              </h2>
              <p className="text-xl text-gray-600 font-bold">
                 {isBigMilestone 
                    ? `Você já sabe onde ${score} bichinhos moram!`
                    : `Você ajudou ${score} animais!`
                 }
              </p>
              
              <div className="flex justify-center gap-2 mt-6">
                 {['🦁','🐙','🦋','🐮'].map((emoji, i) => (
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
                         Continuar na Floresta 🌳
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

export default HabitatGame;