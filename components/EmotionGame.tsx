import React, { useState, useEffect, useRef } from 'react';

interface EmotionGameProps {
  onBack: () => void;
}

type EmotionType = 'happy' | 'sad' | 'angry' | 'scared' | 'cooperation' | 'autonomy';

interface Scenario {
  id: number;
  text: string;
  emotion: EmotionType;
  emoji: string;
}

// LISTA GIGANTE DE SITUAÇÕES (+160) PARA EVITAR REPETIÇÃO
const SCENARIOS: Scenario[] = [
  // --- FELIZ (Alegria) ---
  { id: 1, text: "Ganhei um presente surpresa!", emotion: 'happy', emoji: '🎁' },
  { id: 2, text: "Estou tomando sorvete de chocolate!", emotion: 'happy', emoji: '🍦' },
  { id: 3, text: "Estou brincando no balanço do parque!", emotion: 'happy', emoji: '🎡' },
  { id: 4, text: "Fiz um amigo novo na escola!", emotion: 'happy', emoji: '🤝' },
  { id: 5, text: "Abracei a mamãe bem forte!", emotion: 'happy', emoji: '👩‍👧' },
  { id: 6, text: "Está um dia lindo de sol!", emotion: 'happy', emoji: '☀️' },
  { id: 7, text: "Ganhei uma estrelinha na tarefa!", emotion: 'happy', emoji: '⭐' },
  { id: 8, text: "Fui passear na praia!", emotion: 'happy', emoji: '🏖️' },
  { id: 9, text: "A vovó fez meu bolo favorito!", emotion: 'happy', emoji: '🍰' },
  { id: 10, text: "Brinquei de bola com o cachorro!", emotion: 'happy', emoji: '🐶' },
  { id: 11, text: "É dia do meu aniversário!", emotion: 'happy', emoji: '🎂' },
  { id: 12, text: "O papai chegou do trabalho!", emotion: 'happy', emoji: '👨‍👦' },
  { id: 13, text: "Ouvi minha música preferida!", emotion: 'happy', emoji: '🎵' },
  { id: 14, text: "Dancei muito na sala!", emotion: 'happy', emoji: '💃' },
  { id: 15, text: "Fiz um desenho muito colorido!", emotion: 'happy', emoji: '🖍️' },
  { id: 16, text: "Aprendi a andar de bicicleta!", emotion: 'happy', emoji: '🚲' },
  { id: 17, text: "Achei uma florzinha no jardim!", emotion: 'happy', emoji: '🌻' },
  { id: 18, text: "Vi um arco-íris no céu!", emotion: 'happy', emoji: '🌈' },
  { id: 19, text: "Ganhei um abraço de urso!", emotion: 'happy', emoji: '🐻' },
  { id: 200, text: "Achei minha chupeta perdida!", emotion: 'happy', emoji: '👶' },
  { id: 201, text: "Vou viajar de férias!", emotion: 'happy', emoji: '✈️' },
  { id: 202, text: "Comi pipoca vendo desenho!", emotion: 'happy', emoji: '🍿' },
  { id: 203, text: "Fiz bolhas de sabão!", emotion: 'happy', emoji: '🫧' },
  { id: 204, text: "Pulei na cama elástica!", emotion: 'happy', emoji: '🤸' },
  { id: 205, text: "Achei uma joaninha!", emotion: 'happy', emoji: '🐞' },
  { id: 206, text: "Meu time ganhou o jogo!", emotion: 'happy', emoji: '⚽' },
  { id: 207, text: "Fiz cosquinha no meu irmão!", emotion: 'happy', emoji: '🤣' },

  // --- TRISTE (Tristeza) ---
  { id: 20, text: "Meu balão voou longe...", emotion: 'sad', emoji: '🎈💨' },
  { id: 21, text: "Meu sorvete caiu no chão...", emotion: 'sad', emoji: '🍦⬇️' },
  { id: 22, text: "Ralei o joelho correndo...", emotion: 'sad', emoji: '🦵🩹' },
  { id: 23, text: "Meu brinquedo quebrou...", emotion: 'sad', emoji: '🧸💔' },
  { id: 24, text: "Começou a chover na hora do parque.", emotion: 'sad', emoji: '🌧️' },
  { id: 25, text: "Meu amigo teve que ir embora.", emotion: 'sad', emoji: '👋😢' },
  { id: 26, text: "Perdi meu ursinho de pelúcia.", emotion: 'sad', emoji: '🧸❓' },
  { id: 27, text: "Levei uma bronca do papai.", emotion: 'sad', emoji: '👉😠' },
  { id: 28, text: "Estou com febre e dor.", emotion: 'sad', emoji: '🤒' },
  { id: 29, text: "Ninguém quis brincar comigo.", emotion: 'sad', emoji: '🙇' },
  { id: 30, text: "Rasguei meu desenho sem querer.", emotion: 'sad', emoji: '📄💔' },
  { id: 31, text: "Caí da bicicleta.", emotion: 'sad', emoji: '🚲🤕' },
  { id: 32, text: "Acabou o chocolate.", emotion: 'sad', emoji: '🍫🚫' },
  { id: 33, text: "Bati o dedinho na mesa.", emotion: 'sad', emoji: '🦶😖' },
  { id: 34, text: "Perdi meu dente e doeu.", emotion: 'sad', emoji: '🦷' },
  { id: 220, text: "Meu peixinho está doente.", emotion: 'sad', emoji: '🐠' },
  { id: 221, text: "Não posso ir na festa.", emotion: 'sad', emoji: '🎉🚫' },
  { id: 222, text: "Sujaram minha roupa nova.", emotion: 'sad', emoji: '👗💩' },
  { id: 223, text: "O gato fugiu.", emotion: 'sad', emoji: '😿' },
  { id: 224, text: "Não ganhei presente.", emotion: 'sad', emoji: '🎁🚫' },
  { id: 225, text: "Estou com saudade da vovó.", emotion: 'sad', emoji: '👵❤️' },

  // --- BRAVO (Raiva) ---
  { id: 40, text: "Não quero ir dormir agora!", emotion: 'angry', emoji: '🛌🚫' },
  { id: 41, text: "Derrubaram minha torre de blocos!", emotion: 'angry', emoji: '🧱💥' },
  { id: 42, text: "Pegaram meu brinquedo sem pedir!", emotion: 'angry', emoji: '😠' },
  { id: 43, text: "Comeram meu último doce!", emotion: 'angry', emoji: '🍬🚫' },
  { id: 44, text: "Não quero tomar banho!", emotion: 'angry', emoji: '🚿🚫' },
  { id: 45, text: "Desligaram a TV no meio do desenho!", emotion: 'angry', emoji: '📺⬛' },
  { id: 46, text: "Me empurraram na fila!", emotion: 'angry', emoji: '✋😡' },
  { id: 47, text: "Não consegui montar o quebra-cabeça!", emotion: 'angry', emoji: '🧩😤' },
  { id: 48, text: "Meu irmão pegou meu lugar!", emotion: 'angry', emoji: '💺🚫' },
  { id: 49, text: "Pisei na lama com tênis novo!", emotion: 'angry', emoji: '👟💩' },
  { id: 50, text: "O cachorro mordeu meu sapato!", emotion: 'angry', emoji: '🐕👟' },
  { id: 51, text: "Não quero comer brócolis!", emotion: 'angry', emoji: '🥦🤢' },
  { id: 52, text: "O carro quebrou!", emotion: 'angry', emoji: '🚗💥' },
  { id: 53, text: "Rabiscaram meu caderno!", emotion: 'angry', emoji: '📒🖍️' },
  { id: 230, text: "Acabou a bateria do tablet!", emotion: 'angry', emoji: '🔋🪫' },
  { id: 231, text: "Me chamaram de baixinho!", emotion: 'angry', emoji: '📏😠' },
  { id: 232, text: "Não me deixaram falar!", emotion: 'angry', emoji: '🤐😡' },
  { id: 233, text: "Perdi no jogo!", emotion: 'angry', emoji: '🎮👎' },
  { id: 234, text: "Estou esperando muito tempo!", emotion: 'angry', emoji: '⌚😤' },
  { id: 235, text: "O vento bagunçou meu cabelo!", emotion: 'angry', emoji: '💨🦁' },

  // --- ASSUSTADO (Medo) ---
  { id: 60, text: "Ouvi um trovão muito alto!", emotion: 'scared', emoji: '⛈️' },
  { id: 61, text: "Apagaram a luz, está tudo escuro!", emotion: 'scared', emoji: '🌑' },
  { id: 62, text: "Vi uma aranha gigante na parede!", emotion: 'scared', emoji: '🕷️' },
  { id: 63, text: "Ouvi um barulho estranho lá fora!", emotion: 'scared', emoji: '🔊❓' },
  { id: 64, text: "Achei que vi um fantasma no lençol!", emotion: 'scared', emoji: '👻' },
  { id: 65, text: "Um cachorro bravo latiu forte!", emotion: 'scared', emoji: '🐕🔊' },
  { id: 66, text: "Me perdi da mamãe no mercado!", emotion: 'scared', emoji: '🛒😨' },
  { id: 67, text: "A porta bateu sozinha com o vento!", emotion: 'scared', emoji: '🚪💥' },
  { id: 68, text: "Vi um filme de monstro!", emotion: 'scared', emoji: '👹' },
  { id: 69, text: "Tinha um bicho no meu quarto!", emotion: 'scared', emoji: '🐛🛏️' },
  { id: 70, text: "O palhaço era feio!", emotion: 'scared', emoji: '🤡' },
  { id: 71, text: "A luz piscou de repente!", emotion: 'scared', emoji: '💡🚫' },
  { id: 240, text: "Sonhei com um lobo mau!", emotion: 'scared', emoji: '🐺💤' },
  { id: 241, text: "Vi uma sombra mexendo!", emotion: 'scared', emoji: '👤😨' },
  { id: 242, text: "Tenho medo de altura!", emotion: 'scared', emoji: '🏢⬇️' },
  { id: 243, text: "Vi uma abelha perto de mim!", emotion: 'scared', emoji: '🐝' },
  { id: 244, text: "O balão estourou alto!", emotion: 'scared', emoji: '🎈💥' },
  { id: 245, text: "Tenho medo de injeção!", emotion: 'scared', emoji: '💉' },

  // --- COOPERAÇÃO (Ajudar/Juntos) ---
  { id: 80, text: "Ajudei a guardar os brinquedos na caixa!", emotion: 'cooperation', emoji: '🧸📦' },
  { id: 81, text: "Dividi meu lanche com o amigo!", emotion: 'cooperation', emoji: '🥪🤲' },
  { id: 82, text: "Ajudei a mamãe a arrumar a mesa do jantar.", emotion: 'cooperation', emoji: '🍽️👌' },
  { id: 83, text: "Emprestei meu lápis de cor azul.", emotion: 'cooperation', emoji: '✏️🤝' },
  { id: 84, text: "Estamos brincando de roda todos juntos!", emotion: 'cooperation', emoji: '👯‍♂️' },
  { id: 85, text: "Ajudei o amigo a levantar quando caiu.", emotion: 'cooperation', emoji: '🤕🆙' },
  { id: 86, text: "Reguei as plantas com o vovô.", emotion: 'cooperation', emoji: '🪴👴' },
  { id: 87, text: "Segurei a porta para alguém passar.", emotion: 'cooperation', emoji: '🚪🏃' },
  { id: 88, text: "Fizemos um castelo de areia em equipe!", emotion: 'cooperation', emoji: '🏰👯' },
  { id: 89, text: "Coloquei a roupa suja no cesto certo.", emotion: 'cooperation', emoji: '🧺👕' },
  { id: 90, text: "Dei ração para o cachorro.", emotion: 'cooperation', emoji: '🐶🥣' },
  { id: 91, text: "Ajudei a secar a louça de plástico.", emotion: 'cooperation', emoji: '🍽️🧽' },
  { id: 250, text: "Ensinei a brincadeira pro colega.", emotion: 'cooperation', emoji: '🗣️🎲' },
  { id: 251, text: "Recolhi o lixo do chão.", emotion: 'cooperation', emoji: '🗑️✨' },
  { id: 252, text: "Esperamos a vez na fila.", emotion: 'cooperation', emoji: '🚶🚶' },
  { id: 253, text: "Carreguei a sacola leve.", emotion: 'cooperation', emoji: '🛍️💪' },
  { id: 254, text: "Fiz carinho no gato.", emotion: 'cooperation', emoji: '🐈❤️' },
  { id: 255, text: "Montamos o quebra-cabeça juntos.", emotion: 'cooperation', emoji: '🧩🤝' },
  { id: 256, text: "Cantamos parabéns juntos.", emotion: 'cooperation', emoji: '🎂👏' },

  // --- AUTONOMIA (Eu Consigo/Sozinho) ---
  { id: 100, text: "Amarrei meu sapato sozinho!", emotion: 'autonomy', emoji: '👟🎗️' },
  { id: 101, text: "Escovei meus dentes direitinho!", emotion: 'autonomy', emoji: '🪥✨' },
  { id: 102, text: "Vesti minha roupa sozinho!", emotion: 'autonomy', emoji: '👕👖' },
  { id: 103, text: "Comi tudinho sem ajuda!", emotion: 'autonomy', emoji: '🍽️😋' },
  { id: 104, text: "Arrumei minha mochila da escola.", emotion: 'autonomy', emoji: '🎒✅' },
  { id: 105, text: "Lavei minhas mãos antes de comer.", emotion: 'autonomy', emoji: '🧼👐' },
  { id: 106, text: "Penteei meu cabelo no espelho.", emotion: 'autonomy', emoji: '🪮🦁' },
  { id: 107, text: "Coloquei água no meu copo sem derramar.", emotion: 'autonomy', emoji: '🚰🥛' },
  { id: 108, text: "Fui ao banheiro e dei descarga.", emotion: 'autonomy', emoji: '🚽👍' },
  { id: 109, text: "Escolhi o livro para ler.", emotion: 'autonomy', emoji: '📖👀' },
  { id: 110, text: "Tirei o prato da mesa.", emotion: 'autonomy', emoji: '🍽️🙌' },
  { id: 111, text: "Dobrei meu pijama.", emotion: 'autonomy', emoji: '👕👌' },
  { id: 260, text: "Abotoei minha camisa.", emotion: 'autonomy', emoji: '🔘👔' },
  { id: 261, text: "Limpei minha boca com guardanapo.", emotion: 'autonomy', emoji: '🧻👄' },
  { id: 262, text: "Coloquei o sapato no pé certo.", emotion: 'autonomy', emoji: '👟✅' },
  { id: 263, text: "Guardei meu desenho na pasta.", emotion: 'autonomy', emoji: '📂🎨' },
  { id: 264, text: "Pedi por favor e obrigado.", emotion: 'autonomy', emoji: '🗣️🙏' },
  { id: 265, text: "Tomei banho sozinho (com supervisão).", emotion: 'autonomy', emoji: '🚿🧼' },
  { id: 266, text: "Fechei o zíper da jaqueta.", emotion: 'autonomy', emoji: '🧥🤐' },
];

