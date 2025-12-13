import React, { useState, useEffect, useRef } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import Dashboard from './components/Dashboard';
import ParentArea from './components/ParentArea';
import AlphabetGame from './components/AlphabetGame';
import NumberGame from './components/NumberGame';
import ShadowGame from './components/ShadowGame';
import MemoryGame from './components/MemoryGame';
import SoundQuiz from './components/SoundQuiz';
import StoryMaker from './components/StoryMaker';
import SpeakingGame from './components/SpeakingGame';
import OddOneOutGame from './components/OddOneOutGame';
import PianoGame from './components/PianoGame';
import StreakTracker from './components/StreakTracker';
import BalloonGame from './components/BalloonGame';
import BodyGame from './components/BodyGame';
import ShapeKitchen from './components/ShapeKitchen';
import HabitatGame from './components/HabitatGame';
import EmotionGame from './components/EmotionGame';
import TracingGame from './components/TracingGame';
import { AppView } from './types';

// Chaves do LocalStorage
const LS_TIME_LIMIT = 'dinoLearn_timeLimit'; // Em minutos (Configuração Padrão)
const LS_BONUS_TIME = 'dinoLearn_bonusTime'; // Em minutos (Extra adicionado hoje)
const LS_USAGE_DATE = 'dinoLearn_usageDate'; // YYYY-MM-DD
const LS_USAGE_SECONDS = 'dinoLearn_usageSeconds';

const DEFAULT_LIMIT_MINUTES = 5; // Começa com 5 minutos para teste rápido
const IDLE_TIMEOUT_MS = 3 * 60 * 1000; // 3 Minutos em milissegundos

