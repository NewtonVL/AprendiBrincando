import React, { useState } from 'react';

interface WelcomeScreenProps {
  onStart: (name: string) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length > 0) {
      onStart(name.trim());
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-sky-200 p-6 text-center">
      <div className="bg-white p-8 rounded-3xl shadow-xl border-4 border-sky-400 max-w-md w-full">
        <div className="text-6xl mb-4 bounce">👧</div>
        <h1 className="text-3xl font-bold text-sky-600 mb-2">AprendiBrincando</h1>
        <h2 className="text-xl font-semibold text-sky-400 mb-6">Olá, amiguinho!</h2>
        <p className="text-lg text-gray-600 mb-8">Qual é o seu nome?</p>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome aqui"
            className="w-full text-2xl p-4 rounded-xl border-2 border-sky-300 focus:border-sky-500 focus:outline-none text-center text-sky-700 placeholder-sky-200"
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full bg-green-500 hover:bg-green-600 text-white text-2xl font-bold py-4 rounded-xl shadow-[0_4px_0_rgb(21,128,61)] active:shadow-none active:translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Vamos Começar! 🚀
          </button>
        </form>
      </div>
    </div>
  );
};

export default WelcomeScreen;