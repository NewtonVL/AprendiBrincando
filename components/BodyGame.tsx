import React, { useState, useEffect, useRef } from 'react';

interface BodyGameProps {
  onBack: () => void;
}

type LayerType = 'external' | 'internal';
type GameMode = 'explore' | 'quiz' | 'action' | 'hygiene';

interface BodyPart {
  id: string;
  name: string;
  emoji: string;
  fact: string;
  layer: LayerType; // Define se aparece "Por Fora" ou "Por Dentro"
  positionClass: string;
  animationClass?: string;
}

interface ActionChallenge {
  partId: string;
  question: string;
  correct: { emoji: string; text: string };
  wrong: { emoji: string; text: string }[];
}

interface HygieneChallenge {
  id: number;
  situation: string; 
  situationEmoji: string; 
  correct: { emoji: string; text: string }; 
  wrong: { emoji: string; text: string }[];
}

// --- DADOS DO CORPO ---
const BODY_PARTS: BodyPart[] = [
  // --- POR FORA (EXTERNAL) ---
  { id: 'hair', name: 'Cabelo', emoji: '💇', fact: 'Protege a cabeça do sol!', layer: 'external', positionClass: 'top-[-5%] left-1/2 -translate-x-1/2' },
  { id: 'eye', name: 'Olhos', emoji: '👀', fact: 'Para ver o mundo colorido!', layer: 'external', positionClass: 'top-[10%] left-1/2 -translate-x-1/2' },
  { id: 'ear', name: 'Orelha', emoji: '👂', fact: 'Para ouvir músicas e histórias!', layer: 'external', positionClass: 'top-[12%] right-[2%]' },
  { id: 'nose', name: 'Nariz', emoji: '👃', fact: 'Para sentir cheirinho de bolo!', layer: 'external', positionClass: 'top-[18%] left-1/2 -translate-x-1/2' },
  { id: 'mouth', name: 'Boca', emoji: '👄', fact: 'Para falar, comer e sorrir!', layer: 'external', positionClass: 'top-[26%] left-1/2 -translate-x-1/2' },
  { id: 'neck', name: 'Pescoço', emoji: '🧣', fact: 'Segura a cabeça no corpo!', layer: 'external', positionClass: 'top-[33%] left-1/2 -translate-x-1/2' },
  
  { id: 'arm', name: 'Braço', emoji: '💪', fact: 'Para dar abraços fortes!', layer: 'external', positionClass: 'top-[45%] left-[-15%]' },
  { id: 'hand', name: 'Mão', emoji: '🤚', fact: 'Temos 5 dedos em cada mão!', layer: 'external', positionClass: 'top-[50%] right-[-15%]' },
  { id: 'belly', name: 'Barriga', emoji: '👕', fact: 'Protege os órgãos de dentro!', layer: 'external', positionClass: 'top-[55%] left-1/2 -translate-x-1/2' },
  
  { id: 'knee', name: 'Joelho', emoji: '🦵', fact: 'Ajuda a perna a dobrar!', layer: 'external', positionClass: 'bottom-[25%] left-[25%]' },
  { id: 'foot', name: 'Pé', emoji: '🦶', fact: 'Para correr e pular bem alto!', layer: 'external', positionClass: 'bottom-[5%] right-[25%]' },

  // --- POR DENTRO (INTERNAL / RAIO-X) ---
  { id: 'brain', name: 'Cérebro', emoji: '🧠', fact: 'O chefe do corpo! Ele pensa tudo.', layer: 'internal', positionClass: 'top-[5%] left-1/2 -translate-x-1/2' },
  { id: 'lungs', name: 'Pulmão', emoji: '🫁', fact: 'Enche de ar quando respiramos!', layer: 'internal', positionClass: 'top-[40%] right-[30%]', animationClass: 'animate-pulse' },
  { id: 'heart', name: 'Coração', emoji: '❤️', fact: 'Tum-tum! Bombeia o sangue.', layer: 'internal', positionClass: 'top-[40%] left-[35%]', animationClass: 'animate-bounce' },
  { id: 'stomach', name: 'Estômago', emoji: '🥐', fact: 'Faz nham-nham com a comida!', layer: 'internal', positionClass: 'top-[55%] left-1/2 -translate-x-1/2' },
  { id: 'bones', name: 'Ossos', emoji: '🦴', fact: 'O esqueleto segura o corpo em pé!', layer: 'internal', positionClass: 'bottom-[30%] right-[30%]' },
  { id: 'intestine', name: 'Barriga', emoji: '〰️', fact: 'Onde a comida passeia!', layer: 'internal', positionClass: 'bottom-[45%] left-1/2 -translate-x-1/2' },
];

