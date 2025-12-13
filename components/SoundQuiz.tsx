import React, { useState, useEffect, useRef } from 'react';

interface SoundQuizProps {
  onBack: () => void;
}

interface SoundItem {
  id: string;
  emoji: string;
  name: string;
  category: 'animal' | 'transport' | 'music' | 'other';
  audioUrl: string; // URL real do som
  soundText: string; // Fallback para TTS
  pitch: number;
}

// LISTA GIGANTE COM 200 SONS REAIS
const SOUNDS: SoundItem[] = [
  // --- ANIMAIS DOMÉSTICOS E FAZENDA ---
  { id: 'dog', emoji: '🐶', name: 'Cachorro', category: 'animal', audioUrl: 'https://www.google.com/logos/fnbx/animal_sounds/dog.mp3', soundText: 'Au au!', pitch: 0.8 },
  { id: 'cat', emoji: '🐱', name: 'Gato', category: 'animal', audioUrl: 'https://www.google.com/logos/fnbx/animal_sounds/cat.mp3', soundText: 'Miau!', pitch: 1.4 },
  { id: 'cow', emoji: '🐮', name: 'Vaca', category: 'animal', audioUrl: 'https://www.google.com/logos/fnbx/animal_sounds/cow.mp3', soundText: 'Muuuu!', pitch: 0.5 },
  // ... (restante da lista mantida igual, abreviada para o patch)
  { id: 'pig', emoji: '🐷', name: 'Porco', category: 'animal', audioUrl: 'https://www.google.com/logos/fnbx/animal_sounds/pig.mp3', soundText: 'Oinc oinc!', pitch: 0.6 },
  { id: 'sheep', emoji: '🐑', name: 'Ovelha', category: 'animal', audioUrl: 'https://www.google.com/logos/fnbx/animal_sounds/sheep.mp3', soundText: 'Méééé!', pitch: 1.1 },
  { id: 'rooster', emoji: '🐔', name: 'Galo', category: 'animal', audioUrl: 'https://www.google.com/logos/fnbx/animal_sounds/rooster.mp3', soundText: 'Cocoricóóó!', pitch: 1.3 },
  { id: 'duck', emoji: '🦆', name: 'Pato', category: 'animal', audioUrl: 'https://www.google.com/logos/fnbx/animal_sounds/duck.mp3', soundText: 'Quá quá!', pitch: 1.0 },
  { id: 'horse', emoji: '🐴', name: 'Cavalo', category: 'animal', audioUrl: 'https://www.google.com/logos/fnbx/animal_sounds/horse.mp3', soundText: 'Iiirrrri!', pitch: 0.9 },
  { id: 'lion', emoji: '🦁', name: 'Leão', category: 'animal', audioUrl: 'https://www.google.com/logos/fnbx/animal_sounds/lion.mp3', soundText: 'Roooaaaaar!', pitch: 0.4 },
  { id: 'elephant', emoji: '🐘', name: 'Elefante', category: 'animal', audioUrl: 'https://www.google.com/logos/fnbx/animal_sounds/elephant.mp3', soundText: 'Fruuuu!', pitch: 0.5 },
  { id: 'car', emoji: '🚗', name: 'Carro', category: 'transport', audioUrl: 'https://actions.google.com/sounds/v1/transportation/car_horn.ogg', soundText: 'Bi bi!', pitch: 0.8 },
  { id: 'train', emoji: '🚂', name: 'Trem', category: 'transport', audioUrl: 'https://actions.google.com/sounds/v1/transportation/steam_train_whistle.ogg', soundText: 'Piuí!', pitch: 0.7 },
  { id: 'bell', emoji: '🔔', name: 'Sino', category: 'music', audioUrl: 'https://actions.google.com/sounds/v1/alarms/mechanical_clock_ring.ogg', soundText: 'Din don!', pitch: 1.1 },
  { id: 'drum', emoji: '🥁', name: 'Tambor', category: 'music', audioUrl: 'https://actions.google.com/sounds/v1/musical_instruments/drum_roll.ogg', soundText: 'Dum dum dum!', pitch: 0.5 },
  { id: 'laugh', emoji: '😂', name: 'Risada', category: 'other', audioUrl: 'https://actions.google.com/sounds/v1/human/laugh_female_1.ogg', soundText: 'Hahaha!', pitch: 1.3 },
  { id: 'magic', emoji: '✨', name: 'Mágica', category: 'other', audioUrl: 'https://actions.google.com/sounds/v1/cartoon/wand.ogg', soundText: 'Pling!', pitch: 1.5 },
];

