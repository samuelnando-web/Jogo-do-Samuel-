"use strict";
/* ==================================================================
   ACENTUÁ! — script.js
   Jogo de tabuleiro educativo sobre acentuação gráfica (agudo, grave
   e circunflexo), para 2 jogadores no mesmo dispositivo.
   Organizado em módulos: dados/perguntas, áudio, tabuleiro, estado
   do jogo, fluxo de turnos e interface.
   ================================================================== */

/* ======================= 1. UTILITÁRIOS ========================= */

function stripAccents(str){
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
}
function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function uid(){ return Math.random().toString(36).slice(2,10); }
function clamp(n,min,max){ return Math.max(min, Math.min(max,n)); }
function formatTime(sec){
  const m = Math.floor(sec/60).toString().padStart(2,'0');
  const s = Math.floor(sec%60).toString().padStart(2,'0');
  return `${m}:${s}`;
}

/* ======================= 2. BANCO DE PALAVRAS ==================== */

const AGUDO = [
  ["café","facil","oxítona"],["sofá","facil","oxítona"],["até","facil","oxítona"],
  ["jacaré","facil","oxítona"],["vovó","facil","oxítona"],["avó","facil","oxítona"],
  ["paletó","facil","oxítona"],["cipó","facil","oxítona"],["chulé","facil","oxítona"],
  ["maracujá","facil","oxítona"],["dominó","facil","oxítona"],["urubu-rei","media","oxítona"],
  ["médico","facil","proparoxítona"],["árvore","facil","proparoxítona"],["número","facil","proparoxítona"],
  ["câmera","media","proparoxítona"],["lâmpada","media","proparoxítona"],["sílaba","media","proparoxítona"],
  ["pássaro","facil","proparoxítona"],["última","facil","proparoxítona"],["máquina","facil","proparoxítona"],
  ["fábrica","media","proparoxítona"],["gramática","media","proparoxítona"],["música","facil","proparoxítona"],
  ["útil","facil","paroxítona"],["fácil","facil","paroxítona"],["difícil","facil","paroxítona"],
  ["açúcar","media","paroxítona"],["caráter","media","paroxítona"],["revólver","media","paroxítona"],
  ["túnel","media","paroxítona"],["éter","media","paroxítona"],["álbum","media","paroxítona"],
  ["amável","media","paroxítona"],["fêmur","dificil","paroxítona"],["hífen","dificil","paroxítona"],
];

const GRAVE = [
  ["à","facil"],["àquela","facil"],["àquele","facil"],["àquilo","media"],
  ["às","facil"],["às pressas","media"],["àquela hora","media"],
];

const CIRCUNFLEXO = [
  ["você","facil","oxítona"],["avô","facil","oxítona"],["robô","facil","oxítona"],
  ["português","dificil","oxítona"],["indonésio","dificil","paroxítona"],
  ["tênis","facil","paroxítona"],["ônibus","facil","proparoxítona"],["fênix","media","proparoxítona"],
  ["âncora","media","proparoxítona"],["gênero","media","proparoxítona"],["fenômeno","media","proparoxítona"],
  ["cômodo","media","proparoxítona"],["câmara","media","proparoxítona"],["pêssego","media","proparoxítona"],
  ["vêm","media","verbo"],["têm","media","verbo"],
  ["mantêm","media","verbo"],["contêm","media","verbo"],
  ["crê","facil","monossílabo"],["dê","facil","monossílabo"],
  ["lê","facil","monossílabo"],["vê","facil","monossílabo"],
];

const OXITONAS = [
  ["ninguém","facil"],["também","facil"],["armazém","media"],["parabéns","facil"],
  ["vintém","dificil"],["refém","media"],["convém","media"],["porém","facil"],
  ["cortês","media"],["través","dificil"],["cajá","dificil"],["irará","dificil"],
];

const PAROXITONAS = [
  ["automóvel","media"],["táxi","facil"],["lápis","facil"],["fórceps","dificil"],
  ["hífen","dificil"],["órfã","media"],["órgão","media"],["bíceps","dificil"],
  ["caráter","media"],["açúcar","facil"],["cadáver","media"],["repórter","media"],
];

const PROPAROXITONAS = [
  ["rápido","facil"],["médico","facil"],["último","facil"],["câmara","media"],
  ["público","facil"],["árabe","media"],["século","media"],["exército","media"],
  ["hipótese","dificil"],["parênteses","dificil"],["intérprete","dificil"],["cérebro","facil"],
];

const HIATO = [
  ["saída","facil"],["saúde","facil"],["baú","facil"],["país","facil"],
  ["egoísta","media"],["balaústre","dificil"],["juízes","media"],["faísca","media"],
  ["cafeína","media"],["Piauí","media"],["ateísmo","dificil"],["Raul","facil"],
];

const DITONGO = [
  ["papéis","facil"],["herói","facil"],["céu","facil"],["chapéu","facil"],
  ["dói","facil"],["anéis","media"],["táxi","dificil"],["colmeia","dificil"],
];

const MONOSSILABOS_TONICOS = [
  ["pá","facil",true],["pé","facil",true],["nó","facil",true],["dá","facil",true],
  ["lá","facil",true],["má","facil",true],["fé","facil",true],["só","facil",true],
  ["já","dificil",false],
];