const ACTION_CHALLENGES: ActionChallenge[] = [
  { partId: 'eye', question: 'Para que servem os Olhos?', correct: { emoji: '📚', text: 'Ler e Ver' }, wrong: [{ emoji: '🍕', text: 'Comer' }, { emoji: '👂', text: 'Ouvir' }] },
  { partId: 'nose', question: 'Para que serve o Nariz?', correct: { emoji: '🌸', text: 'Cheirar' }, wrong: [{ emoji: '🦶', text: 'Chutar' }, { emoji: '👋', text: 'Dar Tchau' }] },
  { partId: 'ear', question: 'Para que serve a Orelha?', correct: { emoji: '🎵', text: 'Ouvir Música' }, wrong: [{ emoji: '👀', text: 'Ver' }, { emoji: '👅', text: 'Lamber' }] },
  { partId: 'mouth', question: 'Para que serve a Boca?', correct: { emoji: '🍎', text: 'Comer' }, wrong: [{ emoji: '👃', text: 'Cheirar' }, { emoji: '👂', text: 'Ouvir' }] },
  { partId: 'foot', question: 'Para que serve o Pé?', correct: { emoji: '⚽', text: 'Chutar Bola' }, wrong: [{ emoji: '🧤', text: 'Pegar' }, { emoji: '🧢', text: 'Pensar' }] },
  { partId: 'hand', question: 'Para que serve a Mão?', correct: { emoji: '👋', text: 'Dar Tchau' }, wrong: [{ emoji: '👀', text: 'Ver' }, { emoji: '👅', text: 'Sentir Gosto' }] },
  { partId: 'brain', question: 'Para que serve o Cérebro?', correct: { emoji: '🤔', text: 'Pensar' }, wrong: [{ emoji: '🏃', text: 'Correr' }, { emoji: '🦷', text: 'Morder' }] },
  { partId: 'lungs', question: 'Para que serve o Pulmão?', correct: { emoji: '🌬️', text: 'Respirar' }, wrong: [{ emoji: '🍔', text: 'Comer' }, { emoji: '👀', text: 'Olhar' }] }
];

