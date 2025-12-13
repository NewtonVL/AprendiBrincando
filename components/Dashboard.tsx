import React from 'react';
import { AppView } from '../types';

interface DashboardProps {
  userName: string;
  onChangeView: (view: AppView) => void;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ userName, onChangeView, onLogout }) => {
  return (
    <div className="flex flex-col items-center min-h-screen bg-yellow-100 p-6">
      <header className="w-full flex justify-between items-center mb-10 p-4 max-w-4xl">
        <h1 className="text-2xl md:text-3xl font-bold text-orange-500">AprendiBrincando</h1>
        <div className="flex items-center gap-2">
          <div className="bg-white px-4 py-2 rounded-full border-2 border-orange-300 shadow-sm hidden sm:block">
            <span className="text-lg font-bold text-orange-500">👋 Oi, {userName}!</span>
          </div>
          
          {/* Botão Área dos Pais */}
          <button 
            onClick={() => onChangeView(AppView.PARENT_AREA)}
            className="bg-white text-gray-500 px-3 py-2 rounded-full border-2 border-gray-200 shadow-sm hover:bg-gray-50 active:scale-95 transition-all"
            title="Área dos Pais"
          >
            ⚙️ Pais
          </button>

          <button 
            onClick={onLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-full font-bold text-sm shadow-md hover:bg-red-600 active:translate-y-1 transition-all"
          >
            Sair
          </button>
        </div>
      </header>

      <div className="sm:hidden mb-6 bg-white px-4 py-2 rounded-full border-2 border-orange-300 shadow-sm">
         <span className="text-lg font-bold text-orange-500">👋 Oi, {userName}!</span>
      </div>

      <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 w-full max-w-4xl pb-20">
        
        {/* 1. Minhas Tarefas */}
        <button
          onClick={() => onChangeView(AppView.STREAK_TRACKER)}
          className="bg-emerald-500 hover:bg-emerald-600 p-6 rounded-3xl shadow-[0_8px_0_rgb(6,95,70)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group col-span-1 md:col-span-2 border-4 border-emerald-300"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform animate-bounce">🔥</span>
          <div className="text-left">
            <span className="text-2xl font-bold block">1. Minhas Tarefas</span>
            <span className="text-sm opacity-90">Conte seus dias de sucesso!</span>
          </div>
        </button>

        {/* 2. Alfabeto */}
        <button
          onClick={() => onChangeView(AppView.ALPHABET)}
          className="bg-red-400 hover:bg-red-500 p-6 rounded-3xl shadow-[0_8px_0_rgb(185,28,28)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">🅰️</span>
          <div className="text-left">
            <span className="text-2xl font-bold block">2. Alfabeto</span>
            <span className="text-sm opacity-90">Aprenda de A a Z</span>
          </div>
        </button>

        {/* 3. Números */}
        <button
          onClick={() => onChangeView(AppView.NUMBERS)}
          className="bg-blue-400 hover:bg-blue-500 p-6 rounded-3xl shadow-[0_8px_0_rgb(29,78,216)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">🔢</span>
          <div className="text-left">
            <span className="text-2xl font-bold block">3. Números</span>
            <span className="text-sm opacity-90">Conte até 20</span>
          </div>
        </button>

        {/* 4. Cozinha das Formas */}
        <button
          onClick={() => onChangeView(AppView.SHAPE_KITCHEN)}
          className="bg-amber-500 hover:bg-amber-600 p-6 rounded-3xl shadow-[0_8px_0_rgb(217,119,6)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">🍕</span>
          <div className="text-left">
            <span className="text-2xl font-bold block">4. Cozinha das Formas</span>
            <span className="text-sm opacity-90">Alimente o Chef!</span>
          </div>
        </button>

        {/* 5. Onde eu moro? */}
        <button
          onClick={() => onChangeView(AppView.HABITAT_GAME)}
          className="bg-lime-500 hover:bg-lime-600 p-6 rounded-3xl shadow-[0_8px_0_rgb(101,163,13)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">🦁</span>
          <div className="text-left">
            <span className="text-2xl font-bold block">5. Onde eu moro?</span>
            <span className="text-sm opacity-90">Cada bicho em sua casa</span>
          </div>
        </button>

        {/* 6. Sentimentos */}
        <button
          onClick={() => onChangeView(AppView.EMOTION_GAME)}
          className="bg-violet-500 hover:bg-violet-600 p-6 rounded-3xl shadow-[0_8px_0_rgb(124,58,237)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">😊</span>
          <div className="text-left">
            <span className="text-2xl font-bold block">6. Sentimentos</span>
            <span className="text-sm opacity-90">Como estou me sentindo?</span>
          </div>
        </button>

        {/* 7. Memória */}
        <button
          onClick={() => onChangeView(AppView.MEMORY_GAME)}
          className="bg-teal-400 hover:bg-teal-500 p-6 rounded-3xl shadow-[0_8px_0_rgb(13,148,136)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">🧠</span>
          <div className="text-left">
             <span className="text-2xl font-bold block">7. Memória</span>
             <span className="text-sm opacity-90">Ache os pares</span>
          </div>
        </button>

        {/* 8. Encaixe Mágico */}
        <button
          onClick={() => onChangeView(AppView.SHADOW_GAME)}
          className="bg-purple-400 hover:bg-purple-500 p-6 rounded-3xl shadow-[0_8px_0_rgb(126,34,206)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">🧩</span>
          <div className="text-left">
             <span className="text-2xl font-bold block">8. Encaixe Mágico</span>
             <span className="text-sm opacity-90">Junte as formas</span>
          </div>
        </button>

        {/* 9. Meu Corpinho */}
        <button
          onClick={() => onChangeView(AppView.BODY_GAME)}
          className="bg-rose-500 hover:bg-rose-600 p-6 rounded-3xl shadow-[0_8px_0_rgb(225,29,72)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">🫀</span>
          <div className="text-left">
            <span className="text-2xl font-bold block">9. Meu Corpinho</span>
            <span className="text-sm opacity-90">Descubra os órgãos e partes!</span>
          </div>
        </button>

        {/* 10. Qual é o Diferente? */}
        <button
          onClick={() => onChangeView(AppView.ODD_ONE_OUT)}
          className="bg-indigo-400 hover:bg-indigo-500 p-6 rounded-3xl shadow-[0_8px_0_rgb(67,56,202)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">🤔</span>
          <div className="text-left">
             <span className="text-2xl font-bold block">10. Qual é o Diferente?</span>
             <span className="text-sm opacity-90">Ache o intruso</span>
          </div>
        </button>

        {/* 11. Festa dos Balões */}
        <button
          onClick={() => onChangeView(AppView.BALLOON_GAME)}
          className="bg-pink-500 hover:bg-pink-600 p-6 rounded-3xl shadow-[0_8px_0_rgb(219,39,119)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform animate-pulse">🎈</span>
          <div className="text-left">
            <span className="text-2xl font-bold block">11. Festa dos Balões</span>
            <span className="text-sm opacity-90">Estoure as cores!</span>
          </div>
        </button>

        {/* 12. Fale Comigo! */}
        <button
          onClick={() => onChangeView(AppView.SPEAKING_GAME)}
          className="bg-cyan-400 hover:bg-cyan-500 p-6 rounded-3xl shadow-[0_8px_0_rgb(8,145,178)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">🎙️</span>
          <div className="text-left">
            <span className="text-2xl font-bold block">12. Fale Comigo!</span>
            <span className="text-sm opacity-90">Fale o nome dos desenhos</span>
          </div>
        </button>

        {/* 13. Histórias */}
        <button
          onClick={() => onChangeView(AppView.STORY_MAKER)}
          className="bg-pink-400 hover:bg-pink-500 p-6 rounded-3xl shadow-[0_8px_0_rgb(190,24,93)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">📖</span>
          <div className="text-left">
             <span className="text-2xl font-bold block">13. Histórias</span>
             <span className="text-sm opacity-90">Crie sua aventura</span>
          </div>
        </button>

        {/* 14. Piano Mágico */}
        <button
          onClick={() => onChangeView(AppView.PIANO)}
          className="bg-rose-400 hover:bg-rose-500 p-6 rounded-3xl shadow-[0_8px_0_rgb(225,29,72)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">🎹</span>
          <div className="text-left">
             <span className="text-2xl font-bold block">14. Piano Mágico</span>
             <span className="text-sm opacity-90">Crie músicas</span>
          </div>
        </button>

        {/* 15. Qual é o Som? */}
        <button
          onClick={() => onChangeView(AppView.SOUND_QUIZ)}
          className="bg-orange-400 hover:bg-orange-500 p-6 rounded-3xl shadow-[0_8px_0_rgb(194,65,12)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">👂</span>
          <div className="text-left">
             <span className="text-2xl font-bold block">15. Qual é o Som?</span>
             <span className="text-sm opacity-90">Escute e adivinhe</span>
          </div>
        </button>

        {/* 16. Lousa Mágica */}
        <button
          onClick={() => onChangeView(AppView.TRACING_GAME)}
          className="bg-sky-500 hover:bg-sky-600 p-6 rounded-3xl shadow-[0_8px_0_rgb(14,165,233)] active:shadow-none active:translate-y-2 transition-all flex flex-row items-center justify-start gap-4 text-white group"
        >
          <span className="text-6xl group-hover:scale-110 transition-transform">✏️</span>
          <div className="text-left">
            <span className="text-2xl font-bold block">16. Lousa Mágica</span>
            <span className="text-sm opacity-90">Aprenda a desenhar letras</span>
          </div>
        </button>

      </main>
    </div>
  );
};

export default Dashboard;