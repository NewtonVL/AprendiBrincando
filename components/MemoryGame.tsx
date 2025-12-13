import React, { useState, useEffect, useRef } from 'react';

interface MemoryGameProps {
  onBack: () => void;
}

interface Card {
  id: number;
  emoji: string;
  name: string; // Para o TTS falar o nome
  isFlipped: boolean;
  isMatched: boolean;
}

// LISTA EXPANDIDA DE PARES POSSÍVEIS (DIVERSIDADE)
const AVAILABLE_PAIRS = [
  // Animais
  { emoji: '🐶', name: 'Cachorro' },
  { emoji: '🐱', name: 'Gato' },
  { emoji: '🐭', name: 'Ratinho' },
  { emoji: '🦊', name: 'Raposa' },
  { emoji: '🐻', name: 'Urso' },
  { emoji: '🐼', name: 'Panda' },
  { emoji: '🦁', name: 'Leão' },
  { emoji: '🐮', name: 'Vaquinha' },
  { emoji: '🐷', name: 'Porquinho' },
  { emoji: '🐸', name: 'Sapo' },
  { emoji: '🐵', name: 'Macaco' },
  { emoji: '🐔', name: 'Galinha' },
  { emoji: '🦄', name: 'Unicórnio' },
  { emoji: '🐝', name: 'Abelha' },
  { emoji: '🦋', name: 'Borboleta' },
  { emoji: '🐞', name: 'Joaninha' },
  { emoji: '🐢', name: 'Tartaruga' },
  { emoji: '🐙', name: 'Polvo' },
  { emoji: '🐠', name: 'Peixinho' },
  { emoji: '🦕', name: 'Dino' },
  
  // Frutas e Comidas
  { emoji: '🍎', name: 'Maçã' },
  { emoji: '🍌', name: 'Banana' },
  { emoji: '🍇', name: 'Uva' },
  { emoji: '🍉', name: 'Melancia' },
  { emoji: '🍓', name: 'Morango' },
  { emoji: '🍍', name: 'Abacaxi' },
  { emoji: '🍦', name: 'Sorvete' },
  { emoji: '🍩', name: 'Rosquinha' },
  { emoji: '🍕', name: 'Pizza' },
  { emoji: '🍔', name: 'Hambúrguer' },
  { emoji: '🥕', name: 'Cenoura' },
  { emoji: '🥦', name: 'Brócolis' },

  // Transportes
  { emoji: '🚗', name: 'Carro' },
  { emoji: '🚓', name: 'Polícia' },
  { emoji: '🚑', name: 'Ambulância' },
  { emoji: '🚒', name: 'Bombeiro' },
  { emoji: '🚲', name: 'Bicicleta' },
  { emoji: '✈️', name: 'Avião' },
  { emoji: '🚀', name: 'Foguete' },
  { emoji: '🚁', name: 'Helicóptero' },
  { emoji: '🚂', name: 'Trem' },
  { emoji: '🚢', name: 'Navio' },

  // Objetos e Natureza
  { emoji: '⚽', name: 'Bola' },
  { emoji: '🧸', name: 'Ursinho' },
  { emoji: '🎈', name: 'Balão' },
  { emoji: '🎁', name: 'Presente' },
  { emoji: '☀️', name: 'Sol' },
  { emoji: '🌙', name: 'Lua' },
  { emoji: '⭐', name: 'Estrela' },
  { emoji: '🌈', name: 'Arco-íris' },
  { emoji: '🌺', name: 'Flor' },
  { emoji: '🌳', name: 'Árvore' },
];