const EXCECOES = [
  { texto:"'Porque' nas perguntas diretas e indiretas de resposta é grafado 'por que', separado e sem acento.", certo:true },
  { texto:"O verbo 'pôr' leva acento circunflexo para se diferenciar da preposição 'por'.", certo:true },
  { texto:"'Pára' (verbo parar) ainda leva acento diferencial no português atual.", certo:false, explicacao:"Desde o Acordo Ortográfico de 1990, 'para' (verbo) não leva mais acento diferencial de 'para' (preposição)." },
  { texto:"'Pôde' (passado) leva acento para diferenciar de 'pode' (presente).", certo:true },
  { texto:"Depois do Acordo Ortográfico, o hiato 'oo' em 'voo' e 'enjoo' não recebe mais acento.", certo:true },
  { texto:"As formas 'lêem', 'crêem' mantiveram o acento depois do Acordo Ortográfico de 1990.", certo:false, explicacao:"Depois do acordo, formas como 'leem' e 'creem' perderam o acento circunflexo." },
  { texto:"O i ou u tônico que forma hiato só recebe acento se estiver sozinho na sílaba ou seguido de s.", certo:true },
  { texto:"'Feiúra' e 'baiúca' mantêm o acento no u tônico após ditongo, mesmo após o Acordo Ortográfico.", certo:true },
  { texto:"As paroxítonas terminadas em 'ens', como 'jovens', sempre recebem acento agudo.", certo:false, explicacao:"'Jovens' não é acentuada; apenas 'hífens' recebe acento, por ser exceção herdada de 'hífen'." },
  { texto:"Prefixos terminados em 'i' e 'r', como 'semi-' e 'super-', nunca recebem acento próprio quando isolados.", certo:true },
];

const CORRECAO = [
  ["O médico atendeu o paciente com atenção.","O medico atendeu o paciente com atenção."],
  ["Ela comprou um sofá novo para a sala.","Ela comprou um sofa novo para a sala."],
  ["Você já foi à padaria hoje?","Você já foi a padaria hoje?"],
  ["O ônibus atrasou por causa do trânsito.","O onibus atrasou por causa do transito."],
  ["Aquele é o último capítulo do livro.","Aquele é o ultimo capitulo do livro."],
  ["A árvore do quintal está florida.","A arvore do quintal esta florida."],
  ["Não sei por que ele não veio.","Não sei por quê ele não veio."],
  ["Ninguém sabia a resposta certa.","Ninguem sabia a resposta certa."],
  ["O público aplaudiu a apresentação.","O publico aplaudiu a apresentação."],
  ["Eles mantêm a mesma rotina todos os dias.","Eles mantem a mesma rotina todos os dias."],
  ["A fábrica produz peças de metal.","A fabrica produz peças de metal."],
  ["O caráter dele é admirável.","O carater dele é admirável."],
  ["Precisamos de açúcar para o bolo.","Precisamos de acucar para o bolo."],
  ["Aquela é a área mais bonita da cidade.","Aquela é a area mais bonita da cidade."],
  ["O hífen separa as duas palavras.","O hifen separa as duas palavras."],
];

const RULES = {
  oxitona_a_e_o: "Oxítonas terminadas em A, E, O (podendo ter S) recebem acento agudo na última sílaba.",
  oxitona_em: "Oxítonas terminadas em EM/ENS recebem acento agudo.",
  paroxitona: "Paroxítonas recebem acento quando terminam em L, N, R, X, PS, Ã(S), ÃO(S), UM/UNS, I(S), US ou ditongo.",
  proparoxitona: "Toda proparoxítona é acentuada, sem exceção.",
  hiato: "O i ou u tônico, sozinho na sílaba ou seguido de s, forma hiato e recebe acento — mesmo em palavra paroxítona.",
  monossilabo: "Monossílabos tônicos terminados em A, E, O (podendo ter S) recebem acento agudo.",
  verbo_3pl: "Formas verbais da 3ª pessoa do plural como 'têm', 'vêm', 'mantêm' recebem acento circunflexo para se diferenciar da 3ª pessoa do singular.",
  crase: "O acento grave indica a fusão da preposição 'a' com o artigo feminino 'a(s)' ou com pronomes demonstrativos (aquele, aquela, aquilo).",
  ditongo_aberto: "Ditongos abertos tônicos ÉI, ÓI, ÉU em palavras oxítonas (e alguns monossílabos) recebem acento agudo.",
};

function classeToRule(classe){
  if(!classe) return RULES.paroxitona;
  if(classe.includes("proparoxítona")) return RULES.proparoxitona;
  if(classe.includes("paroxítona")) return RULES.paroxitona;
  if(classe.includes("oxítona")) return RULES.oxitona_a_e_o;
  if(classe.includes("monossílabo")) return RULES.monossilabo;
  if(classe.includes("verbo")) return RULES.verbo_3pl;
  return RULES.paroxitona;
}

/* ======================= 3. GERADOR DE PERGUNTAS ================= */

let QUESTION_POOL = [];

function addQ(q){
  q.id = uid();
  if(!q.difficulty) q.difficulty = "media";
  QUESTION_POOL.push(q);
}

function fakeVariant(word){
  const stripped = stripAccents(word);
  return stripped !== word ? stripped : word;
}

function buildGrafiaQuestions(list, categoria){
  list.forEach(([word, dif, classe])=>{
    const wrong = fakeVariant(word);
    const others = list.filter(w=>w[0]!==word);
    const distractor1 = pick(others)[0];
    const distractor2 = stripAccents(pick(others)[0]);
    const opts = shuffle([...new Set([word, wrong, stripAccents(distractor1), distractor2])]);
    while(opts.length<3) opts.push(stripAccents(pick(others)[0])+"_");
    addQ({
      categoria, tipo:"multipla", difficulty: dif,
      prompt: `Qual é a grafia correta?`,
      options: opts, correct: word,
      explicacao: `A forma correta é "${word}". ${classeToRule(classe)}`,
    });
    if(wrong !== word){
      addQ({
        categoria, tipo:"vf", difficulty: dif,
        prompt: `Verdadeiro ou falso: a grafia "${wrong}" está correta.`,
        options: ["Verdadeiro","Falso"], correct: "Falso",
        explicacao: `A forma correta é "${word}", não "${wrong}". ${classeToRule(classe)}`,
      });
    }
    if(classe){
      const classesAll = ["oxítona","paroxítona","proparoxítona"];
      const classeBase = classesAll.find(c=>classe.includes(c));
      if(classeBase){
        addQ({
          categoria, tipo:"multipla", difficulty: dif,
          prompt: `Como se classifica a palavra "${word}" quanto à posição da sílaba tônica?`,
          options: shuffle(classesAll), correct: classeBase,
          explicacao: `"${word}" é ${classeBase}. ${classeToRule(classe)}`,
        });
      }
    }
  });
}

