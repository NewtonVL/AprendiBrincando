import React, { useState, useEffect } from 'react';

interface StreakTrackerProps {
  onBack: () => void;
}

interface Task {
  id: number;
  text: string;
  emoji: string;
  category: 'hygiene' | 'school' | 'home' | 'fun';
  completed: boolean;
}

interface DayHistory {
  date: string;
  completed: boolean;
}

// --- TAREFAS PADRÃO (FALLBACK) ---
const DEFAULT_WEEKDAY_TASKS: Task[] = [
  { id: 0, text: "Dar um abraço na família", emoji: "🤗", category: 'fun', completed: false },
  { id: 99, text: "Ajudar a arrumar a cama", emoji: "🛏️", category: 'home', completed: false },
  { id: 1, text: "Escovar os dentes", emoji: "🪥", category: 'hygiene', completed: false },
  { id: 2, text: "Lavar as mãos", emoji: "🧼", category: 'hygiene', completed: false },
  { id: 3, text: "Tomar banho", emoji: "🚿", category: 'hygiene', completed: false },
  { id: 4, text: "Ir para a escola", emoji: "🏫", category: 'school', completed: false },
  { id: 5, text: "Guardar a mochila", emoji: "🎒", category: 'school', completed: false },
  { id: 6, text: "Botar roupa suja no cesto", emoji: "🧺", category: 'home', completed: false },
  { id: 7, text: "Comer frutinha", emoji: "🍎", category: 'fun', completed: false },
  { id: 8, text: "Dormir cedo", emoji: "🌙", category: 'hygiene', completed: false },
];

const DEFAULT_WEEKEND_TASKS: Task[] = [
  { id: 0, text: "Dar um abraço na família", emoji: "🤗", category: 'fun', completed: false },
  { id: 199, text: "Ajudar a arrumar a cama", emoji: "🛏️", category: 'home', completed: false },
  { id: 101, text: "Escovar os dentes", emoji: "🪥", category: 'hygiene', completed: false },
  { id: 102, text: "Tirar o pijama", emoji: "👕", category: 'home', completed: false },
  { id: 103, text: "Brincar lá fora", emoji: "⚽", category: 'fun', completed: false },
  { id: 104, text: "Desenhar ou Pintar", emoji: "🎨", category: 'fun', completed: false },
  { id: 105, text: "Ler historinha", emoji: "📖", category: 'school', completed: false },
  { id: 106, text: "Ajudar a guardar brinquedos", emoji: "🧸", category: 'home', completed: false },
];

// --- UTILITÁRIOS ---

const getTodayDateString = () => new Date().toDateString();
const isWeekend = () => {
  const day = new Date().getDay();
  return day === 0 || day === 6; // 0 = Domingo, 6 = Sábado
};

const SUGGESTED_EMOJIS = ["⭐", "🧸", "⚽", "📖", "🎨", "🦷", "🍎", "🎒", "🐕", "🧹", "🤗", "🧼", "🚿", "🛌", "👗", "🥪"];

