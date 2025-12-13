import React, { useState, useEffect, useRef } from 'react';

// Declaração global para evitar erros de TypeScript com a API Web Speech
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface SpeakingGameProps {
  onBack: () => void;
}

interface Challenge {
  id: number;
  emoji: string;
  name: string; // Nome principal exibido
  answers: string[]; // Respostas aceitas (incluindo sinônimos/variações)
}

// LISTA GIGANTE DE 300 ITENS DIVERSIFICADOS
const CHALLENGES: Challenge[] = [
  // --- ANIMAIS (1-25) ---
  { id: 1, emoji: '🐶', name: 'Cachorro', answers: ['cachorro', 'cachorrinho', 'cão', 'dog', 'au au'] },
  { id: 2, emoji: '🐱', name: 'Gato', answers: ['gato', 'gatinho', 'bichano', 'cat', 'miau'] },
  { id: 3, emoji: '🦁', name: 'Leão', answers: ['leão', 'leao', 'rei da selva'] },
  { id: 4, emoji: '🐯', name: 'Tigre', answers: ['tigre', 'tigrinho'] },
  { id: 5, emoji: '🐘', name: 'Elefante', answers: ['elefante', 'tromba'] },
  { id: 6, emoji: '🐵', name: 'Macaco', answers: ['macaco', 'macacão', 'mico'] },
  { id: 7, emoji: '🐮', name: 'Vaca', answers: ['vaca', 'vaquinha', 'muuu'] },
  { id: 8, emoji: '🐷', name: 'Porco', answers: ['porco', 'porquinho', 'pig'] },
  { id: 9, emoji: '🐸', name: 'Sapo', answers: ['sapo', 'sapinho', 'perereca'] },
  { id: 10, emoji: '🦋', name: 'Borboleta', answers: ['borboleta', 'borboletinha'] },
  { id: 11, emoji: '🦒', name: 'Girafa', answers: ['girafa'] },
  { id: 12, emoji: '🐊', name: 'Jacaré', answers: ['jacaré', 'jacare', 'crocodilo'] },
  { id: 13, emoji: '🐢', name: 'Tartaruga', answers: ['tartaruga'] },
  { id: 14, emoji: '🐰', name: 'Coelho', answers: ['coelho', 'coelhinho'] },
  { id: 15, emoji: '🐭', name: 'Rato', answers: ['rato', 'ratinho', 'camundongo'] },
  { id: 16, emoji: '🐻', name: 'Urso', answers: ['urso', 'ursinho'] },
  { id: 17, emoji: '🐼', name: 'Panda', answers: ['panda', 'ursinho panda'] },
  { id: 18, emoji: '🦊', name: 'Raposa', answers: ['raposa', 'raposinha'] },
  { id: 19, emoji: '🐠', name: 'Peixe', answers: ['peixe', 'peixinho', 'nemo'] },
  { id: 20, emoji: '🦈', name: 'Tubarão', answers: ['tubarão', 'tubarao'] },
  { id: 21, emoji: '🦕', name: 'Dinossauro', answers: ['dinossauro', 'dino'] },
  { id: 22, emoji: '🦄', name: 'Unicórnio', answers: ['unicórnio', 'unicornio'] },
  { id: 23, emoji: '🐔', name: 'Galinha', answers: ['galinha', 'cocó'] },
  { id: 24, emoji: '🦆', name: 'Pato', answers: ['pato', 'patinho', 'quá quá'] },
  { id: 25, emoji: '🐑', name: 'Ovelha', answers: ['ovelha', 'carneiro', 'méé'] },

  // --- FRUTAS E COMIDAS (26-52) ---
  { id: 26, emoji: '🍎', name: 'Maçã', answers: ['maçã', 'maca'] },
  { id: 27, emoji: '🍌', name: 'Banana', answers: ['banana'] },
  { id: 28, emoji: '🍇', name: 'Uva', answers: ['uva', 'uvas'] },
  { id: 29, emoji: '🍉', name: 'Melancia', answers: ['melancia'] },
  { id: 30, emoji: '🍓', name: 'Morango', answers: ['morango', 'moranguinho'] },
  { id: 31, emoji: '🍍', name: 'Abacaxi', answers: ['abacaxi'] },
  { id: 32, emoji: '🍊', name: 'Laranja', answers: ['laranja'] },
  { id: 33, emoji: '🍋', name: 'Limão', answers: ['limão', 'limao'] },
  { id: 34, emoji: '🍐', name: 'Pera', answers: ['pera'] },
  { id: 35, emoji: '🍒', name: 'Cereja', answers: ['cereja'] },
  { id: 36, emoji: '🥥', name: 'Coco', answers: ['coco'] },
  { id: 37, emoji: '🌽', name: 'Milho', answers: ['milho'] },
  { id: 38, emoji: '🥕', name: 'Cenoura', answers: ['cenoura'] },
  { id: 39, emoji: '🥦', name: 'Brócolis', answers: ['brócolis', 'brocolis', 'arvorezinha'] },
  { id: 40, emoji: '🍕', name: 'Pizza', answers: ['pizza'] },
  { id: 41, emoji: '🍔', name: 'Hambúrguer', answers: ['hambúrguer', 'hamburguer', 'sanduíche'] },
  { id: 42, emoji: '🍟', name: 'Batata Frita', answers: ['batata', 'batata frita'] },
  { id: 43, emoji: '🌭', name: 'Cachorro Quente', answers: ['cachorro quente', 'hot dog'] },
  { id: 44, emoji: '🍿', name: 'Pipoca', answers: ['pipoca'] },
  { id: 45, emoji: '🍦', name: 'Sorvete', answers: ['sorvete', 'casquinha'] },
  { id: 46, emoji: '🎂', name: 'Bolo', answers: ['bolo', 'torta'] },
  { id: 47, emoji: '🍩', name: 'Rosquinha', answers: ['rosquinha', 'donut'] },
  { id: 48, emoji: '🍫', name: 'Chocolate', answers: ['chocolate', 'barra'] },
  { id: 49, emoji: '🍭', name: 'Pirulito', answers: ['pirulito', 'doce'] },
  { id: 50, emoji: '🧀', name: 'Queijo', answers: ['queijo'] },
  { id: 51, emoji: '🥚', name: 'Ovo', answers: ['ovo'] },
  { id: 52, emoji: '🍞', name: 'Pão', answers: ['pão', 'pao'] },

  // --- NATUREZA E CLIMA (53-62) ---
  { id: 53, emoji: '☀️', name: 'Sol', answers: ['sol', 'solzinho'] },
  { id: 54, emoji: '🌙', name: 'Lua', answers: ['lua'] },
  { id: 55, emoji: '⭐', name: 'Estrela', answers: ['estrela', 'estrelinha'] },
  { id: 56, emoji: '☁️', name: 'Nuvem', answers: ['nuvem'] },
  { id: 57, emoji: '🌧️', name: 'Chuva', answers: ['chuva', 'chovendo'] },
  { id: 58, emoji: '🌈', name: 'Arco-íris', answers: ['arco-íris', 'arco iris', 'arco-iris'] },
  { id: 59, emoji: '🔥', name: 'Fogo', answers: ['fogo', 'fogueira'] },
  { id: 60, emoji: '🌊', name: 'Onda', answers: ['onda', 'mar', 'água', 'agua'] },
  { id: 61, emoji: '🌺', name: 'Flor', answers: ['flor', 'florzinha', 'rosa'] },
  { id: 62, emoji: '🌳', name: 'Árvore', answers: ['árvore', 'arvore', 'planta'] },

  // --- TRANSPORTES (63-74) ---
  { id: 63, emoji: '🚗', name: 'Carro', answers: ['carro', 'automóvel'] },
  { id: 64, emoji: '🚌', name: 'Ônibus', answers: ['ônibus', 'onibus', 'busão'] },
  { id: 65, emoji: '🚓', name: 'Polícia', answers: ['polícia', 'policia', 'viatura'] },
  { id: 66, emoji: '🚑', name: 'Ambulância', answers: ['ambulância', 'ambulancia'] },
  { id: 67, emoji: '🚒', name: 'Bombeiro', answers: ['bombeiro', 'caminhão de bombeiro'] },
  { id: 68, emoji: '🚲', name: 'Bicicleta', answers: ['bicicleta', 'bike'] },
  { id: 69, emoji: '🏍️', name: 'Moto', answers: ['moto', 'motocicleta'] },
  { id: 70, emoji: '✈️', name: 'Avião', answers: ['avião', 'aviao'] },
  { id: 71, emoji: '🚁', name: 'Helicóptero', answers: ['helicóptero', 'helicoptero'] },
  { id: 72, emoji: '🚀', name: 'Foguete', answers: ['foguete', 'nave'] },
  { id: 73, emoji: '🚂', name: 'Trem', answers: ['trem', 'piuí'] },
  { id: 74, emoji: '🚢', name: 'Navio', answers: ['navio', 'barco'] },

  // --- OBJETOS E BRINQUEDOS (75-87) ---
  { id: 75, emoji: '⚽', name: 'Bola', answers: ['bola', 'futebol'] },
  { id: 76, emoji: '🪁', name: 'Pipa', answers: ['pipa', 'papagaio'] },
  { id: 77, emoji: '🎈', name: 'Balão', answers: ['balão', 'balao', 'bexiga'] },
  { id: 78, emoji: '🧸', name: 'Ursinho', answers: ['ursinho', 'urso de pelúcia', 'urso'] },
  { id: 79, emoji: '🎮', name: 'Videogame', answers: ['videogame', 'controle', 'jogo'] },
  { id: 80, emoji: '📱', name: 'Celular', answers: ['celular', 'telefone'] },
  { id: 81, emoji: '📷', name: 'Câmera', answers: ['câmera', 'camera', 'foto'] },
  { id: 82, emoji: '📺', name: 'Televisão', answers: ['televisão', 'televisao', 'tv'] },
  { id: 83, emoji: '📚', name: 'Livro', answers: ['livro', 'caderno'] },
  { id: 84, emoji: '✏️', name: 'Lápis', answers: ['lápis', 'lapis', 'caneta'] },
  { id: 85, emoji: '👑', name: 'Coroa', answers: ['coroa', 'rei', 'rainha'] },
  { id: 86, emoji: '🎁', name: 'Presente', answers: ['presente', 'caixa'] },
  { id: 87, emoji: '👓', name: 'Óculos', answers: ['óculos', 'oculos'] },

  // --- ROUPAS E CORPO (88-99) ---
  { id: 88, emoji: '👕', name: 'Camisa', answers: ['camisa', 'camiseta'] },
  { id: 89, emoji: '👖', name: 'Calça', answers: ['calça', 'calca'] },
  { id: 90, emoji: '👗', name: 'Vestido', answers: ['vestido'] },
  { id: 91, emoji: '👟', name: 'Tênis', answers: ['tênis', 'tenis', 'sapato'] },
  { id: 92, emoji: '👒', name: 'Chapéu', answers: ['chapéu', 'chapeu', 'boné'] },
  { id: 93, emoji: '👶', name: 'Bebê', answers: ['bebê', 'bebe', 'neném'] },
  { id: 94, emoji: '👀', name: 'Olho', answers: ['olho', 'olhos'] },
  { id: 95, emoji: '👄', name: 'Boca', answers: ['boca', 'labios'] },
  { id: 96, emoji: '👃', name: 'Nariz', answers: ['nariz'] },
  { id: 97, emoji: '👂', name: 'Orelha', answers: ['orelha', 'ouvido'] },
  { id: 98, emoji: '🤚', name: 'Mão', answers: ['mão', 'mao', 'dedos'] },
  { id: 99, emoji: '🦶', name: 'Pé', answers: ['pé', 'pe'] },

  // --- CASA E MÓVEIS (100-115) ---
  { id: 100, emoji: '🛏️', name: 'Cama', answers: ['cama', 'dormir'] },
  { id: 101, emoji: '🪑', name: 'Cadeira', answers: ['cadeira', 'banco'] },
  { id: 102, emoji: '🛋️', name: 'Sofá', answers: ['sofá', 'sofa'] },
  { id: 103, emoji: '🚪', name: 'Porta', answers: ['porta'] },
  { id: 104, emoji: '🪟', name: 'Janela', answers: ['janela'] },
  { id: 105, emoji: '💡', name: 'Lâmpada', answers: ['lâmpada', 'lampada', 'luz'] },
  { id: 106, emoji: '🕰️', name: 'Relógio', answers: ['relógio', 'relogio'] },
  { id: 107, emoji: '🗝️', name: 'Chave', answers: ['chave'] },
  { id: 108, emoji: '🗑️', name: 'Lixo', answers: ['lixo', 'lixeira'] },
  { id: 109, emoji: '📦', name: 'Caixa', answers: ['caixa'] },
  { id: 110, emoji: '🧹', name: 'Vassoura', answers: ['vassoura'] },
  { id: 111, emoji: '🏠', name: 'Casa', answers: ['casa', 'lar'] },
  { id: 112, emoji: '🖼️', name: 'Quadro', answers: ['quadro', 'foto'] },
  { id: 113, emoji: '🛌', name: 'Travesseiro', answers: ['travesseiro', 'almofada'] },
  { id: 114, emoji: '🚽', name: 'Privada', answers: ['privada', 'vaso', 'banheiro'] },
  { id: 115, emoji: '🚿', name: 'Chuveiro', answers: ['chuveiro', 'banho'] },

  // --- COZINHA (116-125) ---
  { id: 116, emoji: '🍴', name: 'Garfo', answers: ['garfo', 'talher'] },
  { id: 117, emoji: '🥄', name: 'Colher', answers: ['colher'] },
  { id: 118, emoji: '🔪', name: 'Faca', answers: ['faca'] },
  { id: 119, emoji: '🍽️', name: 'Prato', answers: ['prato'] },
  { id: 120, emoji: '🥛', name: 'Copo', answers: ['copo', 'leite'] },
  { id: 121, emoji: '🍳', name: 'Frigideira', answers: ['frigideira', 'panela'] },
  { id: 122, emoji: '🧊', name: 'Gelo', answers: ['gelo'] },
  { id: 123, emoji: '🧂', name: 'Sal', answers: ['sal', 'saleiro'] },
  { id: 124, emoji: '🥣', name: 'Tigela', answers: ['tigela', 'pote'] },
  { id: 125, emoji: '🧉', name: 'Cuia', answers: ['cuia', 'mate'] },

  // --- BANHEIRO E LIMPEZA (126-135) ---
  { id: 126, emoji: '🪥', name: 'Escova', answers: ['escova', 'escova de dente'] },
  { id: 127, emoji: '🧼', name: 'Sabonete', answers: ['sabonete', 'sabao'] },
  { id: 128, emoji: '🧻', name: 'Papel', answers: ['papel', 'papel higienico'] },
  { id: 129, emoji: '🧽', name: 'Esponja', answers: ['esponja'] },
  { id: 130, emoji: '🧴', name: 'Shampoo', answers: ['shampoo', 'creme'] },
  { id: 131, emoji: '🛁', name: 'Banheira', answers: ['banheira'] },
  { id: 132, emoji: '🧺', name: 'Cesto', answers: ['cesto', 'roupa suja'] },
  { id: 133, emoji: '🪣', name: 'Balde', answers: ['balde'] },
  { id: 134, emoji: '🪞', name: 'Espelho', answers: ['espelho'] },
  { id: 135, emoji: '🩸', name: 'Gotinha', answers: ['gota', 'agua', 'sangue'] },

  // --- ESCOLA (136-150) ---
  { id: 136, emoji: '🎒', name: 'Mochila', answers: ['mochila', 'bolsa'] },
  { id: 137, emoji: '📏', name: 'Régua', answers: ['régua', 'regua'] },
  { id: 138, emoji: '✂️', name: 'Tesoura', answers: ['tesoura'] },
  { id: 139, emoji: '📎', name: 'Clipe', answers: ['clipe'] },
  { id: 140, emoji: '🖍️', name: 'Giz', answers: ['giz', 'giz de cera'] },
  { id: 141, emoji: '🖌️', name: 'Pincel', answers: ['pincel', 'tinta'] },
  { id: 142, emoji: '🖊️', name: 'Caneta', answers: ['caneta'] },
  { id: 143, emoji: '📝', name: 'Lição', answers: ['lição', 'papel', 'escrever'] },
  { id: 144, emoji: '🏫', name: 'Escola', answers: ['escola', 'colégio'] },
  { id: 145, emoji: '🚌', name: 'Ônibus Escolar', answers: ['ônibus', 'onibus'] },
  { id: 146, emoji: '🔬', name: 'Microscópio', answers: ['microscópio', 'ciencia'] },
  { id: 147, emoji: '🔭', name: 'Telescópio', answers: ['telescópio', 'telescopio'] },
  { id: 148, emoji: '🎨', name: 'Aquarela', answers: ['aquarela', 'pintura', 'tinta'] },
  { id: 149, emoji: '🔔', name: 'Sino', answers: ['sino', 'campainha'] },
  { id: 150, emoji: '💻', name: 'Computador', answers: ['computador', 'pc', 'notebook'] },

  // --- PROFISSÕES (151-165) ---
  { id: 151, emoji: '👨‍⚕️', name: 'Médico', answers: ['médico', 'doutor'] },
  { id: 152, emoji: '👩‍🏫', name: 'Professora', answers: ['professora', 'tia'] },
  { id: 153, emoji: '👮', name: 'Policial', answers: ['policial', 'polícia'] },
  { id: 154, emoji: '👨‍🚒', name: 'Bombeiro', answers: ['bombeiro'] },
  { id: 155, emoji: '👨‍🍳', name: 'Cozinheiro', answers: ['cozinheiro', 'chef'] },
  { id: 156, emoji: '👨‍🚀', name: 'Astronauta', answers: ['astronauta'] },
  { id: 157, emoji: '🕵️', name: 'Detetive', answers: ['detetive'] },
  { id: 158, emoji: '👷', name: 'Construtor', answers: ['construtor', 'pedreiro'] },
  { id: 159, emoji: '👩‍🌾', name: 'Fazendeira', answers: ['fazendeira', 'fazendeiro'] },
  { id: 160, emoji: '👨‍🎨', name: 'Pintor', answers: ['pintor', 'artista'] },
  { id: 161, emoji: '👨‍🔧', name: 'Mecânico', answers: ['mecânico', 'mecanico'] },
  { id: 162, emoji: '👨‍🔬', name: 'Cientista', answers: ['cientista'] },
  { id: 163, emoji: '🤴', name: 'Príncipe', answers: ['príncipe', 'principe'] },
  { id: 164, emoji: '👸', name: 'Princesa', answers: ['princesa'] },
  { id: 165, emoji: '🤡', name: 'Palhaço', answers: ['palhaço', 'palhaco'] },

  // --- INSTRUMENTOS (166-175) ---
  { id: 166, emoji: '🎸', name: 'Violão', answers: ['violão', 'guitarra'] },
  { id: 167, emoji: '🎹', name: 'Piano', answers: ['piano', 'teclado'] },
  { id: 168, emoji: '🥁', name: 'Tambor', answers: ['tambor', 'bateria'] },
  { id: 169, emoji: '🎺', name: 'Trompete', answers: ['trompete', 'corneta'] },
  { id: 170, emoji: '🎻', name: 'Violino', answers: ['violino'] },
  { id: 171, emoji: '🎷', name: 'Saxofone', answers: ['saxofone', 'sax'] },
  { id: 172, emoji: '🪗', name: 'Sanfona', answers: ['sanfona', 'acordeão'] },
  { id: 173, emoji: '🪈', name: 'Flauta', answers: ['flauta'] },
  { id: 174, emoji: '🔔', name: 'Sino', answers: ['sino'] },
  { id: 175, emoji: '🎤', name: 'Microfone', answers: ['microfone', 'cantar'] },

  // --- AÇÕES E SENTIMENTOS (176-190) ---
  { id: 176, emoji: '😄', name: 'Feliz', answers: ['feliz', 'alegre', 'sorrindo'] },
  { id: 177, emoji: '😢', name: 'Triste', answers: ['triste', 'chorando'] },
  { id: 178, emoji: '😠', name: 'Bravo', answers: ['bravo', 'zangado'] },
  { id: 179, emoji: '😴', name: 'Dormindo', answers: ['dormindo', 'sono', 'dormir'] },
  { id: 180, emoji: '🏃', name: 'Correndo', answers: ['correndo', 'correr'] },
  { id: 181, emoji: '🚶', name: 'Andando', answers: ['andando', 'andar'] },
  { id: 182, emoji: '💃', name: 'Dançando', answers: ['dançando', 'dancar'] },
  { id: 183, emoji: '🏊', name: 'Nadando', answers: ['nadando', 'nadar'] },
  { id: 184, emoji: '🚴', name: 'Pedalando', answers: ['pedalando', 'bicicleta'] },
  { id: 185, emoji: '🤔', name: 'Pensando', answers: ['pensando', 'duvida'] },
  { id: 186, emoji: '🥶', name: 'Frio', answers: ['frio', 'gelado'] },
  { id: 187, emoji: '🥵', name: 'Calor', answers: ['calor', 'quente'] },
  { id: 188, emoji: '🤒', name: 'Doente', answers: ['doente', 'febre'] },
  { id: 189, emoji: '🤫', name: 'Silêncio', answers: ['silêncio', 'quieto'] },
  { id: 190, emoji: '👋', name: 'Tchau', answers: ['tchau', 'oi', 'ola'] },

  // --- FERRAMENTAS E JARDIM (191-200) ---
  { id: 191, emoji: '🔨', name: 'Martelo', answers: ['martelo'] },
  { id: 192, emoji: '🪚', name: 'Serrote', answers: ['serrote', 'serra'] },
  { id: 193, emoji: '🔧', name: 'Chave', answers: ['chave', 'ferramenta'] },
  { id: 194, emoji: '🪛', name: 'Chave de Fenda', answers: ['chave de fenda'] },
  { id: 195, emoji: '🪜', name: 'Escada', answers: ['escada'] },
  { id: 196, emoji: '🧱', name: 'Tijolo', answers: ['tijolo', 'parede'] },
  { id: 197, emoji: '🪴', name: 'Planta', answers: ['planta', 'vaso'] },
  { id: 198, emoji: '🍁', name: 'Folha', answers: ['folha'] },
  { id: 199, emoji: '🪨', name: 'Pedra', answers: ['pedra', 'rocha'] },
  { id: 200, emoji: '🍄', name: 'Cogumelo', answers: ['cogumelo'] },

  // --- ESPORTES (201-210) ---
  { id: 201, emoji: '🏀', name: 'Basquete', answers: ['basquete', 'bola de basquete'] },
  { id: 202, emoji: '🎾', name: 'Tênis', answers: ['tênis', 'bola de tênis'] },
  { id: 203, emoji: '🏸', name: 'Peteca', answers: ['peteca', 'badminton'] },
  { id: 204, emoji: '🥇', name: 'Medalha', answers: ['medalha', 'ouro'] },
  { id: 205, emoji: '🏆', name: 'Troféu', answers: ['troféu', 'campeão'] },
  { id: 206, emoji: '🎿', name: 'Esqui', answers: ['esqui', 'neve'] },
  { id: 207, emoji: '🥊', name: 'Boxe', answers: ['boxe', 'luva de boxe'] },
  { id: 208, emoji: '🥅', name: 'Gol', answers: ['gol', 'trave'] },
  { id: 209, emoji: '🛼', name: 'Patins', answers: ['patins'] },
  { id: 210, emoji: '🎣', name: 'Pescaria', answers: ['pescaria', 'vara de pescar'] },

  // --- NOVOS ANIMAIS (211-220) ---
  { id: 211, emoji: '🐜', name: 'Formiga', answers: ['formiga'] },
  { id: 212, emoji: '🕷️', name: 'Aranha', answers: ['aranha'] },
  { id: 213, emoji: '🐞', name: 'Joaninha', answers: ['joaninha'] },
  { id: 214, emoji: '🐌', name: 'Caracol', answers: ['caracol'] },
  { id: 215, emoji: '🦂', name: 'Escorpião', answers: ['escorpião'] },
  { id: 216, emoji: '🦀', name: 'Caranguejo', answers: ['caranguejo'] },
  { id: 217, emoji: '🦑', name: 'Lula', answers: ['lula'] },
  { id: 218, emoji: '🐙', name: 'Polvo', answers: ['polvo'] },
  { id: 219, emoji: '🐡', name: 'Baiacu', answers: ['baiacu', 'peixe bola'] },
  { id: 220, emoji: '🦞', name: 'Lagosta', answers: ['lagosta'] },

  // --- NOVAS COMIDAS (221-230) ---
  { id: 221, emoji: '🍝', name: 'Macarrão', answers: ['macarrão', 'espaguete'] },
  { id: 222, emoji: '🍣', name: 'Sushi', answers: ['sushi', 'comida japonesa'] },
  { id: 223, emoji: '🍮', name: 'Pudim', answers: ['pudim', 'sobremesa'] },
  { id: 224, emoji: '🍪', name: 'Biscoito', answers: ['biscoito', 'bolacha'] },
  { id: 225, emoji: '🍯', name: 'Mel', answers: ['mel'] },
  { id: 226, emoji: '🥐', name: 'Croissant', answers: ['croissant', 'pão'] },
  { id: 227, emoji: '🥞', name: 'Panqueca', answers: ['panqueca'] },
  { id: 228, emoji: '🥨', name: 'Pretzel', answers: ['pretzel'] },
  { id: 229, emoji: '🥯', name: 'Rosca', answers: ['rosca', 'bagel'] },
  { id: 230, emoji: '🥜', name: 'Amendoim', answers: ['amendoim'] },

  // --- LUGARES (231-240) ---
  { id: 231, emoji: '🏜️', name: 'Deserto', answers: ['deserto', 'areia'] },
  { id: 232, emoji: '🌋', name: 'Vulcão', answers: ['vulcão'] },
  { id: 233, emoji: '🏙️', name: 'Cidade', answers: ['cidade', 'prédios'] },
  { id: 234, emoji: '🏟️', name: 'Estádio', answers: ['estádio', 'campo'] },
  { id: 235, emoji: '🎡', name: 'Roda Gigante', answers: ['roda gigante'] },
  { id: 236, emoji: '🎢', name: 'Montanha Russa', answers: ['montanha russa'] },
  { id: 237, emoji: '⛺', name: 'Barraca', answers: ['barraca', 'acampamento'] },
  { id: 238, emoji: '⛲', name: 'Fonte', answers: ['fonte', 'chafariz'] },
  { id: 239, emoji: '🏰', name: 'Castelo', answers: ['castelo'] },
  { id: 240, emoji: '🗽', name: 'Estátua', answers: ['estátua'] },

  // --- ROUPAS E ACESSÓRIOS (241-250) ---
  { id: 241, emoji: '🧤', name: 'Luva', answers: ['luva'] },
  { id: 242, emoji: '🧣', name: 'Cachecol', answers: ['cachecol'] },
  { id: 243, emoji: '👔', name: 'Gravata', answers: ['gravata'] },
  { id: 244, emoji: '👙', name: 'Biquíni', answers: ['biquíni', 'maiô'] },
  { id: 245, emoji: '🩳', name: 'Short', answers: ['short', 'bermuda'] },
  { id: 246, emoji: '🧥', name: 'Casaco', answers: ['casaco', 'jaqueta'] },
  { id: 247, emoji: '👢', name: 'Bota', answers: ['bota'] },
  { id: 248, emoji: '👡', name: 'Sandália', answers: ['sandália'] },
  { id: 249, emoji: '👛', name: 'Bolsa', answers: ['bolsa'] },
  { id: 250, emoji: '💍', name: 'Anel', answers: ['anel'] },

  // --- OBJETOS DIVERSOS (251-270) ---
  { id: 251, emoji: '💎', name: 'Diamante', answers: ['diamante', 'joia'] },
  { id: 252, emoji: '🌂', name: 'Guarda-chuva', answers: ['guarda-chuva', 'sombrinha'] },
  { id: 253, emoji: '🕶️', name: 'Óculos de Sol', answers: ['óculos', 'óculos de sol'] },
  { id: 254, emoji: '🧵', name: 'Linha', answers: ['linha', 'costura'] },
  { id: 255, emoji: '🧶', name: 'Lã', answers: ['lã', 'novelo'] },
  { id: 256, emoji: '🧷', name: 'Alfinete', answers: ['alfinete'] },
  { id: 257, emoji: '📅', name: 'Calendário', answers: ['calendário'] },
  { id: 258, emoji: '📎', name: 'Clipe', answers: ['clipe'] },
  { id: 259, emoji: '📌', name: 'Tachinha', answers: ['tachinha'] },
  { id: 260, emoji: '📏', name: 'Régua', answers: ['régua'] },
  { id: 261, emoji: '🔋', name: 'Pilha', answers: ['pilha', 'bateria'] },
  { id: 262, emoji: '🔦', name: 'Lanterna', answers: ['lanterna'] },
  { id: 263, emoji: '🕯️', name: 'Vela', answers: ['vela'] },
  { id: 264, emoji: '💡', name: 'Luz', answers: ['luz', 'lâmpada'] },
  { id: 265, emoji: '🧯', name: 'Extintor', answers: ['extintor'] },
  { id: 266, emoji: '🛒', name: 'Carrinho', answers: ['carrinho', 'supermercado'] },
  { id: 267, emoji: '💵', name: 'Dinheiro', answers: ['dinheiro', 'nota'] },
  { id: 268, emoji: '💳', name: 'Cartão', answers: ['cartão'] },
  { id: 269, emoji: '✉️', name: 'Carta', answers: ['carta', 'envelope'] },
  { id: 270, emoji: '📦', name: 'Pacote', answers: ['pacote', 'encomenda'] },

  // --- MAIS TRANSPORTES E VEÍCULOS (271-282) ---
  { id: 271, emoji: '🚑', name: 'Ambulância', answers: ['ambulância'] },
  { id: 272, emoji: '🚓', name: 'Polícia', answers: ['polícia', 'viatura'] },
  { id: 273, emoji: '🚜', name: 'Trator', answers: ['trator'] },
  { id: 274, emoji: '🚤', name: 'Lancha', answers: ['lancha', 'barco'] },
  { id: 275, emoji: '🛥️', name: 'Iate', answers: ['iate'] },
  { id: 276, emoji: '🛶', name: 'Canoa', answers: ['canoa'] },
  { id: 277, emoji: '🛸', name: 'Disco Voador', answers: ['disco voador', 'et'] },
  { id: 278, emoji: '🚦', name: 'Semáforo', answers: ['semáforo', 'sinal'] },
  { id: 279, emoji: '🛑', name: 'Pare', answers: ['pare', 'placa'] },
  { id: 280, emoji: '⛽', name: 'Gasolina', answers: ['gasolina', 'posto'] },
  { id: 281, emoji: '🚧', name: 'Construção', answers: ['construção', 'obra'] },
  { id: 282, emoji: '⚓', name: 'Âncora', answers: ['âncora'] },

  // --- DIVERSÃO (283-300) ---
  { id: 283, emoji: '🎡', name: 'Parque', answers: ['parque'] },
  { id: 284, emoji: '🎪', name: 'Circo', answers: ['circo'] },
  { id: 285, emoji: '🎭', name: 'Teatro', answers: ['teatro'] },
  { id: 286, emoji: '🎨', name: 'Pintura', answers: ['pintura', 'arte'] },
  { id: 287, emoji: '🧵', name: 'Agulha', answers: ['agulha'] },
  { id: 288, emoji: '🧶', name: 'Novelo', answers: ['novelo'] },
  { id: 289, emoji: '🧸', name: 'Brinquedo', answers: ['brinquedo'] },
  { id: 290, emoji: '🪀', name: 'Ioiô', answers: ['ioiô'] },
  { id: 291, emoji: '🪁', name: 'Pipa', answers: ['pipa'] },
  { id: 292, emoji: '🎱', name: 'Sinuca', answers: ['sinuca', 'bola 8'] },
  { id: 293, emoji: '🎲', name: 'Dado', answers: ['dado'] },
  { id: 294, emoji: '🎰', name: 'Caça-níquel', answers: ['caça-níquel', 'jogo'] },
  { id: 295, emoji: '🎳', name: 'Boliche', answers: ['boliche'] },
  { id: 296, emoji: '🎼', name: 'Música', answers: ['música', 'nota'] },
  { id: 297, emoji: '🎬', name: 'Filme', answers: ['filme', 'cinema'] },
  { id: 298, emoji: '🎤', name: 'Cantor', answers: ['cantor', 'microfone'] },
  { id: 299, emoji: '🎧', name: 'Fone', answers: ['fone', 'fone de ouvido'] },
  { id: 300, emoji: '🎺', name: 'Trompete', answers: ['trompete'] },
];