function buildQuestionPool(){
  QUESTION_POOL = [];
  buildGrafiaQuestions(AGUDO, "Acento Agudo");
  buildGrafiaQuestions(CIRCUNFLEXO, "Acento Circunflexo");

  GRAVE.forEach(([word, dif])=>{
    const wrongNoAccent = stripAccents(word);
    addQ({
      categoria:"Crase", tipo:"vf", difficulty: dif,
      prompt: `Verdadeiro ou falso: em "Fui ${word} escola", o acento grave está sendo usado corretamente (fusão de "a" + artigo/pronome).`,
      options: ["Verdadeiro","Falso"], correct: "Verdadeiro",
      explicacao: `"${word}" representa a fusão da preposição "a" com artigo/pronome feminino. ${RULES.crase}`,
    });
    addQ({
      categoria:"Crase", tipo:"multipla", difficulty: dif,
      prompt: `Qual opção usa corretamente o acento indicador de crase?`,
      options: shuffle([...new Set([word, wrongNoAccent, "a "+wrongNoAccent.replace(/^à/,""), word+"s"])]),
      correct: word, explicacao: RULES.crase,
    });
  });

  function buildClassQuestions(list, classeNome, regra){
    list.forEach(([word, dif])=>{
      addQ({
        categoria:"Classificação Silábica", tipo:"multipla", difficulty: dif,
        prompt: `A palavra "${word}" é uma:`,
        options: shuffle(["oxítona","paroxítona","proparoxítona"]), correct: classeNome,
        explicacao: `"${word}" é ${classeNome}. ${regra}`,
      });
      addQ({
        categoria:"Classificação Silábica", tipo:"vf", difficulty: dif,
        prompt: `Verdadeiro ou falso: a palavra "${word}" recebe acento gráfico.`,
        options:["Verdadeiro","Falso"], correct:"Verdadeiro", explicacao: regra,
      });
    });
  }
  buildClassQuestions(OXITONAS, "oxítona", RULES.oxitona_em);
  buildClassQuestions(PAROXITONAS, "paroxítona", RULES.paroxitona);
  buildClassQuestions(PROPAROXITONAS, "proparoxítona", RULES.proparoxitona);

  HIATO.forEach(([word, dif])=>{
    addQ({
      categoria:"Hiato", tipo:"multipla", difficulty: dif,
      prompt: `Por que a palavra "${word}" recebe acento no i/u tônico?`,
      options: shuffle([
        "Porque forma hiato e o i/u tônico está sozinho na sílaba ou seguido de s",
        "Porque é uma proparoxítona",
        "Porque termina em ditongo aberto",
        "Porque é uma oxítona terminada em a",
      ]),
      correct: "Porque forma hiato e o i/u tônico está sozinho na sílaba ou seguido de s",
      explicacao: RULES.hiato,
    });
    addQ({
      categoria:"Hiato", tipo:"vf", difficulty: dif,
      prompt: `Verdadeiro ou falso: em "${word}", as vogais tônicas formam um hiato.`,
      options:["Verdadeiro","Falso"], correct:"Verdadeiro", explicacao: RULES.hiato,
    });
  });

  DITONGO.forEach(([word, dif])=>{
    addQ({
      categoria:"Ditongo", tipo:"multipla", difficulty: dif,
      prompt: `A palavra "${word}" recebe acento porque possui:`,
      options: shuffle([
        "Ditongo aberto tônico (éi, éu, ói)",
        "Hiato com i/u tônico",
        "Sílaba proparoxítona",
        "Nenhuma sílaba tônica marcada",
      ]),
      correct: "Ditongo aberto tônico (éi, éu, ói)",
      explicacao: RULES.ditongo_aberto,
    });
  });

  MONOSSILABOS_TONICOS.forEach(([word, dif, real])=>{
    addQ({
      categoria:"Monossílabos", tipo:"vf", difficulty: real? "facil":"dificil",
      prompt: `Verdadeiro ou falso: o monossílabo "${word}" é tônico e deve receber acento agudo.`,
      options:["Verdadeiro","Falso"], correct: real ? "Verdadeiro" : "Falso",
      explicacao: real ? RULES.monossilabo : `"Já" não segue a regra geral dos monossílabos tônicos em a/e/o e não recebe acento.`,
    });
  });

  EXCECOES.forEach((ex)=>{
    addQ({
      categoria:"Exceções e Casos Especiais", tipo:"vf", difficulty:"avancada",
      prompt: `Verdadeiro ou falso: ${ex.texto}`,
      options:["Verdadeiro","Falso"], correct: ex.certo ? "Verdadeiro" : "Falso",
      explicacao: ex.explicacao || (ex.certo ? "Essa afirmação está de acordo com a norma vigente." : "Essa afirmação contraria a norma vigente."),
    });
  });

  CORRECAO.forEach(([certa, errada])=>{
    addQ({
      categoria:"Correção de Frases", tipo:"multipla", difficulty:"media",
      prompt: "Qual frase está escrita corretamente quanto à acentuação?",
      options: shuffle([certa, errada]), correct: certa,
      explicacao: "A acentuação segue as regras de tonicidade das palavras da frase.",
    });
  });
}
buildQuestionPool();

/* ======================= 4. ÁUDIO (Web Audio API) ================ */

