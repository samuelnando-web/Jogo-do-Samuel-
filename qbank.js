"use strict";
/* ==========================================================
   BANCO DE PALAVRAS E GERADOR DE PERGUNTAS
   (arquivo de construção/teste — depois será colado em script.js)
   ========================================================== */

function stripAccents(str){
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
}

// ---------- 1. AGUDO ----------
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

// ---------- 2. GRAVE (crase) ----------
const GRAVE = [
  ["à","facil","monossílabo — crase de a+a"],
  ["àquela","facil","paroxítona — crase de a+aquela"],
  ["àquele","facil","paroxítona — crase de a+aquele"],
  ["àquilo","media","paroxítona — crase de a+aquilo"],
  ["às","facil","monossílabo — crase de a+as"],
  ["às pressas","media","expressão com crase"],
  ["àquela hora","media","expressão com crase"],
];

// ---------- 3. CIRCUNFLEXO ----------
const CIRCUNFLEXO = [
  ["você","facil","oxítona"],["avô","facil","oxítona"],["robô","facil","oxítona"],
  ["português","dificil","oxítona (til+agudo, atenção)"],["indonésio","dificil","paroxítona"],
  ["tênis","facil","paroxítona"],["ônibus","facil","proparoxítona"],["fênix","media","proparoxítona"],
  ["âncora","media","proparoxítona"],["gênero","media","proparoxítona"],["fenômeno","media","proparoxítona"],
  ["cômodo","media","proparoxítona"],["câmara","media","proparoxítona"],["pêssego","media","proparoxítona"],
  ["vêm","media","3ª pl. do verbo vir"],["têm","media","3ª pl. do verbo ter"],
  ["mantêm","media","3ª pl. do verbo manter"],["contêm","media","3ª pl. do verbo conter"],
  ["crê","facil","monossílabo tônico"],["dê","facil","monossílabo tônico"],
  ["lê","facil","monossílabo tônico"],["vê","facil","monossílabo tônico"],
];

// ---------- 4. OXÍTONAS terminadas em a,e,o,em,ens ----------
const OXITONAS = [
  ["ninguém","facil"],["também","facil"],["armazém","media"],["parabéns","facil"],
  ["vintém","dificil"],["refém","media"],["convém","media"],["porém","facil"],
  ["cortês","media"],["través","dificil"],["cajá","dificil"],["irará","dificil"],
];

// ---------- 5. PAROXÍTONAS terminadas em regras específicas ----------
const PAROXITONAS = [
  ["automóvel","media"],["táxi","facil"],["lápis","facil"],["fórceps","dificil"],
  ["hífen","dificil"],["órfã","media"],["órgão","media"],["bíceps","dificil"],
  ["caráter","media"],["açúcar","facil"],["cadáver","media"],["repórter","media"],
];

// ---------- 6. PROPAROXÍTONAS (todas acentuadas, sem exceção) ----------
const PROPAROXITONAS = [
  ["rápido","facil"],["médico","facil"],["último","facil"],["câmara","media"],
  ["público","facil"],["árabe","media"],["século","media"],["exército","media"],
  ["hipótese","dificil"],["parênteses","dificil"],["intérprete","dificil"],["cérebro","facil"],
];

// ---------- 7. HIATO ----------
const HIATO = [
  ["saída","facil"],["saúde","facil"],["baú","facil"],["país","facil"],
  ["egoísta","media"],["balaústre","dificil"],["juízes","media"],["faísca","media"],
  ["cafeína","media"],["Piauí","media"],["ateísmo","dificil"],["Raul","facil"],
];

// ---------- 8. DITONGO (não recebem acento por hiato — cuidado) ----------
const DITONGO = [
  ["papéis","facil"],["herói","facil"],["céu","facil"],["chapéu","facil"],
  ["dói","facil"],["anéis","media"],["táxi","dificil"],["colméia","dificil"],
];

