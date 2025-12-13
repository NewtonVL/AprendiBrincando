import React, { useState, useEffect, useRef } from 'react';

interface EmotionGameProps {
  onBack: () => void;
}

type EmotionType = 'happy' | 'sad' | 'angry' | 'scared';

interface Scenario {
  id: number;
  text: string;
  emotion: EmotionType;
  emoji: string; // Emoji que representa o cenário/causa
}

// LISTA GIGANTE DE SITUAÇÕES (+50)
const SCENARIOS: Scenario[] = [
  // --- FELIZ ---
  { id: 1, text: "Ganhei um presente!", emotion: 'happy', emoji: '🎁' },
  { id: 2, text: "Estou tomando sorvete!", emotion: 'happy', emoji: '🍦' },
  { id: 3, text: "Estou brincando no parque!", emotion: 'happy', emoji: '🎡' },
  { id: 4, text: "Fiz um amigo novo!", emotion: 'happy', emoji: '🤝' },
  { id: 5, text: "Abracei a mamãe!", emotion: 'happy', emoji: '👩‍👧' },
  { id: 6, text: "Está fazendo sol!", emotion: 'happy', emoji: '☀️' },
  { id: 7, text: "Ganhei uma estrelinha!", emotion: 'happy', emoji: '⭐' },
  { id: 8, text: "Fui à praia!", emotion: 'happy', emoji: '🏖️' },
  { id: 9, text: "Comi meu doce favorito!", emotion: 'happy', emoji: '🍫' },
  { id: 10, text: "Brinquei com o cachorro!", emotion: 'happy', emoji: '🐶' },
  { id: 11, text: "É meu aniversário!", emotion: 'happy', emoji: '🎂' },
  { id: 12, text: "Ganhei um beijo do papai!", emotion: 'happy', emoji: '👨‍👦' },
  { id: 13, text: "Ouvi uma música legal!", emotion: 'happy', emoji: '🎵' },
  { id: 14, text: "Dancei na sala!", emotion: 'happy', emoji: '💃' },
  { id: 15, text: "Fiz um desenho bonito!", emotion: 'happy', emoji: '🖍️' },
  { id: 16, text: "Andei de bicicleta!", emotion: 'happy', emoji: '🚲' },
  { id: 17, text: "Achei uma flor linda!", emotion: 'happy', emoji: '🌻' },
  { id: 18, text: "Vi um arco-íris!", emotion: 'happy', emoji: '🌈' },

  // --- TRISTE ---
  { id: 20, text: "Meu balão estourou...", emotion: 'sad', emoji: '🎈💥' },
  { id: 21, text: "Caiu meu sorvete...", emotion: 'sad', emoji: '🍦⬇️' },
  { id: 22, text: "Machuquei o joelho...", emotion: 'sad', emoji: '🦵🩹' },
  { id: 23, text: "Meu brinquedo quebrou...", emotion: 'sad', emoji: '🧸💔' },
  { id: 24, text: "Está chovendo, não posso sair.", emotion: 'sad', emoji: '🌧️' },
  { id: 25, text: "Meu amigo foi embora.", emotion: 'sad', emoji: '👋😢' },
  { id: 26, text: "Perdi meu ursinho.", emotion: 'sad', emoji: '🧸❓' },
  { id: 27, text: "Levei uma bronca.", emotion: 'sad', emoji: '👉😠' },
  { id: 28, text: "Estou doente.", emotion: 'sad', emoji: '🤒' },
  { id: 29, text: "Ninguém quer brincar comigo.", emotion: 'sad', emoji: '🙇' },
  { id: 30, text: "O desenho rasgou.", emotion: 'sad', emoji: '📄💔' },
  { id: 31, text: "Caí da bicicleta.", emotion: 'sad', emoji: '🚲🤕' },
  { id: 32, text: "Acabou o chocolate.", emotion: 'sad', emoji: '🍫🚫' },
  { id: 33, text: "Bati o dedinho.", emotion: 'sad', emoji: '🦶😖' },

  // --- BRAVO ---
  { id: 40, text: "Não quero dormir!", emotion: 'angry', emoji: '🛌🚫' },
  { id: 41, text: "Derrubaram minha torre!", emotion: 'angry', emoji: '🧱💥' },
  { id: 42, text: "Tiraram meu brinquedo!", emotion: 'angry', emoji: '😠' },
  { id: 43, text: "Comeram meu doce!", emotion: 'angry', emoji: '🍬🚫' },
  { id: 44, text: "Não quero tomar banho!", emotion: 'angry', emoji: '🚿🚫' },
  { id: 45, text: "Desligaram a TV!", emotion: 'angry', emoji: '📺⬛' },
  { id: 46, text: "Me empurraram!", emotion: 'angry', emoji: '✋😡' },
  { id: 47, text: "Não consegui montar o jogo!", emotion: 'angry', emoji: '🧩😤' },
  { id: 48, text: "Meu irmão pegou meu lugar!", emotion: 'angry', emoji: '💺🚫' },
  { id: 49, text: "Pisei na lama!", emotion: 'angry', emoji: '👟💩' },
  { id: 50, text: "O cachorro mordeu meu sapato!", emotion: 'angry', emoji: '🐕👟' },
  { id: 51, text: "Não quero comer verdura!", emotion: 'angry', emoji: '🥦🤢' },

  // --- ASSUSTADO ---
  { id: 60, text: "Ouvi um trovão!", emotion: 'scared', emoji: '⛈️' },
  { id: 61, text: "Está tudo escuro!", emotion: 'scared', emoji: '🌑' },
  { id: 62, text: "Vi uma aranha grande!", emotion: 'scared', emoji: '🕷️' },
  { id: 63, text: "Ouvi um barulho estranho!", emotion: 'scared', emoji: '🔊❓' },
  { id: 64, text: "Achei que vi um fantasma!", emotion: 'scared', emoji: '👻' },
  { id: 65, text: "Um cachorro latiu forte!", emotion: 'scared', emoji: '🐕🔊' },
  { id: 66, text: "Me perdi no mercado!", emotion: 'scared', emoji: '🛒😨' },
  { id: 67, text: "A porta bateu sozinha!", emotion: 'scared', emoji: '🚪💥' },
  { id: 68, text: "Vi um filme de monstro!", emotion: 'scared', emoji: '👹' },
  { id: 69, text: "Tinha um bicho no meu quarto!", emotion: 'scared', emoji: '🐛🛏️' },
  { id: 70, text: "O palhaço era feio!", emotion: 'scared', emoji: '🤡' },
  { id: 71, text: "A luz apagou de repente!", emotion: 'scared', emoji: '💡🚫' },
];

