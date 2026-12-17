// Planos curtos de leitura e palavras de conforto.
// Conteúdo editorial original do aplicativo; os textos bíblicos vêm das
// edições livres já incluídas (Bíblia Livre, ARC 1911 e BPM), offline.

// Capítulos por livro (cânon de 66 livros usado no app), só para montar os planos.
const CHAPTERS = {19:150,20:31,40:28,41:16,42:24,43:21,44:28};

function chaptersOf(bookIds) {
  return bookIds.flatMap(book => Array.from({length: CHAPTERS[book]}, (_, i) => ({book, chapter: i + 1})));
}

function distribute(chapters, days) {
  return Array.from({length: days}, (_, day) =>
    chapters.slice(Math.floor(day * chapters.length / days), Math.floor((day + 1) * chapters.length / days)));
}

export const shortPlans = [
  {
    id: 'jesus-30', image: '/media/illustrations/galileia.webp', imageAlt: 'Barco ao amanhecer no Mar da Galileia',
    title: 'Conhecendo Jesus em 30 dias',
    subtitle: 'Um capítulo por dia: o Evangelho de João e o começo de Atos.',
    days: distribute(chaptersOf([43, 44]).slice(0, 30), 30)
  },
  {
    id: 'evangelhos-45', image: '/media/illustrations/hero.webp', imageAlt: 'Bíblia aberta diante da luz do amanhecer',
    title: 'Os quatro Evangelhos em 45 dias',
    subtitle: 'Mateus, Marcos, Lucas e João, cerca de dois capítulos por dia.',
    days: distribute(chaptersOf([40, 41, 42, 43]), 45)
  },
  {
    id: 'salmos-proverbios-60', image: '/media/illustrations/pastor.webp', imageAlt: 'Pastor guiando ovelhas por vale verdejante',
    title: 'Salmos e Provérbios em 60 dias',
    subtitle: 'Louvor, oração e sabedoria para o dia a dia, cerca de três capítulos por dia.',
    days: distribute(chaptersOf([19, 20]), 60)
  }
];

export const shortPlanById = id => shortPlans.find(p => p.id === id) || shortPlans[0];

// done: mapa { 'planoId:indiceDoDia': true } salvo no aparelho.
export function planProgress(plan, done = {}) {
  const total = plan.days.length;
  const completed = plan.days.filter((_, i) => done[`${plan.id}:${i}`]).length;
  const nextIndex = plan.days.findIndex((_, i) => !done[`${plan.id}:${i}`]);
  return {total, completed, nextIndex, percent: total ? Math.round(completed / total * 100) : 0};
}

// O plano em andamento mais avançado (para o "continuar de onde parou").
export function continuePlan(done = {}) {
  const started = shortPlans
    .map(plan => ({plan, ...planProgress(plan, done)}))
    .filter(x => x.completed > 0 && x.nextIndex >= 0)
    .sort((a, b) => b.completed - a.completed);
  return started[0] || null;
}

export const comfortThemes = [
  {
    id: 'ansiedade', image: '/media/illustrations/pastor.webp', imageAlt: 'Pastor guiando ovelhas com cuidado', label: 'Ansiedade', icon: 'leaf',
    intro: 'Quando a mente não para e o coração aperta, a Palavra lembra quem cuida de você.',
    verses: [[50,4,6],[60,5,7],[19,94,19],[23,41,10]],
    prayer: 'Senhor, entrego a Ti o que está pesando na minha mente. Guarda meu coração e meus pensamentos em Cristo Jesus.'
  },
  {
    id: 'cansaco', image: '/media/illustrations/galileia.webp', imageAlt: 'Águas calmas ao amanhecer para descansar', label: 'Cansaço', icon: 'sun',
    intro: 'Para os dias longos de trabalho e o corpo pedindo descanso.',
    verses: [[40,11,28],[23,40,31],[19,23,2],[2,33,14]],
    prayer: 'Pai, renova minhas forças hoje. Dá-me descanso de verdade e ânimo para continuar.'
  },
  {
    id: 'familia', image: '/media/illustrations/casa.webp', imageAlt: 'Casa acolhedora ao entardecer', label: 'Família', icon: 'home',
    intro: 'Palavras para guardar a casa, os filhos e quem você ama.',
    verses: [[6,24,15],[19,127,1],[20,22,6],[62,4,7]],
    prayer: 'Senhor, guarda minha casa e minha família. Que a Tua paz reine entre nós todos os dias.'
  },
  {
    id: 'trabalho', image: '/media/illustrations/hero.webp', imageAlt: 'Luz do amanhecer sobre o caminho', label: 'Trabalho', icon: 'feather',
    intro: 'Para fazer o trabalho com honestidade, força e propósito.',
    verses: [[51,3,23],[19,90,17],[20,16,3],[21,9,10]],
    prayer: 'Deus, abençoa o trabalho das minhas mãos. Ajuda-me a fazer tudo com excelência, como para Ti.'
  },
  {
    id: 'fe', image: '/media/illustrations/pastor.webp', imageAlt: 'Vale verdejante sob luz dourada', label: 'Fé e força', icon: 'spark',
    intro: 'Para seguir firme quando o caminho parece difícil.',
    verses: [[6,1,9],[50,4,13],[45,8,28],[19,46,1]],
    prayer: 'Senhor, fortalece minha fé. Lembra-me de que Tu estás comigo em cada passo.'
  }
];

