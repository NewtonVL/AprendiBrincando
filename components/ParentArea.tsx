import React, { useState, useEffect } from 'react';

interface ParentAreaProps {
  onBack: () => void;
  currentLimit: number; // em minutos (configurado no slider)
  secondsUsed: number;  // Tempo já usado em segundos
  bonusMinutes: number; // Tempo extra adicionado hoje
  onSaveLimit: (minutes: number) => void;
  onAddTime: (minutes: number) => void;
}

const ParentArea: React.FC<ParentAreaProps> = ({ onBack, currentLimit, secondsUsed, bonusMinutes, onSaveLimit, onAddTime }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [answer, setAnswer] = useState('');
  const [limitValue, setLimitValue] = useState(currentLimit);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);
  
  // Desafio matemático simples para "Parent Gate"
  const [challenge, setChallenge] = useState({ num1: 0, num2: 0 });

  useEffect(() => {
    // Gera números aleatórios simples (tabuada básica)
    setChallenge({
      num1: Math.floor(Math.random() * 5) + 2,
      num2: Math.floor(Math.random() * 4) + 2
    });
  }, []);

  // Garante que o slider esteja sincronizado se o valor mudar externamente
  useEffect(() => {
    setLimitValue(currentLimit);
  }, [currentLimit]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(answer) === challenge.num1 * challenge.num2) {
      setIsAuthenticated(true);
    } else {
      alert("Resposta incorreta. Tente novamente.");
      setAnswer('');
    }
  };

  const handleSave = () => {
    onSaveLimit(limitValue);
    setNotification({
        message: "✅ Configurações salvas!",
        type: 'success'
    });
    setTimeout(() => {
        onBack();
    }, 1500);
  };

  const handleAddBonus = (minutes: number) => {
    onAddTime(minutes);
    setNotification({
        message: `✅ Adicionado +${minutes} minutos de bônus hoje!`,
        type: 'success'
    });
    setTimeout(() => setNotification(null), 3000);
  };

  // Cálculos para exibição (Considerando Bônus)
  const effectiveTotalLimit = limitValue + bonusMinutes; // Limite do Slider + Bônus já adicionados
  const minutesUsed = Math.floor(secondsUsed / 60);
  const percentageUsed = Math.min(100, (minutesUsed / effectiveTotalLimit) * 100);
  const minutesLeft = Math.max(0, effectiveTotalLimit - minutesUsed);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-sm w-full text-center border-4 border-gray-300">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Área dos Pais</h2>
          <p className="text-gray-500 mb-6">Para entrar, responda:</p>
          
          <div className="text-3xl font-bold text-blue-600 mb-6 bg-blue-50 py-4 rounded-xl">
             {challenge.num1} x {challenge.num2} = ?
          </div>

          <form onSubmit={handleAuth} className="flex flex-col gap-4">
            <input 
              type="number" 
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Sua resposta"
              className="w-full text-center text-2xl p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 outline-none"
              autoFocus
            />
            <div className="flex gap-2">
                <button 
                  type="button" 
                  onClick={onBack}
                  className="flex-1 bg-gray-200 text-gray-600 font-bold py-3 rounded-xl hover:bg-gray-300"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="flex-1 bg-blue-500 text-white font-bold py-3 rounded-xl hover:bg-blue-600"
                >
                  Entrar
                </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 flex flex-col items-center animate-fade-in">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl border-t-8 border-blue-500 overflow-hidden relative">
        
        {/* Notificação Flutuante Interna */}
        {notification && (
            <div className="absolute top-20 left-1/2 transform -translate-x-1/2 w-11/12 bg-green-500 text-white px-4 py-3 rounded-xl shadow-lg z-50 text-center font-bold animate-bounce-in flex items-center justify-center gap-2">
                <span>{notification.message}</span>
            </div>
        )}

        {/* Header */}
        <div className="p-6 bg-slate-100 border-b border-slate-200 flex justify-between items-center">
           <h2 className="text-2xl font-bold text-slate-700 flex items-center gap-2">
             ⚙️ Configurações
           </h2>
           <button onClick={onBack} className="text-slate-500 font-bold hover:text-slate-800">Fechar ✕</button>
        </div>

        <div className="p-6 sm:p-10 space-y-8">
            
            {/* Monitoramento de Uso */}
            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-blue-800 font-bold">Uso Hoje:</span>
                    <span className="text-blue-600 font-medium text-sm text-right">
                        {minutesUsed} min usados / {effectiveTotalLimit} min total<br/>
                        <span className="text-xs text-gray-400">(Padrão: {limitValue}m + Bônus: {bonusMinutes}m)</span>
                    </span>
                </div>
                <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-500 ${percentageUsed >= 100 ? 'bg-red-500' : 'bg-green-500'}`} 
                        style={{ width: `${percentageUsed}%` }}
                    ></div>
                </div>
                <p className={`text-sm font-bold mt-2 text-right ${percentageUsed >= 100 ? 'text-red-500' : 'text-green-600'}`}>
                    {percentageUsed >= 100 ? "Tempo Esgotado!" : `Restam ${minutesLeft} minutos`}
                </p>
            </div>

            {/* Controle de Tempo */}
            <div>
                <h3 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
                    ⏳ Limite Diário Padrão
                </h3>
                <p className="text-slate-500 text-sm mb-6">
                    Ajuste quanto tempo a criança pode usar o app por dia (sem contar bônus).
                </p>

                <div className="flex items-center gap-4 mb-4">
                    <span className="text-slate-400 font-bold text-sm">5m</span>
                    <input 
                        type="range" 
                        min="5" 
                        max="90" 
                        step="5" 
                        value={limitValue}
                        onChange={(e) => setLimitValue(Number(e.target.value))}
                        className="w-full h-4 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <span className="text-slate-400 font-bold text-sm">90m</span>
                </div>
                
                <div className="text-center">
                    <span className="bg-blue-100 text-blue-700 text-3xl font-bold px-8 py-3 rounded-2xl inline-block shadow-sm">
                        {limitValue} min
                    </span>
                </div>
            </div>

            <hr className="border-slate-100" />

            {/* Ações de Emergência (Adicionar Tempo) */}
            <div className="bg-orange-50 p-6 rounded-2xl border-2 border-orange-100">
                <h3 className="text-lg font-bold text-orange-800 mb-2 flex items-center gap-2">
                   🎁 Dar um tempinho extra (Só hoje)
                </h3>
                <p className="text-xs text-orange-600 mb-4 font-medium">
                    Clique para adicionar minutos. A barra de progresso acima atualizará imediatamente.
                </p>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <button 
                        onClick={() => handleAddBonus(5)}
                        className="bg-white border-2 border-orange-200 text-orange-700 font-bold py-3 rounded-xl hover:bg-orange-100 transition-colors shadow-sm active:translate-y-1"
                    >
                        + 5 min
                    </button>
                    <button 
                        onClick={() => handleAddBonus(15)}
                        className="bg-white border-2 border-orange-200 text-orange-700 font-bold py-3 rounded-xl hover:bg-orange-100 transition-colors shadow-sm active:translate-y-1"
                    >
                        + 15 min
                    </button>
                    <button 
                        onClick={() => handleAddBonus(30)}
                        className="bg-white border-2 border-orange-200 text-orange-700 font-bold py-3 rounded-xl hover:bg-orange-100 transition-colors shadow-sm active:translate-y-1"
                    >
                        + 30 min
                    </button>
                    <button 
                        onClick={() => handleAddBonus(60)}
                        className="bg-white border-2 border-orange-200 text-orange-700 font-bold py-3 rounded-xl hover:bg-orange-100 transition-colors shadow-sm active:translate-y-1"
                    >
                        + 1 h
                    </button>
                </div>
            </div>

        </div>

        {/* Footer */}
        <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end">
            <button 
                onClick={handleSave}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 px-8 rounded-xl shadow-lg active:translate-y-1 transition-all w-full sm:w-auto flex items-center justify-center gap-2"
            >
                <span>💾</span> Salvar e Voltar
            </button>
        </div>

      </div>
    </div>
  );
};

export default ParentArea;