const EMOTIONS = [
  { id: 'happy', label: 'Feliz', emoji: '😄', color: 'bg-yellow-400 border-yellow-600' },
  { id: 'sad', label: 'Triste', emoji: '😢', color: 'bg-blue-400 border-blue-600' },
  { id: 'angry', label: 'Bravo', emoji: '😡', color: 'bg-red-500 border-red-700' },
  { id: 'scared', label: 'Assustado', emoji: '😱', color: 'bg-purple-500 border-purple-700' },
  { id: 'cooperation', label: 'Ajudar', emoji: '🤝', color: 'bg-green-500 border-green-700' },
  { id: 'autonomy', label: 'Eu Consigo!', emoji: '🦸', color: 'bg-orange-500 border-orange-700' },
];

const EmotionGame: React.FC<EmotionGameProps> = ({ onBack }) => {
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [milestoneCount, setMilestoneCount] = useState(0); 
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    nextScenario();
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

  const playSoundEffect = (type: 'correct' | 'wrong' | 'celebration') => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'correct') {
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(800, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    } else if (type === 'wrong') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
    } else if (type === 'celebration') {
        [400, 500, 600, 800].forEach((freq, i) => {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = 'triangle';
            o.frequency.value = freq;
            g.gain.setValueAtTime(0.1, now + i*0.1);
            g.gain.exponentialRampToValueAtTime(0.001, now + i*0.1 + 0.3);
            o.connect(g);
            g.connect(ctx.destination);
            o.start(now + i*0.1);
            o.stop(now + i*0.1 + 0.3);
        });
        return;
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.5);
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const getQuestionText = (scenario: Scenario) => {
      if (['cooperation', 'autonomy'].includes(scenario.emotion)) {
          return "O que estou fazendo?";
      }
      return "Como estou me sentindo?";
  };

  const nextScenario = () => {
    const random = SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)];
    setCurrentScenario(random);
    setFeedback(null);
    speak(random.text + " " + getQuestionText(random));
  };

  const handleEmotionClick = (emotionId: EmotionType) => {
    if (!currentScenario || feedback || showCelebration) return;

    if (currentScenario.emotion === emotionId) {
      setFeedback('correct');
      playSoundEffect('correct');
      
      const newScore = score + 1;
      setScore(newScore);

      // Feedback específico pedagógico
      let feedbackText = "";
      switch (emotionId) {
          case 'cooperation':
              feedbackText = "Isso! Ajudar e participar é muito legal!";
              break;
          case 'autonomy':
              feedbackText = "Muito bem! Você consegue fazer sozinho!";
              break;
          default:
              feedbackText = `Isso! Fico ${EMOTIONS.find(e => e.id === emotionId)?.label}!`;
      }
      
      // Cria a instância de fala manualmente para controlar o evento onend
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(feedbackText);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.0;

      // Só avança DEPOIS de terminar de falar
      utterance.onend = () => {
        setTimeout(() => {
            if (newScore > 0 && newScore % 5 === 0) {
                const newMilestone = milestoneCount + 1;
                setMilestoneCount(newMilestone);
                
                playSoundEffect('celebration');
                setShowCelebration(true);

                if (newMilestone % 3 === 0) {
                     speak(`Que orgulho! Você entende muito de sentimentos e atitudes! Quer continuar ou escolher outro jogo?`);
                } else {
                     speak(`Parabéns! Você acertou ${newScore} vezes!`);
                }
            } else {
                nextScenario();
            }
        }, 500); // Pequeno delay natural
      };

      window.speechSynthesis.speak(utterance);

    } else {
      setFeedback('wrong');
      playSoundEffect('wrong');
      speak("Não é bem isso. Tente de novo.");
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  const handleContinue = () => {
    setShowCelebration(false);
    nextScenario();
  };

  const isBigMilestone = milestoneCount > 0 && milestoneCount % 3 === 0;

  return (
    <div className="min-h-screen bg-violet-50 p-4 pb-20 select-none flex flex-col items-center">
      
      <div className="w-full flex justify-between items-center mb-4">
        <button 
          onClick={onBack}
          className="bg-white text-violet-700 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
        >
          ⬅ Voltar
        </button>
        <div className="bg-white px-4 py-2 rounded-xl text-violet-700 font-bold shadow-sm">
           Pontos: {score}
        </div>
      </div>

      <h2 className="text-2xl sm:text-3xl font-bold text-violet-700 mb-4 text-center">Sentimentos & Ações ❤️</h2>

      {/* SCENARIO CARD */}
      <div className="bg-white p-6 rounded-3xl shadow-xl border-4 border-violet-200 mb-6 w-full max-w-lg text-center min-h-[180px] flex flex-col justify-center items-center relative">
         <span className="text-7xl sm:text-8xl mb-4 block animate-bounce-in">{currentScenario?.emoji}</span>
         <h3 className="text-xl sm:text-2xl font-bold text-gray-700 leading-tight px-2">
           "{currentScenario?.text}"
         </h3>
         <div className="mt-4 bg-violet-100 text-violet-600 px-4 py-1 rounded-full text-sm font-black uppercase tracking-wide">
            {currentScenario && getQuestionText(currentScenario)}
         </div>
      </div>

      {/* GRID DE BOTÕES (2x3 para acomodar 6 opções) */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-md">
         {EMOTIONS.map((emotion) => (
             <button
               key={emotion.id}
               onClick={() => handleEmotionClick(emotion.id as EmotionType)}
               className={`
                  p-3 rounded-2xl flex flex-col items-center justify-center shadow-md border-b-4 transition-all active:translate-y-1 active:border-b-0 min-h-[100px]
                  ${emotion.color} text-white
                  ${feedback === 'correct' && currentScenario?.emotion === emotion.id ? 'ring-4 ring-green-300 scale-105 z-10' : ''}
                  ${feedback === 'wrong' ? 'opacity-50 grayscale' : ''}
                  ${feedback === 'correct' && currentScenario?.emotion !== emotion.id ? 'opacity-30' : ''}
               `}
             >
                <span className="text-4xl sm:text-5xl mb-1 filter drop-shadow-md">{emotion.emoji}</span>
                <span className="font-bold text-sm sm:text-lg leading-none">{emotion.label}</span>
             </button>
         ))}
      </div>
      
      {/* MODAL DE CELEBRAÇÃO */}
      {showCelebration && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
           <div className="text-center animate-bounce-in bg-white p-8 rounded-3xl border-4 border-violet-400 shadow-2xl relative max-w-sm mx-4">
              <div className="text-8xl mb-4 animate-spin-slow">🥰</div>
              <h2 className="text-4xl font-black text-violet-600 drop-shadow-sm mb-2">
                  {isBigMilestone ? "QUE EXEMPLO!" : "MUITO BEM!"}
              </h2>
              <p className="text-xl text-gray-600 font-bold">
                  {isBigMilestone 
                     ? "Você é um mestre das emoções!" 
                     : `Você acertou ${score} vezes!`
                  }
              </p>
              
              <div className="flex justify-center gap-2 mt-6">
                 {['❤️','⭐','🤝','🎉'].map((emoji, i) => (
                    <span key={i} className="text-4xl animate-bounce" style={{animationDelay: `${i*0.1}s`}}>{emoji}</span>
                 ))}
              </div>

              {/* Botões Condicionais */}
              {isBigMilestone ? (
                  <div className="flex flex-col gap-3 mt-6 w-full">
                      <button 
                         onClick={handleContinue}
                         className="bg-green-500 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-green-600 active:translate-y-1 w-full text-lg"
                      >
                         Continuar Brincando ❤️
                      </button>
                      <button 
                         onClick={onBack}
                         className="bg-blue-500 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-blue-600 active:translate-y-1 w-full text-lg"
                      >
                         Escolher Outro Jogo 🎮
                      </button>
                  </div>
              ) : (
                  <button 
                     onClick={handleContinue}
                     className="mt-6 bg-green-500 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-green-600 active:translate-y-1 w-full text-xl"
                  >
                     Continuar Brincando 🚀
                  </button>
              )}
           </div>
        </div>
      )}

    </div>
  );
};

export default EmotionGame;