const AudioEngine = (()=>{
  let ctx = null;
  let musicOn = true, sfxOn = true;
  let musicNodes = null;

  function getCtx(){
    if(!ctx) ctx = new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function beep({freq=440, dur=0.15, type='sine', vol=0.18, delay=0, glideTo=null}){
    if(!sfxOn) return;
    try{
      const c = getCtx();
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq, c.currentTime+delay);
      if(glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, c.currentTime+delay+dur);
      gain.gain.setValueAtTime(0.0001, c.currentTime+delay);
      gain.gain.exponentialRampToValueAtTime(vol, c.currentTime+delay+0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime+delay+dur);
      osc.connect(gain); gain.connect(c.destination);
      osc.start(c.currentTime+delay); osc.stop(c.currentTime+delay+dur+0.02);
    }catch(e){ /* silencioso */ }
  }

  const sfx = {
    dado: ()=>{ beep({freq:280,type:'square',dur:.08}); beep({freq:340,type:'square',dur:.08,delay:.09}); beep({freq:400,type:'square',dur:.1,delay:.18}); },
    avanco: ()=> beep({freq:520,type:'triangle',dur:.06}),
    correto: ()=>{ beep({freq:523,dur:.12}); beep({freq:659,dur:.12,delay:.1}); beep({freq:784,dur:.22,delay:.2}); },
    errado: ()=>{ beep({freq:220,type:'sawtooth',dur:.18}); beep({freq:160,type:'sawtooth',dur:.28,delay:.14}); },
    bonus: ()=>{ beep({freq:660,dur:.1}); beep({freq:880,dur:.1,delay:.09}); beep({freq:1100,dur:.18,delay:.18}); },
    armadilha: ()=>{ beep({freq:300,type:'sawtooth',dur:.22,glideTo:120}); },
    vitoria: ()=>{ [523,659,784,1046].forEach((f,i)=>beep({freq:f,dur:.28,delay:i*0.16})); },
    clique: ()=> beep({freq:700,dur:.05,vol:.1}),
  };

  function startMusic(){
    if(!musicOn) return;
    stopMusic();
    const c = getCtx();
    const master = c.createGain();
    master.gain.value = 0.05;
    master.connect(c.destination);
    const notes = [261.6,293.7,329.6,392.0,349.2,329.6,293.7,246.9];
    let i = 0;
    const interval = setInterval(()=>{
      if(!musicOn) return;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type='sine';
      osc.frequency.value = notes[i % notes.length];
      g.gain.setValueAtTime(0.0001, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.6, c.currentTime+0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime+0.9);
      osc.connect(g); g.connect(master);
      osc.start(); osc.stop(c.currentTime+0.95);
      i++;
    }, 950);
    musicNodes = { master, interval };
  }
  function stopMusic(){
    if(musicNodes){ clearInterval(musicNodes.interval); try{musicNodes.master.disconnect();}catch(e){} musicNodes=null; }
  }
  function toggleMusic(force){
    musicOn = force !== undefined ? force : !musicOn;
    if(musicOn) startMusic(); else stopMusic();
    return musicOn;
  }
  function setSfx(v){ sfxOn = v; }

  return { sfx, toggleMusic, setSfx, get musicOn(){return musicOn;}, get sfxOn(){return sfxOn;} };
})();

/* ======================= 5. CONFETES ============================= */

const Confetti = (()=>{
  const canvas = document.getElementById('confetti-canvas');
  const ctx2d = canvas.getContext('2d');
  let particles = [];
  let running = false;
  const colors = ['#FF6B5B','#2FC6B0','#FFC44D','#8B6BFF','#FF6FA5','#4CD07D','#4E9BFF'];

  function resize(){ canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  window.addEventListener('resize', resize); resize();

  function burst(count=60, originX=null, originY=null){
    canvas.style.display='block';
    const ox = originX ?? canvas.width/2;
    const oy = originY ?? canvas.height/3;
    for(let i=0;i<count;i++){
      particles.push({
        x: ox, y: oy,
        vx: (Math.random()-0.5)*10,
        vy: Math.random()*-8-3,
        g: 0.28,
        size: Math.random()*7+4,
        color: pick(colors),
        rot: Math.random()*360,
        vr: (Math.random()-0.5)*14,
        life: 100+Math.random()*40,
      });
    }
    if(!running){ running=true; requestAnimationFrame(loop); }
  }

  function loop(){
    ctx2d.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p=>{
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      ctx2d.save();
      ctx2d.translate(p.x,p.y); ctx2d.rotate(p.rot*Math.PI/180);
      ctx2d.fillStyle = p.color;
      ctx2d.fillRect(-p.size/2,-p.size/2,p.size,p.size*0.6);
      ctx2d.restore();
    });
    particles = particles.filter(p=>p.life>0 && p.y < canvas.height+50);
    if(particles.length){ requestAnimationFrame(loop); }
    else { running=false; canvas.style.display='none'; }
  }

  return { burst };
})();

/* ======================= 6. TABULEIRO ============================= */

const TILE_META = {
  inicio:   { icon:'🏁', label:'Início' },
  normal:   { icon:'🍀', label:'Normal' },
  pergunta: { icon:'❓', label:'Pergunta' },
  bonus:    { icon:'🎁', label:'Bônus' },
  armadilha:{ icon:'⚠️', label:'Armadilha' },
  mestre:   { icon:'👑', label:'Mestre da Gramática' },
  evento:   { icon:'🎲', label:'Evento' },
  revisao:  { icon:'📖', label:'Revisão' },
  desafio:  { icon:'⭐', label:'Desafio Especial' },
  final:    { icon:'🏆', label:'Final' },
};

function buildBoardTypes(size){
  const types = new Array(size+1); // índice 1..size (1-based)
  types[1] = 'inicio';
  types[size] = 'final';
  const weighted = [
    ['normal',32],['pergunta',34],['bonus',9],['armadilha',9],
    ['evento',7],['revisao',4],['mestre',3],['desafio',2],
  ];
  const total = weighted.reduce((s,[,w])=>s+w,0);
  for(let i=2;i<size;i++){
    let r = Math.random()*total;
    for(const [type,w] of weighted){
      if(r<w){ types[i]=type; break; }
      r -= w;
    }
    if(!types[i]) types[i]='normal';
  }
  return types;
}

function difficultyForPosition(pos, size){
  const pct = pos/size;
  if(pct<=0.25) return 'facil';
  if(pct<=0.60) return 'media';
  if(pct<=0.90) return 'dificil';
  return 'avancada';
}