const MemoryGame: React.FC<MemoryGameProps> = ({ onBack }) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [moves, setMoves] = useState(0);
  const [showWin, setShowWin] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    startNewGame();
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

  const playFlipSound = () => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(500, ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  };

  const playMatchSound = () => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.05, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.2);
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

  const startNewGame = () => {
    // ALTERAÇÃO: Agora escolhe 8 pares (16 cartas) em vez de 6
    const shuffledPairs = [...AVAILABLE_PAIRS].sort(() => 0.5 - Math.random()).slice(0, 8);
    
    // Duplica e embaralha
    const gameCards: Card[] = [...shuffledPairs, ...shuffledPairs]
      .sort(() => 0.5 - Math.random())
      .map((item, index) => ({
        id: index,
        emoji: item.emoji,
        name: item.name,
        isFlipped: false,
        isMatched: false
      }));

    setCards(gameCards);
    setFlippedCards([]);
    setMoves(0);
    setShowWin(false);
    setIsProcessing(false);
    speak("Vamos achar os pares! Toque nas cartas.");
  };

  const handleCardClick = (id: number) => {
    // Bloqueios lógicos
    if (isProcessing) return;
    if (flippedCards.includes(id)) return;
    const clickedCard = cards.find(c => c.id === id);
    if (!clickedCard || clickedCard.isMatched) return;

    playFlipSound();

    // Vira a carta
    const newCards = cards.map(c => c.id === id ? { ...c, isFlipped: true } : c);
    setCards(newCards);

    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);

    // Se virou a segunda carta
    if (newFlipped.length === 2) {
      setIsProcessing(true);
      setMoves(m => m + 1);

      const firstCard = newCards.find(c => c.id === newFlipped[0]);
      const secondCard = newCards.find(c => c.id === newFlipped[1]);

      if (firstCard && secondCard && firstCard.emoji === secondCard.emoji) {
        // MATCH!
        setTimeout(() => {
          playMatchSound();
          speak(`Você achou ${firstCard.name}!`);
          setCards(prev => prev.map(c => 
            (c.id === firstCard.id || c.id === secondCard.id) 
              ? { ...c, isMatched: true } 
              : c
          ));
          setFlippedCards([]);
          setIsProcessing(false);

          // Checar vitória
          if (newCards.filter(c => !c.isMatched).length <= 2) {
            setTimeout(() => {
              setShowWin(true);
              speak("Parabéns! Você tem uma memória incrível!");
            }, 1000);
          }
        }, 500);
      } else {
        // NO MATCH
        setTimeout(() => {
          speak("Não são iguais.");
          setCards(prev => prev.map(c => 
            (c.id === newFlipped[0] || c.id === newFlipped[1])
              ? { ...c, isFlipped: false }
              : c
          ));
          setFlippedCards([]);
          setIsProcessing(false);
        }, 1500);
      }
    }
  };

  return (
    <div className="min-h-screen bg-teal-100 p-4 pb-20 select-none">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <button 
            onClick={onBack}
            className="bg-white text-teal-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
          >
            ⬅ Voltar
          </button>
          <div className="bg-white px-4 py-2 rounded-xl text-teal-600 font-bold shadow-sm">
             Jogadas: {moves}
          </div>
        </div>

        <h2 className="text-3xl font-bold text-teal-600 text-center mb-8">
          Jogo da Memória 🧠
        </h2>

        {/* ALTERAÇÃO: Grid fixo de 4 colunas para acomodar 16 cartas (4x4) */}
        <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-md mx-auto">
          {cards.map((card) => (
            <button
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className={`
                aspect-square rounded-2xl flex items-center justify-center text-4xl sm:text-5xl transition-all duration-500 transform
                ${card.isFlipped || card.isMatched 
                  ? 'bg-white rotate-y-180 shadow-inner border-4 border-teal-200' 
                  : 'bg-teal-500 shadow-[0_4px_0_rgb(13,148,136)] hover:bg-teal-400 active:translate-y-1 active:shadow-none'
                }
                ${card.isMatched ? 'opacity-50 scale-95 ring-4 ring-green-400' : ''}
              `}
              style={{ perspective: '1000px' }}
            >
              <span className={`transition-opacity duration-300 ${card.isFlipped || card.isMatched ? 'opacity-100' : 'opacity-0'}`}>
                {card.emoji}
              </span>
              {/* Verso da carta (ícone de interrogação) quando não virada */}
              {!(card.isFlipped || card.isMatched) && (
                 <span className="text-white opacity-50 text-2xl sm:text-3xl">❓</span>
              )}
            </button>
          ))}
        </div>

        {showWin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-bounce-in text-center border-4 border-teal-300">
              <div className="text-6xl mb-4">🏆</div>
              <h3 className="text-2xl font-bold text-teal-600 mb-2">Vitória!</h3>
              <p className="text-gray-600 mb-6">Você completou o jogo!</p>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={startNewGame}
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

export default MemoryGame;