// ---------- 9. MONOSSÍLABOS TÔNICOS (a,e,o abertos) ----------
const MONOSSILABOS_TONICOS = [
  ["pá","facil"],["pé","facil"],["nó","facil"],["dá","facil"],
  ["lá","facil"],["má","facil"],["fé","facil"],["só","facil"],
  ["já","dificil-erro"], // "já" não recebe acento (i átono? na verdade já termina em vogal fechada) -> tratar como exceção
];

// ---------- 10. EXCEÇÕES E CASOS ESPECIAIS ----------
const EXCECOES = [
  { texto:"'Porque' nas perguntas diretas e indiretas de resposta é 'por que', separado e sem acento.", certo:true },
  { texto:"A palavra 'pôr' (verbo) leva acento circunflexo para se diferenciar da preposição 'por'.", certo:true },
  { texto:"'Pára' (verbo parar) ainda leva acento diferencial no português atual.", certo:false, explicacao:"Desde o Acordo Ortográfico de 1990, 'para' (verbo) não leva mais acento diferencial de 'para' (preposição)." },
  { texto:"'Pôde' (passado) leva acento para diferenciar de 'pode' (presente).", certo:true },
  { texto:"Depois do Acordo Ortográfico, o hiato 'oo' em 'voo' e 'enjoo' não recebe mais acento.", certo:true },
  { texto:"As formas 'lêem', 'crêem', 'dêem' mantiveram o acento depois do Acordo Ortográfico de 1990.", certo:false, explicacao:"Depois do acordo, formas como 'leem', 'creem', 'veem' perderam o acento; já 'dêem' (subjuntivo) mantém por outra regra." },
  { texto:"O 'i' e o 'u' tônicos formando hiato só recebem acento se estiverem sozinhos na sílaba ou seguidos de 's'.", certo:true },
  { texto:"'Feiúra' e 'baiúca' mantêm o acento no 'u' tônico após ditongo, mesmo após o Acordo Ortográfico.", certo:true },
  { texto:"As paroxítonas terminadas em 'ens', como 'jovens' e 'hifens', sempre recebem acento agudo.", certo:false, explicacao:"'Jovens' não é acentuada; apenas 'hífens' recebe acento, pois é exceção herdada da forma singular 'hífen'." },
  { texto:"Prefixos terminados em 'i' e 'r', como em 'semi-' e 'super-', nunca recebem acento próprio quando isolados.", certo:true },
];

// ---------- 11. CORREÇÃO (frases com erro) ----------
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
  paroxitona: "Paroxítonas recebem acento quando terminam em L, N, R, X, PS, Ã(S), ÃO(S), UM/UNS, I(S), US, ditongo.",
  proparoxitona: "Toda proparoxítona é acentuada, sem exceção.",
  hiato: "O i ou u tônico, sozinho na sílaba ou seguido de S, forma hiato e recebe acento — mesmo em palavra paroxítona.",
  monossilabo: "Monossílabos tônicos terminados em A, E, O (podendo ter S) recebem acento agudo.",
  circunflexo_fechado: "Usa-se acento circunflexo para marcar timbre fechado, como em palavras com Ê e Ô tônicos.",
  verbo_3pl: "Formas verbais da 3ª pessoa do plural como 'têm', 'vêm', 'mantêm' recebem acento circunflexo para diferenciar da 3ª pessoa do singular.",
  crase: "O acento grave indica a fusão da preposição 'a' com o artigo feminino 'a(s)' ou com pronomes demonstrativos (aquele, aquela, aquilo).",
  ditongo_aberto: "Ditongos abertos tônicos ÉI, ÓI, ÉU em palavras oxítonas (e alguns casos monossilábicos) recebem acento agudo.",
};