const POINTS_BY_DIFF = { facil:10, media:20, dificil:40, avancada:80 };

/* ======================= 7. EVENTOS DE CASA ======================= */

const EVENTOS_CASA = [
  { icon:'📚', titulo:'Biblioteca', texto:'Você encontrou a biblioteca da escola e ganhou pontos extras por pesquisar as regras de acentuação!', efeito:(p)=>{ p.pontos+=30; return 'Ganhou +30 pontos!'; } },
  { icon:'🎓', titulo:'O professor elogiou você!', texto:'Sua dedicação chamou atenção. Você joga novamente!', efeito:(p)=>{ p.jogaDeNovo=true; return 'Jogue novamente!'; } },
  { icon:'😴', titulo:'Esqueceu a regra...', texto:'Você deu uma cochilada durante a explicação e perdeu a próxima rodada.', efeito:(p)=>{ p.perdeRodada=true; return 'Perdeu a próxima rodada.'; } },
  { icon:'⚡', titulo:'Estudou bastante!', texto:'Sua dedicação valeu a pena. Avance 3 casas!', efeito:(p)=>{ p.avancaExtra=3; return 'Avançou 3 casas!'; } },
  { icon:'🎁', titulo:'Caixa surpresa', texto:'Você abriu uma caixa surpresa e ganhou um prêmio aleatório!', efeito:(p)=>{ const b=[10,20,30,50]; const v=pick(b); p.pontos+=v; return `Ganhou +${v} pontos!`; } },
  { icon:'🎲', titulo:'Sorte ou Azar', texto:'A sorte decide o seu destino...', efeito:(p)=>{ if(Math.random()<0.5){ p.pontos+=25; return 'Sorte! +25 pontos.'; } else { p.avancaExtra=-2; return 'Azar! Voltou 2 casas.'; } } },
];

const EVENTOS_BONUS = [
  { icon:'🌟', titulo:'Casa Bônus!', texto:'Você encontrou pontos extras na trilha!', efeito:(p)=>{ const v=20+Math.floor(Math.random()*30); p.pontos+=v; return `+${v} pontos!`; } },
  { icon:'🎯', titulo:'Casa Bônus!', texto:'Precisão impecável — avance mais um pouco!', efeito:(p)=>{ p.avancaExtra=2; return 'Avançou 2 casas!'; } },
  { icon:'🔁', titulo:'Casa Bônus!', texto:'Você ganhou uma jogada extra!', efeito:(p)=>{ p.jogaDeNovo=true; return 'Jogue novamente!'; } },
];

const EVENTOS_ARMADILHA = [
  { icon:'💥', titulo:'Armadilha!', texto:'Você confundiu a acentuação e caiu numa pegadinha gramatical.', efeito:(p)=>{ p.avancaExtra=-3; return 'Voltou 3 casas.'; } },
  { icon:'📉', titulo:'Armadilha!', texto:'Erro feio de acentuação — você perdeu alguns pontos.', efeito:(p)=>{ const v=Math.min(p.pontos,15); p.pontos-=v; return `-${v} pontos.`; } },
  { icon:'⏳', titulo:'Armadilha!', texto:'Você ficou confuso e perdeu a próxima rodada.', efeito:(p)=>{ p.perdeRodada=true; return 'Perdeu a próxima rodada.'; } },
];

/* ======================= 8. ESTADO DO JOGO ========================= */

const state = {
  boardSize: 100,
  boardTypes: [],
  players: [],
  currentIndex: 0,
  round: 1,
  usedQuestionIds: new Set(),
  gameStartTs: 0,
  timerHandle: null,
  questionTimerHandle: null,
  config: { musica:true, sons:true, tempo:30, tamanho:100 },
  gameEnded: false,
};

function newPlayer(name, colorClass, pawnChar){
  return {
    name, colorClass, pawnChar,
    pos: 0, pontos:0, acertos:0, erros:0,
    sequencia:0, respondidas:0,
    jogaDeNovo:false, perdeRodada:false, avancaExtra:0,
  };
}

/* ======================= 9. NAVEGAÇÃO DE TELAS ===================== */

function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById('screen-'+id).classList.add('active');
}

document.querySelectorAll('[data-back]').forEach(btn=>{
  btn.addEventListener('click', ()=> showScreen(btn.dataset.back));
});

document.getElementById('btn-jogar').addEventListener('click', ()=> showScreen('jogadores'));
document.getElementById('btn-como-jogar').addEventListener('click', ()=> showScreen('como-jogar'));
document.getElementById('btn-config').addEventListener('click', ()=> showScreen('config'));
document.getElementById('btn-creditos').addEventListener('click', ()=> showScreen('creditos'));

document.getElementById('stat-perguntas').textContent = QUESTION_POOL.length;

/* ------- configurações ------- */
const cfgMusica = document.getElementById('cfg-musica');
const cfgSons = document.getElementById('cfg-sons');
const cfgTempo = document.getElementById('cfg-tempo');
const cfgTamanho = document.getElementById('cfg-tamanho');
cfgMusica.addEventListener('change', ()=>{ state.config.musica = cfgMusica.checked; AudioEngine.toggleMusic(cfgMusica.checked); updateMuteIcon(); });
cfgSons.addEventListener('change', ()=>{ state.config.sons = cfgSons.checked; AudioEngine.setSfx(cfgSons.checked); });
cfgTempo.addEventListener('change', ()=>{ state.config.tempo = parseInt(cfgTempo.value,10); });
cfgTamanho.addEventListener('change', ()=>{ state.config.tamanho = parseInt(cfgTamanho.value,10); });

function updateMuteIcon(){
  document.getElementById('btn-mute').textContent = AudioEngine.musicOn ? '🎵' : '🔇';
}
document.getElementById('btn-mute').addEventListener('click', ()=>{
  const on = AudioEngine.toggleMusic();
  updateMuteIcon();
});

