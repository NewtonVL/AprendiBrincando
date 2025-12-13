import React, { useState, useEffect } from 'react';
import { generateStory } from '../services/geminiService';

interface StoryMakerProps {
  onBack: () => void;
}

// BANCO DE DADOS EXPANDIDO (Muitas opções para diversidade)
const ALL_CHARACTERS = [
  { id: 'lion', emoji: '🦁', name: 'Leãozinho' },
  { id: 'robot', emoji: '🤖', name: 'Robô' },
  { id: 'dino', emoji: '🦖', name: 'Dino' },
  { id: 'fairy', emoji: '🧚', name: 'Fada' },
  { id: 'astronaut', emoji: '👨‍🚀', name: 'Astronauta' },
  { id: 'cat', emoji: '🐱', name: 'Gatinho' },
  { id: 'dog', emoji: '🐶', name: 'Cachorrinho' },
  { id: 'unicorn', emoji: '🦄', name: 'Unicórnio' },
  { id: 'pirate', emoji: '🏴‍☠️', name: 'Pirata' },
  { id: 'mermaid', emoji: '🧜‍♀️', name: 'Sereia' },
  { id: 'ninja', emoji: '🥷', name: 'Ninja' },
  { id: 'princess', emoji: '👸', name: 'Princesa' },
  { id: 'alien', emoji: '👽', name: 'Alien' },
  { id: 'superhero', emoji: '🦸', name: 'Herói' },
  { id: 'bear', emoji: '🐻', name: 'Ursinho' },
];

const ALL_PLACES = [
  { id: 'castle', emoji: '🏰', name: 'Castelo' },
  { id: 'forest', emoji: '🌳', name: 'Floresta' },
  { id: 'space', emoji: '🚀', name: 'Espaço' },
  { id: 'beach', emoji: '🏖️', name: 'Praia' },
  { id: 'farm', emoji: '🚜', name: 'Fazenda' },
  { id: 'cloud', emoji: '☁️', name: 'Nuvens' },
  { id: 'school', emoji: '🏫', name: 'Escola' },
  { id: 'volcano', emoji: '🌋', name: 'Vulcão' },
  { id: 'city', emoji: '🏙️', name: 'Cidade' },
  { id: 'underwater', emoji: '🐠', name: 'Fundo do Mar' },
  { id: 'circus', emoji: '🎪', name: 'Circo' },
  { id: 'cave', emoji: '🪨', name: 'Caverna' },
  { id: 'candy', emoji: '🍭', name: 'Mundo Doce' },
  { id: 'moon', emoji: '🌙', name: 'Lua' },
];

const ALL_OBJECTS = [
  { id: 'ball', emoji: '⚽', name: 'Bola Mágica' },
  { id: 'cake', emoji: '🎂', name: 'Bolo Gigante' },
  { id: 'guitar', emoji: '🎸', name: 'Violão' },
  { id: 'present', emoji: '🎁', name: 'Presente' },
  { id: 'key', emoji: '🔑', name: 'Chave Dourada' },
  { id: 'hat', emoji: '🎩', name: 'Cartola' },
  { id: 'map', emoji: '🗺️', name: 'Mapa' },
  { id: 'sword', emoji: '🗡️', name: 'Espada' },
  { id: 'wand', emoji: '🪄', name: 'Varinha' },
  { id: 'book', emoji: '📕', name: 'Livro' },
  { id: 'potion', emoji: '🧪', name: 'Poção' },
  { id: 'diamond', emoji: '💎', name: 'Diamante' },
  { id: 'flower', emoji: '🌺', name: 'Flor Rara' },
  { id: 'pizza', emoji: '🍕', name: 'Pizza' },
];