const SpeakingGame: React.FC<SpeakingGameProps> = ({ onBack }) => {
  const [currentChallenge, setCurrentChallenge] = useState<Challenge>(CHALLENGES[0]);
  const [isListening, setIsListening] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'success' | 'wrong' | 'error'>('idle');
  const [transcript, setTranscript] = useState('');
  const [score, setScore] = useState(0);
  const [sessionScore, setSessionScore] = useState(0);
  const [showCheckpoint, setShowCheckpoint] = useState(false);
  
  // Ref para guardar o desafio ATUAL e acessá-lo dentro do callback de voz (closure fix)
  const currentChallengeRef = useRef(currentChallenge);
  const recognitionRef = useRef<any>(null);

  // Sincroniza o ref com o state sempre que o desafio muda
  useEffect(() => {
    currentChallengeRef.current = currentChallenge;
  }, [currentChallenge]);

  useEffect(() => {
    // Inicializar API de voz se disponível
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'pt-BR';
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onstart = () => {
        setIsListening(true);
        setFeedback('idle');
        setTranscript('Ouvindo...');
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onresult = (event: any) => {
        const result = event.results[0][0].transcript.toLowerCase().trim();
        setTranscript(`Você disse: "${result}"`);
        checkAnswer(result);
      };

      recognitionRef.current.onerror = (event: any) => {
        setIsListening(false);
        setFeedback('error');
        setTranscript('Não entendi, tente de novo!');
      };
    } else {
      setFeedback('error');
      setTranscript('Seu navegador não suporta voz :(');
    }

    // Carregar primeiro desafio aleatório
    nextChallenge();

    return () => {
       if (recognitionRef.current) recognitionRef.current.abort();
       window.speechSynthesis.cancel();
    };
  }, []);

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const nextChallenge = () => {
    const next = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
    setCurrentChallenge(next);
    setFeedback('idle');
    setTranscript('');
    speak(`O que é isto?`);
  };

  const startListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        recognitionRef.current.stop();
        setTimeout(() => recognitionRef.current.start(), 200);
      }
    }
  };

  const checkAnswer = (spokenText: string) => {
    const current = currentChallengeRef.current;
    const cleanSpoken = spokenText.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").toLowerCase();
    
    const isCorrect = current.answers.some(answer => 
        cleanSpoken.includes(answer) || answer.includes(cleanSpoken)
    );

    if (isCorrect) {
      setFeedback('success');
      setScore(s => s + 1);
      
      const newSessionScore = sessionScore + 1;
      setSessionScore(newSessionScore);
      
      speak(`Muito bem! É ${current.name}!`);
      
      setTimeout(() => {
        if (newSessionScore % 5 === 0) {
            setShowCheckpoint(true);
            speak(`Parabéns! Você já acertou ${newSessionScore} palavras! Quer continuar brincando?`);
        } else {
            nextChallenge();
        }
      }, 2500);
    } else {
      setFeedback('wrong');
      speak(`Quase! Isso é ${current.name}. Tente de novo!`);
      setTimeout(() => setFeedback('idle'), 2000);
    }
  };

  const handleCheckpointContinue = () => {
    setShowCheckpoint(false);
    nextChallenge();
  };

  return (
    <div className={`min-h-screen p-4 pb-20 transition-colors duration-500
      ${feedback === 'success' ? 'bg-green-100' : feedback === 'wrong' ? 'bg-red-100' : 'bg-cyan-100'}
    `}>
      <div className="max-w-md mx-auto flex flex-col h-full items-center">
        
        {/* Header */}
        <div className="w-full flex justify-between items-center mb-6">
          <button 
            onClick={() => {
              window.speechSynthesis.cancel();
              onBack();
            }}
            className="bg-white text-cyan-600 px-4 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50"
          >
            ⬅ Voltar
          </button>
          <div className="bg-white px-4 py-2 rounded-xl text-cyan-600 font-bold shadow-sm">
             Acertos: {score}
          </div>
        </div>

        <h2 className="text-3xl font-bold text-cyan-600 text-center mb-2">
          Fale Comigo! 🎙️
        </h2>
        <p className="text-cyan-500 mb-8 text-center">Toque no microfone e diga o nome!</p>

        {/* Card da Imagem */}
        <div className="bg-white rounded-3xl p-8 shadow-xl mb-8 w-full flex flex-col items-center justify-center border-4 border-cyan-200 min-h-[300px]">
           <div className={`text-9xl mb-4 transition-transform duration-500 ${feedback === 'success' ? 'scale-125 rotate-12' : ''}`}>
             {currentChallenge.emoji}
           </div>
           
           {/* Feedback Visual Texto */}
           <div className="h-8 text-center">
             {feedback === 'success' && (
               <span className="text-2xl font-bold text-green-500 animate-bounce block">Isso mesmo! 🎉</span>
             )}
             {feedback === 'wrong' && (
               <span className="text-xl font-bold text-red-400 animate-shake block">Ops! Tente de novo.</span>
             )}
           </div>
        </div>

        {/* Botão Microfone */}
        <div className="relative">
          <button
            onClick={startListening}
            disabled={isListening || feedback === 'success' || showCheckpoint}
            className={`
              w-32 h-32 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300
              ${isListening 
                ? 'bg-red-500 animate-pulse ring-8 ring-red-200 scale-110' 
                : 'bg-cyan-500 hover:bg-cyan-400 hover:scale-105 active:scale-95'
              }
              ${feedback === 'success' ? 'bg-green-500 scale-0 opacity-0' : ''}
            `}
          >
            <span className="text-6xl text-white">
              {isListening ? '🛑' : '🎙️'}
            </span>
          </button>
          
          {isListening && (
            <>
              <div className="absolute inset-0 rounded-full border-4 border-red-400 opacity-50 animate-ping"></div>
              <div className="absolute inset-0 rounded-full border-4 border-red-400 opacity-30 animate-ping delay-150"></div>
            </>
          )}
        </div>

        {/* Texto do que foi ouvido */}
        <div className="mt-8 text-center min-h-[50px]">
           <p className={`text-xl font-medium ${isListening ? 'text-cyan-600 animate-pulse' : 'text-gray-500'}`}>
             {transcript}
           </p>
        </div>

        {/* Botão Pular */}
        <button 
          onClick={nextChallenge}
          className="mt-8 text-gray-400 underline hover:text-cyan-600 text-sm"
          disabled={showCheckpoint}
        >
          Pular esta palavra ➜
        </button>

        {/* Modal de Checkpoint */}
        {showCheckpoint && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-bounce-in text-center border-4 border-cyan-300">
                    <div className="text-6xl mb-4">🏆</div>
                    <h3 className="text-2xl font-bold text-cyan-600 mb-2">Uau! Que demais!</h3>
                    <p className="text-gray-600 mb-6">Você já acertou {sessionScore} palavras seguidas!</p>
                    
                    <div className="flex flex-col gap-3">
                        <button 
                            onClick={handleCheckpointContinue}
                            className="bg-green-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-green-600 active:translate-y-1 text-xl"
                        >
                            Continuar Brincando 🚀
                        </button>
                        <button 
                            onClick={() => {
                                window.speechSynthesis.cancel();
                                onBack();
                            }}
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

export default SpeakingGame;