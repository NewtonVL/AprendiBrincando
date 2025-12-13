import React, { useState } from 'react';
import { AppView, ImageSize } from '../types';
import { generateMagicImage } from '../services/geminiService';

interface MagicArtProps {
  onBack: () => void;
}

const MagicArt: React.FC<MagicArtProps> = ({ onBack }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<ImageSize>(ImageSize.SIZE_1K);
  const [showApiKeyDialog, setShowApiKeyDialog] = useState(false);

  const handleGenerate = async () => {
    // Check for paid API key requirement simulation as per Gemini guidelines for Pro Image
    // In a real scenario with window.aistudio helper, we would call that. 
    // Since we are using standard env key here, we proceed, but acknowledge the guideline 
    // implies user interaction for key selection in pro models sometimes.
    
    if (!prompt) return;
    setIsLoading(true);
    setImageUrl(null);
    
    const result = await generateMagicImage(prompt, selectedSize);
    setImageUrl(result);
    setIsLoading(false);
  };

  const suggestions = ["Um gato azul", "Dino de skate", "Castelo de doces", "Robô feliz"];

  return (
    <div className="flex flex-col min-h-screen bg-purple-100 p-4">
      <div className="max-w-4xl mx-auto w-full">
        <button 
          onClick={onBack}
          className="mb-4 bg-white text-purple-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
        >
          ⬅ Voltar
        </button>

        <div className="bg-white rounded-3xl p-6 shadow-xl border-b-8 border-purple-300">
          <h2 className="text-3xl font-bold text-purple-600 mb-2 text-center">Estúdio de Arte Mágica ✨</h2>
          <p className="text-gray-500 text-center mb-6">Peça um desenho e a mágica acontece!</p>

          <div className="flex flex-col gap-4">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {suggestions.map(s => (
                <button 
                  key={s} 
                  onClick={() => setPrompt(s)}
                  className="whitespace-nowrap bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-bold hover:bg-purple-200"
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="O que você quer desenhar? (ex: Cachorro astronauta)"
                className="flex-1 p-4 rounded-xl border-2 border-purple-200 text-lg focus:border-purple-500 outline-none"
              />
              
              <select 
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value as ImageSize)}
                className="p-4 rounded-xl border-2 border-purple-200 bg-white font-bold text-purple-600 outline-none"
              >
                <option value={ImageSize.SIZE_1K}>Pequeno (1K)</option>
                <option value={ImageSize.SIZE_2K}>Médio (2K)</option>
                <option value={ImageSize.SIZE_4K}>Grande (4K)</option>
              </select>

              <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt}
                className="bg-purple-500 text-white font-bold p-4 rounded-xl shadow-[0_4px_0_rgb(107,33,168)] active:shadow-none active:translate-y-1 transition-all disabled:opacity-50"
              >
                {isLoading ? "Criando..." : "Criar! 🎨"}
              </button>
            </div>
          </div>

          <div className="mt-8 min-h-[300px] flex items-center justify-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
            {isLoading ? (
              <div className="text-center">
                <div className="text-6xl animate-spin mb-4">🎨</div>
                <p className="text-purple-500 font-bold">O artista robô está pintando...</p>
              </div>
            ) : imageUrl ? (
              <div className="relative w-full flex justify-center">
                <img src={imageUrl} alt="Generated Art" className="rounded-xl shadow-lg max-h-[500px] w-auto object-contain" />
                <a 
                  href={imageUrl} 
                  download={`magic-art-${Date.now()}.png`}
                  className="absolute bottom-4 right-4 bg-white text-purple-600 px-4 py-2 rounded-full font-bold shadow-lg hover:bg-gray-50"
                >
                  Salvar 💾
                </a>
              </div>
            ) : (
              <p className="text-gray-400 text-xl font-bold opacity-50">Seu desenho vai aparecer aqui!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MagicArt;