/* ======================= 10. INÍCIO DA PARTIDA ====================== */

document.getElementById('btn-iniciar-partida').addEventListener('click', ()=>{
  const n1 = document.getElementById('input-p1').value.trim() || 'Jogador 1';
  const n2 = document.getElementById('input-p2').value.trim() || 'Jogador 2';
  startGame(n1, n2);
});

function startGame(name1, name2){
  state.boardSize = state.config.tamanho || 100;
  state.boardTypes = buildBoardTypes(state.boardSize);
  state.players = [ newPlayer(name1,'p1','🔴'), newPlayer(name2,'p2','🔵') ];
  state.currentIndex = 0;
  state.round = 1;
  state.usedQuestionIds = new Set();
  state.gameEnded = false;
  state.gameStartTs = Date.now();

  document.getElementById('name-p1').textContent = name1;
  document.getElementById('name-p2').textContent = name2;

  AudioEngine.toggleMusic(state.config.musica);
  AudioEngine.setSfx(state.config.sons);
  updateMuteIcon();

  renderBoard();
  updateHud();
  showScreen('jogo');
  startClock();

  logEvent(`🎮 Partida iniciada: ${name1} vs ${name2}. Tabuleiro com ${state.boardSize} casas.`);
}

function startClock(){
  if(state.timerHandle) clearInterval(state.timerHandle);
  state.timerHandle = setInterval(()=>{
    if(state.gameEnded) return;
    const elapsed = Math.floor((Date.now()-state.gameStartTs)/1000);
    document.getElementById('mini-time').textContent = formatTime(elapsed);
  }, 1000);
}

/* ======================= 11. RENDERIZAÇÃO DO TABULEIRO =============== */

function renderBoard(){
  const board = document.getElementById('board');
  board.innerHTML = '';
  const size = state.boardSize;
  const cols = 10;
  const rows = Math.ceil(size/cols);
  board.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

  for(let i=1;i<=size;i++){
    const row = Math.floor((i-1)/cols);
    const colInRow = (i-1)%cols;
    const col = (row % 2 === 0) ? colInRow : (cols-1-colInRow);

    const type = state.boardTypes[i];
    const meta = TILE_META[type];
    const tile = document.createElement('div');
    tile.className = `tile t-${type}`;
    tile.id = `tile-${i}`;
    tile.style.gridRowStart = row+1;
    tile.style.gridColumnStart = col+1;
    tile.innerHTML = `
      <span class="tile-num">${i}</span>
      <span class="tile-icon">${meta.icon}</span>
      <div class="tile-pawns" id="pawns-${i}"></div>
    `;
    tile.title = `${i} — ${meta.label}`;
    board.appendChild(tile);
  }
  placePawn(0, 1); // posição inicial visual (fora do tabuleiro -> casa 1)
  placePawn(1, 1);
}

function placePawn(playerIdx, pos){
  // remove pawn de onde estava
  document.querySelectorAll(`.pawn-p${playerIdx+1}`).forEach(el=>el.remove());
  const clampedPos = clamp(pos,1,state.boardSize);
  const container = document.getElementById(`pawns-${clampedPos}`);
  if(!container) return;
  const pawn = document.createElement('div');
  pawn.className = `pawn pawn-p${playerIdx+1}`;
  pawn.textContent = state.players[playerIdx].pawnChar;
  container.appendChild(pawn);
}

function updateHud(){
  const [p1,p2] = state.players;
  document.getElementById('score-p1').textContent = `${p1.pontos} pts`;
  document.getElementById('score-p2').textContent = `${p2.pontos} pts`;
  document.getElementById('chip-p1').classList.toggle('active-turn', state.currentIndex===0);
  document.getElementById('chip-p2').classList.toggle('active-turn', state.currentIndex===1);

  const cur = state.players[state.currentIndex];
  document.getElementById('turn-player-name').textContent = cur.name;
  document.getElementById('mini-round').textContent = `Rodada ${state.round}`;

  document.getElementById('st-casa').textContent = `${cur.pos}/${state.boardSize}`;
  document.getElementById('st-acertos').textContent = cur.acertos;
  document.getElementById('st-erros').textContent = cur.erros;
  const aprov = cur.respondidas ? Math.round((cur.acertos/cur.respondidas)*100) : 0;
  document.getElementById('st-aprov').textContent = `${aprov}%`;
  document.getElementById('st-sequencia').textContent = `x${streakMultiplier(cur.sequencia).toFixed(1)}`;
  document.getElementById('st-restantes').textContent = Math.max(0, QUESTION_POOL.length - state.usedQuestionIds.size);

  document.getElementById('progress-p1').style.width = `${(p1.pos/state.boardSize)*100}%`;
  document.getElementById('progress-p2').style.width = `${(p2.pos/state.boardSize)*100}%`;
}

function logEvent(msg){
  const list = document.getElementById('log-list');
  const li = document.createElement('li');
  li.textContent = msg;
  list.prepend(li);
  while(list.children.length>8) list.removeChild(list.lastChild);
}

/* ======================= 12. DADO E MOVIMENTO ========================= */

const diceEl = document.getElementById('dice');
const diceBtn = document.getElementById('btn-rolar');
const DICE_FACES = ['⚀','⚁','⚂','⚃','⚄','⚅'];

diceBtn.addEventListener('click', onRollDice);

let rolling = false;
function onRollDice(){
  if(rolling || state.gameEnded) return;
  rolling = true;
  diceBtn.disabled = true;
  document.getElementById('dice-hint').textContent = 'Rolando...';
  AudioEngine.sfx.dado();
  diceEl.classList.add('rolling');

  let ticks = 0;
  const spin = setInterval(()=>{
    diceEl.querySelector('.dice-face').textContent = pick(DICE_FACES);
    ticks++;
    if(ticks>8){
      clearInterval(spin);
      diceEl.classList.remove('rolling');
      const value = 1+Math.floor(Math.random()*6);
      diceEl.querySelector('.dice-face').textContent = DICE_FACES[value-1];
      document.getElementById('dice-hint').textContent = `Você tirou ${value}!`;
      movePlayer(state.currentIndex, value);
    }
  }, 80);
}