export const comfortThemeById = id => comfortThemes.find(t => t.id === id) || comfortThemes[0];

// Versículo do dia: gira por uma lista fixa conforme a data (America/Bahia no app).
const DAILY_VERSES = [
  [19,23,1],[43,1,5],[20,3,5],[19,119,105],[50,4,6],[40,6,33],[45,12,2],
  [19,46,1],[23,41,10],[50,4,13],[19,37,5],[25,3,22],[19,118,24],[62,4,19],
  [19,34,8],[40,11,28],[45,8,28],[19,90,17],[6,1,9],[19,121,2],[58,11,1],
  [19,27,1],[23,40,31],[19,42,11],[51,3,23],[19,103,2],[62,5,14],[19,145,18],
  [43,14,27],[19,51,10],[20,16,3]
];

export function verseOfDay(dateString) {
  const seed = Array.from(String(dateString)).reduce((n, x) => n + x.charCodeAt(0), 0);
  const [book, chapter, verse] = DAILY_VERSES[seed % DAILY_VERSES.length];
  return {book, chapter, verse};
}

export function whatsappShareURL(text) {
  return 'https://wa.me/?text=' + encodeURIComponent(text);
}

// --- Incentivo à leitura e estudo para compartilhar ---

const REFLECTIONS = [
  'O que este texto mostra sobre o caráter de Deus?',
  'Que promessa ou ensino daqui você guarda para hoje?',
  'Como esta leitura muda uma atitude sua nesta semana?',
  'Por quem você pode orar a partir do que leu?',
  'Que versículo da leitura de hoje você quer memorizar?'
];

export function reflectionForDay(dayIndex) {
  return REFLECTIONS[Math.abs(dayIndex) % REFLECTIONS.length];
}

export function buildStudyShareText({planTitle, dayNumber, totalDays, readings, verseText, verseRef, reflection}) {
  const lines = [
    `📖 Estudo do dia — Homem Forjado`,
    `${planTitle} · Dia ${dayNumber} de ${totalDays}`,
    ``,
    `Leitura de hoje: ${readings.join(', ')}`
  ];
  if (verseText && verseRef) lines.push(``, `“${verseText}”`, `— ${verseRef} (BLIVRE 2018)`);
  if (reflection) lines.push(``, `Para refletir: ${reflection}`);
  lines.push(``, `Vamos ler juntos? Abra o plano e continue de onde parou:`, `https://homem-forjado.vercel.app/#planos`);
  return lines.join('\n');
}

// dates: lista de 'YYYY-MM-DD' com leitura concluída; today no mesmo formato.
export function readingStreak(dates, today) {
  const set = new Set(dates);
  const cursor = new Date(today + 'T12:00:00Z');
  if (!set.has(today)) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (set.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function completionsThisWeek(dates, today) {
  const base = new Date(today + 'T12:00:00Z');
  const monday = new Date(base);
  monday.setUTCDate(base.getUTCDate() - ((base.getUTCDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  const from = monday.toISOString().slice(0, 10), to = sunday.toISOString().slice(0, 10);
  return new Set(dates.filter(d => d >= from && d <= to)).size;
}

const ENCOURAGEMENTS = [
  'Muito bem! Um dia de cada vez, a Palavra vai forjando o coração.',
  'Constância vence pressa. Continue amanhã, no mesmo ritmo.',
  'Você guardou tempo para Deus hoje. Isso faz diferença.',
  'Pequenos passos diários constroem uma fé firme. Parabéns!',
  'Leitura feita! Compartilhe o estudo e incentive alguém também.'
];

export function encouragementFor(completedCount) {
  return ENCOURAGEMENTS[Math.abs(completedCount) % ENCOURAGEMENTS.length];
}