// --- DADOS DO JOGO DE HIGIENE (EXPANDIDO 50+ ITENS) ---
const HYGIENE_CHALLENGES: HygieneChallenge[] = [
  // Higiene Básica
  { id: 1, situation: "Minha mão está cheia de terra!", situationEmoji: "🖐️💩", correct: { emoji: "🧼", text: "Lavar a mão" }, wrong: [{ emoji: "🍎", text: "Comer" }, { emoji: "🧢", text: "Botar Chapéu" }] },
  { id: 2, situation: "Comi doce e o dente sujou!", situationEmoji: "🦷🍭", correct: { emoji: "🪥", text: "Escovar dente" }, wrong: [{ emoji: "🧹", text: "Varrer" }, { emoji: "🔨", text: "Martelar" }] },
  { id: 3, situation: "Meu cabelo está todo bagunçado!", situationEmoji: "🦁💇", correct: { emoji: "🪮", text: "Pentear" }, wrong: [{ emoji: "🥄", text: "Colher" }, { emoji: "🛁", text: "Banheira" }] },
  { id: 4, situation: "Que cheirinho ruim no pé!", situationEmoji: "🦶🤢", correct: { emoji: "🚿", text: "Lavar o Pé" }, wrong: [{ emoji: "👃", text: "Cheirar mais" }, { emoji: "🧀", text: "Queijo" }] },
  { id: 5, situation: "Vou espirrar! Atchim!", situationEmoji: "🤧", correct: { emoji: "🧻", text: "Usar Lenço" }, wrong: [{ emoji: "👕", text: "Limpar na roupa" }, { emoji: "🍽️", text: "Prato" }] },
  { id: 6, situation: "Fiz xixi, e agora?", situationEmoji: "🚽", correct: { emoji: "🧻", text: "Limpar e Descarga" }, wrong: [{ emoji: "🛌", text: "Ir dormir" }, { emoji: "📺", text: "Ver TV" }] },
  { id: 7, situation: "Tomei banho, estou molhado!", situationEmoji: "🛁💧", correct: { emoji: "🧖", text: "Toalha" }, wrong: [{ emoji: "🧥", text: "Casaco" }, { emoji: "👞", text: "Sapato" }] },
  { id: 8, situation: "Minha unha está enorme!", situationEmoji: "💅", correct: { emoji: "✂️", text: "Cortar a unha" }, wrong: [{ emoji: "🦷", text: "Morder" }, { emoji: "🔨", text: "Martelar" }] },
  { id: 9, situation: "Sujei a roupa de lama!", situationEmoji: "👕💩", correct: { emoji: "🧺", text: "Lavar roupa" }, wrong: [{ emoji: "👗", text: "Vestir suja" }, { emoji: "🛌", text: "Botar na cama" }] },
  
  // Clima e Proteção
  { id: 10, situation: "Está chovendo e fazendo frio!", situationEmoji: "🥶🌧️", correct: { emoji: "🧥", text: "Vestir Casaco" }, wrong: [{ emoji: "👙", text: "Biquíni" }, { emoji: "🕶️", text: "Óculos de Sol" }] },
  { id: 11, situation: "Vou brincar no sol forte!", situationEmoji: "☀️🏖️", correct: { emoji: "🧴", text: "Protetor Solar" }, wrong: [{ emoji: "🔦", text: "Lanterna" }, { emoji: "🧣", text: "Cachecol" }] },
  { id: 12, situation: "Está chovendo muito!", situationEmoji: "🌧️", correct: { emoji: "☂️", text: "Guarda-chuva" }, wrong: [{ emoji: "🍦", text: "Sorvete" }, { emoji: "🚲", text: "Bicicleta" }] },
  { id: 13, situation: "Vou andar de bicicleta!", situationEmoji: "🚲", correct: { emoji: "⛑️", text: "Capacete" }, wrong: [{ emoji: "👒", text: "Chapéu mole" }, { emoji: "🎧", text: "Fone" }] },
  
  // Saúde e Bem-estar
  { id: 14, situation: "Fiz um machucado no joelho!", situationEmoji: "🦵🩹", correct: { emoji: "🏥", text: "Por Curativo" }, wrong: [{ emoji: "⚽", text: "Chutar Bola" }, { emoji: "🍔", text: "Comer" }] },
  { id: 15, situation: "Estou com muito sono!", situationEmoji: "😴💤", correct: { emoji: "🛏️", text: "Dormir" }, wrong: [{ emoji: "🏃", text: "Correr" }, { emoji: "🥁", text: "Tocar Tambor" }] },
  { id: 16, situation: "Minha barriga está roncando de fome!", situationEmoji: "😋🍔", correct: { emoji: "🍎", text: "Comer fruta" }, wrong: [{ emoji: "🍬", text: "Só bala" }, { emoji: "⚽", text: "Jogar bola" }] },
  { id: 17, situation: "Estou com muita sede!", situationEmoji: "🥵", correct: { emoji: "💧", text: "Beber Água" }, wrong: [{ emoji: "🍕", text: "Pizza" }, { emoji: "🧂", text: "Sal" }] },
  { id: 18, situation: "Meu nariz está escorrendo!", situationEmoji: "🤧💧", correct: { emoji: "🧻", text: "Limpar o nariz" }, wrong: [{ emoji: "👅", text: "Lamber" }, { emoji: "👕", text: "Sujar camisa" }] },
  { id: 19, situation: "Entrou areia no meu olho!", situationEmoji: "👀🏖️", correct: { emoji: "💧", text: "Lavar com água" }, wrong: [{ emoji: "👊", text: "Esfregar forte" }, { emoji: "🍴", text: "Garfo" }] },
  
  // Variedades Extras
  { id: 20, situation: "Vou para a escola!", situationEmoji: "🏫", correct: { emoji: "🎒", text: "Mochila" }, wrong: [{ emoji: "🛌", text: "Travesseiro" }, { emoji: "📺", text: "TV" }] },
  { id: 21, situation: "O chão está molhado!", situationEmoji: "⚠️💧", correct: { emoji: "🚶", text: "Andar devagar" }, wrong: [{ emoji: "🏃", text: "Correr" }, { emoji: "💃", text: "Dançar" }] },
  { id: 22, situation: "Vou entrar na piscina!", situationEmoji: "🏊", correct: { emoji: "🩳", text: "Roupa de banho" }, wrong: [{ emoji: "🧥", text: "Casaco de lã" }, { emoji: "👢", text: "Botas" }] },
  { id: 23, situation: "Acabei de acordar!", situationEmoji: "☀️🥱", correct: { emoji: "🚿", text: "Lavar o rosto" }, wrong: [{ emoji: "🛌", text: "Voltar a dormir" }, { emoji: "🍫", text: "Comer chocolate" }] },
  { id: 24, situation: "Está muito barulho!", situationEmoji: "🔊😖", correct: { emoji: "🎧", text: "Proteger ouvido" }, wrong: [{ emoji: "📣", text: "Gritar mais" }, { emoji: "👀", text: "Fechar olho" }] },
  { id: 25, situation: "Vou atravessar a rua!", situationEmoji: "🛣️", correct: { emoji: "🤝", text: "Dar a mão" }, wrong: [{ emoji: "🏃", text: "Correr sozinho" }, { emoji: "🙈", text: "Fechar o olho" }] },
  { id: 26, situation: "O lixo caiu no chão!", situationEmoji: "🗑️", correct: { emoji: "🚮", text: "Juntar o lixo" }, wrong: [{ emoji: "🦶", text: "Chutar" }, { emoji: "🏃", text: "Fugir" }] },
  { id: 27, situation: "Tem um cachorro bravo!", situationEmoji: "🐕😠", correct: { emoji: "🚫", text: "Não mexer" }, wrong: [{ emoji: "🤚", text: "Fazer carinho" }, { emoji: "🦴", text: "Puxar rabo" }] },
  { id: 28, situation: "A tomada é perigosa!", situationEmoji: "🔌⚡", correct: { emoji: "🚫", text: "Não tocar" }, wrong: [{ emoji: "point_right", text: "Botar o dedo" }, { emoji: "✂️", text: "Cortar" }] },
  { id: 29, situation: "Vou comer, mas a mão ta suja!", situationEmoji: "🖐️🍽️", correct: { emoji: "🧼", text: "Lavar a mão" }, wrong: [{ emoji: "😋", text: "Comer assim mesmo" }, { emoji: "🧤", text: "Botar luva suja" }] },
  { id: 30, situation: "Caiu comida na roupa!", situationEmoji: "👕🍝", correct: { emoji: "🧺", text: "Trocar de roupa" }, wrong: [{ emoji: "✂️", text: "Cortar a roupa" }, { emoji: "🎨", text: "Pintar por cima" }] },
  { id: 31, situation: "Estou suado depois de correr!", situationEmoji: "🏃💦", correct: { emoji: "🚿", text: "Tomar banho" }, wrong: [{ emoji: "🧥", text: "Botar casaco" }, { emoji: "🛌", text: "Dormir sujo" }] },
  { id: 32, situation: "O sapato está desamarrado!", situationEmoji: "👟〰️", correct: { emoji: "🎀", text: "Amarrar" }, wrong: [{ emoji: "🏃", text: "Correr e cair" }, { emoji: "✂️", text: "Cortar cadarço" }] },
  { id: 33, situation: "Vou cortar papel!", situationEmoji: "📄", correct: { emoji: "✂️", text: "Tesoura sem ponta" }, wrong: [{ emoji: "🔪", text: "Faca" }, { emoji: "🦷", text: "Dente" }] },
  { id: 34, situation: "O nariz está entupido!", situationEmoji: "🤧", correct: { emoji: "🧴", text: "Soro fisiológico" }, wrong: [{ emoji: "👆", text: "Dedo no nariz" }, { emoji: "✏️", text: "Lápis" }] },
  { id: 35, situation: "Vou brincar na areia!", situationEmoji: "🏖️", correct: { emoji: "🚿", text: "Banho depois" }, wrong: [{ emoji: "🛌", text: "Dormir sujo" }, { emoji: "🍽️", text: "Comer areia" }] },
  { id: 36, situation: "A luz apagou, está escuro!", situationEmoji: "🌑", correct: { emoji: "🔦", text: "Lanterna" }, wrong: [{ emoji: "🏃", text: "Correr" }, { emoji: "🕶️", text: "Óculos escuros" }] },
  { id: 37, situation: "Vou dormir, o que faço antes?", situationEmoji: "🌙", correct: { emoji: "🪥", text: "Escovar dente" }, wrong: [{ emoji: "🍫", text: "Comer doce" }, { emoji: "👟", text: "Calçar tênis" }] },
  { id: 38, situation: "Sentei no chão sujo!", situationEmoji: "👖💩", correct: { emoji: "🧹", text: "Limpar a roupa" }, wrong: [{ emoji: "🛌", text: "Deitar na cama" }, { emoji: "🍽️", text: "Sentar na mesa" }] },
  { id: 39, situation: "Tem fruta podre na fruteira!", situationEmoji: "🍎🪰", correct: { emoji: "🗑️", text: "Jogar no lixo" }, wrong: [{ emoji: "😋", text: "Comer" }, { emoji: "🎁", text: "Dar de presente" }] },
  { id: 40, situation: "Vou passear de carro!", situationEmoji: "🚗", correct: { emoji: "💺", text: "Cadeirinha/Cinto" }, wrong: [{ emoji: "🤸", text: "Pular no banco" }, { emoji: "😴", text: "Dormir no chão" }] },
  { id: 41, situation: "O cachorro fez cocô na sala!", situationEmoji: "💩🏠", correct: { emoji: "🧹", text: "Limpar" }, wrong: [{ emoji: "🙈", text: "Esconder" }, { emoji: "🦶", text: "Pisar" }] },
  { id: 42, situation: "Derrubei água no chão!", situationEmoji: "💧🏠", correct: { emoji: "🧽", text: "Secar com pano" }, wrong: [{ emoji: "🏃", text: "Correr e escorregar" }, { emoji: "📺", text: "Ver TV" }] },
  { id: 43, situation: "Estou com febre!", situationEmoji: "🤒", correct: { emoji: "💊", text: "Remédio e Médico" }, wrong: [{ emoji: "🍦", text: "Sorvete" }, { emoji: "🏃", text: "Correr maratona" }] },
  { id: 44, situation: "O gato está com fome!", situationEmoji: "🐱", correct: { emoji: "🥣", text: "Dar ração" }, wrong: [{ emoji: "🍕", text: "Dar pizza" }, { emoji: "🚿", text: "Dar banho" }] },
  { id: 45, situation: "Vou ver TV de perto?", situationEmoji: "📺👀", correct: { emoji: "🛋️", text: "Sentar longe" }, wrong: [{ emoji: "👀", text: "Grudar na tela" }, { emoji: "🕶️", text: "Usar óculos escuros" }] },
  { id: 46, situation: "Acabou o papel higiênico!", situationEmoji: "🚽🧻", correct: { emoji: "🗣️", text: "Pedir ajuda" }, wrong: [{ emoji: "😭", text: "Chorar" }, { emoji: "👕", text: "Usar a roupa" }] },
  { id: 47, situation: "Vou jogar bola na chuva!", situationEmoji: "⚽🌧️", correct: { emoji: "🏠", text: "Melhor não" }, wrong: [{ emoji: "🤧", text: "Ficar doente" }, { emoji: "👙", text: "Ir de biquíni" }] },
  { id: 48, situation: "Vou ajudar a mamãe!", situationEmoji: "👩‍👦", correct: { emoji: "🧸", text: "Guardar brinquedo" }, wrong: [{ emoji: "🍽️", text: "Quebrar prato" }, { emoji: "🖍️", text: "Riscar parede" }] },
  { id: 49, situation: "Brinquei de tinta!", situationEmoji: "🎨🖐️", correct: { emoji: "🧼", text: "Lavar tudo" }, wrong: [{ emoji: "🛋️", text: "Limpar no sofá" }, { emoji: "🛌", text: "Limpar na cama" }] },
  { id: 50, situation: "O sol está muito quente!", situationEmoji: "☀️🥵", correct: { emoji: "🧢", text: "Usar Boné" }, wrong: [{ emoji: "🧥", text: "Casaco de lã" }, { emoji: "🧣", text: "Cachecol" }] }
];