function movePlayer(playerIdx, steps){
  const player = state.players[playerIdx];
  let target = clamp(player.pos + steps, 0, state.boardSize);
  let current = player.pos;

  const stepMove = ()=>{
    if(current < target){
      current++;
      player.pos = current;
      placePawn(playerIdx, current || 1);
      AudioEngine.sfx.avanco();
      updateHud();
      if(current < target){
        setTimeout(stepMove, 180);
      } else {
        setTimeout(()=> resolveTile(playerIdx), 260);
      }
    }
  };
  if(target === current){
    resolveTile(playerIdx);
  } else {
    stepMove();
  }
}

/* ======================= 13. RESOLUÇÃO DE CASAS ======================== */

function resolveTile(playerIdx){
  const player = state.players[playerIdx];
  const type = state.boardTypes[player.pos] || 'normal';

  if(player.pos >= state.boardSize){
    finishGame(playerIdx);
    return;
  }

  switch(type){
    case 'inicio':
    case 'normal':
      logEvent(`${player.name} caiu numa casa normal.`);
      endTurnFlow(playerIdx);
      break;
    case 'pergunta':
      askQuestion(playerIdx, { multiplicador:1, titulo:'Casa Pergunta' });
      break;
    case 'revisao':
      askQuestion(playerIdx, { multiplicador:2, titulo:'Revisão (vale o dobro!)' });
      break;
    case 'mestre':
      askQuestion(playerIdx, { multiplicador:1, forcarDificuldade:'avancada', titulo:'Mestre da Gramática' });
      break;
    case 'desafio':
      askQuestion(playerIdx, { multiplicador:1.5, forcarDificuldade:'dificil', titulo:'Desafio Especial' });
      break;
    case 'bonus':
      showEventModal(pick(EVENTOS_BONUS), playerIdx);
      break;
    case 'armadilha':
      AudioEngine.sfx.armadilha();
      showEventModal(pick(EVENTOS_ARMADILHA), playerIdx);
      break;
    case 'evento':
      showEventModal(pick(EVENTOS_CASA), playerIdx);
      break;
    default:
      endTurnFlow(playerIdx);
  }
}

function streakMultiplier(seq){
  if(seq>=6) return 2;
  if(seq>=4) return 1.5;
  if(seq>=2) return 1.2;
  return 1.0;
}

/* ---------- modal de pergunta ---------- */

const modalPergunta = document.getElementById('modal-pergunta');
let currentQuestionCtx = null;

function pickQuestion(diffTarget){
  let pool = QUESTION_POOL.filter(q=>!state.usedQuestionIds.has(q.id) && q.difficulty===diffTarget);
  if(pool.length===0) pool = QUESTION_POOL.filter(q=>!state.usedQuestionIds.has(q.id));
  if(pool.length===0){ state.usedQuestionIds.clear(); pool = QUESTION_POOL.slice(); }
  return pick(pool);
}

function askQuestion(playerIdx, opts){
  const player = state.players[playerIdx];
  const diff = opts.forcarDificuldade || difficultyForPosition(player.pos, state.boardSize);
  const q = pickQuestion(diff);
  state.usedQuestionIds.add(q.id);

  const basePoints = POINTS_BY_DIFF[q.difficulty] || 10;
  const mult = opts.multiplicador || 1;

  currentQuestionCtx = { playerIdx, question:q, basePoints, mult, opts };

  document.getElementById('q-categoria').textContent = `${opts.titulo || q.categoria} · ${q.categoria}`;
  document.getElementById('q-dificuldade').textContent = q.difficulty.charAt(0).toUpperCase()+q.difficulty.slice(1);
  document.getElementById('q-pontos').textContent = `+${Math.round(basePoints*mult)} pts`;
  document.getElementById('q-prompt').textContent = q.prompt;

  const optsBox = document.getElementById('q-options');
  optsBox.innerHTML = '';
  shuffle(q.options).forEach(optText=>{
    const b = document.createElement('button');
    b.className = 'q-option';
    b.textContent = optText;
    b.addEventListener('click', ()=> answerQuestion(optText));
    optsBox.appendChild(b);
  });

  document.getElementById('q-feedback').classList.remove('show');
  document.getElementById('q-feedback').textContent = '';
  document.getElementById('btn-continuar-pergunta').style.display = 'none';

  modalPergunta.classList.add('active');
  startQuestionTimer();
}

function startQuestionTimer(){
  const fill = document.getElementById('q-timer-fill');
  const seconds = state.config.tempo;
  if(state.questionTimerHandle) clearInterval(state.questionTimerHandle);
  if(!seconds){ fill.style.width='100%'; return; }
  let remaining = seconds;
  fill.style.transition = 'none';
  fill.style.width = '100%';
  requestAnimationFrame(()=>{ fill.style.transition = `width ${seconds}s linear`; fill.style.width='0%'; });
  state.questionTimerHandle = setInterval(()=>{
    remaining--;
    if(remaining<=0){
      clearInterval(state.questionTimerHandle);
      answerQuestion(null); // tempo esgotado
    }
  }, 1000);
}