const StreakTracker: React.FC<StreakTrackerProps> = ({ onBack }) => {
  // --- ESTADOS DE DADOS ---
  
  const [currentTasks, setCurrentTasks] = useState<Task[]>([]);
  const [weekdayRoutine, setWeekdayRoutine] = useState<Task[]>(DEFAULT_WEEKDAY_TASKS);
  const [weekendRoutine, setWeekendRoutine] = useState<Task[]>(DEFAULT_WEEKEND_TASKS);
  
  const [streak, setStreak] = useState(0);
  const [history, setHistory] = useState<DayHistory[]>([]);
  const [lastSavedDate, setLastSavedDate] = useState<string | null>(null);
  
  // --- ESTADOS DE INTERFACE ---
  const [approvalStatus, setApprovalStatus] = useState<'pending' | 'waiting_parents' | 'approved'>('pending');
  const [isParentMode, setIsParentMode] = useState(false);
  const [showReward, setShowReward] = useState(false);
  
  // Edição na área dos pais
  const [editingRoutineType, setEditingRoutineType] = useState<'weekday' | 'weekend'>('weekday');
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskEmoji, setNewTaskEmoji] = useState("⭐");
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null); // Para Drag and Drop
  
  // Estados de UI para Reset
  const [restoreStep, setRestoreStep] = useState<'idle' | 'confirm'>('idle');
  const [notification, setNotification] = useState<string | null>(null);

  // Mascote
  const [mascotMessage, setMascotMessage] = useState("Vamos começar o dia?");
  const [mascotEmoji, setMascotEmoji] = useState("🦖");

  // --- 1. CARREGAMENTO INICIAL ---
  useEffect(() => {
    const todayStr = getTodayDateString();
    const todayIsWeekend = isWeekend();

    // Carregar Rotinas (Templates)
    const savedRoutines = localStorage.getItem('dinoLearn_routines');
    let loadedWeekday = DEFAULT_WEEKDAY_TASKS;
    let loadedWeekend = DEFAULT_WEEKEND_TASKS;

    if (savedRoutines) {
        try {
          const parsedRoutines = JSON.parse(savedRoutines);
          if (Array.isArray(parsedRoutines.weekday)) loadedWeekday = parsedRoutines.weekday;
          if (Array.isArray(parsedRoutines.weekend)) loadedWeekend = parsedRoutines.weekend;
        } catch (e) {
          console.error("Erro ao carregar rotinas, usando padrão.");
        }
    }
    
    setWeekdayRoutine(loadedWeekday);
    setWeekendRoutine(loadedWeekend);

    // Carregar Progresso Diário
    const savedDaily = localStorage.getItem('dinoLearn_daily_v2');
    
    if (savedDaily) {
      try {
        const parsedDaily = JSON.parse(savedDaily);
        
        if (parsedDaily.lastSavedDate === todayStr) {
          setCurrentTasks(parsedDaily.tasks);
          setApprovalStatus(parsedDaily.approvalStatus || 'pending');
          if (parsedDaily.approvalStatus === 'approved') setShowReward(true);
        } else {
          // NOVO DIA
          const templateToUse = todayIsWeekend ? loadedWeekend : loadedWeekday;
          setCurrentTasks(templateToUse.map(t => ({...t, completed: false})));
          setApprovalStatus('pending');
        }

        setStreak(parsedDaily.streak || 0);
        setHistory(parsedDaily.history || []);
        setLastSavedDate(todayStr);
      } catch (e) {
        const templateToUse = todayIsWeekend ? loadedWeekend : loadedWeekday;
        setCurrentTasks(templateToUse.map(t => ({...t, completed: false})));
        setLastSavedDate(todayStr);
      }

    } else {
      const templateToUse = todayIsWeekend ? loadedWeekend : loadedWeekday;
      setCurrentTasks(templateToUse.map(t => ({...t, completed: false})));
      setLastSavedDate(todayStr);
    }

    setEditingRoutineType(todayIsWeekend ? 'weekend' : 'weekday');

    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // --- 2. SALVAMENTO AUTOMÁTICO (PROGRESSO DIÁRIO) ---
  useEffect(() => {
    if (!lastSavedDate) return;
    
    const dataToSave = {
      tasks: currentTasks,
      streak,
      history,
      approvalStatus,
      lastSavedDate
    };
    localStorage.setItem('dinoLearn_daily_v2', JSON.stringify(dataToSave));
    
    updateMascot();
  }, [currentTasks, streak, history, approvalStatus, lastSavedDate]);

  // --- 3. SALVAMENTO AUTOMÁTICO (ROTINAS) ---
  useEffect(() => {
    const routinesToSave = {
        weekday: weekdayRoutine,
        weekend: weekendRoutine
    };
    localStorage.setItem('dinoLearn_routines', JSON.stringify(routinesToSave));
  }, [weekdayRoutine, weekendRoutine]);

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.0;
    utterance.pitch = 1.2;
    window.speechSynthesis.speak(utterance);
  };

  const updateMascot = () => {
    if (approvalStatus === 'approved') {
      setMascotMessage("Parabéns! Você brilhou hoje!");
      setMascotEmoji("🌟");
      return;
    }
    
    if (approvalStatus === 'waiting_parents') {
      setMascotMessage("Chame o papai ou a mamãe!");
      setMascotEmoji("🗣️");
      return;
    }

    const completedCount = currentTasks.filter(t => t.completed).length;
    const totalCount = currentTasks.length;
    
    if (totalCount === 0) {
        setMascotMessage("Sem tarefas hoje! Aproveite!");
        setMascotEmoji("😎");
        return;
    }

    if (completedCount === 0) {
      setMascotMessage("Vamos começar nossa aventura?");
      setMascotEmoji("🦖");
    } else if (completedCount < totalCount) {
      setMascotMessage("Muito bem! Continue assim!");
      setMascotEmoji("👍");
    } else {
      setMascotMessage("Uau! Tudo pronto!");
      setMascotEmoji("🎉");
    }
  };

  // --- AÇÕES DA CRIANÇA ---

  const toggleTask = (id: number) => {
    if (approvalStatus === 'approved') return;
    
    const audio = new Audio('https://actions.google.com/sounds/v1/cartoon/pop.ogg');
    audio.volume = 0.5;
    audio.play().catch(() => {});

    setCurrentTasks(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const requestApproval = () => {
    const allDone = currentTasks.every(t => t.completed);
    if (!allDone) {
      alert("Ops! Termine todas as tarefas antes de chamar os pais! 💪");
      return;
    }
    
    setApprovalStatus('waiting_parents');
    setShowReward(true);
    speak("Parabéns! Você completou tudo! Até amanhã!");
    
    const audio = new Audio('https://actions.google.com/sounds/v1/cartoon/cartoon_boing.ogg');
    audio.play().catch(() => {});
  };

  // --- AÇÕES DOS PAIS (GERENCIAMENTO) ---

  const enterParentMode = () => {
    setIsParentMode(true);
  };

  const exitParentMode = () => {
    setIsParentMode(false);
  };

  const approveDay = () => {
    if (approvalStatus === 'approved') return;

    const todayStr = getTodayDateString();
    const newStreak = streak + 1;
    setStreak(newStreak);
    
    const newHistoryEntry: DayHistory = { date: todayStr, completed: true };
    const updatedHistory = [...history, newHistoryEntry].slice(-7);
    setHistory(updatedHistory);

    setApprovalStatus('approved');
    setIsParentMode(false);
  };

  // --- GERENCIAMENTO DE ROTINA (ADD/REMOVE/REORDER) ---

  const attemptSyncWithCurrentView = (updatedRoutine: Task[], type: 'weekday' | 'weekend') => {
    const todayIsWeekend = isWeekend();
    const shouldSync = (type === 'weekend' && todayIsWeekend) || (type === 'weekday' && !todayIsWeekend);

    if (shouldSync) {
      setCurrentTasks(prevCurrent => {
          // Cria a nova lista baseada na ordem do updatedRoutine
          return updatedRoutine.map(templateTask => {
              // Tenta achar o estado "completed" antigo
              const existing = prevCurrent.find(curr => curr.id === templateTask.id);
              return {
                  ...templateTask,
                  completed: existing ? existing.completed : false
              };
          });
      });
    }
  };

  const addToRoutine = () => {
    if (!newTaskText.trim()) {
        alert("Digite o nome da tarefa!");
        return;
    }

    const newTask: Task = {
      id: Date.now(),
      text: newTaskText,
      emoji: newTaskEmoji,
      category: 'home',
      completed: false
    };

    if (editingRoutineType === 'weekday') {
        const newRoutine = [...weekdayRoutine, newTask];
        setWeekdayRoutine(newRoutine);
        attemptSyncWithCurrentView(newRoutine, 'weekday');
    } else {
        const newRoutine = [...weekendRoutine, newTask];
        setWeekendRoutine(newRoutine);
        attemptSyncWithCurrentView(newRoutine, 'weekend');
    }

    setNewTaskText("");
  };

  const removeFromRoutine = (taskId: number) => {
    if (!window.confirm("Remover esta tarefa?")) return;

    if (editingRoutineType === 'weekday') {
        const newRoutine = weekdayRoutine.filter(t => t.id !== taskId);
        setWeekdayRoutine(newRoutine);
        attemptSyncWithCurrentView(newRoutine, 'weekday');
    } else {
        const newRoutine = weekendRoutine.filter(t => t.id !== taskId);
        setWeekendRoutine(newRoutine);
        attemptSyncWithCurrentView(newRoutine, 'weekend');
    }
  };

  // Funções de Arrastar e Soltar (HTML5 DnD)
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedItemIndex(index);
    // Efeito visual no fantasma
    if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
    }
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault(); // Permite o drop
  };

  const handleDrop = (index: number) => {
    if (draggedItemIndex === null) return;
    
    const listToEdit = editingRoutineType === 'weekday' ? weekdayRoutine : weekendRoutine;
    const newList = [...listToEdit];
    
    // Remove do index antigo e insere no novo
    const [movedItem] = newList.splice(draggedItemIndex, 1);
    newList.splice(index, 0, movedItem);

    if (editingRoutineType === 'weekday') setWeekdayRoutine(newList);
    else setWeekendRoutine(newList);

    attemptSyncWithCurrentView(newList, editingRoutineType);
    setDraggedItemIndex(null);
  };

  // Funções de Reordenação por Botão (Mobile Friendly)
  const moveTask = (index: number, direction: 'up' | 'down') => {
    const listToEdit = editingRoutineType === 'weekday' ? weekdayRoutine : weekendRoutine;
    
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === listToEdit.length - 1) return;

    const newList = [...listToEdit];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Troca
    const temp = newList[index];
    newList[index] = newList[targetIndex];
    newList[targetIndex] = temp;

    if (editingRoutineType === 'weekday') setWeekdayRoutine(newList);
    else setWeekendRoutine(newList);

    attemptSyncWithCurrentView(newList, editingRoutineType);
  };

  const resetToDefaults = () => {
    // Passo 1: Confirmação na UI
    if (restoreStep === 'idle') {
        setRestoreStep('confirm');
        // Reseta se não confirmar em 4 segundos
        setTimeout(() => setRestoreStep('idle'), 4000); 
        return;
    }

    // Passo 2: Execução
    const cleanWeekday = [...DEFAULT_WEEKDAY_TASKS];
    const cleanWeekend = [...DEFAULT_WEEKEND_TASKS];

    setWeekdayRoutine(cleanWeekday);
    setWeekendRoutine(cleanWeekend);
    
    // Força sincronização imediata
    const todayIsWeekend = isWeekend();
    const template = todayIsWeekend ? cleanWeekend : cleanWeekday;
    setCurrentTasks(template.map(t => ({...t, completed: false})));
    
    // Salva explicitamente
    localStorage.setItem('dinoLearn_routines', JSON.stringify({
        weekday: cleanWeekday,
        weekend: cleanWeekend
    }));

    setRestoreStep('idle');
    
    // Notificação visual
    setNotification("✨ Tarefas restauradas para o padrão com sucesso!");
    setTimeout(() => setNotification(null), 3000);
  };

  // --- RENDERIZAÇÃO ---

  const themeColor = isWeekend() ? 'bg-orange-50' : 'bg-sky-50';
  const accentColor = isWeekend() ? 'text-orange-600' : 'text-sky-600';
  const editingTasks = editingRoutineType === 'weekday' ? weekdayRoutine : weekendRoutine;
  const isEditingCurrentDayType = (editingRoutineType === 'weekend' && isWeekend()) || (editingRoutineType === 'weekday' && !isWeekend());

  return (
    <div className={`min-h-screen ${themeColor} p-4 pb-20 select-none flex flex-col items-center transition-colors duration-500`}>
      
      {/* NOTIFICAÇÃO FLUTUANTE */}
      {notification && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white px-6 py-3 rounded-full shadow-2xl z-[100] animate-bounce-in text-center font-bold border-2 border-white/20">
            {notification}
        </div>
      )}

      {/* --- HEADER --- */}
      <div className="w-full max-w-lg flex justify-between items-center mb-4">
        <button 
          onClick={() => {
            window.speechSynthesis.cancel();
            onBack();
          }}
          className={`bg-white ${accentColor} px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50`}
        >
          ⬅ Voltar
        </button>
        
        <div className="flex gap-2">
            <button 
                onClick={enterParentMode} 
                className="bg-white p-2 rounded-full shadow-md text-xl border border-gray-200 hover:bg-gray-100"
                title="Configurações dos Pais"
            >
                ⚙️
            </button>
            <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100">
               <span>🔥</span>
               <span className="font-bold text-gray-700">{streak} dias</span>
            </div>
        </div>
      </div>

      {/* --- MASCOTE E STATUS --- */}
      <div className="w-full max-w-lg bg-white rounded-3xl p-4 shadow-xl border-b-4 border-gray-200 mb-6 flex items-center gap-4 animate-fade-in relative overflow-hidden">
         <div className={`absolute top-0 left-0 w-2 h-full ${isWeekend() ? 'bg-orange-400' : 'bg-sky-400'}`}></div>
         <div className="text-6xl animate-bounce-slow">{mascotEmoji}</div>
         <div>
            <h2 className={`font-bold text-lg ${accentColor}`}>
               {isWeekend() ? "Fim de Semana!" : "Dia de Rotina"}
            </h2>
            <p className="text-gray-600 font-medium leading-tight">{mascotMessage}</p>
         </div>
      </div>

      {/* --- LISTA DE TAREFAS (MODO CRIANÇA) --- */}
      {!isParentMode && (
        <div className="w-full max-w-lg flex-1 flex flex-col gap-3 pb-20">
           {currentTasks.length === 0 && (
             <div className="text-center py-10 opacity-50">
               <span className="text-4xl block mb-2">🤷‍♂️</span>
               <p>Nenhuma tarefa hoje.</p>
               <button onClick={enterParentMode} className="text-blue-500 underline mt-2 font-bold">
                   Adicionar Tarefas
               </button>
             </div>
           )}

           {currentTasks.map((task) => (
             <button
               key={task.id}
               onClick={() => toggleTask(task.id)}
               disabled={approvalStatus === 'approved'}
               className={`
                 w-full flex items-center p-4 rounded-2xl border-b-4 shadow-sm transition-all duration-300 transform
                 ${task.completed 
                    ? 'bg-green-100 border-green-300 scale-95 opacity-80' 
                    : 'bg-white border-gray-200 hover:scale-105 active:scale-95'
                 }
               `}
             >
               <span className="text-4xl mr-4">{task.emoji}</span>
               <span className={`text-xl font-bold flex-1 text-left ${task.completed ? 'text-green-700 line-through' : 'text-gray-700'}`}>
                 {task.text}
               </span>
               <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${task.completed ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
                  {task.completed && <span className="text-white text-lg font-bold">✓</span>}
               </div>
             </button>
           ))}

           {/* BOTÕES DE AÇÃO */}
           {currentTasks.length > 0 && (
             <div className="mt-4">
               {approvalStatus === 'approved' ? (
                  <div className="bg-yellow-100 border-2 border-yellow-400 text-yellow-700 p-4 rounded-2xl text-center font-bold shadow-md animate-pulse">
                     🌟 Dia Completado e Aprovado! <br/> Volte amanhã!
                  </div>
               ) : approvalStatus === 'waiting_parents' ? (
                  <button
                    onClick={enterParentMode}
                    className="w-full bg-blue-50 text-blue-600 font-bold text-xl py-4 rounded-2xl shadow-sm border-2 border-blue-200 animate-pulse"
                  >
                     🔐 Aprovação dos Pais Pendente <br/> <span className="text-sm font-normal">(Clique para liberar o dia)</span>
                  </button>
               ) : (
                  <button
                    onClick={requestApproval}
                    disabled={!currentTasks.every(t => t.completed)}
                    className={`
                      w-full font-bold text-xl py-4 rounded-2xl shadow-lg border-b-4 transition-all
                      ${currentTasks.every(t => t.completed)
                          ? 'bg-green-500 text-white border-green-700 hover:bg-green-600 active:translate-y-1 animate-bounce' 
                          : 'bg-gray-300 text-gray-500 border-gray-400 cursor-not-allowed'}
                    `}
                  >
                     {currentTasks.every(t => t.completed) ? "🗣️ Chamar Papai ou Mamãe" : "Complete as tarefas"}
                  </button>
               )}
             </div>
           )}
           
           {approvalStatus !== 'waiting_parents' && approvalStatus !== 'approved' && (
               <button onClick={enterParentMode} className="mt-8 text-sm text-gray-400 underline w-full text-center hover:text-gray-600">
                  ⚙️ Configurar Tarefas (Pais)
               </button>
           )}
        </div>
      )}

      {/* --- ÁREA DOS PAIS (PAINEL COMPLETO) --- */}
      {isParentMode && (
        <div className="fixed inset-0 z-50 bg-gray-100 flex flex-col p-4 overflow-y-auto animate-slide-up">
           <div className="max-w-lg mx-auto w-full pb-20">
              
              {/* Header Pais */}
              <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border-b-4 border-gray-200">
                 <h2 className="text-xl font-bold text-gray-700 flex items-center gap-2">
                    👨‍👩‍👧 Área dos Pais
                 </h2>
                 <button onClick={exitParentMode} className="bg-gray-200 text-gray-600 px-4 py-2 rounded-lg font-bold hover:bg-gray-300">
                    Sair
                 </button>
              </div>

              {/* APROVAÇÃO DO DIA */}
              {approvalStatus === 'waiting_parents' && (
                  <div className="bg-white p-6 rounded-2xl shadow-md border-l-8 border-green-500 mb-8 animate-pulse">
                     <h3 className="font-bold text-lg mb-2 text-green-700">Aprovação Necessária!</h3>
                     <p className="text-gray-600 mb-4">Seu filho(a) diz que terminou tudo. Confirma?</p>
                     <button 
                       onClick={approveDay}
                       className="w-full bg-green-600 text-white font-bold py-3 rounded-xl shadow-md hover:bg-green-700"
                     >
                        Sim, Aprovar e Registrar Streak! 🏅
                     </button>
                  </div>
              )}

              {/* GERENCIADOR DE ROTINAS */}
              <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-blue-400">
                 <h3 className="font-bold text-lg mb-4 text-gray-800 flex justify-between items-center">
                    <span>📅 Configurar Rotina</span>
                    <button 
                        onClick={resetToDefaults} 
                        className={`text-xs px-2 py-1 rounded transition-colors ${restoreStep === 'confirm' ? 'bg-red-500 text-white font-bold animate-pulse' : 'text-red-400 underline hover:text-red-600'}`}
                    >
                        {restoreStep === 'confirm' ? '⚠️ Confirmar Reset?' : 'Restaurar Padrão'}
                    </button>
                 </h3>
                 
                 {/* Abas de Seleção */}
                 <div className="flex bg-gray-100 p-1 rounded-xl mb-4">
                    <button 
                        onClick={() => setEditingRoutineType('weekday')}
                        className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${editingRoutineType === 'weekday' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}
                    >
                        Semana (Seg-Sex)
                    </button>
                    <button 
                        onClick={() => setEditingRoutineType('weekend')}
                        className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${editingRoutineType === 'weekend' ? 'bg-white text-orange-500 shadow-sm' : 'text-gray-400'}`}
                    >
                        Fim de Semana
                    </button>
                 </div>

                 {isEditingCurrentDayType && (
                    <div className="mb-4 text-xs font-bold text-green-600 bg-green-100 p-2 rounded-lg text-center">
                       ✅ As mudanças feitas aqui aparecem agora mesmo para seu filho(a)!
                    </div>
                 )}

                 {/* Adicionar Nova Tarefa */}
                 <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                    <label className="block text-xs font-bold text-blue-500 uppercase mb-2">Adicionar Tarefa na rotina de {editingRoutineType === 'weekday' ? 'Semana' : 'Fim de Semana'}</label>
                    <div className="flex gap-2 mb-2">
                        <input 
                          type="text" 
                          value={newTaskText}
                          onChange={(e) => setNewTaskText(e.target.value)}
                          placeholder="Ex: Guardar brinquedos..."
                          className="flex-1 border-2 border-gray-300 focus:border-blue-500 rounded-lg px-3 py-2 outline-none shadow-sm bg-white"
                        />
                        <button 
                           onClick={addToRoutine} 
                           className="bg-blue-500 text-white w-12 rounded-lg font-bold text-xl shadow-md hover:bg-blue-600 active:scale-95 transition-transform"
                        >
                           +
                        </button>
                    </div>
                    {/* Emoji Picker Simplificado */}
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide pt-2">
                        {SUGGESTED_EMOJIS.map(emoji => (
                            <button
                                key={emoji}
                                onClick={() => setNewTaskEmoji(emoji)}
                                className={`w-9 h-9 flex-shrink-0 rounded-full flex items-center justify-center border-2 transition-all ${newTaskEmoji === emoji ? 'bg-blue-100 border-blue-500 scale-110' : 'border-gray-200 hover:bg-gray-100'}`}
                            >
                                {emoji}
                            </button>
                        ))}
                    </div>
                 </div>

                 {/* Lista de Tarefas Editáveis (Com Drag and Drop) */}
                 <div className="flex flex-col gap-2">
                    <h4 className="text-sm font-bold text-gray-400 mb-1">Tarefas Atuais ({editingTasks.length}) - Arraste para reordenar</h4>
                    {editingTasks.length === 0 && <p className="text-gray-400 italic text-sm">Nenhuma tarefa nesta rotina.</p>}
                    
                    {editingTasks.map((t, index) => (
                       <div 
                          key={t.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, index)}
                          onDragOver={(e) => handleDragOver(e, index)}
                          onDrop={() => handleDrop(index)}
                          className={`
                             flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200 group hover:border-blue-300 transition-colors
                             ${draggedItemIndex === index ? 'opacity-50 border-dashed border-2 border-blue-400 bg-blue-50' : ''}
                          `}
                       >
                          <div className="flex items-center gap-3 overflow-hidden flex-1">
                              {/* Ícone de Drag (Pontinhos) */}
                              <div className="cursor-move text-gray-300 hover:text-gray-500 px-1">
                                 ⋮⋮
                              </div>
                              <span className="text-2xl">{t.emoji}</span>
                              <span className="font-medium text-gray-700 truncate">{t.text}</span>
                          </div>
                          
                          <div className="flex items-center gap-1">
                              {/* Setas para Mobile/Acessibilidade */}
                              <div className="flex flex-col mr-2">
                                  <button 
                                    onClick={() => moveTask(index, 'up')} 
                                    disabled={index === 0}
                                    className="text-gray-400 hover:text-blue-500 disabled:opacity-20 text-[10px] leading-none mb-1"
                                  >
                                    ▲
                                  </button>
                                  <button 
                                    onClick={() => moveTask(index, 'down')}
                                    disabled={index === editingTasks.length - 1} 
                                    className="text-gray-400 hover:text-blue-500 disabled:opacity-20 text-[10px] leading-none"
                                  >
                                    ▼
                                  </button>
                              </div>

                              <button 
                                 onClick={() => removeFromRoutine(t.id)} 
                                 className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors"
                                 title="Excluir tarefa"
                              >
                                 🗑️
                              </button>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>

              {/* RELATÓRIO SEMANAL */}
              <div className="bg-white p-6 rounded-2xl shadow-md mt-8">
                 <h3 className="font-bold text-lg mb-4 text-gray-800">📊 Histórico</h3>
                 <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl">
                    {[...Array(7)].map((_, i) => {
                       const dayEntry = history[history.length - (7 - i)];
                       return (
                          <div key={i} className="flex flex-col items-center gap-1">
                             <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center text-xs text-white font-bold ${dayEntry ? 'bg-green-500 border-green-600' : 'bg-gray-200 border-gray-300'}`}>
                                {dayEntry ? '✓' : ''}
                             </div>
                             <span className="text-[10px] text-gray-400">D-{7-i}</span>
                          </div>
                       );
                    })}
                 </div>
              </div>

           </div>
        </div>
      )}

      {/* --- RECOMPENSA (MEDALHA) --- */}
      {showReward && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md" onClick={() => { setShowReward(false); window.speechSynthesis.cancel(); }}>
           <div className="text-center animate-bounce-in p-6 max-w-sm">
              <div className="relative inline-block">
                 <div className="absolute inset-0 bg-yellow-400 blur-xl opacity-50 animate-pulse rounded-full"></div>
                 <span className="text-9xl relative z-10 drop-shadow-2xl">🎉</span>
              </div>
              <h1 className="text-5xl font-black text-yellow-400 mt-8 mb-2 drop-shadow-lg">PARABÉNS!</h1>
              <p className="text-white text-2xl font-bold mb-4">Você completou tudo!</p>
              
              <div className="bg-white/10 rounded-2xl p-4 border-2 border-white/30 backdrop-blur-sm">
                 <p className="text-white text-3xl font-black animate-pulse">
                    "ATÉ AMANHÃ!" <br/> 👋😴
                 </p>
              </div>

              <div className="mt-8 flex justify-center gap-4">
                 <span className="text-4xl animate-bounce" style={{animationDelay: '0s'}}>⭐</span>
                 <span className="text-4xl animate-bounce" style={{animationDelay: '0.2s'}}>🦖</span>
                 <span className="text-4xl animate-bounce" style={{animationDelay: '0.4s'}}>❤️</span>
              </div>
              <p className="text-white/70 text-sm mt-12">(Toque para fechar)</p>
           </div>
        </div>
      )}

    </div>
  );
};

export default StreakTracker;