const BodyGame: React.FC<BodyGameProps> = ({ onBack }) => {
  const [mode, setMode] = useState<GameMode>('explore');
  const [viewLayer, setViewLayer] = useState<LayerType>('external'); // external ou internal
  const [characterType, setCharacterType] = useState<'boy' | 'girl'>('boy');
  
  // Estados Gerais
  const [score, setScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false); // Modal de parabéns

  // Estados do Quiz de Localização e Explore
  const [targetPart, setTargetPart] = useState<BodyPart | null>(null);
  const [lastClicked, setLastClicked] = useState<string | null>(null);
  const [isJumping, setIsJumping] = useState(false);
  const [hiddenParts, setHiddenParts] = useState<string[]>([]); // Para o modo explorar (eliminação)

  // Estados do Quiz de Ação e Higiene
  const [currentActionChallenge, setCurrentActionChallenge] = useState<ActionChallenge | null>(null);
  const [currentHygieneChallenge, setCurrentHygieneChallenge] = useState<HygieneChallenge | null>(null);
  const [options, setOptions] = useState<{ emoji: string; text: string; isCorrect: boolean }[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);

  // Reinicia partes escondidas ao mudar de modo
  useEffect(() => {
    setHiddenParts([]);
    setLastClicked(null);
  }, [mode, viewLayer, characterType]);

  useEffect(() => {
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

  const playSoundEffect = (type: 'success' | 'error' | 'jump' | 'xray' | 'celebration' | 'pop') => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const now = ctx.currentTime;

    if (type === 'success') {
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.linearRampToValueAtTime(800, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
    } else if (type === 'jump') {
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.linearRampToValueAtTime(400, now + 0.2);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
    } else if (type === 'xray') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.3);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
    } else if (type === 'pop') {
      // Som de bolha estourando
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    } else if (type === 'celebration') {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.linearRampToValueAtTime(600, now + 0.2);
      osc.frequency.linearRampToValueAtTime(800, now + 0.4);
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(600, now);
      osc2.frequency.linearRampToValueAtTime(800, now + 0.2);
      osc2.frequency.linearRampToValueAtTime(1200, now + 0.4);
      
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 1.0);
      
      gain2.gain.setValueAtTime(0.1, now);
      gain2.gain.exponentialRampToValueAtTime(0.01, now + 1.0);
      
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start();
      osc2.stop(now + 1.0);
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

  const handleCelebrationContinue = () => {
    setShowCelebration(false);
    
    // Avança para a próxima etapa dependendo do modo
    if (mode === 'quiz') nextQuiz();
    else if (mode === 'action') nextActionChallenge();
    else if (mode === 'hygiene') nextHygieneChallenge();
  };

  // --- Lógica do Jogo Principal (Explore / Quiz Localização) ---
  const handlePartClick = (part: BodyPart) => {
    
    if (mode === 'explore') {
      // Modo Eliminação
      setLastClicked(part.id);
      speak(`${part.name}!`);
      playSoundEffect('pop');
      setHiddenParts(prev => [...prev, part.id]);

    } else if (mode === 'quiz') {
      setLastClicked(part.id);
      if (targetPart && part.id === targetPart.id) {
        playSoundEffect('success');
        const newScore = score + 1;
        setScore(newScore);
        speak(`Isso aí! Achou o ${part.name}!`);
        
        if (newScore > 0 && newScore % 5 === 0) {
            // Celebração (Paura o jogo)
            setTimeout(() => {
                playSoundEffect('celebration');
                setShowCelebration(true);
                speak(`Parabéns! Você já acertou ${newScore} vezes!`);
            }, 500);
        } else {
            // Segue o jogo normal
            setTimeout(() => nextQuiz(), 2000);
        }
      } else {
        playSoundEffect('error');
        speak(`Ops. Esse é o ${part.name}.`);
      }
    }
  };

  const startQuiz = () => {
    setMode('quiz');
    setScore(0);
    nextQuiz();
  };

  const nextQuiz = () => {
    const currentLayerParts = BODY_PARTS.filter(p => p.layer === viewLayer);
    const random = currentLayerParts[Math.floor(Math.random() * currentLayerParts.length)];
    setTargetPart(random);
    setLastClicked(null);
    speak(`Onde está o ${random.name}?`);
  };

  // --- Lógica do Modo Action Quiz (Para que serve?) ---
  const startActionMode = () => {
    setMode('action');
    setScore(0);
    nextActionChallenge();
  };

  const nextActionChallenge = () => {
    setFeedback(null);
    const randomChallenge = ACTION_CHALLENGES[Math.floor(Math.random() * ACTION_CHALLENGES.length)];
    setCurrentActionChallenge(randomChallenge);

    const correctOpt = { ...randomChallenge.correct, isCorrect: true };
    const wrongOpts = randomChallenge.wrong.map(w => ({ ...w, isCorrect: false }));
    const allOptions = [correctOpt, ...wrongOpts].sort(() => 0.5 - Math.random());
    
    setOptions(allOptions);
    speak(randomChallenge.question);
  };

  // --- Lógica do Modo Higiene (Cuidados) ---
  const startHygieneMode = () => {
    setMode('hygiene');
    setScore(0);
    nextHygieneChallenge();
  };

  const nextHygieneChallenge = () => {
    setFeedback(null);
    const randomChallenge = HYGIENE_CHALLENGES[Math.floor(Math.random() * HYGIENE_CHALLENGES.length)];
    setCurrentHygieneChallenge(randomChallenge);
    
    const correctOpt = { ...randomChallenge.correct, isCorrect: true };
    const wrongOpts = randomChallenge.wrong.map(w => ({ ...w, isCorrect: false }));
    const allOptions = [correctOpt, ...wrongOpts].sort(() => 0.5 - Math.random());

    setOptions(allOptions);
    speak(randomChallenge.situation);
  }

  // Handler genérico para Quiz de Múltipla Escolha (Ação e Higiene)
  const handleMultipleChoiceAnswer = (isCorrect: boolean) => {
    if (feedback) return; 

    if (isCorrect) {
      playSoundEffect('success');
      setFeedback('correct');
      const newScore = score + 1;
      setScore(newScore);
      speak("Muito bem! Acertou!");
      
      if (newScore > 0 && newScore % 5 === 0) {
        // Pausa para celebração
        setTimeout(() => {
            playSoundEffect('celebration');
            setShowCelebration(true);
            speak(`Parabéns! Você já acertou ${newScore} vezes!`);
        }, 1000);
      } else {
        // Continua
        setTimeout(() => {
            if (mode === 'action') nextActionChallenge();
            else if (mode === 'hygiene') nextHygieneChallenge();
        }, 2000);
      }
    } else {
      playSoundEffect('error');
      setFeedback('wrong');
      speak("Não é bem isso. Tente outra vez.");
      setTimeout(() => setFeedback(null), 1500);
    }
  };

  const toggleLayer = () => {
    const newLayer = viewLayer === 'external' ? 'internal' : 'external';
    setViewLayer(newLayer);
    playSoundEffect('xray');
    setLastClicked(null);
    
    if (mode === 'quiz') {
      setMode('explore');
      speak("Modo exploração. Mudando a visão!");
    } else {
       speak(newLayer === 'internal' ? "Ligando Raio X!" : "Desligando Raio X!");
    }
  };

  const handleJump = () => {
    setIsJumping(true);
    playSoundEffect('jump');
    setTimeout(() => setIsJumping(false), 500);
  };

  const toggleCharacter = () => {
    setCharacterType(prev => prev === 'boy' ? 'girl' : 'boy');
    speak(characterType === 'boy' ? "Menina" : "Menino");
  };

  const visibleParts = BODY_PARTS.filter(p => p.layer === viewLayer);

  // --- RENDERIZAÇÃO ---
  return (
    <div className={`min-h-screen p-4 pb-20 select-none flex flex-col items-center transition-colors duration-500 
        ${viewLayer === 'internal' && (mode === 'explore' || mode === 'quiz') ? 'bg-slate-900' : 'bg-rose-50'}
    `}>
      
      {/* Header */}
      <div className="w-full max-w-4xl flex flex-col gap-4 mb-4">
        <div className="flex justify-between items-center w-full">
            <button 
              onClick={onBack}
              className="bg-white text-rose-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
            >
              ⬅ Voltar
            </button>

            <div className="flex bg-white rounded-xl shadow-sm p-1 gap-1 overflow-x-auto max-w-[70vw] scrollbar-hide">
              <button
                  onClick={() => { setMode('explore'); speak("Toque para sumir!"); }}
                  className={`px-3 py-2 rounded-lg font-bold transition-all text-sm sm:text-base whitespace-nowrap ${mode === 'explore' ? 'bg-rose-500 text-white' : 'text-rose-500 hover:bg-rose-50'}`}
              >
                  🔍 Explorar
              </button>
              <button
                  onClick={startQuiz}
                  className={`px-3 py-2 rounded-lg font-bold transition-all text-sm sm:text-base whitespace-nowrap ${mode === 'quiz' ? 'bg-rose-500 text-white' : 'text-rose-500 hover:bg-rose-50'}`}
              >
                  ❓ Onde fica?
              </button>
              <button
                  onClick={startActionMode}
                  className={`px-3 py-2 rounded-lg font-bold transition-all text-sm sm:text-base whitespace-nowrap ${mode === 'action' ? 'bg-rose-500 text-white' : 'text-rose-500 hover:bg-rose-50'}`}
              >
                  🧠 Pra que serve?
              </button>
              <button
                  onClick={startHygieneMode}
                  className={`px-3 py-2 rounded-lg font-bold transition-all text-sm sm:text-base whitespace-nowrap ${mode === 'hygiene' ? 'bg-rose-500 text-white' : 'text-rose-500 hover:bg-rose-50'}`}
              >
                  🛁 Cuidados
              </button>
            </div>
        </div>
      </div>

      <h2 className={`text-3xl font-bold text-center mb-2 ${viewLayer === 'internal' && (mode === 'explore' || mode === 'quiz') ? 'text-cyan-400' : 'text-rose-600'}`}>
        {mode === 'action' ? 'Para que serve?' : 
         mode === 'hygiene' ? 'Cuidando do Corpo' : 
         (viewLayer === 'internal' ? 'Raio-X Mágico 🩻' : 'Meu Corpinho 🧒')}
      </h2>

      {/* --- MODAL DE CELEBRAÇÃO --- */}
      {showCelebration && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
           <div className="text-center animate-bounce-in bg-white p-8 rounded-3xl border-4 border-yellow-400 shadow-2xl relative max-w-sm mx-4">
              <div className="text-8xl mb-4 animate-spin-slow">🏆</div>
              <h2 className="text-4xl font-black text-rose-500 drop-shadow-sm mb-2">PARABÉNS!</h2>
              <p className="text-xl text-gray-600 font-bold">Você acertou {score} vezes!</p>
              
              <div className="flex justify-center gap-2 mt-6">
                 {['🎉','⭐','🎈','✨'].map((emoji, i) => (
                    <span key={i} className="text-4xl animate-bounce" style={{animationDelay: `${i*0.1}s`}}>{emoji}</span>
                 ))}
              </div>
              <button 
                 onClick={handleCelebrationContinue}
                 className="mt-6 bg-green-500 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-green-600 active:translate-y-1 w-full text-xl"
              >
                 Continuar Brincando 🚀
              </button>
           </div>
           
           {/* Confetes CSS simples */}
           <div className="absolute inset-0 pointer-events-none overflow-hidden">
               {[...Array(30)].map((_,i) => (
                  <div key={i} className="absolute text-2xl animate-float-up opacity-80" style={{
                      left: `${Math.random()*100}%`,
                      bottom: '-50px',
                      animationDuration: `${2 + Math.random()}s`,
                      animationDelay: `${Math.random()}s`
                  }}>
                      {['🎉','✨','🎊'][Math.floor(Math.random()*3)]}
                  </div>
               ))}
           </div>
        </div>
      )}

      {/* --- CONTEÚDO DOS MODOS DE JOGO --- */}

      {(mode === 'action' || mode === 'hygiene') ? (
        <div className="w-full max-w-2xl flex flex-col items-center animate-fade-in mt-4">
           {/* Card da Pergunta */}
           <div className={`
              bg-white p-6 rounded-3xl shadow-xl border-4 mb-8 w-full text-center relative
              ${mode === 'action' ? 'border-rose-200' : 'border-blue-200'}
           `}>
              <div className="text-8xl mb-4 block animate-bounce">
                 {mode === 'action' 
                    ? (BODY_PARTS.find(p => p.id === currentActionChallenge?.partId)?.emoji || '❓') 
                    : (currentHygieneChallenge?.situationEmoji || '❓')
                 }
              </div>
              <h3 className={`text-2xl sm:text-3xl font-bold ${mode === 'action' ? 'text-rose-600' : 'text-blue-600'}`}>
                {mode === 'action' ? currentActionChallenge?.question : currentHygieneChallenge?.situation}
              </h3>
           </div>

           {/* Opções de Resposta */}
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              {options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleMultipleChoiceAnswer(opt.isCorrect)}
                  disabled={!!feedback}
                  className={`
                    p-6 rounded-2xl border-4 shadow-md transition-all flex flex-col items-center gap-2
                    ${feedback && opt.isCorrect 
                        ? 'bg-green-100 border-green-500 scale-105' 
                        : feedback && !opt.isCorrect 
                            ? 'opacity-50 grayscale bg-gray-100'
                            : 'bg-white border-white hover:border-gray-200 hover:scale-105'
                    }
                    ${mode === 'action' ? 'border-rose-100' : 'border-blue-100'}
                  `}
                >
                  <span className="text-6xl">{opt.emoji}</span>
                  <span className="text-xl font-bold text-gray-600 text-center leading-tight">{opt.text}</span>
                </button>
              ))}
           </div>
           
           <div className={`mt-8 text-xl font-bold bg-white px-6 py-2 rounded-full shadow-sm ${mode === 'action' ? 'text-rose-500' : 'text-blue-500'}`}>
             Pontos: {score}
           </div>
        </div>
      ) : (
        /* --- MODO EXPLORE E QUIZ (VISUALIZAÇÃO DO BONECO) --- */
        <>
          {mode === 'quiz' && targetPart && (
            <div className="bg-white px-6 py-3 rounded-full shadow-lg border-4 border-yellow-400 mb-2 animate-bounce z-50">
              <span className="text-gray-500 font-bold mr-2">Procure:</span>
              <span className="text-2xl font-black text-rose-600 uppercase">{targetPart.name}</span>
            </div>
          )}
          
          {mode === 'explore' && hiddenParts.length > 0 && (
             <div className="mb-2 z-50">
                <button 
                  onClick={() => { setHiddenParts([]); speak("Tudo de volta!"); }}
                  className="bg-green-500 text-white px-6 py-2 rounded-full font-bold shadow-lg animate-pulse"
                >
                   🔄 Reiniciar Boneco
                </button>
             </div>
          )}

          {/* CONTROLES DO BONECO */}
          <div className="flex gap-4 mb-4 z-10">
            <button
                onClick={toggleCharacter}
                className="bg-white px-4 py-2 rounded-full font-bold shadow-md border-2 border-rose-200 text-rose-600 hover:scale-105 transition-transform"
            >
                {characterType === 'boy' ? '👦 Boy' : '👧 Girl'}
            </button>

            <button
                onClick={toggleLayer}
                className={`
                    px-6 py-2 rounded-full font-bold shadow-md border-2 transition-all flex items-center gap-2
                    ${viewLayer === 'internal' 
                        ? 'bg-cyan-600 text-white border-cyan-400 animate-pulse' 
                        : 'bg-slate-700 text-white border-slate-900'}
                `}
            >
                {viewLayer === 'internal' ? '🩻 Desligar Raio-X' : '🦴 Ligar Raio-X'}
            </button>

            <button
                onClick={handleJump}
                className="bg-yellow-400 px-4 py-2 rounded-full font-bold shadow-md border-2 border-yellow-500 text-yellow-900 active:translate-y-1"
            >
                ⬆️ Pular
            </button>
          </div>

          {/* ÁREA DO CORPO HUMANO */}
          <div className={`
            relative w-[320px] h-[520px] sm:w-[360px] sm:h-[620px] mt-2 origin-top transition-transform duration-300
            ${isJumping ? '-translate-y-10' : ''}
          `}>
            
            {/* --- BONECO BASE (CSS) --- */}
            <div className={`
                absolute inset-0 flex flex-col items-center pointer-events-none transition-all duration-500
                ${viewLayer === 'internal' ? 'opacity-90 grayscale contrast-125' : 'opacity-100'}
            `}>
                
                {/* Cabelo (Visível apenas Externo) */}
                {viewLayer === 'external' && (
                    characterType === 'boy' ? (
                        <div className="absolute top-[-10px] w-36 h-12 bg-amber-900 rounded-t-full z-10"></div>
                    ) : (
                        <>
                        <div className="absolute top-[-10px] w-40 h-24 bg-amber-900 rounded-t-full z-10"></div>
                        <div className="absolute top-[30px] -left-4 w-12 h-20 bg-amber-900 rounded-full z-0"></div>
                        <div className="absolute top-[30px] -right-4 w-12 h-20 bg-amber-900 rounded-full z-0"></div>
                        </>
                    )
                )}

                {/* Cabeça */}
                <div className={`
                    w-32 h-32 sm:w-40 sm:h-40 rounded-full border-4 relative z-0 transition-colors duration-500
                    ${viewLayer === 'internal' ? 'bg-slate-800 border-cyan-500' : 'bg-orange-200 border-orange-300'}
                `}>
                    {/* Efeito Raio X (Caveira simples) */}
                    {viewLayer === 'internal' && (
                        <div className="absolute top-8 left-1/2 -translate-x-1/2 w-20 h-20 border-4 border-slate-600 rounded-full opacity-50">
                            <div className="absolute top-6 left-3 w-4 h-4 bg-slate-900 rounded-full"></div>
                            <div className="absolute top-6 right-3 w-4 h-4 bg-slate-900 rounded-full"></div>
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-8 h-2 bg-slate-900 rounded-full"></div>
                        </div>
                    )}
                </div>
                
                {/* Pescoço */}
                <div className={`
                    w-10 h-6 -mt-2 relative z-0 transition-colors duration-500
                    ${viewLayer === 'internal' ? 'bg-slate-800' : 'bg-orange-200'}
                `}></div>
                
                {/* Tronco */}
                <div className={`
                    w-40 h-52 sm:w-48 sm:h-64 rounded-3xl -mt-1 border-4 relative z-10 transition-colors duration-500
                    ${viewLayer === 'internal' 
                        ? 'bg-slate-800 border-cyan-500' 
                        : (characterType === 'boy' ? 'bg-blue-400 border-blue-500' : 'bg-pink-400 border-pink-500')}
                `}>
                    {/* Costelas (Raio X) */}
                    {viewLayer === 'internal' && (
                        <div className="absolute top-10 left-1/2 -translate-x-1/2 flex flex-col gap-2 opacity-30">
                            <div className="w-32 h-2 bg-slate-500 rounded-full"></div>
                            <div className="w-28 h-2 bg-slate-500 rounded-full"></div>
                            <div className="w-24 h-2 bg-slate-500 rounded-full"></div>
                        </div>
                    )}
                </div>
                
                {/* Pernas */}
                <div className="flex gap-4 -mt-4 z-0">
                  <div className={`
                      w-14 h-40 sm:h-48 rounded-b-3xl border-4 transition-colors duration-500
                      ${viewLayer === 'internal' ? 'bg-slate-800 border-cyan-500' : (characterType === 'boy' ? 'bg-blue-600 border-blue-700' : 'bg-purple-500 border-purple-600')}
                  `}>
                        {/* Osso Perna */}
                        {viewLayer === 'internal' && <div className="mx-auto mt-4 w-4 h-32 bg-slate-600 rounded-full opacity-50"></div>}
                  </div>
                  <div className={`
                      w-14 h-40 sm:h-48 rounded-b-3xl border-4 transition-colors duration-500
                      ${viewLayer === 'internal' ? 'bg-slate-800 border-cyan-500' : (characterType === 'boy' ? 'bg-blue-600 border-blue-700' : 'bg-purple-500 border-purple-600')}
                  `}>
                        {/* Osso Perna */}
                        {viewLayer === 'internal' && <div className="mx-auto mt-4 w-4 h-32 bg-slate-600 rounded-full opacity-50"></div>}
                  </div>
                </div>
                
                {/* Braços */}
                <div className={`
                    absolute top-[140px] left-[0px] sm:left-[10px] w-12 h-40 rounded-full rotate-12 border-4 -z-10 transition-colors duration-500
                    ${viewLayer === 'internal' ? 'bg-slate-800 border-cyan-500' : 'bg-orange-200 border-orange-300'}
                `}>
                    {viewLayer === 'internal' && <div className="mx-auto mt-4 w-3 h-28 bg-slate-600 rounded-full opacity-50"></div>}
                </div>
                <div className={`
                    absolute top-[140px] right-[0px] sm:right-[10px] w-12 h-40 rounded-full -rotate-12 border-4 -z-10 transition-colors duration-500
                    ${viewLayer === 'internal' ? 'bg-slate-800 border-cyan-500' : 'bg-orange-200 border-orange-300'}
                `}>
                    {viewLayer === 'internal' && <div className="mx-auto mt-4 w-3 h-28 bg-slate-600 rounded-full opacity-50"></div>}
                </div>
            </div>

            {/* BOTÕES INTERATIVOS (Partes Visíveis) */}
            {visibleParts.map((part) => {
               // SE ESTIVER NO MODO EXPLORAR E A PARTE FOI CLICADA, ELA SOME
               if (mode === 'explore' && hiddenParts.includes(part.id)) return null;

               return (
                  <button
                    key={part.id}
                    onClick={() => handlePartClick(part)}
                    className={`
                      absolute flex items-center justify-center
                      rounded-full shadow-md border-2 transition-all duration-300 z-20
                      hover:scale-125 hover:shadow-xl hover:z-30
                      active:scale-90
                      ${part.positionClass}
                      ${part.animationClass || ''}
                      ${viewLayer === 'internal' ? 'bg-slate-700 border-cyan-400 text-white' : 'bg-white/90 border-rose-200'}
                      ${lastClicked === part.id ? 'ring-4 ring-green-400 scale-125 bg-green-50 text-black' : ''}
                      ${mode === 'quiz' ? 'animate-pulse' : ''}
                      ${['eye', 'ear', 'nose', 'mouth'].includes(part.id) ? 'w-10 h-10 sm:w-12 sm:h-12' : 'w-14 h-14 sm:w-16 sm:h-16'}
                    `}
                  >
                    <span className={`${['eye', 'ear', 'nose', 'mouth'].includes(part.id) ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'}`}>
                      {part.emoji}
                    </span>
                  </button>
               );
            })}

          </div>

          {mode === 'quiz' && (
            <div className="fixed top-4 right-4 text-xl font-bold text-white bg-rose-500 px-4 py-2 rounded-xl shadow-md z-50">
              Pontos: {score}
            </div>
          )}

          {/* Card de Informação (Pop-up inferior) - Só aparece se não estiver no mode Eliminar (Explore) para não atrapalhar */}
          {/* Na verdade, no modo eliminar, a peça some, então não faz sentido mostrar o card fixo embaixo, apenas falar o nome e som */}
        </>
      )}

    </div>
  );
};

export default BodyGame;