const StoryMaker: React.FC<StoryMakerProps> = ({ onBack }) => {
  const [step, setStep] = useState(0); // 0: Char, 1: Place, 2: Object, 3: Generating, 4: Reading
  const [selections, setSelections] = useState({
    character: null as typeof ALL_CHARACTERS[0] | null,
    place: null as typeof ALL_PLACES[0] | null,
    object: null as typeof ALL_OBJECTS[0] | null,
  });
  const [story, setStory] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Estados para as opções exibidas na rodada atual (Subset aleatório)
  const [currentChars, setCurrentChars] = useState<typeof ALL_CHARACTERS>([]);
  const [currentPlaces, setCurrentPlaces] = useState<typeof ALL_PLACES>([]);
  const [currentObjects, setCurrentObjects] = useState<typeof ALL_OBJECTS>([]);

  useEffect(() => {
    shuffleOptions();
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const shuffleOptions = () => {
    // Pega 6 itens aleatórios de cada categoria para mostrar nesta rodada
    // Isso garante variedade sem poluir a tela com 20 botões
    setCurrentChars([...ALL_CHARACTERS].sort(() => 0.5 - Math.random()).slice(0, 6));
    setCurrentPlaces([...ALL_PLACES].sort(() => 0.5 - Math.random()).slice(0, 6));
    setCurrentObjects([...ALL_OBJECTS].sort(() => 0.5 - Math.random()).slice(0, 6));
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel(); // Garante interrupção de falas anteriores
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.95; 
    utterance.onend = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSelect = async (item: any) => {
    speak(item.name);
    
    if (step === 0) {
      setSelections(prev => ({ ...prev, character: item }));
      setTimeout(() => setStep(1), 500);
    } else if (step === 1) {
      setSelections(prev => ({ ...prev, place: item }));
      setTimeout(() => setStep(2), 500);
    } else if (step === 2) {
      setSelections(prev => ({ ...prev, object: item }));
      setStep(3); // Vai para loading
      
      // Gera a história
      const newStory = await generateStory(
        selections.character?.name || item.name, 
        selections.place?.name || '',
        item.name
      );
      
      setStory(newStory);
      setStep(4);
      setTimeout(() => speak(newStory), 500);
    }
  };

  const resetStory = () => {
    window.speechSynthesis.cancel();
    setStep(0);
    setSelections({ character: null, place: null, object: null });
    setStory('');
    // Embaralha de novo para novas opções!
    shuffleOptions();
  };

  const renderSelectionGrid = (items: any[], title: string, colorClass: string) => (
    <div className="animate-fade-in w-full max-w-2xl">
      <h2 className={`text-2xl sm:text-3xl font-bold text-center mb-6 ${colorClass}`}>{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => handleSelect(item)}
            className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl hover:scale-105 transition-all border-b-4 border-gray-200 flex flex-col items-center gap-2"
          >
            <span className="text-6xl">{item.emoji}</span>
            <span className="font-bold text-gray-600 text-lg text-center leading-tight">{item.name}</span>
          </button>
        ))}
      </div>
      <p className="text-center text-gray-400 text-sm mt-4">
          (As opções mudam a cada história!)
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-pink-100 p-4 pb-20 select-none flex flex-col items-center">
      
      {/* Header */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-6">
        <button 
          onClick={() => {
            window.speechSynthesis.cancel();
            onBack();
          }}
          className="bg-white text-pink-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
        >
          ⬅ Voltar
        </button>
        
        {step < 3 && (
            <div className="flex gap-2">
                <div className={`w-3 h-3 rounded-full ${step >= 0 ? 'bg-pink-500' : 'bg-pink-200'}`}></div>
                <div className={`w-3 h-3 rounded-full ${step >= 1 ? 'bg-pink-500' : 'bg-pink-200'}`}></div>
                <div className={`w-3 h-3 rounded-full ${step >= 2 ? 'bg-pink-500' : 'bg-pink-200'}`}></div>
            </div>
        )}
      </div>

      {/* Conteúdo Dinâmico */}
      {step === 0 && renderSelectionGrid(currentChars, "Quem é o herói?", "text-pink-600")}
      
      {step === 1 && renderSelectionGrid(currentPlaces, "Onde ele está?", "text-blue-600")}
      
      {step === 2 && renderSelectionGrid(currentObjects, "O que ele encontrou?", "text-purple-600")}

      {step === 3 && (
        <div className="flex flex-col items-center justify-center mt-20 text-center">
            <div className="text-8xl animate-bounce mb-4">📖</div>
            <h2 className="text-2xl font-bold text-pink-600 animate-pulse">A Ainê está escrevendo sua história...</h2>
            <div className="flex gap-4 mt-8 opacity-50">
                <span className="text-4xl">{selections.character?.emoji}</span>
                <span className="text-4xl">➜</span>
                <span className="text-4xl">{selections.place?.emoji}</span>
                <span className="text-4xl">➜</span>
                <span className="text-4xl">{selections.object?.emoji}</span>
            </div>
        </div>
      )}

      {step === 4 && (
        <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-10 shadow-2xl border-4 border-pink-300 animate-slide-up relative mt-4">
            <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 flex bg-white px-4 py-2 rounded-full border-2 border-pink-200 shadow-sm gap-4">
                 <span className="text-3xl">{selections.character?.emoji}</span>
                 <span className="text-3xl">{selections.place?.emoji}</span>
                 <span className="text-3xl">{selections.object?.emoji}</span>
            </div>

            <div className="mt-6 text-xl sm:text-2xl leading-relaxed text-gray-700 text-center font-medium font-serif">
                "{story}"
            </div>

            <div className="flex justify-center gap-4 mt-8 flex-wrap">
                <button 
                  onClick={() => speak(story)}
                  className={`px-6 py-3 rounded-full font-bold text-white shadow-lg transition-all flex items-center gap-2
                    ${isSpeaking ? 'bg-orange-400 animate-pulse' : 'bg-green-500 hover:bg-green-600 active:translate-y-1'}
                  `}
                >
                  {isSpeaking ? '🔊 Lendo...' : '▶️ Ouvir de novo'}
                </button>

                <button 
                  onClick={resetStory}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-full font-bold shadow-lg active:translate-y-1"
                >
                  🔄 Nova História
                </button>
            </div>
        </div>
      )}

    </div>
  );
};

export default StoryMaker;