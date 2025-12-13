import React, { useState, useEffect } from 'react';

interface OddOneOutGameProps {
  onBack: () => void;
}

interface Option {
  id: string;
  emoji: string;
  isIntruder: boolean;
}

interface Level {
  id: number;
  question: string;
  explanation: string;
  options: Option[];
}

const ALL_LEVELS: Level[] = [
  // --- NÍVEL 1: Básicos ---
  {
    id: 1,
    question: "Quem NÃO é uma fruta?",
    explanation: "O sapato é de calçar, não de comer!",
    options: [
      { id: '1a', emoji: '🍎', isIntruder: false },
      { id: '1b', emoji: '🍌', isIntruder: false },
      { id: '1c', emoji: '👟', isIntruder: true },
      { id: '1d', emoji: '🍇', isIntruder: false },
    ]
  },
  {
    id: 2,
    question: "Quem NÃO é um animal?",
    explanation: "O carro é um transporte!",
    options: [
      { id: '2a', emoji: '🐶', isIntruder: false },
      { id: '2b', emoji: '🚗', isIntruder: true },
      { id: '2c', emoji: '🐱', isIntruder: false },
      { id: '2d', emoji: '🐮', isIntruder: false },
    ]
  },
  {
    id: 3,
    question: "Quem NÃO voa?",
    explanation: "O cachorro anda no chão!",
    options: [
      { id: '3a', emoji: '🦅', isIntruder: false },
      { id: '3b', emoji: '🦋', isIntruder: false },
      { id: '3c', emoji: '🐶', isIntruder: true },
      { id: '3d', emoji: '✈️', isIntruder: false },
    ]
  },
  
  // --- NÍVEL 2: Cores ---
  {
    id: 4,
    question: "Quem NÃO é vermelho?",
    explanation: "O boné é azul!",
    options: [
      { id: '4a', emoji: '🍎', isIntruder: false },
      { id: '4b', emoji: '🍓', isIntruder: false },
      { id: '4c', emoji: '🧢', isIntruder: true },
      { id: '4d', emoji: '🌹', isIntruder: false },
    ]
  },
  {
    id: 5,
    question: "Quem NÃO é verde?",
    explanation: "O sol é amarelo!",
    options: [
      { id: '5a', emoji: '🥦', isIntruder: false },
      { id: '5b', emoji: '🐸', isIntruder: false },
      { id: '5c', emoji: '🐊', isIntruder: false },
      { id: '5d', emoji: '☀️', isIntruder: true },
    ]
  },
  {
    id: 6,
    question: "Quem NÃO é amarelo?",
    explanation: "A uva é roxa!",
    options: [
      { id: '6a', emoji: '🍌', isIntruder: false },
      { id: '6b', emoji: '🍋', isIntruder: false },
      { id: '6c', emoji: '🍇', isIntruder: true },
      { id: '6d', emoji: '🌻', isIntruder: false },
    ]
  },

  // --- NÍVEL 3: Categorias ---
  {
    id: 7,
    question: "Quem NÃO é de comer?",
    explanation: "A bola é de brincar!",
    options: [
      { id: '7a', emoji: '🍕', isIntruder: false },
      { id: '7b', emoji: '⚽', isIntruder: true },
      { id: '7c', emoji: '🍔', isIntruder: false },
      { id: '7d', emoji: '🍰', isIntruder: false },
    ]
  },
  {
    id: 8,
    question: "Quem NÃO é de vestir?",
    explanation: "A maçã é de comer!",
    options: [
      { id: '8a', emoji: '👕', isIntruder: false },
      { id: '8b', emoji: '👗', isIntruder: false },
      { id: '8c', emoji: '🍎', isIntruder: true },
      { id: '8d', emoji: '👖', isIntruder: false },
    ]
  },
  {
    id: 9,
    question: "Quem NÃO é brinquedo?",
    explanation: "A panela é de cozinhar!",
    options: [
      { id: '9a', emoji: '🧸', isIntruder: false },
      { id: '9b', emoji: '🪁', isIntruder: false },
      { id: '9c', emoji: '🍳', isIntruder: true },
      { id: '9d', emoji: '🪀', isIntruder: false },
    ]
  },

  // --- NÍVEL 4: Habitats ---
  {
    id: 10,
    question: "Quem NÃO vive no mar?",
    explanation: "A girafa vive na terra!",
    options: [
      { id: '10a', emoji: '🐠', isIntruder: false },
      { id: '10b', emoji: '🐙', isIntruder: false },
      { id: '10c', emoji: '🐬', isIntruder: false },
      { id: '10d', emoji: '🦒', isIntruder: true },
    ]
  },
  {
    id: 11,
    question: "Quem NÃO vive na fazenda?",
    explanation: "O leão vive na selva!",
    options: [
      { id: '11a', emoji: '🐮', isIntruder: false },
      { id: '11b', emoji: '🐷', isIntruder: false },
      { id: '11c', emoji: '🦁', isIntruder: true },
      { id: '11d', emoji: '🐔', isIntruder: false },
    ]
  },

  // --- NÍVEL 5: Lógica e Formas ---
  {
    id: 12,
    question: "Quem NÃO é redondo?",
    explanation: "O livro é quadrado!",
    options: [
      { id: '12a', emoji: '⚽', isIntruder: false },
      { id: '12b', emoji: '🍊', isIntruder: false },
      { id: '12c', emoji: '📒', isIntruder: true },
      { id: '12d', emoji: '🌕', isIntruder: false },
    ]
  },
  {
    id: 13,
    question: "Quem NÃO tem rodas?",
    explanation: "O barco navega na água!",
    options: [
      { id: '13a', emoji: '🚗', isIntruder: false },
      { id: '13b', emoji: '🚲', isIntruder: false },
      { id: '13c', emoji: '🚢', isIntruder: true },
      { id: '13d', emoji: '🚌', isIntruder: false },
    ]
  },

  // --- NÍVEL 6: Sentimentos e Corpo ---
  {
    id: 14,
    question: "Quem NÃO está feliz?",
    explanation: "Essa carinha está chorando!",
    options: [
      { id: '14a', emoji: '😄', isIntruder: false },
      { id: '14b', emoji: '😂', isIntruder: false },
      { id: '14c', emoji: '😁', isIntruder: false },
      { id: '14d', emoji: '😭', isIntruder: true },
    ]
  },
  {
    id: 15,
    question: "O que NÃO fica na cabeça?",
    explanation: "O sapato fica no pé!",
    options: [
      { id: '15a', emoji: '🧢', isIntruder: false },
      { id: '15b', emoji: '👓', isIntruder: false },
      { id: '15c', emoji: '👂', isIntruder: false },
      { id: '15d', emoji: '👟', isIntruder: true },
    ]
  },

  // --- NÍVEL 7: Clima e Natureza ---
  {
    id: 16,
    question: "O que NÃO é quente?",
    explanation: "O boneco de neve é gelado!",
    options: [
      { id: '16a', emoji: '☀️', isIntruder: false },
      { id: '16b', emoji: '🔥', isIntruder: false },
      { id: '16c', emoji: '🌋', isIntruder: false },
      { id: '16d', emoji: '⛄', isIntruder: true },
    ]
  },
  {
    id: 17,
    question: "O que NÃO é do céu?",
    explanation: "A flor fica no chão!",
    options: [
      { id: '17a', emoji: '🌙', isIntruder: false },
      { id: '17b', emoji: '☁️', isIntruder: false },
      { id: '17c', emoji: '🌻', isIntruder: true },
      { id: '17d', emoji: '⭐', isIntruder: false },
    ]
  },

  // --- NÍVEL 8: Casa ---
  {
    id: 18,
    question: "O que NÃO fica no banheiro?",
    explanation: "A cama fica no quarto!",
    options: [
      { id: '18a', emoji: '🚽', isIntruder: false },
      { id: '18b', emoji: '🚿', isIntruder: false },
      { id: '18c', emoji: '🛏️', isIntruder: true },
      { id: '18d', emoji: '🧻', isIntruder: false },
    ]
  },
  {
    id: 19,
    question: "O que NÃO é de limpeza?",
    explanation: "O bolo suja tudo!",
    options: [
      { id: '19a', emoji: '🧹', isIntruder: false },
      { id: '19b', emoji: '🧽', isIntruder: false },
      { id: '19c', emoji: '🎂', isIntruder: true },
      { id: '19d', emoji: '🧼', isIntruder: false },
    ]
  },

  // --- NÍVEL 9: Contagem ---
  {
    id: 20,
    question: "Qual grupo só tem UM?",
    explanation: "Aqui só tem um gato!",
    options: [
      { id: '20a', emoji: '🐶🐶', isIntruder: false },
      { id: '20b', emoji: '🐱', isIntruder: true },
      { id: '20c', emoji: '🐭🐭', isIntruder: false },
      { id: '20d', emoji: '🐰🐰', isIntruder: false },
    ]
  },

  // --- NÍVEL 10: Escrita ---
  {
    id: 21,
    question: "O que NÃO usamos para escrever?",
    explanation: "A colher é para comer!",
    options: [
      { id: '21a', emoji: '✏️', isIntruder: false },
      { id: '21b', emoji: '🖊️', isIntruder: false },
      { id: '21c', emoji: '🥄', isIntruder: true },
      { id: '21d', emoji: '🖍️', isIntruder: false },
    ]
  }
];