const App: React.FC = () => {
  const [userName, setUserName] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.WELCOME);
  
  // Lógica do Timer de Uso
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(DEFAULT_LIMIT_MINUTES);
  const [bonusMinutes, setBonusMinutes] = useState(0); 
  const [secondsUsed, setSecondsUsed] = useState(0);
  const [isTimeUp, setIsTimeUp] = useState(false);

  // Lógica de Inatividade (Idle)
  const [isIdle, setIsIdle] = useState(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 1. Carregar Dados Iniciais
  useEffect(() => {
    const savedName = localStorage.getItem('dinoLearn_name');
    if (savedName) {
      setUserName(savedName);
      setCurrentView(AppView.DASHBOARD);
    }

    // Carregar configurações de tempo
    const savedLimit = localStorage.getItem(LS_TIME_LIMIT);
    if (savedLimit) {
      const parsedLimit = parseInt(savedLimit);
      // Garante que o valor é válido, senão usa o padrão
      setTimeLimitMinutes(!isNaN(parsedLimit) ? parsedLimit : DEFAULT_LIMIT_MINUTES);
    }

    // Carregar uso de hoje
    const today = new Date().toDateString();
    const savedDate = localStorage.getItem(LS_USAGE_DATE);
    const savedSeconds = localStorage.getItem(LS_USAGE_SECONDS);
    const savedBonus = localStorage.getItem(LS_BONUS_TIME);

    if (savedDate === today) {
      if (savedSeconds) setSecondsUsed(parseInt(savedSeconds));
      if (savedBonus) setBonusMinutes(parseInt(savedBonus));
    } else {
      // Novo dia, reseta tudo
      setSecondsUsed(0);
      setBonusMinutes(0);
      localStorage.setItem(LS_USAGE_DATE, today);
      localStorage.setItem(LS_USAGE_SECONDS, '0');
      localStorage.setItem(LS_BONUS_TIME, '0');
    }
  }, []);

  // 2. Monitoramento de Inatividade
  useEffect(() => {
    // Só monitora se estiver logado e não estiver na área dos pais ou com tempo esgotado
    if (!userName || currentView === AppView.WELCOME || currentView === AppView.PARENT_AREA || isTimeUp) {
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
        return;
    }

    const resetIdleTimer = () => {
        if (isIdle) setIsIdle(false);
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
        
        idleTimerRef.current = setTimeout(() => {
            setIsIdle(true);
            // Toca um som engraçado ao entrar em idle
            const audio = new Audio('https://actions.google.com/sounds/v1/cartoon/cartoon_boing.ogg'); // Som genérico de atenção
            audio.volume = 0.5;
            audio.play().catch(() => {});
            
            // Fala para chamar atenção
            window.speechSynthesis.cancel();
            const text = `Ei ${userName || 'amiguinho'}! Você ainda está aí?`;
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'pt-BR';
            window.speechSynthesis.speak(utterance);

        }, IDLE_TIMEOUT_MS);
    };

    // Eventos que resetam o timer
    window.addEventListener('mousemove', resetIdleTimer);
    window.addEventListener('mousedown', resetIdleTimer);
    window.addEventListener('touchstart', resetIdleTimer);
    window.addEventListener('keydown', resetIdleTimer);
    window.addEventListener('click', resetIdleTimer);

    resetIdleTimer(); // Inicia o timer

    return () => {
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
        window.removeEventListener('mousemove', resetIdleTimer);
        window.removeEventListener('mousedown', resetIdleTimer);
        window.removeEventListener('touchstart', resetIdleTimer);
        window.removeEventListener('keydown', resetIdleTimer);
        window.removeEventListener('click', resetIdleTimer);
    };
  }, [userName, currentView, isTimeUp, isIdle]);

  // 3. Timer Loop (Controle de Tempo de Uso)
  useEffect(() => {
    const totalLimitMinutes = timeLimitMinutes + bonusMinutes;
    const totalLimitSeconds = totalLimitMinutes * 60;

    // Verificação imediata (fora do intervalo) para reagir a mudanças de configuração
    if (secondsUsed >= totalLimitSeconds) {
       if (!isTimeUp) setIsTimeUp(true);
    } else {
       if (isTimeUp) setIsTimeUp(false);
    }

    if (currentView === AppView.WELCOME || currentView === AppView.PARENT_AREA || isTimeUp) {
      return;
    }

    const interval = setInterval(() => {
      // Só conta o tempo se NÃO estiver ocioso (Idle)
      if (!isIdle) {
          setSecondsUsed(prev => {
            const newSeconds = prev + 1;
            // Verifica bloqueio dentro do loop também
            if (newSeconds >= totalLimitSeconds) setIsTimeUp(true);
            
            if (newSeconds % 5 === 0) {
               localStorage.setItem(LS_USAGE_SECONDS, newSeconds.toString());
               localStorage.setItem(LS_USAGE_DATE, new Date().toDateString());
            }
            return newSeconds;
          });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [currentView, isTimeUp, timeLimitMinutes, bonusMinutes, isIdle, secondsUsed]); 

  // Ações do App
  const handleStart = (name: string) => {
    localStorage.setItem('dinoLearn_name', name);
    setUserName(name);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleLogout = () => {
    localStorage.removeItem('dinoLearn_name');
    setUserName(null);
    setCurrentView(AppView.WELCOME);
  };

  const handleSaveTimeLimit = (minutes: number) => {
    setTimeLimitMinutes(minutes);
    localStorage.setItem(LS_TIME_LIMIT, minutes.toString());
  };

  const handleAddTime = (minutes: number) => {
    const newBonus = bonusMinutes + minutes;
    setBonusMinutes(newBonus);
    setIsTimeUp(false); 
    localStorage.setItem(LS_BONUS_TIME, newBonus.toString());
  };

  const handleEmergencyUnlock = () => {
     setCurrentView(AppView.PARENT_AREA);
  };

  const handleWakeUp = () => {
      setIsIdle(false);
      // Reinicia o timer via evento simulado ou o hook cuidará disso no próximo render
  };

  const renderView = () => {
    // Se estiver em idle, renderiza a view por baixo, o modal cobrirá
    if (isTimeUp && currentView !== AppView.PARENT_AREA) {
       return null; 
    }

    switch (currentView) {
      case AppView.WELCOME:
        return <WelcomeScreen onStart={handleStart} />;
      case AppView.DASHBOARD:
        return userName ? (
          <Dashboard 
            userName={userName} 
            onChangeView={setCurrentView} 
            onLogout={handleLogout}
          />
        ) : null;
      case AppView.PARENT_AREA:
        return (
          <ParentArea 
            onBack={() => setCurrentView(AppView.DASHBOARD)} 
            currentLimit={timeLimitMinutes}
            secondsUsed={secondsUsed}
            bonusMinutes={bonusMinutes}
            onSaveLimit={handleSaveTimeLimit}
            onAddTime={handleAddTime}
          />
        );
      case AppView.ALPHABET:
        return <AlphabetGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.NUMBERS:
        return <NumberGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.SHADOW_GAME:
        return <ShadowGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.MEMORY_GAME:
        return <MemoryGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.SOUND_QUIZ:
        return <SoundQuiz onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.STORY_MAKER:
        return <StoryMaker onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.SPEAKING_GAME:
        return <SpeakingGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.ODD_ONE_OUT:
        return <OddOneOutGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.PIANO:
        return <PianoGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.STREAK_TRACKER:
        return <StreakTracker onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.BALLOON_GAME:
        return <BalloonGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.BODY_GAME:
        return <BodyGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.SHAPE_KITCHEN:
        return <ShapeKitchen onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.HABITAT_GAME:
        return <HabitatGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.EMOTION_GAME:
        return <EmotionGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.TRACING_GAME:
        return <TracingGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      default:
        return <div>View not found</div>;
    }
  };

  // Cálculo para o Timer Visual
  const totalLimitMinutes = timeLimitMinutes + bonusMinutes;
  const secondsRemaining = Math.max(0, (totalLimitMinutes * 60) - secondsUsed);
  const minutesRemainingDisplay = Math.ceil(secondsRemaining / 60);

  return (
    <div className="font-sans text-gray-800 antialiased selection:bg-yellow-200 relative">
      {renderView()}

      {/* TIMER VISUAL FLUTUANTE */}
      {userName && currentView !== AppView.WELCOME && currentView !== AppView.PARENT_AREA && !isTimeUp && !isIdle && (
        <div className={`
            fixed bottom-4 left-4 z-[900] 
            flex items-center gap-2 px-4 py-2 rounded-full shadow-xl border-2 font-bold transition-all duration-300 animate-fade-in
            ${minutesRemainingDisplay <= 5 ? 'bg-red-100 text-red-600 border-red-300 animate-pulse' : 'bg-white/90 text-indigo-600 border-indigo-200'}
        `}>
            <span className="text-xl">⏱️</span>
            <span>{minutesRemainingDisplay} min</span>
        </div>
      )}

      {/* TELA DE ALERTA ENGRAÇADO (IDLE) */}
      {isIdle && !isTimeUp && (
         <div 
            onClick={handleWakeUp}
            className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center cursor-pointer animate-bounce-in"
         >
            <div className="bg-white p-8 rounded-[3rem] shadow-2xl max-w-sm w-full border-8 border-yellow-400 relative">
                <div className="text-9xl mb-4 animate-bounce">🦖</div>
                <h2 className="text-4xl font-black text-slate-700 mb-2">Toc Toc!</h2>
                <p className="text-xl text-slate-500 font-bold mb-6">
                    Tem alguém aí? <br/> O Dino quer brincar!
                </p>
                <div className="animate-pulse text-6xl">👆</div>
                <p className="text-sm text-gray-400 font-bold mt-2 uppercase tracking-widest">Toque para acordar</p>
            </div>
         </div>
      )}

      {/* TELA DE BLOQUEIO / DINO DORMINDO (TIME UP) */}
      {isTimeUp && currentView !== AppView.PARENT_AREA && (
         <div className="fixed inset-0 z-[999] bg-indigo-950 flex flex-col items-center justify-center p-6 text-center animate-fade-in overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-50">
                {[...Array(20)].map((_, i) => (
                    <div 
                        key={i} 
                        className="absolute bg-white rounded-full animate-pulse"
                        style={{
                            width: Math.random() * 4 + 2 + 'px',
                            height: Math.random() * 4 + 2 + 'px',
                            top: Math.random() * 100 + '%',
                            left: Math.random() * 100 + '%',
                            animationDuration: Math.random() * 3 + 2 + 's'
                        }}
                    ></div>
                ))}
            </div>
            <div className="absolute top-10 right-10 text-6xl opacity-80 animate-pulse">🌙</div>
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[3rem] shadow-2xl max-w-md w-full border-4 border-indigo-300/30 relative z-10">
               <div className="absolute top-0 right-10 -mt-10 flex flex-col items-end">
                   <span className="text-4xl text-white font-bold animate-float-up opacity-80" style={{animationDelay: '0s'}}>Z</span>
                   <span className="text-3xl text-white font-bold animate-float-up opacity-60" style={{animationDelay: '1s'}}>z</span>
                   <span className="text-2xl text-white font-bold animate-float-up opacity-40" style={{animationDelay: '2s'}}>z</span>
               </div>
               <div className="text-[120px] mb-2 drop-shadow-2xl grayscale opacity-90 transition-transform hover:scale-105 duration-700">🦖</div>
               <h2 className="text-3xl font-black text-white mb-4 drop-shadow-md">
                   Shiii... <br/> O Dino cansou!
               </h2>
               <p className="text-lg text-indigo-100 font-medium mb-8 leading-relaxed">
                 Ele brincou muito hoje e precisa recarregar a bateria para amanhã. 
                 <br/><br/>
                 <span className="text-yellow-300 font-bold">Boa noite, Dino! 😴</span>
               </p>
               <div className="mt-8 border-t border-indigo-800/50 pt-6">
                  <p className="text-xs text-indigo-300 font-bold uppercase tracking-widest mb-3">Área dos Pais</p>
                  <button 
                    onClick={handleEmergencyUnlock}
                    className="w-full bg-indigo-900/50 hover:bg-indigo-800 text-white border border-indigo-400/50 font-bold py-3 rounded-xl transition-all active:scale-95 text-sm flex items-center justify-center gap-2"
                  >
                    <span>⚙️</span> Configurar ou Liberar + Tempo
                  </button>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default App;