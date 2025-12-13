import React, { useState, useEffect, useRef } from 'react';

interface PianoGameProps {
  onBack: () => void;
}

type InstrumentType = 'piano' | 'flute' | 'bell';

const NOTES = [
  { note: 'C', freq: 261.63, color: 'bg-red-500', label: 'Dó', emoji: '🔴' },
  { note: 'D', freq: 293.66, color: 'bg-orange-500', label: 'Ré', emoji: '🟠' },
  { note: 'E', freq: 329.63, color: 'bg-yellow-400', label: 'Mi', emoji: '🟡' },
  { note: 'F', freq: 349.23, color: 'bg-green-500', label: 'Fá', emoji: '🟢' },
  { note: 'G', freq: 392.00, color: 'bg-cyan-500', label: 'Sol', emoji: '🔵' },
  { note: 'A', freq: 440.00, color: 'bg-blue-600', label: 'Lá', emoji: '🟣' },
  { note: 'B', freq: 493.88, color: 'bg-purple-600', label: 'Si', emoji: '🍇' },
  { note: 'C2', freq: 523.25, color: 'bg-pink-500', label: 'Dó', emoji: '🔴' },
];

const SONGS = [
  {
    name: "Brilha Brilha Estrelinha",
    sequence: ['C', 'C', 'G', 'G', 'A', 'A', 'G', 'F', 'F', 'E', 'E', 'D', 'D', 'C']
  },
  {
    name: "Dó Ré Mi Fá",
    sequence: ['C', 'D', 'E', 'F', 'F', 'F', 'C', 'D', 'C', 'D', 'D', 'D']
  }
];

const PianoGame: React.FC<PianoGameProps> = ({ onBack }) => {
  const [instrument, setInstrument] = useState<InstrumentType>('piano');
  const [activeSong, setActiveSong] = useState<string | null>(null);
  const [songStep, setSongStep] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const playNote = (noteObj: typeof NOTES[0]) => {
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Configuração do instrumento
    switch (instrument) {
      case 'piano':
        osc.type = 'triangle';
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
        break;
      case 'flute':
        osc.type = 'sine';
        gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.1);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        break;
      case 'bell':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(noteObj.freq, ctx.currentTime);
        // Harmônicos para sino
        const osc2 = ctx.createOscillator();
        osc2.type = 'square';
        osc2.frequency.setValueAtTime(noteObj.freq * 2, ctx.currentTime);
        const gain2 = ctx.createGain();
        gain2.gain.setValueAtTime(0.1, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.5);
        
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
        break;
    }

    osc.frequency.setValueAtTime(noteObj.freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 1.5);

    // Lógica do Tutorial de Música
    if (activeSong) {
      const song = SONGS.find(s => s.name === activeSong);
      if (song) {
        const expectedNote = song.sequence[songStep];
        // Nota C e C2 são tratadas como C na sequencia simplificada para facilitar
        const playedNoteChar = noteObj.note.replace('2', ''); 
        
        if (playedNoteChar === expectedNote) {
           const nextStep = songStep + 1;
           if (nextStep >= song.sequence.length) {
             // Terminou
             setTimeout(() => {
                setSongStep(0);
                setActiveSong(null);
                alert("Parabéns! Você tocou a música!");
             }, 500);
           } else {
             setSongStep(nextStep);
           }
        }
      }
    }
  };

  const startSong = (songName: string) => {
    setActiveSong(songName);
    setSongStep(0);
  };

  const getHighlightClass = (note: string) => {
    if (!activeSong) return '';
    const song = SONGS.find(s => s.name === activeSong);
    if (!song) return '';
    const targetNote = song.sequence[songStep];
    
    // Simplificação: Se o target é C, destaca tanto C grave quanto agudo
    if (note.startsWith(targetNote)) {
       return 'ring-8 ring-white animate-pulse scale-105 z-10';
    }
    return 'opacity-50 scale-95'; // Apaga as outras
  };

  return (
    <div className="min-h-screen bg-rose-100 p-4 pb-20 select-none flex flex-col items-center">
      <div className="w-full max-w-4xl flex justify-between items-center mb-6">
        <button 
          onClick={onBack}
          className="bg-white text-rose-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
        >
          ⬅ Voltar
        </button>
        
        {/* Seletor de Instrumentos */}
        <div className="flex gap-2 bg-white p-1 rounded-xl shadow-sm">
           <button 
             onClick={() => setInstrument('piano')} 
             className={`px-3 py-1 rounded-lg text-2xl ${instrument === 'piano' ? 'bg-rose-200' : 'hover:bg-gray-100'}`}
             title="Piano"
           >🎹</button>
           <button 
             onClick={() => setInstrument('flute')} 
             className={`px-3 py-1 rounded-lg text-2xl ${instrument === 'flute' ? 'bg-rose-200' : 'hover:bg-gray-100'}`}
             title="Flauta"
           >🪈</button>
           <button 
             onClick={() => setInstrument('bell')} 
             className={`px-3 py-1 rounded-lg text-2xl ${instrument === 'bell' ? 'bg-rose-200' : 'hover:bg-gray-100'}`}
             title="Sino"
           >🔔</button>
        </div>
      </div>

      <h2 className="text-3xl font-bold text-rose-600 text-center mb-2">
        Piano Mágico 🎹
      </h2>

      {/* Seletor de Músicas */}
      <div className="flex gap-4 mb-8 overflow-x-auto w-full max-w-md justify-center py-2">
         {SONGS.map(s => (
           <button
             key={s.name}
             onClick={() => startSong(s.name)}
             className={`
               whitespace-nowrap px-4 py-2 rounded-full font-bold shadow-md transition-all
               ${activeSong === s.name 
                 ? 'bg-rose-500 text-white scale-105' 
                 : 'bg-white text-rose-500 hover:bg-rose-50'
               }
             `}
           >
             🎵 {s.name}
           </button>
         ))}
         {activeSong && (
           <button onClick={() => setActiveSong(null)} className="text-rose-500 font-bold px-2">✕ Parar</button>
         )}
      </div>

      <div className="flex justify-center items-end gap-1 sm:gap-2 md:gap-4 h-[350px] w-full max-w-4xl px-2">
        {NOTES.map((n) => (
          <button
            key={n.freq}
            onMouseDown={() => playNote(n)}
            onTouchStart={(e) => { e.preventDefault(); playNote(n); }} 
            className={`
              ${n.color} 
              flex-1 h-full rounded-b-3xl rounded-t-lg
              shadow-[0_8px_0_rgba(0,0,0,0.2)] active:shadow-none active:h-[98%] active:translate-y-2
              transition-all duration-100
              flex flex-col justify-end items-center pb-8
              border-4 border-white/30
              group relative
              ${getHighlightClass(n.note)}
            `}
          >
            <span className="text-2xl sm:text-4xl mb-4 group-active:scale-125 transition-transform">{n.emoji}</span>
            <span className="text-white font-bold text-lg sm:text-2xl drop-shadow-md">{n.label}</span>
          </button>
        ))}
      </div>
      
      {activeSong ? (
        <div className="mt-8 bg-yellow-100 border-2 border-yellow-400 text-yellow-800 px-6 py-3 rounded-xl font-bold animate-bounce">
           Toque a tecla piscando!
        </div>
      ) : (
        <p className="text-rose-400 mt-8 text-center font-medium">Experimente mudar de instrumento ou escolher uma música!</p>
      )}

    </div>
  );
};

export default PianoGame;