const OddOneOutGame: React.FC<OddOneOutGameProps> = ({ onBack }) => {
  const [gameLevels, setGameLevels] = useState<Level[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isWrong, setIsWrong] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [shuffledOptions, setShuffledOptions] = useState<Option[]>([]);

  useEffect(() => {
    // Embaralha os níveis ao iniciar para ser sempre diferente
    const shuffled = [...ALL_LEVELS].sort(() => 0.5 - Math.random());
    setGameLevels(shuffled);
    loadLevel(shuffled[0]);
    return () => window.speechSynthesis.cancel();
  }, []);

  const loadLevel = (level: Level) => {
    // Embaralha as opções do nível
    const optionsShuffled = [...level.options].sort(() => 0.5 - Math.random());
    setShuffledOptions(optionsShuffled);
    setIsSuccess(false);
    setIsWrong(null);
    speak(level.question);
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const handleOptionClick = (option: Option) => {
    if (isSuccess) return;

    if (option.isIntruder) {
      setIsSuccess(true);
      speak(`Muito bem! ${gameLevels[currentIndex].explanation}`);
      
      setTimeout(() => {
        const nextIndex = currentIndex + 1;
        if (nextIndex < gameLevels.length) {
          setCurrentIndex(nextIndex);
          loadLevel(gameLevels[nextIndex]);
        } else {
          // Reinicia
          speak("Você completou todos os desafios! Vamos começar de novo.");
          setTimeout(() => {
            const reshuffled = [...ALL_LEVELS].sort(() => 0.5 - Math.random());
            setGameLevels(reshuffled);
            setCurrentIndex(0);
            loadLevel(reshuffled[0]);
          }, 3000);
        }
      }, 3500);

    } else {
      setIsWrong(option.id);
      speak("Não é esse. Tente achar o diferente!");
      setTimeout(() => setIsWrong(null), 1000);
    }
  };

  if (gameLevels.length === 0) return <div>Carregando...</div>;

  const currentLevel = gameLevels[currentIndex];

  return (
    <div className="min-h-screen bg-indigo-100 p-4 pb-20 select-none">
      <div className="max-w-4xl mx-auto flex flex-col h-full items-center">
        
        <div className="w-full flex justify-between items-center mb-6">
          <button 
            onClick={() => {
              window.speechSynthesis.cancel();
              onBack();
            }}
            className="bg-white text-indigo-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
          >
            ⬅ Voltar
          </button>
          <div className="bg-white px-4 py-2 rounded-xl text-indigo-600 font-bold shadow-sm">
             Pontos: {currentIndex}
          </div>
        </div>

        <h2 className="text-3xl font-bold text-indigo-600 text-center mb-8">
          Qual é o Diferente? 🤔
        </h2>

        <div className="bg-white p-6 rounded-3xl shadow-lg mb-8 w-full max-w-lg text-center border-4 border-indigo-200">
           <h3 className="text-2xl font-bold text-gray-700">{currentLevel.question}</h3>
        </div>

        <div className="grid grid-cols-2 gap-6 w-full max-w-md">
           {shuffledOptions.map((option) => (
             <button
               key={option.id}
               onClick={() => handleOptionClick(option)}
               className={`
                 aspect-square rounded-3xl flex items-center justify-center text-6xl sm:text-7xl shadow-md border-4 transition-all duration-300
                 ${isSuccess && option.isIntruder 
                    ? 'bg-green-500 border-green-600 scale-110 rotate-6' 
                    : isWrong === option.id 
                        ? 'bg-red-200 border-red-400 shake' 
                        : 'bg-white border-indigo-100 hover:bg-indigo-50 hover:scale-105 active:scale-95'
                 }
               `}
             >
               {option.emoji}
             </button>
           ))}
        </div>

        {isSuccess && (
           <div className="mt-8 text-xl sm:text-2xl font-bold text-green-600 animate-bounce text-center bg-white/80 p-4 rounded-xl border-2 border-green-200">
             🎉 {currentLevel.explanation}
           </div>
        )}

      </div>
    </div>
  );
};

export default OddOneOutGame;