function classeToRule(classe){
  if(!classe) return RULES.paroxitona;
  if(classe.includes("oxítona") && classe.includes("crase")) return RULES.crase;
  if(classe.includes("oxítona")) return RULES.oxitona_a_e_o;
  if(classe.includes("proparoxítona")) return RULES.proparoxitona;
  if(classe.includes("paroxítona")) return RULES.paroxitona;
  if(classe.includes("monossílabo")) return RULES.monossilabo;
  if(classe.includes("verbo")) return RULES.verbo_3pl;
  return RULES.paroxitona;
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

// gera variação errada plausível: remove acento OU desloca o acento pra outra vogal
function fakeVariant(word){
  const stripped = stripAccents(word);
  if(stripped !== word) return stripped;
  return word + "";
}

let POOL = [];

function addQ(q){
  q.id = uid();
  if(!q.difficulty) q.difficulty = "media";
  POOL.push(q);
}

// ---- Geração a partir de AGUDO / CIRCUNFLEXO (grafia correta) ----
function buildGrafiaQuestions(list, categoria){
  list.forEach(([word, dif, classe])=>{
    const wrong = fakeVariant(word);
    const distractor1 = pick(list.filter(w=>w[0]!==word))[0];
    const distractor2 = stripAccents(pick(list.filter(w=>w[0]!==word))[0]);
    const opts = shuffle([word, wrong, stripAccents(distractor1), distractor2]);
    addQ({
      categoria, tipo:"multipla",
      difficulty: dif,
      prompt: `Qual é a grafia correta?`,
      options: opts,
      correct: word,
      explicacao: `A forma correta é "${word}". ${classeToRule(classe)}`,
    });
    if(wrong !== word){
      addQ({
        categoria, tipo:"vf",
        difficulty: dif,
        prompt: `Verdadeiro ou falso: a grafia "${wrong}" está correta.`,
        options: ["Verdadeiro","Falso"],
        correct: "Falso",
        explicacao: `A forma correta é "${word}", não "${wrong}". ${classeToRule(classe)}`,
      });
    }
    if(classe){
      const classesAll = ["oxítona","paroxítona","proparoxítona"];
      const classeBase = classesAll.find(c=>classe.includes(c)) || null;
      if(classeBase){
        addQ({
          categoria, tipo:"multipla",
          difficulty: dif,
          prompt: `Como se classifica a palavra "${word}" quanto à posição da sílaba tônica?`,
          options: shuffle(classesAll),
          correct: classeBase,
          explicacao: `"${word}" é ${classeBase}. ${classeToRule(classe)}`,
        });
      }
    }
  });
}
buildGrafiaQuestions(AGUDO, "Acento Agudo");
buildGrafiaQuestions(CIRCUNFLEXO, "Acento Circunflexo");

// ---- GRAVE / crase ----
GRAVE.forEach(([word, dif])=>{
  const wrongNoAccent = stripAccents(word);
  addQ({
    categoria:"Crase", tipo:"vf",
    difficulty: dif,
    prompt: `Verdadeiro ou falso: em "Fui ${word} escola", o uso do acento grave está correto (supondo fusão de preposição 'a' + artigo/pronome).`,
    options: ["Verdadeiro","Falso"],
    correct: "Verdadeiro",
    explicacao: `"${word}" representa a fusão da preposição "a" com artigo/pronome feminino. ${RULES.crase}`,
  });
  addQ({
    categoria:"Crase", tipo:"multipla",
    difficulty: dif,
    prompt: `Qual opção usa corretamente o acento indicador de crase?`,
    options: shuffle([word, wrongNoAccent, "a "+wrongNoAccent.replace(/^à/,""), word+"s"]),
    correct: word,
    explicacao: RULES.crase,
  });
});

// ---- OXÍTONAS / PAROXÍTONAS / PROPAROXÍTONAS extras ----
function buildClassQuestions(list, classeNome, regra){
  list.forEach(([word, dif])=>{
    addQ({
      categoria:"Classificação Silábica", tipo:"multipla",
      difficulty: dif,
      prompt: `A palavra "${word}" é uma:`,
      options: shuffle(["oxítona","paroxítona","proparoxítona"]),
      correct: classeNome,
      explicacao: `"${word}" é ${classeNome}. ${regra}`,
    });
    addQ({
      categoria:"Classificação Silábica", tipo:"vf",
      difficulty: dif,
      prompt: `Verdadeiro ou falso: a palavra "${word}" recebe acento gráfico.`,
      options:["Verdadeiro","Falso"],
      correct:"Verdadeiro",
      explicacao: regra,
    });
  });
}
buildClassQuestions(OXITONAS, "oxítona", RULES.oxitona_em);
buildClassQuestions(PAROXITONAS, "paroxítona", RULES.paroxitona);
buildClassQuestions(PROPAROXITONAS, "proparoxítona", RULES.proparoxitona);

// ---- HIATO ----
HIATO.forEach(([word, dif])=>{
  addQ({
    categoria:"Hiato", tipo:"multipla",
    difficulty: dif,
    prompt: `Por que a palavra "${word}" recebe acento no i/u tônico?`,
    options: shuffle([
      "Porque forma hiato e o i/u tônico está sozinho na sílaba ou seguido de s",
      "Porque é uma proparoxítona",
      "Porque termina em ditongo aberto",
      "Porque é uma oxítona terminada em a",
    ]),
    correct: "Porque forma hiato e o i/u tônico está sozinho na sílaba ou seguido de s",
    explicacao: `${RULES.hiato}`,
  });
  addQ({
    categoria:"Hiato", tipo:"vf",
    difficulty: dif,
    prompt: `Verdadeiro ou falso: em "${word}", as vogais tônicas fazem parte de um hiato.`,
    options:["Verdadeiro","Falso"],
    correct:"Verdadeiro",
    explicacao: RULES.hiato,
  });
});

// ---- DITONGO ----
DITONGO.forEach(([word, dif])=>{
  addQ({
    categoria:"Ditongo", tipo:"multipla",
    difficulty: dif,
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

// ---- MONOSSÍLABOS ----
MONOSSILABOS_TONICOS.forEach(([word, dif])=>{
  const real = dif === "dificil-erro" ? false : true;
  addQ({
    categoria:"Monossílabos", tipo:"vf",
    difficulty: real? "facil":"dificil",
    prompt: `Verdadeiro ou falso: o monossílabo "${word}" é tônico e deve receber acento agudo.`,
    options:["Verdadeiro","Falso"],
    correct: real ? "Verdadeiro" : "Falso",
    explicacao: real ? RULES.monossilabo : `"Já" é um monossílabo átono/tônico terminado em ditongo decrescente e não segue a regra geral dos monossílabos tônicos em a/e/o — não recebe acento.`,
  });
});

// ---- EXCEÇÕES ----
EXCECOES.forEach((ex)=>{
  addQ({
    categoria:"Exceções e Casos Especiais", tipo:"vf",
    difficulty:"avancada",
    prompt: `Verdadeiro ou falso: ${ex.texto}`,
    options:["Verdadeiro","Falso"],
    correct: ex.certo ? "Verdadeiro" : "Falso",
    explicacao: ex.explicacao || (ex.certo ? "Essa afirmação está de acordo com a norma vigente." : "Essa afirmação contraria a norma vigente."),
  });
});

// ---- CORREÇÃO ----
CORRECAO.forEach(([certa, errada])=>{
  addQ({
    categoria:"Correção de Frases", tipo:"multipla",
    difficulty:"media",
    prompt: "Qual frase está escrita corretamente quanto à acentuação?",
    options: shuffle([certa, errada]),
    correct: certa,
    explicacao: "A acentuação segue as regras de tonicidade das palavras destacadas na frase.",
  });
});

console.log("TOTAL DE PERGUNTAS GERADAS:", POOL.length);
const porCategoria = {};
POOL.forEach(q=>{ porCategoria[q.categoria] = (porCategoria[q.categoria]||0)+1; });
console.log(porCategoria);

module.exports = { POOL };