function answerQuestion(chosen){
  if(!currentQuestionCtx) return;
  if(state.questionTimerHandle) clearInterval(state.questionTimerHandle);
  const { playerIdx, question, basePoints, mult } = currentQuestionCtx;
  const player = state.players[playerIdx];
  const correct = chosen === question.correct;

  document.querySelectorAll('.q-option').forEach(btn=>{
    btn.disabled = true;
    if(btn.textContent === question.correct) btn.classList.add('correct');
    else if(btn.textContent === chosen) btn.classList.add('wrong');
  });

  player.respondidas++;
  if(correct){
    player.acertos++;
    player.sequencia++;
    const mAtual = streakMultiplier(player.sequencia);
    const pontosGanhos = Math.round(basePoints*mult*mAtual);
    player.pontos += pontosGanhos;
    AudioEngine.sfx.correto();
    const rect = modalPergunta.getBoundingClientRect();
    Confetti.burst(45, rect.left+rect.width/2, rect.top+80);
    document.getElementById('q-feedback').innerHTML = `<strong>✅ Correto!</strong> +${pontosGanhos} pontos (sequência x${mAtual.toFixed(1)}).<br>${question.explicacao}`;
    logEvent(`${player.name} acertou e ganhou ${pontosGanhos} pontos.`);
  } else {
    player.erros++;
    player.sequencia = 0;
    AudioEngine.sfx.errado();
    const motivo = chosen===null ? '⏰ Tempo esgotado!' : '❌ Resposta incorreta.';
    document.getElementById('q-feedback').innerHTML = `<strong>${motivo}</strong> A resposta certa é "<strong>${question.correct}</strong>".<br>${question.explicacao}`;
    logEvent(`${player.name} errou a pergunta.`);
  }
  document.getElementById('q-feedback').classList.add('show');
  document.getElementById('btn-continuar-pergunta').style.display = 'inline-block';
  updateHud();
}

document.getElementById('btn-continuar-pergunta').addEventListener('click', ()=>{
  modalPergunta.classList.remove('active');
  const playerIdx = currentQuestionCtx.playerIdx;
  currentQuestionCtx = null;
  endTurnFlow(playerIdx);
});

/* ---------- modal de evento ---------- */

const modalEvento = document.getElementById('modal-evento');
let currentEventCtx = null;

function showEventModal(evento, playerIdx){
  const player = state.players[playerIdx];
  const resultado = evento.efeito(player);
  currentEventCtx = { playerIdx };

  document.getElementById('ev-icon').textContent = evento.icon;
  document.getElementById('ev-titulo').textContent = evento.titulo;
  document.getElementById('ev-texto').textContent = `${evento.texto} ${resultado ? '→ '+resultado : ''}`;

  if(state.boardTypes[player.pos]==='bonus') AudioEngine.sfx.bonus();
  modalEvento.classList.add('active');
  logEvent(`${player.name}: ${evento.titulo} — ${resultado||''}`);
}

document.getElementById('btn-continuar-evento').addEventListener('click', ()=>{
  modalEvento.classList.remove('active');
  const playerIdx = currentEventCtx.playerIdx;
  currentEventCtx = null;
  const player = state.players[playerIdx];

  if(player.avancaExtra){
    const novaPos = clamp(player.pos + player.avancaExtra, 1, state.boardSize);
    player.avancaExtra = 0;
    player.pos = novaPos;
    placePawn(playerIdx, novaPos);
    updateHud();
    if(novaPos >= state.boardSize){ finishGame(playerIdx); return; }
  }
  updateHud();
  endTurnFlow(playerIdx);
});

/* ======================= 14. FLUXO DE TURNOS =========================== */

function endTurnFlow(playerIdx){
  const player = state.players[playerIdx];

  if(player.pos >= state.boardSize){
    finishGame(playerIdx);
    return;
  }

  if(player.jogaDeNovo){
    player.jogaDeNovo = false;
    updateHud();
    diceBtn.disabled = false;
    rolling = false;
    document.getElementById('dice-hint').textContent = `${player.name} joga novamente!`;
    return;
  }

  passTurn();
}

function passTurn(){
  const prevIdx = state.currentIndex;
  state.currentIndex = (state.currentIndex+1) % state.players.length;
  if(state.currentIndex === 0) state.round++;

  const next = state.players[state.currentIndex];
  if(next.perdeRodada){
    next.perdeRodada = false;
    logEvent(`${next.name} perdeu a rodada e ficará de fora desta vez.`);
    updateHud();
    // pula a vez dele automaticamente
    state.currentIndex = (state.currentIndex+1) % state.players.length;
    if(state.currentIndex === 0) state.round++;
  }

  updateHud();
  rolling = false;
  diceBtn.disabled = false;
  document.getElementById('dice-hint').textContent = 'Clique para rolar';
}

/* ======================= 15. FIM DE JOGO =============================== */

function finishGame(winnerIdx){
  if(state.gameEnded) return;
  state.gameEnded = true;
  clearInterval(state.timerHandle);
  diceBtn.disabled = true;

  const winner = state.players[winnerIdx];
  const totalTimeSec = Math.floor((Date.now()-state.gameStartTs)/1000);

  document.getElementById('winner-name').textContent = `🏆 ${winner.name} venceu!`;
  const grid = document.getElementById('final-grid');
  grid.innerHTML = '';
  state.players.forEach(p=>{
    const aprov = p.respondidas ? Math.round((p.acertos/p.respondidas)*100) : 0;
    [
      [`${p.pontos}`, `Pontos de ${p.name}`],
      [`${p.acertos}`, `Acertos de ${p.name}`],
      [`${aprov}%`, `Aproveitamento de ${p.name}`],
    ].forEach(([v,l])=>{
      const div = document.createElement('div');
      div.innerHTML = `<strong>${v}</strong><span>${l}</span>`;
      grid.appendChild(div);
    });
  });
  const timeDiv = document.createElement('div');
  timeDiv.innerHTML = `<strong>${formatTime(totalTimeSec)}</strong><span>Tempo total de partida</span>`;
  grid.appendChild(timeDiv);

  AudioEngine.sfx.vitoria();
  showScreen('final');
  Confetti.burst(120, window.innerWidth/2, window.innerHeight/3);
  setTimeout(()=> Confetti.burst(90, window.innerWidth*0.25, window.innerHeight*0.3), 300);
  setTimeout(()=> Confetti.burst(90, window.innerWidth*0.75, window.innerHeight*0.3), 600);
}

document.getElementById('btn-jogar-novamente').addEventListener('click', ()=>{
  showScreen('jogadores');
});

/* ======================= 16. INICIALIZAÇÃO =============================== */

updateMuteIcon();