const EMOTIONS = [
  { id: 'happy', label: 'Feliz', emoji: '😄', color: 'bg-yellow-400 border-yellow-600' },
  { id: 'sad', label: 'Triste', emoji: '😢', color: 'bg-blue-400 border-blue-600' },
  { id: 'angry', label: 'Bravo', emoji: '😡', color: 'bg-red-500 border-red-700' },
  { id: 'scared', label: 'Assustado', emoji: '😱', color: 'bg-purple-500 border-purple-700' },
];

const EmotionGame: React.FC<EmotionGameProps> = ({ onBack }) => {
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    nextScenario();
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
        [400, 500, 600, 800].forEach((freq, i) => {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = 'triangle';
            o.frequency.value = freq;
            g.gain.setValueAtTime(0.1, now + i*0.1);
            g.gain.exponentialRampToValueAtTime(0.001, now + i*0.1 + 0.3);
            o.connect(g);
            g.connect(ctx.destination);
            o.start(now + i*0.1);
            o.stop(now + i*0.1 + 0.3);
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

  const nextScenario = () => {
    const random = SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)];
    setCurrentScenario(random);
    setFeedback(null);
    speak(random.text + " Como eu fico?");
  };

  const handleEmotionClick = (emotionId: EmotionType) => {
    if (!currentScenario || feedback || showCelebration) return;

    if (currentScenario.emotion === emotionId) {
      setFeedback('correct');
      playSoundEffect('correct');
      
      const newScore = score + 1;
      setScore(newScore);
      speak(`Isso! Fico ${EMOTIONS.find(e => e.id === emotionId)?.label}!`);

      setTimeout(() => {
        if (newScore > 0 && newScore % 5 === 0) {
            playSoundEffect('celebration');
            setShowCelebration(true);
            speak(`Parabéns! Você acertou ${newScore} sentimentos!`);
        } else {
            nextScenario();
        }
      }, 1500);

    } else {
      setFeedback('wrong');
      playSoundEffect('wrong');
      speak("Não é bem assim. Tente de novo.");
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  const handleContinue = () => {
    setShowCelebration(false);
    nextScenario();
  };

  return (
    <div className="min-h-screen bg-violet-50 p-4 pb-20 select-none flex flex-col items-center">
      
      <div className="w-full flex justify-between items-center mb-4">
        <button 
          onClick={onBack}
          className="bg-white text-violet-700 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
        >
          ⬅ Voltar
        </button>
        <div className="bg-white px-4 py-2 rounded-xl text-violet-700 font-bold shadow-sm">
           Pontos: {score}
        </div>
      </div>

      <h2 className="text-3xl font-bold text-violet-700 mb-6 text-center">Sentimentos ❤️</h2>

      {/* SCENARIO CARD */}
      <div className="bg-white p-8 rounded-3xl shadow-xl border-4 border-violet-200 mb-8 w-full max-w-lg text-center min-h-[200px] flex flex-col justify-center items-center">
         <span className="text-8xl mb-4 block animate-bounce-in">{currentScenario?.emoji}</span>
         <h3 className="text-2xl sm:text-3xl font-bold text-gray-700 leading-tight">
           "{currentScenario?.text}"
         </h3>
         <p className="text-violet-400 mt-4 text-sm font-bold uppercase">Como estou me sentindo?</p>
      </div>

      {/* EMOTION BUTTONS */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
         {EMOTIONS.map((emotion) => (
             <button
               key={emotion.id}
               onClick={() => handleEmotionClick(emotion.id as EmotionType)}
               className={`
                  p-4 rounded-2xl flex flex-col items-center justify-center shadow-lg border-b-8 transition-all active:translate-y-2 active:border-b-0
                  ${emotion.color} text-white
                  ${feedback === 'correct' && currentScenario?.emotion === emotion.id ? 'ring-4 ring-green-300 scale-105' : ''}
                  ${feedback === 'wrong' ? 'opacity-50 grayscale' : ''}
                  ${feedback === 'correct' && currentScenario?.emotion !== emotion.id ? 'opacity-50' : ''}
               `}
             >
                <span className="text-6xl mb-2 filter drop-shadow-md">{emotion.emoji}</span>
                <span className="font-bold text-xl">{emotion.label}</span>
             </button>
         ))}
      </div>
      
      {/* MODAL DE CELEBRAÇÃO */}
      {showCelebration && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
           <div className="text-center animate-bounce-in bg-white p-8 rounded-3xl border-4 border-violet-400 shadow-2xl relative max-w-sm mx-4">
              <div className="text-8xl mb-4 animate-spin-slow">🥰</div>
              <h2 className="text-4xl font-black text-violet-600 drop-shadow-sm mb-2">QUE AMOR!</h2>
              <p className="text-xl text-gray-600 font-bold">Você entende tudo de sentimentos!</p>
              
              <div className="flex justify-center gap-2 mt-6">
                 {['❤️','⭐','😊','🎉'].map((emoji, i) => (
                    <span key={i} className="text-4xl animate-bounce" style={{animationDelay: `${i*0.1}s`}}>{emoji}</span>
                 ))}
              </div>
              <button 
                 onClick={handleContinue}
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

export default EmotionGame;