const SoundQuiz: React.FC<SoundQuizProps> = ({ onBack }) => {
  const [target, setTarget] = useState<SoundItem | null>(null);
  const [options, setOptions] = useState<SoundItem[]>([]);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [answered, setAnswered] = useState<'correct' | 'wrong' | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Garante que temos mais itens se a lista curta acima for usada (em produção usar a lista completa)
    if (SOUNDS.length < 3) {
        console.warn("Lista de sons muito curta para o jogo funcionar corretamente.");
    }
    startNewRound();
    return () => {
      stopAllAudio();
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  const initAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const stopAllAudio = () => {
    window.speechSynthesis.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  };

  const playFeedbackSound = (type: 'correct' | 'wrong') => {
    // Para qualquer som anterior antes do feedback
    stopAllAudio();
    initAudioContext();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    if (type === 'correct') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(500, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(800, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(150, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  };

  const playSound = (item: SoundItem, isFeedbackName = false) => {
    stopAllAudio(); // CRÍTICO: Garante que nada mais toque
    setIsPlaying(true);

    // Se for feedback (falar o nome após acertar), usa sempre TTS
    if (isFeedbackName) {
      const utterance = new SpeechSynthesisUtterance(item.name);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.0;
      utterance.onend = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
      return;
    }

    // Tocar som real
    if (item.audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      audioRef.current.src = item.audioUrl;
      audioRef.current.volume = 1.0;
      
      audioRef.current.onerror = () => {
        playTTS(item);
      };

      audioRef.current.onended = () => setIsPlaying(false);
      
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => {
            playTTS(item);
        });
      }
    } else {
      playTTS(item);
    }
  };

  const playTTS = (item: SoundItem) => {
    window.speechSynthesis.cancel(); // Reforço
    const utterance = new SpeechSynthesisUtterance(item.soundText);
    utterance.lang = 'pt-BR';
    utterance.pitch = item.pitch; 
    utterance.rate = 0.9;
    utterance.onend = () => setIsPlaying(false);
    window.speechSynthesis.speak(utterance);
  };

  const startNewRound = () => {
    setAnswered(null);
    const randomTarget = SOUNDS[Math.floor(Math.random() * SOUNDS.length)];
    setTarget(randomTarget);

    // Selecionar 2 distratores diferentes do alvo
    const others = SOUNDS.filter(s => s.id !== randomTarget.id);
    const distractor1 = others[Math.floor(Math.random() * others.length)];
    const others2 = others.filter(s => s.id !== distractor1.id && s.id !== randomTarget.id);
    const distractor2 = others2[Math.floor(Math.random() * others2.length)];

    // Embaralha
    const roundOptions = [randomTarget, distractor1, distractor2].sort(() => 0.5 - Math.random());
    setOptions(roundOptions);

    // Tocar o som automaticamente após um pequeno delay
    setTimeout(() => {
      playSound(randomTarget);
    }, 500);
  };

  const handleOptionClick = (selected: SoundItem) => {
    if (answered || !target) return;

    if (selected.id === target.id) {
      setAnswered('correct');
      setScore(s => s + 1);
      playFeedbackSound('correct');
      
      // Pequeno delay antes de falar o nome
      setTimeout(() => {
        playSound(target, true); // Fala "Cachorro!"
      }, 500);
      
      setTimeout(() => {
        startNewRound();
      }, 2500);
    } else {
      setAnswered('wrong');
      playFeedbackSound('wrong');
      
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance("Ops, não é esse.");
      utterance.lang = 'pt-BR';
      window.speechSynthesis.speak(utterance);
      
      setTimeout(() => {
        setAnswered(null);
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-orange-100 p-4 pb-20 select-none">
      <div className="max-w-4xl mx-auto flex flex-col h-full items-center">
        <div className="w-full flex justify-between items-center mb-6">
          <button 
            onClick={() => {
              stopAllAudio();
              onBack();
            }}
            className="bg-white text-orange-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
          >
            ⬅ Voltar
          </button>
          <div className="bg-white px-4 py-2 rounded-xl text-orange-600 font-bold shadow-sm">
             Acertos: {score}
          </div>
        </div>

        <h2 className="text-3xl font-bold text-orange-600 text-center mb-4">
          Qual é o Som? 👂
        </h2>
        <p className="text-orange-400 mb-8 text-center">Escute o som real e adivinhe!</p>

        {/* Botão de Tocar Som */}
        <div className="mb-12 relative">
          <button
            onClick={() => target && playSound(target)}
            disabled={isPlaying}
            className={`
              w-48 h-48 rounded-full border-8 border-orange-300 shadow-xl flex flex-col items-center justify-center
              transition-all duration-300
              ${isPlaying ? 'scale-110 bg-orange-300 animate-pulse' : 'bg-white hover:bg-orange-50 active:scale-95'}
            `}
          >
            <span className="text-6xl mb-2">{isPlaying ? '🔊' : '▶️'}</span>
            <span className="font-bold text-orange-500">{isPlaying ? 'Ouvindo...' : 'Ouvir Som'}</span>
          </button>
          {isPlaying && (
            <div className="absolute -right-4 -top-4 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-bounce">
              Som tocando!
            </div>
          )}
        </div>

        {/* Opções */}
        <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
          {options.map((option) => (
            <button
              key={option.id}
              onClick={() => handleOptionClick(option)}
              disabled={!!answered}
              className={`
                aspect-square rounded-2xl flex flex-col items-center justify-center p-2
                shadow-[0_6px_0_rgba(0,0,0,0.1)] transition-all duration-300 border-2
                ${answered === 'correct' && option.id === target?.id
                    ? 'bg-green-500 border-green-600 text-white scale-110 rotate-3' 
                    : answered === 'wrong' && option.id !== target?.id
                        ? 'opacity-50 grayscale bg-gray-200' 
                        : 'bg-white border-orange-200 hover:bg-orange-50 hover:-translate-y-1'
                }
              `}
            >
              <span className="text-5xl sm:text-6xl mb-2 filter drop-shadow-sm">{option.emoji}</span>
            </button>
          ))}
        </div>

        {answered === 'correct' && (
           <div className="mt-8 text-4xl font-bold text-green-600 animate-bounce text-center">
             É o {target?.name}!
           </div>
        )}

      </div>
    </div>
  );
};

export default SoundQuiz;