import './style.css';

type TopicId = 'ohm' | 'series' | 'parallel' | 'kirchhoff';
type ScreenId = 'welcome' | 'guided' | 'sandbox' | 'summary';
type GuidedPhase = 'study' | 'exploration' | 'practice';
type Tool = 'select' | 'wire' | 'battery' | 'resistor' | 'switch' | 'eraser';
type ComponentType = 'battery' | 'resistor' | 'switch';
type Side = 'a' | 'b';
type Point = { x: number; y: number };
type Component = {
  id: string;
  type: ComponentType;
  x: number;
  y: number;
  orientation: 'h' | 'v';
  value: number;
  closed?: boolean;
};
type Wire = { id: string; from: string; to: string; points: Point[] };
type Junction = { id: string; x: number; y: number };
type WireDraft = { from: string; points: Point[]; cursor: Point; pointerId: number | null; moved: boolean };
type ComponentDrag = { id: string; pointerId: number; offsetX: number; offsetY: number };
type ComponentRotation = { id: string; pointerId: number; start: Point; rotated: boolean };
type Reading = { voltage: number; current: number };
type Analysis = {
  error?: string;
  readings: Map<string, Reading>;
  batteryCurrents: Map<string, number>;
  poweredResistors: Set<string>;
  hasBattery: boolean;
};
type Question = {
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};
type Lesson = {
  id: TopicId;
  title: string;
  shortTitle: string;
  progressTitle: string;
  content: string;
  points: string[];
  formula: string;
  questions: Question[];
};
type LessonSlide = { title: string; body: string; points: string[]; formula?: string };
type MissionStep = { title: string; detail: string; complete: boolean };

const GRID = 48;
const WIDTH = 768;
const HEIGHT = 432;
const QUESTIONS_PER_MODULE = 5;
const lessons: Lesson[] = [
  {
    id: 'ohm',
    title: 'Tensão, corrente e resistência',
    shortTitle: 'Lei de Ohm',
    progressTitle: 'Lei de Ohm',
    content: 'A tensão é a diferença de potencial que impulsiona as cargas; a corrente descreve o fluxo de cargas; e a resistência se opõe a esse fluxo. Em um resistor ideal, essas grandezas se relacionam pela Lei de Ohm.',
    points: ['Com a resistência fixa, aumentar a tensão aumenta a corrente.', 'Com a tensão fixa, aumentar a resistência diminui a corrente.'],
    formula: 'V = R · I',
    questions: [
      { prompt: 'Monte uma fonte de 9 V com um resistor de 3 kΩ. Qual corrente você espera medir?', options: ['1 mA', '3 mA', '9 mA', '27 mA'], answer: 1, explanation: 'Pela Lei de Ohm, I = V ÷ R = 9 V ÷ 3.000 Ω = 0,003 A, ou 3 mA.' },
      { prompt: 'Com 12 V aplicados a um resistor de 2 kΩ, qual corrente atravessa o componente?', options: ['2 mA', '4 mA', '6 mA', '24 mA'], answer: 2, explanation: 'I = 12 V ÷ 2.000 Ω = 0,006 A. Mantendo R fixa, duplicar a tensão de 6 V para 12 V duplica a corrente.' },
      { prompt: 'Troque o resistor por um de 500 Ω e mantenha a fonte em 6 V. Qual corrente aparece?', options: ['0,5 mA', '3 mA', '12 mA', '30 mA'], answer: 2, explanation: 'I = 6 V ÷ 500 Ω = 0,012 A, ou 12 mA. Converter unidades ajuda: 500 Ω é metade de 1 kΩ.' },
      { prompt: 'Uma fonte de 15 V alimenta um resistor de 3 kΩ. Qual valor de corrente deve aparecer no painel?', options: ['0,2 mA', '2 mA', '5 mA', '45 mA'], answer: 2, explanation: 'I = V ÷ R = 15 ÷ 3.000 A = 0,005 A, equivalente a 5 mA.' },
      { prompt: 'Com a fonte em 12 V, aumente a resistência de 2 kΩ para 4 kΩ. Qual será a nova corrente?', options: ['1,5 mA', '3 mA', '6 mA', '48 mA'], answer: 1, explanation: 'Ao dobrar R mantendo V constante, I cai pela metade: 12 V ÷ 4.000 Ω = 3 mA.' },
    ],
  },
  {
    id: 'series',
    title: 'Resistores em série',
    shortTitle: 'Série',
    progressTitle: 'Associação em Série',
    content: 'Resistores em série formam um único caminho para a corrente: a mesma corrente atravessa todos eles. A tensão da fonte se distribui entre os componentes e a resistência equivalente é a soma das resistências.',
    points: ['A corrente é a mesma em cada resistor.', 'As quedas de tensão somadas correspondem à tensão da fonte.'],
    formula: 'Rₑq = R₁ + R₂ + …',
    questions: [
      { prompt: 'Associe em série resistores de 470 Ω e 1,5 kΩ. Qual é a resistência equivalente?', options: ['1,03 kΩ', '1,5 kΩ', '1,97 kΩ', '2,47 kΩ'], answer: 2, explanation: 'Em série, as resistências se somam: 470 Ω + 1.500 Ω = 1.970 Ω, isto é, 1,97 kΩ.' },
      { prompt: 'Uma fonte de 6 V alimenta resistores de 1 kΩ e 2 kΩ em série. Qual corrente passa pelos dois?', options: ['1 mA', '2 mA', '3 mA', '6 mA'], answer: 1, explanation: 'Rₑq = 1 kΩ + 2 kΩ = 3 kΩ. A corrente é 6 V ÷ 3.000 Ω = 2 mA e tem o mesmo valor em ambos.' },
      { prompt: 'Ligue 1 kΩ e 2 kΩ em série a uma fonte de 9 V. Quais quedas de tensão aparecem, nessa ordem?', options: ['3 V e 6 V', '4,5 V e 4,5 V', '6 V e 3 V', '9 V e 9 V'], answer: 0, explanation: 'A corrente é 9 V ÷ 3 kΩ = 3 mA. As quedas são 3 mA × 1 kΩ = 3 V e 3 mA × 2 kΩ = 6 V; juntas somam os 9 V da fonte.' },
      { prompt: 'Com 12 V e resistores de 2 kΩ e 4 kΩ em série, qual tensão mede-se no resistor de 4 kΩ?', options: ['2 V', '4 V', '8 V', '12 V'], answer: 2, explanation: 'A corrente comum é 12 V ÷ 6 kΩ = 2 mA. No resistor de 4 kΩ, V = I·R = 2 mA × 4 kΩ = 8 V.' },
      { prompt: 'Insira uma chave em série com resistores e uma fonte. O que acontece com a corrente quando a chave é aberta?', options: ['Dobra', 'Permanece igual', 'Cai a zero', 'A tensão da fonte vira zero'], answer: 2, explanation: 'A chave aberta interrompe o único caminho do circuito em série. Sem malha fechada não há corrente; ao fechá-la, o fluxo volta.' },
    ],
  },
  {
    id: 'parallel',
    title: 'Resistores em paralelo',
    shortTitle: 'Paralelo',
    progressTitle: 'Associação em Paralelo',
    content: 'Em paralelo, os componentes ligam os mesmos dois nós. Cada ramo recebe a mesma tensão, enquanto a corrente total se divide entre os caminhos disponíveis.',
    points: ['A tensão é igual em todos os ramos.', 'A corrente total é a soma das correntes dos ramos.'],
    formula: '1/Rₑq = 1/R₁ + 1/R₂ + …',
    questions: [
      { prompt: 'Monte dois resistores de 2 kΩ em ramos paralelos. Qual resistência equivalente o conjunto apresenta?', options: ['1 kΩ', '2 kΩ', '4 kΩ', '0,5 kΩ'], answer: 0, explanation: 'Dois resistores iguais em paralelo dividem a resistência por dois: 2 kΩ ÷ 2 = 1 kΩ.' },
      { prompt: 'Com uma fonte de 6 V, conecte ramos de 1 kΩ e 2 kΩ em paralelo. Quais correntes passam nos ramos e qual é a total?', options: ['6 mA e 3 mA; total 9 mA', '3 mA e 6 mA; total 9 mA', '6 mA e 6 mA; total 12 mA', '9 mA e 3 mA; total 6 mA'], answer: 0, explanation: 'Cada ramo recebe 6 V: I₁ = 6/1.000 = 6 mA e I₂ = 6/2.000 = 3 mA. No nó, a corrente total é 6 + 3 = 9 mA.' },
      { prompt: 'Use 12 V em dois ramos de 3 kΩ e 6 kΩ. Qual corrente mede-se no ramo de 6 kΩ?', options: ['1 mA', '2 mA', '4 mA', '6 mA'], answer: 1, explanation: 'A tensão no ramo paralelo é a tensão da fonte. Logo, I = 12 V ÷ 6.000 Ω = 2 mA.' },
      { prompt: 'Ligue em paralelo resistores de 1 kΩ, 2 kΩ e 2 kΩ. Qual é a resistência equivalente?', options: ['5 kΩ', '1 kΩ', '0,5 kΩ', '2 kΩ'], answer: 2, explanation: '1/Rₑq = 1/1.000 + 1/2.000 + 1/2.000 = 1/500. Portanto, Rₑq = 500 Ω = 0,5 kΩ.' },
      { prompt: 'Em uma fonte de 12 V, há ramos de 3 kΩ e 6 kΩ. Abra a chave apenas no ramo de 6 kΩ. O que ocorre?', options: ['A corrente no ramo de 3 kΩ cai pela metade', 'O ramo de 3 kΩ continua com 4 mA e a corrente total passa a 4 mA', 'A tensão da fonte dobra', 'A corrente total continua 6 mA'], answer: 1, explanation: 'A tensão no ramo de 3 kΩ permanece 12 V, então sua corrente segue 12/3.000 = 4 mA. Abrir o outro ramo remove seus 2 mA da corrente total.' },
    ],
  },
  {
    id: 'kirchhoff',
    title: 'Leis de Kirchhoff',
    shortTitle: 'Kirchhoff',
    progressTitle: 'Leis de Kirchhoff',
    content: 'As leis de Kirchhoff ajudam a analisar redes com vários caminhos. Em um nó, a carga se conserva: toda corrente que entra precisa sair. Em uma volta completa pelo circuito, as elevações e quedas de tensão se compensam.',
    points: ['LKC: soma das correntes que entram = soma das correntes que saem.', 'LKT: soma algébrica das tensões em uma malha fechada = 0.'],
    formula: 'LKC: ΣI = 0  ·  LKT: ΣV = 0',
    questions: [
      { prompt: 'No nó de dois ramos paralelos, meça 2 mA e 1 mA chegando ao nó. Qual corrente total deve sair dele?', options: ['1 mA', '2 mA', '3 mA', '0 mA'], answer: 2, explanation: 'A Lei dos Nós de Kirchhoff expressa a conservação da carga: a soma das correntes que entram é igual à soma das que saem. Portanto, 2 + 1 = 3 mA.' },
      { prompt: 'Em um nó entram 5,5 mA. Dois ramos de saída conduzem 2 mA e 1,5 mA. Qual corrente falta no terceiro ramo?', options: ['1 mA', '2 mA', '3,5 mA', '5,5 mA'], answer: 1, explanation: 'Pela LKC, 5,5 mA = 2 mA + 1,5 mA + I₃. Assim, I₃ = 2 mA.' },
      { prompt: 'Monte uma malha com fonte de 12 V e resistores de 2 kΩ e 4 kΩ em série. Qual queda de tensão aparece no resistor de 4 kΩ?', options: ['2 V', '4 V', '8 V', '12 V'], answer: 2, explanation: 'A corrente da malha é 12 V ÷ 6 kΩ = 2 mA. A queda no resistor de 4 kΩ é 8 V; as quedas de 4 V e 8 V somam a elevação de 12 V, verificando a LKT.' },
      { prompt: 'Uma fonte de 12 V alimenta ramos paralelos de 3 kΩ e 6 kΩ. Qual igualdade descreve corretamente as correntes no nó?', options: ['6 mA = 4 mA + 2 mA', '4 mA = 6 mA + 2 mA', '2 mA = 4 mA + 6 mA', '12 mA = 4 mA'], answer: 0, explanation: 'Os ramos conduzem 12/3.000 = 4 mA e 12/6.000 = 2 mA. A fonte fornece 6 mA; 6 = 4 + 2 mA confirma a LKC.' },
      { prompt: 'Em uma malha paralela com fonte de 9 V e resistores de 1,5 kΩ e 3 kΩ, quais correntes e quedas de tensão confirmam LKC e LKT?', options: ['3 mA e 6 mA; quedas de 9 V e 9 V', '6 mA e 3 mA; cada ramo tem queda de 9 V', '6 mA e 3 mA; as quedas somam 18 V em cada ramo', '9 mA e 3 mA; cada ramo tem queda de 3 V'], answer: 1, explanation: 'As correntes são 9/1.500 = 6 mA e 9/3.000 = 3 mA; totalizam 9 mA no nó (LKC). Cada ramo está ligado aos mesmos nós da fonte, então sua queda é 9 V e a soma algébrica da malha é zero (LKT).' },
    ],
  },
];

const lessonSlides: Record<TopicId, LessonSlide[]> = {
  ohm: [
    { title: 'O que faz as cargas se moverem?', body: 'A tensão é a diferença de potencial que fornece energia às cargas; a corrente é o fluxo ordenado delas. Pense na tensão como a pressão que impulsiona água por um tubo e na corrente como a quantidade de água que passa por segundo.', points: ['A resistência limita esse fluxo, como um estreitamento no caminho.', 'Em um resistor, mais tensão tende a produzir mais corrente.'] },
    { title: 'Diagrama: uma malha simples', body: 'A corrente convencional sai do polo positivo, atravessa o resistor e retorna ao polo negativo da fonte.', points: ['A fonte estabelece a tensão V.', 'O resistor transforma energia elétrica em outras formas.'] },
    { title: 'Relação matemática e unidades', body: 'A Lei de Ohm relaciona as três grandezas para um resistor ôhmico.', points: ['V é tensão em volts (V); I é corrente em ampères (A) ou miliampères (mA).', 'R é resistência em ohms (Ω) ou quilohms (kΩ); 1 kΩ = 1.000 Ω.'], formula: 'V = R · I  ·  I = V/R' },
    { title: 'Exemplo resolvido: corrente', body: 'Uma fonte de 9 V alimenta um resistor de 3 kΩ. Qual corrente passa pelo resistor?', points: ['1. Converta: 3 kΩ = 3.000 Ω.', '2. Use I = V/R: 9/3.000 = 0,003 A.', '3. Converta: 0,003 A = 3 mA.'] },
  ],
  series: [
    { title: 'Um único caminho', body: 'Em série, os componentes ficam um após o outro, como pessoas passando por uma única catraca: a mesma quantidade de carga por segundo atravessa cada resistor.', points: ['Se um componente abrir o caminho, a corrente de toda a malha para.', 'A tensão da fonte se reparte entre os resistores.'] },
    { title: 'Diagrama: corrente comum, tensões divididas', body: 'A corrente I é igual nos dois resistores; as quedas V₁ e V₂ somam a tensão da fonte.', points: ['A queda de tensão em cada resistor depende de sua resistência.', 'A soma das quedas fecha o balanço da malha.'] },
    { title: 'Resistência equivalente e divisão', body: 'Uma associação em série pode ser substituída por um único resistor equivalente.', points: ['A corrente é comum: I₁ = I₂ = I.', 'A tensão divide-se proporcionalmente às resistências.', 'Unidades: V em volts, I em A ou mA, R em Ω ou kΩ.'], formula: 'Rₑq = R₁ + R₂  ·  Vfonte = V₁ + V₂' },
    { title: 'Exemplo resolvido: divisor de tensão', body: 'Uma fonte de 9 V alimenta resistores de 1 kΩ e 2 kΩ em série. Determine as quedas.', points: ['1. Rₑq = 1 + 2 = 3 kΩ.', '2. I = 9 V / 3 kΩ = 3 mA, igual nos dois resistores.', '3. V₁ = 3 V e V₂ = 6 V; a soma é 9 V.'] },
  ],
  parallel: [
    { title: 'Vários caminhos entre os mesmos pontos', body: 'Em paralelo, a corrente encontra caminhos alternativos, como uma estrada que se divide em faixas. Cada ramo começa e termina nos mesmos dois nós.', points: ['Cada ramo recebe a mesma diferença de potencial.', 'A corrente total se divide entre os ramos.'] },
    { title: 'Diagrama: tensão comum, correntes divididas', body: 'Os dois ramos estão conectados aos mesmos nós. A tensão em cada resistor é igual à tensão da fonte.', points: ['A corrente total I divide-se em I₁ e I₂.', 'O ramo de menor resistência conduz maior corrente.'] },
    { title: 'Equivalente e conservação no nó', body: 'A resistência equivalente em paralelo é menor que a menor resistência individual.', points: ['A tensão é comum: V₁ = V₂ = Vfonte.', 'A corrente total é a soma: Itotal = I₁ + I₂.', 'Use ohms (Ω), quilohms (kΩ), ampères (A) ou miliampères (mA).'], formula: '1/Rₑq = 1/R₁ + 1/R₂  ·  I = V/R' },
    { title: 'Exemplo resolvido: divisão de corrente', body: 'Uma fonte de 6 V alimenta ramos de 1 kΩ e 2 kΩ em paralelo. Determine as correntes.', points: ['1. Cada ramo recebe 6 V.', '2. I₁ = 6 V / 1 kΩ = 6 mA; I₂ = 6 V / 2 kΩ = 3 mA.', '3. A fonte fornece 9 mA: 6 + 3 = 9 mA.'] },
  ],
  kirchhoff: [
    { title: 'Conservação em redes', body: 'As leis de Kirchhoff ajudam a entender redes com vários ramos. A carga não desaparece nos encontros dos fios, assim como a energia não ganha nem perde saldo ao completar uma volta.', points: ['Lei dos Nós (LKC): corrente que entra = corrente que sai.', 'Lei das Malhas (LKT): soma algébrica das tensões em uma volta fechada = 0.'] },
    { title: 'Diagrama: nó e malha', body: 'No nó, a corrente que chega se reparte. Na malha, a elevação da fonte equilibra as quedas nos componentes.', points: ['No nó: I = I₁ + I₂.', 'Na malha: Vfonte − V₁ − V₂ = 0.'] },
    { title: 'Equações e sinais', body: 'Escolha sentidos de referência para as correntes e percorra cada malha sempre no sentido definido.', points: ['LKC: some correntes que entram e saem com sinais opostos.', 'LKT: ao atravessar uma fonte ou resistor, registre elevação ou queda.', 'Use V, A, Ω; 1 mA = 0,001 A e 1 kΩ = 1.000 Ω.'], formula: 'LKC: ΣI = 0  ·  LKT: ΣV = 0' },
    { title: 'Exemplo resolvido: duas leis', body: 'Uma fonte de 12 V alimenta dois resistores em série: 2 kΩ e 4 kΩ.', points: ['1. Rₑq = 6 kΩ e I = 12/6 kΩ = 2 mA.', '2. As quedas são 4 V e 8 V: LKT, 12 − 4 − 8 = 0.', '3. Em um nó do caminho único, entram e saem 2 mA: LKC.'] },
  ],
};

const state: {
  screen: ScreenId;
  guidedPhase: GuidedPhase;
  lesson: TopicId;
  questionIndex: Record<TopicId, number>;
  slideIndex: Record<TopicId, number>;
  answeredQuestions: Record<TopicId, Set<number>>;
  correctQuestions: Record<TopicId, Set<number>>;
  tool: Tool;
  components: Component[];
  wires: Wire[];
  junctions: Junction[];
  wireDraft: WireDraft | null;
  selectedId: string | null;
  selectedWireId: string | null;
  pendingTerminal: string | null;
  message: string;
  selectedOption: number;
  checked: boolean;
  nextId: number;
  dragging: ComponentDrag | null;
  rotating: ComponentRotation | null;
  suppressCanvasClick: boolean;
} = {
  screen: 'welcome',
  guidedPhase: 'study',
  lesson: 'ohm',
  questionIndex: { ohm: 0, series: 0, parallel: 0, kirchhoff: 0 },
  slideIndex: { ohm: 0, series: 0, parallel: 0, kirchhoff: 0 },
  answeredQuestions: { ohm: new Set(), series: new Set(), parallel: new Set(), kirchhoff: new Set() },
  correctQuestions: { ohm: new Set(), series: new Set(), parallel: new Set(), kirchhoff: new Set() },
  tool: 'select',
  components: [],
  wires: [],
  junctions: [],
  wireDraft: null,
  selectedId: null,
  selectedWireId: null,
  pendingTerminal: null,
  message: 'Escolha um componente para posicioná-lo ou selecione uma conexão para montar o circuito.',
  selectedOption: -1,
  checked: false,
  nextId: 1,
  dragging: null,
  rotating: null,
  suppressCanvasClick: false,
};

class DisjointSet {
  private readonly parent = new Map<string, string>();

  add(value: string): void {
    if (!this.parent.has(value)) this.parent.set(value, value);
  }

  find(value: string): string {
    this.add(value);
    const parent = this.parent.get(value);
    if (parent === value || parent === undefined) return value;
    const root = this.find(parent);
    this.parent.set(value, root);
    return root;
  }

  union(left: string, right: string): void {
    const a = this.find(left);
    const b = this.find(right);
    if (a !== b) this.parent.set(b, a);
  }
}

function currentLesson(): Lesson {
  return lessons.find((lesson) => lesson.id === state.lesson) ?? lessons[0];
}

function currentQuestion(): Question {
  const lesson = currentLesson();
  return lesson.questions[state.questionIndex[lesson.id]] ?? lesson.questions[0];
}

function isModuleComplete(topicId: TopicId): boolean {
  return state.answeredQuestions[topicId].size === QUESTIONS_PER_MODULE;
}

function isModuleUnlocked(topicId: TopicId): boolean {
  const index = lessons.findIndex((lesson) => lesson.id === topicId);
  return index === 0 || lessons.slice(0, index).every((lesson) => isModuleComplete(lesson.id));
}

function correctAnswerCount(): number {
  return lessons.reduce((total, lesson) => total + state.correctQuestions[lesson.id].size, 0);
}

function terminalId(componentId: string, side: Side): string {
  return `${componentId}:${side}`;
}

function terminalPoint(component: Component, side: Side): Point {
  const direction = side === 'a' ? -1 : 1;
  return component.orientation === 'h'
    ? { x: component.x + direction * GRID / 2, y: component.y }
    : { x: component.x, y: component.y + direction * GRID / 2 };
}

function endpointPoint(endpoint: string): Point | null {
  const junction = state.junctions.find((item) => item.id === endpoint);
  if (junction) return { x: junction.x, y: junction.y };
  const [componentId, side] = endpoint.split(':') as [string, Side];
  const component = state.components.find((item) => item.id === componentId);
  return component && (side === 'a' || side === 'b') ? terminalPoint(component, side) : null;
}

function orthogonalRoute(from: Point, to: Point, waypoints: Point[] = []): Point[] {
  const anchors = [from, ...waypoints, to];
  const route: Point[] = [from];
  for (let index = 1; index < anchors.length; index++) {
    const previous = anchors[index - 1];
    const next = anchors[index];
    if (previous.x !== next.x && previous.y !== next.y) route.push({ x: next.x, y: previous.y });
    route.push(next);
  }
  return route.filter((point, index) => index === 0 || point.x !== route[index - 1].x || point.y !== route[index - 1].y);
}

function pointsPath(points: Point[]): string {
  return points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
}

function terminalNet(sets: DisjointSet, componentId: string, side: Side): string {
  return sets.find(terminalId(componentId, side));
}

function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: decimals }).format(value);
}

function formatResistance(value: number): string {
  return value >= 1000 ? `${formatNumber(value / 1000)} kΩ` : `${formatNumber(value)} Ω`;
}

function formatCurrent(value: number): string {
  return `${formatNumber(value * 1000)} mA`;
}

function componentName(component: Component): string {
  const peers = state.components.filter((item) => item.type === component.type);
  return `${component.type === 'battery' ? 'B' : component.type === 'resistor' ? 'R' : 'S'}${peers.indexOf(component) + 1}`;
}

function addComponent(type: ComponentType, point: Point): void {
  const component: Component = {
    id: `component-${state.nextId++}`,
    type,
    x: snap(point.x),
    y: snap(point.y),
    orientation: type === 'battery' ? 'v' : 'h',
    value: type === 'battery' ? 6 : 1000,
    closed: type === 'switch' ? true : undefined,
  };
  component.x = Math.min(WIDTH - GRID, Math.max(GRID, component.x));
  component.y = Math.min(HEIGHT - GRID, Math.max(GRID, component.y));
  state.components.push(component);
  state.selectedId = component.id;
  state.selectedWireId = null;
  state.message = `${componentName(component)} adicionado. Arraste para mover; use os terminais para conectar fios.`;
  renderInspector();
  renderCanvasContents();
  renderAnalysis();
}

function snap(value: number): number {
  return Math.round((value + 1e-6) / GRID) * GRID;
}

function getAnalysis(): Analysis {
  const sets = new DisjointSet();
  for (const component of state.components) {
    sets.add(terminalId(component.id, 'a'));
    sets.add(terminalId(component.id, 'b'));
  }
  for (const junction of state.junctions) sets.add(junction.id);
  for (const wire of state.wires) sets.union(wire.from, wire.to);
  for (const component of state.components) {
    if (component.type === 'switch' && component.closed) {
      sets.union(terminalId(component.id, 'a'), terminalId(component.id, 'b'));
    }
  }

  const resistors = state.components.filter((item) => item.type === 'resistor');
  const batteries = state.components.filter((item) => item.type === 'battery');
  const activeEdges = [...resistors, ...batteries].map((component) => ({
    component,
    a: terminalNet(sets, component.id, 'a'),
    b: terminalNet(sets, component.id, 'b'),
  }));
  const adjacency = new Map<string, Set<string>>();
  const addAdjacent = (a: string, b: string): void => {
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    if (!adjacency.has(b)) adjacency.set(b, new Set());
    adjacency.get(a)?.add(b);
    adjacency.get(b)?.add(a);
  };
  for (const edge of activeEdges) addAdjacent(edge.a, edge.b);

  const networks: Set<string>[] = [];
  const visited = new Set<string>();
  for (const node of adjacency.keys()) {
    if (visited.has(node)) continue;
    const network = new Set<string>();
    const queue = [node];
    visited.add(node);
    while (queue.length) {
      const current = queue.pop();
      if (!current) continue;
      network.add(current);
      for (const neighbour of adjacency.get(current) ?? []) {
        if (!visited.has(neighbour)) {
          visited.add(neighbour);
          queue.push(neighbour);
        }
      }
    }
    networks.push(network);
  }

  const readings = new Map<string, Reading>();
  const batteryCurrents = new Map<string, number>();
  const poweredResistors = new Set<string>();
  for (const network of networks) {
    const sources = activeEdges.filter((edge) => edge.component.type === 'battery' && network.has(edge.a) && network.has(edge.b));
    if (!sources.length) continue;
    if (sources.some((source) => source.a === source.b)) {
      return { error: 'Curto-circuito na fonte: os terminais positivo e negativo estão ligados pelo mesmo fio.', readings, batteryCurrents, poweredResistors, hasBattery: batteries.length > 0 };
    }
    const networkResistors = activeEdges.filter((edge) => edge.component.type === 'resistor' && network.has(edge.a) && network.has(edge.b));
    const ground = sources[0].b;
    const nodes = [...network].filter((node) => node !== ground);
    const nodeIndex = new Map(nodes.map((node, index) => [node, index]));
    const sourceOffset = nodes.length;
    const size = nodes.length + sources.length;
    const matrix = Array.from({ length: size }, () => Array<number>(size).fill(0));
    const vector = Array<number>(size).fill(0);
    const stamp = (row: string, column: string, amount: number): void => {
      const rowIndex = nodeIndex.get(row);
      const columnIndex = nodeIndex.get(column);
      if (rowIndex !== undefined && columnIndex !== undefined) matrix[rowIndex][columnIndex] += amount;
    };

    for (const edge of networkResistors) {
      if (edge.a === edge.b) continue;
      const conductance = 1 / edge.component.value;
      stamp(edge.a, edge.a, conductance);
      stamp(edge.b, edge.b, conductance);
      stamp(edge.a, edge.b, -conductance);
      stamp(edge.b, edge.a, -conductance);
    }
    sources.forEach((source, sourceIndex) => {
      const branch = sourceOffset + sourceIndex;
      const aIndex = nodeIndex.get(source.a);
      const bIndex = nodeIndex.get(source.b);
      if (aIndex !== undefined) {
        matrix[aIndex][branch] += 1;
        matrix[branch][aIndex] += 1;
      }
      if (bIndex !== undefined) {
        matrix[bIndex][branch] -= 1;
        matrix[branch][bIndex] -= 1;
      }
      vector[branch] = source.component.value;
    });

    const solution = solveLinearSystem(matrix, vector);
    if (!solution) {
      return {
        error: 'Não foi possível resolver este circuito. Confira se a malha está fechada e se não há fontes ideais incompatíveis.',
        readings,
        batteryCurrents,
        poweredResistors,
        hasBattery: batteries.length > 0,
      };
    }
    const voltageAt = (node: string): number => node === ground ? 0 : solution[nodeIndex.get(node) ?? 0];
    for (const edge of networkResistors) {
      const voltage = voltageAt(edge.a) - voltageAt(edge.b);
      readings.set(edge.component.id, { voltage, current: voltage / edge.component.value });
      poweredResistors.add(edge.component.id);
    }
    sources.forEach((source, sourceIndex) => {
      batteryCurrents.set(source.component.id, solution[sourceOffset + sourceIndex]);
    });
  }

  return { readings, batteryCurrents, poweredResistors, hasBattery: batteries.length > 0 };
}

function solveLinearSystem(matrix: number[][], vector: number[]): number[] | null {
  const size = vector.length;
  if (size === 0) return [];
  const a = matrix.map((row) => [...row]);
  const b = [...vector];
  for (let column = 0; column < size; column++) {
    let pivot = column;
    for (let row = column + 1; row < size; row++) {
      if (Math.abs(a[row][column]) > Math.abs(a[pivot][column])) pivot = row;
    }
    if (Math.abs(a[pivot][column]) < 1e-12) return null;
    [a[column], a[pivot]] = [a[pivot], a[column]];
    [b[column], b[pivot]] = [b[pivot], b[column]];
    for (let row = column + 1; row < size; row++) {
      const factor = a[row][column] / a[column][column];
      for (let next = column; next < size; next++) a[row][next] -= factor * a[column][next];
      b[row] -= factor * b[column];
    }
  }
  const solution = Array<number>(size).fill(0);
  for (let row = size - 1; row >= 0; row--) {
    let value = b[row];
    for (let column = row + 1; column < size; column++) value -= a[row][column] * solution[column];
    solution[row] = value / a[row][row];
  }
  return solution.every(Number.isFinite) ? solution : null;
}

function makeWirePath(from: Point, to: Point, waypoints: Point[] = []): string {
  return pointsPath(orthogonalRoute(from, to, waypoints));
}

function componentMarkup(component: Component, analysis: Analysis): string {
  const name = componentName(component);
  const label = component.type === 'battery'
    ? `${name} · ${formatNumber(component.value)} V`
    : component.type === 'resistor'
      ? `${name} · ${formatResistance(component.value)}`
      : `${name} · ${component.closed ? 'fechada' : 'aberta'}`;
  const reading = analysis.readings.get(component.id);
  const measured = component.type === 'resistor' && reading
    ? `I ${formatCurrent(Math.abs(reading.current))}`
    : '';
  const selectedClass = state.selectedId === component.id ? ' selected' : '';
  const directionClass = component.orientation === 'v' ? 'vertical' : 'horizontal';
  let symbol = '';
  if (component.type === 'resistor') {
    symbol = component.orientation === 'h'
      ? `<path class="component-symbol resistor-symbol" d="M -24 0 H -16 L -13 -8 L -7 8 L -1 -8 L 5 8 L 11 -8 L 14 0 H 24" />`
      : `<path class="component-symbol resistor-symbol" transform="rotate(90)" d="M -24 0 H -16 L -13 -8 L -7 8 L -1 -8 L 5 8 L 11 -8 L 14 0 H 24" />`;
  } else if (component.type === 'battery') {
    symbol = `<g class="battery-symbol" transform="${component.orientation === 'v' ? 'rotate(90)' : ''}">
      <path class="lead" d="M-24 0H-6 M6 0H24" />
      <path class="battery-plate battery-plate-positive" d="M-6 -14V14" />
      <path class="battery-plate battery-plate-negative" d="M6 -8V8" />
    </g>${component.orientation === 'h'
      ? '<text class="polarity polarity-a" x="-14" y="4">+</text><text class="polarity polarity-b" x="14" y="4">−</text>'
      : '<text class="polarity polarity-a" x="13" y="-2">+</text><text class="polarity polarity-b" x="13" y="11">−</text>'}`;
  } else {
    const contacts = component.orientation === 'h'
      ? `<path class="lead" d="M-24 0H-10 M10 0H24" /><circle class="switch-contact" cx="-10" cy="0" r="3" /><circle class="switch-contact" cx="10" cy="0" r="3" /><path class="switch-blade" d="${component.closed ? 'M-10 0H10' : 'M-10 0L6 -10'}" />`
      : `<path class="lead" d="M0-24V-10 M0 10V24" /><circle class="switch-contact" cx="0" cy="-10" r="3" /><circle class="switch-contact" cx="0" cy="10" r="3" /><path class="switch-blade" d="${component.closed ? 'M0-10V10' : 'M0-10L10 6'}" />`;
    symbol = contacts;
  }
  const terminals = (['a', 'b'] as const).map((side) => {
    const point = terminalPoint(component, side);
    const pending = state.pendingTerminal === terminalId(component.id, side) ? ' pending' : '';
    const junction = state.wires.filter((wire) => wire.from === terminalId(component.id, side) || wire.to === terminalId(component.id, side)).length >= 2;
    return `<g class="terminal${pending}" data-terminal="${terminalId(component.id, side)}" transform="translate(${point.x - component.x} ${point.y - component.y})" tabindex="0" role="button" aria-label="Terminal ${side === 'a' ? 'A' : 'B'} do ${name}"><circle class="terminal-hit" r="11" /><circle class="${junction ? 'terminal-node' : 'terminal-dot'}" r="${junction ? 4.5 : 4}" /></g>`;
  }).join('');
  const labelY = component.orientation === 'h' ? 35 : 40;
  return `<g class="component ${directionClass}${selectedClass}" data-component-id="${component.id}" transform="translate(${component.x} ${component.y})" tabindex="0" role="group" aria-label="${name}, ${label}. Arraste para mover; pressione R ou Ctrl+arraste para girar.">
    <rect class="component-hit" x="-24" y="-24" width="48" height="48" rx="8" />
    ${symbol}${terminals}
    ${state.selectedId === component.id ? '<g class="rotation-handle" data-rotate-handle="true" tabindex="0" role="button" aria-label="Girar componente 90 graus"><circle cx="27" cy="-27" r="8" /><text x="27" y="-23">↻</text></g>' : ''}
    <text class="component-label" x="0" y="${labelY}" text-anchor="middle">${label}</text>
    ${measured ? `<text class="component-measurement" x="0" y="${labelY + 13}" text-anchor="middle">${measured}</text>` : ''}
  </g>`;
}

function renderCircuitLayer(): string {
  const analysis = getAnalysis();
  const wireMarkup = state.wires.map((wire) => {
    const from = endpointPoint(wire.from);
    const to = endpointPoint(wire.to);
    if (!from || !to) return '';
    const selected = state.selectedWireId === wire.id ? ' selected' : '';
    const path = makeWirePath(from, to, wire.points);
    return `<g class="wire-segment${selected}" data-wire-id="${wire.id}" tabindex="0" role="button" aria-label="Fio conectado; selecione para remover"><path class="wire-hit" d="${path}" /><path class="wire-path" d="${path}" /></g>`;
  }).join('');
  const junctionMarkup = state.junctions.map((junction) => `<circle class="junction-node" cx="${junction.x}" cy="${junction.y}" r="4.5" aria-label="Nó elétrico" />`).join('');
  const preview = state.wireDraft
    ? `<path class="wire-preview" d="${makeWirePath(endpointPoint(state.wireDraft.from) ?? state.wireDraft.cursor, state.wireDraft.cursor, state.wireDraft.points)}" />`
    : '';
  const emptyHint = state.components.length === 0
    ? `<g class="canvas-empty-hint" aria-hidden="true" pointer-events="none"><text x="${WIDTH / 2}" y="${HEIGHT / 2 - 7}">Selecione Fonte ou Resistor na barra acima</text><text x="${WIDTH / 2}" y="${HEIGHT / 2 + 13}">e clique na grade para montar seu circuito</text></g>`
    : '';
  return `${wireMarkup}${junctionMarkup}${preview}${emptyHint}${state.components.map((component) => componentMarkup(component, analysis)).join('')}`;
}

function renderInspector(): void {
  const inspector = document.querySelector<HTMLDivElement>('#component-inspector');
  if (!inspector) return;
  const support = inspector.closest<HTMLElement>('.editor-support');
  const setIdleState = (idle: boolean): void => {
    inspector.classList.toggle('is-idle', idle);
    support?.classList.toggle('idle-inspector', idle);
  };
  const selectedWire = state.wires.find((wire) => wire.id === state.selectedWireId);
  if (selectedWire) {
    setIdleState(false);
    inspector.innerHTML = `<div class="inspector-heading"><div><span class="inspector-kicker">CONEXÃO SELECIONADA</span><strong>Fio elétrico</strong></div><span class="orientation-pill">Condutor ideal</span></div><div class="inspector-properties"><span class="wire-description">Este fio conecta dois terminais sem queda de tensão no modelo ideal.</span></div><div class="inspector-actions"><button class="delete-button" type="button" data-command="delete-wire">Remover fio</button></div>`;
    return;
  }
  const component = state.components.find((item) => item.id === state.selectedId);
  if (!component) {
    setIdleState(true);
    inspector.innerHTML = `<p class="inspector-idle-message"><span aria-hidden="true">↖</span> Selecione um componente para editar suas propriedades.</p>`;
    return;
  }
  setIdleState(false);
  const name = componentName(component);
  const analysis = getAnalysis();
  const reading = analysis.readings.get(component.id);
  const properties = component.type === 'resistor'
    ? `<label class="property-field"><span>Resistência</span><span class="input-with-unit"><input type="number" min="1" max="1000000" step="100" value="${component.value}" data-property="value" aria-label="Valor da resistência" /><span>Ω</span></span></label>
      <div class="measurement"><span>Tensão no resistor</span><strong>${reading ? `${formatNumber(reading.voltage)} V` : 'sem malha energizada'}</strong></div>
      <div class="measurement"><span>Corrente</span><strong>${reading ? `${formatCurrent(Math.abs(reading.current))} ${reading.current >= 0 ? 'a → b' : 'b → a'}` : '—'}</strong></div>`
    : component.type === 'battery'
      ? `<label class="property-field"><span>Tensão da fonte</span><span class="input-with-unit"><input type="number" min="0.1" max="24" step="0.5" value="${component.value}" data-property="value" aria-label="Tensão da fonte" /><span>V</span></span></label>
        <div class="measurement"><span>Corrente fornecida</span><strong>${analysis.batteryCurrents.has(component.id) ? `${formatCurrent(Math.abs(analysis.batteryCurrents.get(component.id) ?? 0))}` : '—'}</strong></div>`
      : `<div class="measurement"><span>Estado da chave</span><strong>${component.closed ? 'Fechada · conduz' : 'Aberta · interrompe'}</strong></div>
        <button class="secondary-button inspector-action" type="button" data-command="toggle-switch">${component.closed ? 'Abrir chave' : 'Fechar chave'}</button>`;
  inspector.innerHTML = `<div class="inspector-heading"><div><span class="inspector-kicker">COMPONENTE SELECIONADO</span><strong>${name}</strong></div><span class="orientation-pill">${component.orientation === 'h' ? 'Horizontal' : 'Vertical'}</span></div>
    <div class="inspector-properties">${properties}</div>
    <div class="inspector-actions"><button class="secondary-button" type="button" data-command="rotate">Girar 90°</button><button class="delete-button" type="button" data-command="delete">Remover</button></div>`;
}

function analysisMessage(analysis: Analysis): string {
  if (analysis.error) return analysis.error;
  if (!analysis.hasBattery) return 'Adicione uma fonte CC e conecte os componentes para iniciar a simulação.';
  if (!state.components.some((component) => component.type === 'resistor')) return 'Fonte pronta. Adicione um resistor para observar corrente e tensão.';
  if (analysis.poweredResistors.size === 0) return 'A fonte está no editor, mas nenhum resistor está em uma malha conectada a ela.';
  return `${analysis.poweredResistors.size} resistor(es) analisado(s). Os valores mudam ao editar o circuito.`;
}

function explorationMissionSteps(lesson: Lesson): MissionStep[] {
  const batteries = state.components.filter((component) => component.type === 'battery');
  const resistors = state.components.filter((component) => component.type === 'resistor');
  const battery = batteries[0];
  const pair = resistors.slice(0, 2);
  const analysis = getAnalysis();
  const readings = pair.map((resistor) => analysis.readings.get(resistor.id));
  const hasTwoLiveResistors = Boolean(
    battery
    && pair.length === 2
    && readings.every((reading, index) => analysis.poweredResistors.has(pair[index].id)
      && reading !== undefined
      && Math.abs(reading.current) > 1e-9)
    && !analysis.error,
  );
  const closeEnough = (value: number, expected: number): boolean =>
    Math.abs(value - expected) <= Math.max(1e-6, Math.abs(expected) * 0.01);
  const sameSeriesCurrent = hasTwoLiveResistors
    && closeEnough(Math.abs(readings[0]?.current ?? 0), Math.abs(readings[1]?.current ?? 0));
  const seriesVoltageBalance = hasTwoLiveResistors
    && Boolean(battery)
    && closeEnough(
      Math.abs(readings[0]?.voltage ?? 0) + Math.abs(readings[1]?.voltage ?? 0),
      battery?.value ?? 0,
    );
  const equalParallelVoltage = hasTwoLiveResistors
    && Boolean(battery)
    && readings.every((reading) => reading !== undefined && closeEnough(Math.abs(reading.voltage), battery?.value ?? 0));
  const batteryCurrent = battery ? analysis.batteryCurrents.get(battery.id) : undefined;
  const parallelCurrentBalance = equalParallelVoltage
    && batteryCurrent !== undefined
    && closeEnough(
      Math.abs(readings[0]?.current ?? 0) + Math.abs(readings[1]?.current ?? 0),
      Math.abs(batteryCurrent),
    );
  const hasClosedLoop = Boolean(
    battery
    && !analysis.error
    && batteryCurrent !== undefined
    && Math.abs(batteryCurrent) > 1e-9
    && pair.some((resistor) => {
      const reading = analysis.readings.get(resistor.id);
      return reading !== undefined && Math.abs(reading.current) > 1e-9;
    }),
  );

  if (lesson.id === 'ohm') {
    return [
      { title: 'Adicione uma Fonte CC', detail: 'Escolha Fonte na barra e posicione-a na grade.', complete: batteries.length > 0 },
      { title: 'Adicione um Resistor', detail: 'Escolha Resistor e coloque-o ao lado da fonte.', complete: resistors.length > 0 },
      { title: 'Feche o circuito com fios', detail: 'Arraste de um terminal a outro até formar uma malha fechada.', complete: hasClosedLoop },
      { title: 'Mude a tensão da fonte', detail: 'Selecione a fonte, altere 6 V para 9 V e observe a corrente mudar.', complete: hasClosedLoop && Boolean(battery && Math.abs(battery.value - 6) > 1e-3) },
    ];
  }

  const hasComponents = batteries.length > 0 && resistors.length >= 2;
  if (lesson.id === 'series') {
    return [
      { title: 'Prepare os componentes', detail: 'Coloque uma fonte e dois resistores na bancada.', complete: hasComponents },
      { title: 'Monte um único caminho', detail: 'Conecte os resistores em série com a fonte e feche a malha.', complete: hasTwoLiveResistors },
      { title: 'Compare as medidas', detail: 'Confira a corrente comum e veja as quedas de tensão somarem a tensão da fonte.', complete: Boolean(sameSeriesCurrent && seriesVoltageBalance) },
    ];
  }
  if (lesson.id === 'parallel') {
    return [
      { title: 'Prepare dois ramos', detail: 'Coloque uma fonte e dois resistores na bancada.', complete: hasComponents },
      { title: 'Conecte em paralelo', detail: 'Ligue os dois resistores entre os mesmos nós e feche o circuito.', complete: Boolean(equalParallelVoltage) },
      { title: 'Observe a divisão de corrente', detail: 'Confira que as correntes dos ramos somam a corrente fornecida pela fonte.', complete: Boolean(parallelCurrentBalance) },
    ];
  }
  return [
    { title: 'Prepare a rede', detail: 'Coloque uma fonte e dois resistores na bancada.', complete: hasComponents },
    { title: 'Monte dois ramos', detail: 'Conecte os resistores em paralelo e feche a malha.', complete: Boolean(equalParallelVoltage) },
    { title: 'Confira as leis de Kirchhoff', detail: 'Compare as tensões nos ramos e verifique a soma das correntes no nó.', complete: Boolean(parallelCurrentBalance) },
  ];
}

function isStudyComplete(lesson: Lesson): boolean {
  return state.slideIndex[lesson.id] >= lessonSlides[lesson.id].length - 1;
}

function isExplorationComplete(lesson: Lesson): boolean {
  return explorationMissionSteps(lesson).every((step) => step.complete);
}

function renderAnalysis(): void {
  const output = document.querySelector<HTMLDivElement>('#analysis-output');
  if (!output) return;
  const analysis = getAnalysis();
  const rows = state.components.map((component) => {
    const name = componentName(component);
    if (component.type === 'resistor') {
      const reading = analysis.readings.get(component.id);
      return `<div class="measurement-row"><span><i class="measure-symbol resistor-symbol"></i>${name} · ${formatResistance(component.value)}</span><strong>${reading ? `${formatNumber(reading.voltage)} V <small>·</small> ${formatCurrent(Math.abs(reading.current))}` : 'não energizado'}</strong></div>`;
    }
    if (component.type === 'battery') {
      const current = analysis.batteryCurrents.get(component.id);
      return `<div class="measurement-row"><span><i class="measure-symbol source-symbol">±</i>${name} · fonte CC</span><strong>${formatNumber(component.value)} V <small>·</small> ${current === undefined ? '—' : `${formatCurrent(Math.abs(current))} fornecidos`}</strong></div>`;
    }
    return `<div class="measurement-row"><span><i class="measure-symbol switch-symbol">${component.closed ? '●' : '○'}</i>${name} · chave ${component.closed ? 'fechada' : 'aberta'}</span><strong>${component.closed ? 'condução' : 'sem corrente'}</strong></div>`;
  }).join('');
  output.innerHTML = `<div class="analysis-status ${analysis.error ? 'has-error' : ''}" role="status"><span class="status-light"></span>${analysisMessage(analysis)}</div>
    ${rows ? `<div class="measurements-list"><div class="measurements-heading">LEITURAS DO CIRCUITO <span>CC ideal</span></div>${rows}</div>` : ''}`;
  refreshExplorationMissions();
}

function renderCanvasContents(): void {
  const layer = document.querySelector<SVGGElement>('#circuit-layer');
  if (layer) layer.innerHTML = renderCircuitLayer();
}

function updateWirePreviewElement(): void {
  const layer = document.querySelector<SVGGElement>('#circuit-layer');
  if (!layer || !state.wireDraft) return;
  let preview = layer.querySelector<SVGPathElement>('.wire-preview');
  if (!preview) {
    preview = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    preview.classList.add('wire-preview');
    layer.append(preview);
  }
  const start = endpointPoint(state.wireDraft.from);
  if (start) preview.setAttribute('d', makeWirePath(start, state.wireDraft.cursor, state.wireDraft.points));
}

function removeWirePreviewElement(): void {
  document.querySelector('#circuit-layer .wire-preview')?.remove();
}

function updateDraggedComponent(component: Component): void {
  const group = document.querySelector<SVGGElement>(`[data-component-id="${component.id}"]`);
  group?.setAttribute('transform', `translate(${component.x} ${component.y})`);
  for (const wire of state.wires) {
    const from = endpointPoint(wire.from);
    const to = endpointPoint(wire.to);
    const wireGroup = document.querySelector<SVGGElement>(`[data-wire-id="${wire.id}"]`);
    if (from && to && wireGroup) {
      const path = makeWirePath(from, to, wire.points);
      wireGroup.querySelectorAll<SVGPathElement>('path').forEach((item) => item.setAttribute('d', path));
    }
  }
}

function renderInspectorAndAnalysis(): void {
  renderInspector();
  renderAnalysis();
  renderCanvasContents();
}

function renderExplorationMissions(lesson: Lesson): string {
  const steps = explorationMissionSteps(lesson);
  const completed = steps.filter((step) => step.complete).length;
  const allComplete = completed === steps.length;
  const titles: Record<TopicId, string> = {
    ohm: 'Descubra o efeito da tensão',
    series: 'Investigue um caminho em série',
    parallel: 'Explore caminhos em paralelo',
    kirchhoff: 'Investigue a conservação no circuito',
  };
  const descriptions: Record<TopicId, string> = {
    ohm: 'Monte uma malha simples e observe como a corrente responde ao mudar a fonte.',
    series: 'Monte uma única malha e compare a corrente e as quedas de tensão.',
    parallel: 'Crie dois ramos, compare as tensões e acompanhe a corrente se dividir.',
    kirchhoff: 'Use os valores medidos para conferir a conservação de corrente e tensão.',
  };
  return `<div class="mission-panel-heading">
      <div class="mission-label"><span aria-hidden="true">◉</span> EXPLORAÇÃO SEM NOTA</div>
      <h2 id="exploration-panel-title">${titles[lesson.id]}</h2>
      <p>${descriptions[lesson.id]}</p>
    </div>
    <div class="mission-progress" role="status" aria-live="polite">
      <span>${completed} de ${steps.length} passos verificados</span>
      <progress value="${completed}" max="${steps.length}" aria-label="Progresso das missões guiadas"></progress>
    </div>
    <ol class="mission-steps">
      ${steps.map((step, index) => `<li class="mission-step ${step.complete ? 'complete' : ''}">
        <span class="mission-step-marker" aria-hidden="true">${step.complete ? '✓' : index + 1}</span>
        <div><strong>Passo ${index + 1} · ${step.title}</strong><p>${step.detail}</p></div>
        <span class="mission-step-status">${step.complete ? 'Feito' : 'A fazer'}</span>
      </li>`).join('')}
    </ol>
    <section class="control-guide" aria-labelledby="control-guide-title">
      <h3 id="control-guide-title">Controles da bancada</h3>
      <ul>
        <li><span aria-hidden="true">⌁</span><span><strong>Conectar:</strong> arraste entre terminais para puxar um fio.</span></li>
        <li><span aria-hidden="true">R</span><span><strong>Girar:</strong> pressione R ou use a alça no canto.</span></li>
        <li><span aria-hidden="true">Ω</span><span><strong>Editar:</strong> selecione a peça e ajuste o valor no inspetor.</span></li>
        <li><span aria-hidden="true">⌫</span><span><strong>Apagar:</strong> escolha Borracha e clique no item.</span></li>
      </ul>
    </section>
    <button class="primary-button mission-continue" type="button" data-ready-for-questions ${allComplete ? '' : 'disabled'}>Estou pronto para as Questões <span aria-hidden="true">→</span></button>
    ${allComplete ? '<p class="mission-ready" role="status">Missões concluídas. Você já pode avançar.</p>' : '<p class="mission-hint">Complete as missões para liberar as questões.</p>'}`;
}

function refreshExplorationMissions(): void {
  const panel = document.querySelector<HTMLElement>('#exploration-missions');
  if (panel) panel.innerHTML = renderExplorationMissions(currentLesson());
}

function pruneJunctions(): void {
  const connected = new Set<string>();
  state.wires.forEach((wire) => {
    connected.add(wire.from);
    connected.add(wire.to);
  });
  state.junctions = state.junctions.filter((junction) => connected.has(junction.id));
}

function renderLessonDiagram(topicId: TopicId): string {
  const defs = '<defs><marker id="slide-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" /></marker></defs>';
  const source = '<path class="slide-wire" d="M88 64V130 M88 190V250" /><path class="slide-plate slide-plate-long" d="M68 130H108" /><path class="slide-plate slide-plate-short" d="M76 190H100" /><text x="54" y="135">+</text><text x="54" y="195">−</text>';
  const circuit: Record<TopicId, string> = {
    ohm: `${source}<path class="slide-wire" d="M88 64H166 M254 64H360V250H88" /><path class="slide-resistor" d="M166 64H177L185 52L197 76L209 52L221 76L233 52L243 64H254" /><text x="203" y="43">R</text><path class="slide-current" d="M112 64H150" marker-end="url(#slide-arrow)" /><text x="117" y="52">I</text><text x="140" y="106">V = R · I</text><text x="68" y="222">Vfonte</text>`,
    series: `${source}<path class="slide-wire" d="M88 64H135 M207 64H245 M317 64H360V250H88" /><path class="slide-resistor" d="M135 64H145L153 52L165 76L177 52L187 64H207" /><path class="slide-resistor" d="M245 64H255L263 52L275 76L287 52L297 64H317" /><text x="164" y="43">R₁</text><text x="274" y="43">R₂</text><path class="slide-current" d="M110 64H130" marker-end="url(#slide-arrow)" /><text x="106" y="52">I</text><text x="145" y="106">V₁</text><text x="255" y="106">V₂</text><text x="68" y="222">Vfonte</text>`,
    parallel: `${source}<path class="slide-wire" d="M88 64H360V250H88 M190 64V105 M190 209V250 M285 64V105 M285 209V250" /><path class="slide-resistor" d="M190 105V115L182 123L198 135L182 147L198 159L182 171L190 179V209 M285 105V115L277 123L293 135L277 147L293 159L277 171L285 179V209" /><text x="162" y="163">R₁</text><text x="257" y="163">R₂</text><circle class="slide-node" cx="190" cy="64" r="5" /><circle class="slide-node" cx="285" cy="64" r="5" /><circle class="slide-node" cx="190" cy="250" r="5" /><circle class="slide-node" cx="285" cy="250" r="5" /><path class="slide-current" d="M120 64H155" marker-end="url(#slide-arrow)" /><path class="slide-current" d="M190 78V99" marker-end="url(#slide-arrow)" /><path class="slide-current" d="M285 78V99" marker-end="url(#slide-arrow)" /><text x="112" y="52">I</text><text x="198" y="96">I₁</text><text x="293" y="96">I₂</text><text x="215" y="88">V₁ = V₂</text><text x="68" y="222">Vfonte</text>`,
    kirchhoff: `${source}<path class="slide-wire" d="M88 64H360V250H88 M190 64V105 M190 209V250 M285 64V105 M285 209V250" /><path class="slide-resistor" d="M190 105V115L182 123L198 135L182 147L198 159L182 171L190 179V209 M285 105V115L277 123L293 135L277 147L293 159L277 171L285 179V209" /><text x="162" y="163">R₁</text><text x="257" y="163">R₂</text><circle class="slide-node" cx="190" cy="64" r="5" /><circle class="slide-node" cx="285" cy="64" r="5" /><circle class="slide-node" cx="190" cy="250" r="5" /><circle class="slide-node" cx="285" cy="250" r="5" /><path class="slide-current" d="M120 64H155" marker-end="url(#slide-arrow)" /><path class="slide-current" d="M190 78V99" marker-end="url(#slide-arrow)" /><path class="slide-current" d="M285 78V99" marker-end="url(#slide-arrow)" /><text x="112" y="52">I</text><text x="198" y="96">I₁</text><text x="293" y="96">I₂</text><text x="105" y="282">LKC: I = I₁ + I₂</text><text x="250" y="282">LKT: Vfonte = V₁</text><text x="68" y="222">Vfonte</text>`,
  };
  const description: Record<TopicId, string> = {
    ohm: 'Uma fonte e um resistor em uma malha com corrente indicada.',
    series: 'Dois resistores em série com corrente comum e quedas de tensão.',
    parallel: 'Dois ramos paralelos com nós, tensão comum e corrente dividida.',
    kirchhoff: 'Uma rede com dois ramos, setas de corrente e nós de junção.',
  };
  return `<svg class="lesson-diagram" viewBox="0 0 430 310" role="img" aria-label="${description[topicId]}">${defs}${circuit[topicId]}</svg>`;
}

function renderContentCard(lesson: Lesson): string {
  const moduleIndex = lessons.findIndex((item) => item.id === lesson.id) + 1;
  const slideIndex = state.slideIndex[lesson.id];
  const slide = lessonSlides[lesson.id][slideIndex];
  const isLast = slideIndex === lessonSlides[lesson.id].length - 1;
  return `<article class="lesson-slides" aria-label="${lesson.progressTitle}: apresentação didática">
    <header class="slides-header">
      <div><div class="active-label"><span></span> MÓDULO ${String(moduleIndex).padStart(2, '0')} · ${lesson.progressTitle.toUpperCase()}</div><h2 tabindex="-1">${slide.title}</h2></div>
      <div class="slide-progress"><strong>Slide ${slideIndex + 1} de 4</strong><progress value="${slideIndex + 1}" max="4" aria-label="Progresso dos slides"></progress></div>
    </header>
    ${slideIndex === 1
      ? `<div class="slide-diagram-layout"><div class="diagram-frame">${renderLessonDiagram(lesson.id)}</div><div class="slide-copy"><p>${slide.body}</p><ul class="concept-points">${slide.points.map((point) => `<li><span aria-hidden="true">✓</span>${point}</li>`).join('')}</ul><p class="diagram-caption">Legenda: fios representam conexões ideais; as setas mostram o sentido convencional da corrente.</p></div></div>`
      : `<div class="slide-copy"><p>${slide.body}</p><ul class="concept-points">${slide.points.map((point) => `<li><span aria-hidden="true">✓</span>${point}</li>`).join('')}</ul>${slide.formula ? `<div class="formula-card slide-formula"><span>RELAÇÕES IMPORTANTES</span><strong>${slide.formula}</strong></div>` : ''}</div>`}
    <nav class="slide-controls" aria-label="Navegação dos slides">
      <button class="secondary-button" type="button" data-action="previous-slide" ${slideIndex === 0 ? 'disabled' : ''}>← Anterior</button>
      <div class="slide-dots" aria-label="Slide ${slideIndex + 1} de 4">${lessonSlides[lesson.id].map((_, index) => `<span class="${index === slideIndex ? 'active' : ''}" aria-hidden="true"></span>`).join('')}</div>
      ${isLast
        ? '<button class="primary-button" type="button" data-action="begin-exploration">Ir para a Exploração Guiada <span aria-hidden="true">→</span></button>'
        : '<button class="primary-button" type="button" data-action="next-slide">Próximo slide <span aria-hidden="true">→</span></button>'}
    </nav>
  </article>`;
}

function renderEditor(compact = false, heading?: string): string {
  return `<section class="editor-card${compact ? ' editor-card-compact' : ''}" aria-label="Editor de circuitos">
    ${heading ? `<header class="editor-card-heading"><div><span>LABORATÓRIO · CC</span><h2>${heading}</h2></div><span class="editor-heading-note">Monte e observe</span></header>` : ''}
    <div class="editor-toolbar">
      <div class="tool-group" role="toolbar" aria-label="Ferramentas de montagem">
        ${toolButton('select', 'Selecionar e mover', '↖', 'Selecionar')}
        ${toolButton('wire', 'Conectar terminais com fio', '⌁', 'Fio')}
        ${toolButton('battery', 'Adicionar fonte de tensão', '±', 'Fonte')}
        ${toolButton('resistor', 'Adicionar resistor', 'Ω', 'Resistor')}
        ${toolButton('switch', 'Adicionar chave', '○', 'Chave')}
        ${toolButton('eraser', 'Apagar fios ou componentes', '⌫', 'Borracha')}
      </div>
      <div class="toolbar-actions">
        <button class="secondary-button preset-toggle" type="button" data-preset-menu aria-expanded="false" aria-controls="preset-menu">Modelos de apoio <span aria-hidden="true">⌄</span></button>
        <button class="text-button" type="button" data-command="clear">Limpar circuito</button>
      </div>
    </div>
    <div class="preset-menu" id="preset-menu" hidden>
      <span>CARREGAR MODELO EDITÁVEL</span>
      <div>${lessons.map((item) => `<button type="button" data-preset="${item.id}">${item.shortTitle}</button>`).join('')}</div>
    </div>
    <div class="editor-instructions"><span class="instruction-icon" aria-hidden="true">i</span><span id="editor-message" aria-live="polite">${escapeHtml(state.message)}</span><span class="keyboard-hint">R gira · Delete remove o item selecionado.</span></div>
    <div class="editor-workspace">
      <div class="canvas-column">
        <div class="canvas-wrap">
          <svg id="circuit-canvas" class="${state.tool === 'eraser' ? 'eraser-active' : ''}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="group" aria-label="Grade para montagem do circuito elétrico" preserveAspectRatio="xMidYMid meet">
            <defs><pattern id="grid-pattern" width="${GRID}" height="${GRID}" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r="1.5" /></pattern></defs>
            <rect class="canvas-background" width="${WIDTH}" height="${HEIGHT}" />
            <rect class="grid-dots" width="${WIDTH}" height="${HEIGHT}" />
            <g id="circuit-layer">${renderCircuitLayer()}</g>
          </svg>
        </div>
      </div>
      <aside class="editor-support idle-inspector" aria-label="Propriedades e medições">
        <div id="component-inspector" class="component-inspector is-idle"><p class="inspector-idle-message"><span aria-hidden="true">↖</span> Selecione um componente para editar suas propriedades.</p></div>
        <div class="analysis-panel"><div class="analysis-heading"><div><span class="results-dot"></span><strong>ANÁLISE DO CIRCUITO</strong></div><span>modelo ideal · CC</span></div><div id="analysis-output">${renderAnalysisMarkup()}</div></div>
      </aside>
    </div>
  </section>`;
}

function renderModuleProgress(): string {
  return `<nav class="module-progress" aria-label="Trilha guiada em ordem obrigatória">
    ${lessons.map((lesson, index) => {
      const unlocked = isModuleUnlocked(lesson.id);
      const complete = isModuleComplete(lesson.id);
      const active = lesson.id === state.lesson;
      return `<button class="module-progress-button ${active ? 'active' : ''} ${complete ? 'complete' : ''} ${unlocked ? '' : 'locked'}" type="button" data-module="${lesson.id}" aria-current="${active ? 'step' : 'false'}" ${unlocked ? '' : 'disabled'}>
        <span class="module-number">${String(index + 1).padStart(2, '0')}</span><span class="module-title">${lesson.progressTitle}</span><span class="module-state" aria-hidden="true">${complete ? '✓' : unlocked ? '' : '🔒'}</span>
      </button>`;
    }).join('')}
  </nav>`;
}

function renderGuidedPhases(): string {
  const lesson = currentLesson();
  const explorationLocked = !isStudyComplete(lesson);
  const practiceLocked = state.guidedPhase !== 'practice' && !isExplorationComplete(lesson);
  return `<div class="phase-tabs" role="group" aria-label="Etapas do módulo">
    <button class="phase-tab ${state.guidedPhase === 'study' ? 'active' : ''}" type="button" data-guided-phase="study" aria-pressed="${state.guidedPhase === 'study'}"><span>1</span> Estudo do Conceito</button>
    <button class="phase-tab ${state.guidedPhase === 'exploration' ? 'active' : ''}" type="button" data-guided-phase="exploration" aria-pressed="${state.guidedPhase === 'exploration'}" ${explorationLocked ? 'disabled' : ''}><span>2</span> Exploração Guiada</button>
    <button class="phase-tab ${state.guidedPhase === 'practice' ? 'active' : ''}" type="button" data-guided-phase="practice" aria-pressed="${state.guidedPhase === 'practice'}" ${practiceLocked ? 'disabled' : ''}><span>3</span> Questões Práticas</button>
  </div>`;
}

function renderQuestionCard(lesson: Lesson): string {
  const questionIndex = state.questionIndex[lesson.id];
  const question = currentQuestion();
  const isCorrect = state.selectedOption === question.answer;
  const progress = state.answeredQuestions[lesson.id].size;
  const moduleComplete = isModuleComplete(lesson.id);
  const lastModule = lessons[lessons.length - 1].id === lesson.id;
  const finalQuestion = questionIndex === QUESTIONS_PER_MODULE - 1;
  const nextLabel = finalQuestion
    ? lastModule ? 'Concluir Trilha' : 'Desbloquear próximo conteúdo'
    : 'Próxima questão';
  return `<section class="quiz-card guided-quiz-card" aria-labelledby="guided-question">
    <div class="quiz-topline"><span>${lesson.progressTitle.toUpperCase()}</span><span>ACERTOS ${state.correctQuestions[lesson.id].size} · ${progress}/${QUESTIONS_PER_MODULE} CONCLUÍDAS</span></div>
    <div class="question-counter">Questão ${questionIndex + 1} de ${QUESTIONS_PER_MODULE}</div>
    <h2 id="guided-question" tabindex="-1">${question.prompt}</h2>
    <p class="question-instruction">Monte ou ajuste o circuito na bancada, experimente os valores e use as medições para escolher.</p>
    <div class="answer-list" role="group" aria-label="Alternativas">
      ${question.options.map((option, index) => {
        const isSelected = state.selectedOption === index;
        const isAnswer = state.checked && index === question.answer;
        const isWrong = state.checked && isSelected && index !== question.answer;
        return `<button type="button" class="answer-option ${isSelected ? 'chosen' : ''} ${isAnswer ? 'correct' : ''} ${isWrong ? 'wrong' : ''}" data-option="${index}" aria-pressed="${isSelected}" ${state.checked ? 'disabled' : ''}><span class="answer-letter">${String.fromCharCode(65 + index)}</span><span>${option}</span><span class="answer-mark" aria-hidden="true">${isAnswer ? '✓' : isWrong ? '×' : ''}</span></button>`;
      }).join('')}
    </div>
    ${state.checked ? `<div class="feedback ${isCorrect ? 'feedback-correct' : 'feedback-review'}" role="status" tabindex="-1"><span class="feedback-symbol" aria-hidden="true">${isCorrect ? '✓' : '↗'}</span><div><strong>${isCorrect ? 'Muito bem! Você aplicou a ideia.' : 'Revise a leitura e tente novamente na próxima questão.'}</strong><p>${question.explanation}</p></div></div>` : ''}
    <div class="quiz-actions">
      ${state.checked
        ? `<button type="button" class="primary-button quiz-button" data-action="next-question" ${finalQuestion && !moduleComplete ? 'disabled' : ''}>${finalQuestion && !moduleComplete ? 'Conclua as cinco questões' : nextLabel} <span aria-hidden="true">→</span></button>`
        : `<button type="button" class="primary-button quiz-button" data-action="check" ${state.selectedOption < 0 ? 'disabled' : ''}>Conferir resposta <span aria-hidden="true">→</span></button><span class="select-hint">Selecione uma alternativa para continuar</span>`}
    </div>
  </section>`;
}

function renderScreen(lesson: Lesson): string {
  if (state.screen === 'welcome') {
    return `<section class="screen-panel welcome-screen" id="welcome" aria-labelledby="welcome-heading">
      <div class="hero-copy">
        <div class="eyebrow"><span class="eyebrow-dot"></span> UM LABORATÓRIO PARA EXPLORAR</div>
        <h1 id="welcome-heading" data-screen-heading tabindex="-1">Monte. Conecte.<br /><span>Descubra.</span></h1>
        <p>Investigue circuitos, teste suas ideias e observe como tensão, corrente e resistência se relacionam.</p>
        <div class="objective-note"><strong>OBJETIVO DE APRENDIZAGEM</strong><span>Explicar como tensão, corrente e resistência se relacionam e analisar circuitos CC usando associações e leis de Kirchhoff.</span></div>
        <div class="welcome-actions">
          <button class="primary-button welcome-cta" type="button" data-action="start-guided">Iniciar Trilha Guiada <span aria-hidden="true">→</span></button>
          <button class="secondary-button sandbox-cta" type="button" data-action="open-sandbox">Modo Sandbox (Laboratório Livre)</button>
        </div>
        <div class="hero-note"><span class="check-icon" aria-hidden="true">✓</span> Aprenda, experimente e descubra no seu ritmo.</div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="art-glow"></div><span class="art-chip">V = R · I</span>
        <svg viewBox="0 0 460 300" class="hero-circuit">
          <path class="hero-wire" d="M78 78H147 M235 78H380V238H78V180 M78 78V148" />
          <path class="hero-resistor" d="M147 78H163L170 66L184 90L198 66L212 90L226 66L235 78" />
          <path class="hero-battery-plate hero-battery-positive" d="M58 148H98" />
          <path class="hero-battery-plate hero-battery-negative" d="M66 180H90" />
          <circle class="hero-node" cx="78" cy="78" r="5" /><circle class="hero-node" cx="380" cy="78" r="5" />
          <text class="hero-plus" x="108" y="153">+</text><text class="hero-minus" x="108" y="185">−</text>
          <text class="hero-voltage" x="132" y="169">6 V</text><text class="hero-r" x="173" y="48">R₁</text>
          <circle class="pulse-dot" cx="290" cy="78" r="5" />
        </svg>
        <div class="art-caption"><span class="live-dot"></span> circuito resistivo · corrente contínua</div>
      </div>
    </section>`;
  }

  if (state.screen === 'guided' && state.guidedPhase === 'study') {
    const moduleIndex = lessons.findIndex((item) => item.id === lesson.id) + 1;
    return `<section class="screen-panel guided-screen" aria-labelledby="guided-heading">
      ${renderModuleProgress()}
      ${renderGuidedPhases()}
      <header class="screen-heading">
        <div class="eyebrow">MÓDULO ${String(moduleIndex).padStart(2, '0')} · ESTUDO DO CONCEITO</div>
        <h1 id="guided-heading" class="screen-title" data-screen-heading tabindex="-1">${lesson.title}</h1>
        <p>Explore os quatro slides. Em seguida, familiarize-se com a bancada antes de resolver as cinco questões.</p>
      </header>
      ${renderContentCard(lesson)}
    </section>`;
  }

  if (state.screen === 'guided' && state.guidedPhase === 'exploration') {
    const moduleIndex = lessons.findIndex((item) => item.id === lesson.id) + 1;
    return `<section class="screen-panel guided-screen guided-exploration-screen" aria-labelledby="exploration-heading">
      ${renderModuleProgress()}
      ${renderGuidedPhases()}
      <header class="screen-heading">
        <div class="eyebrow">MÓDULO ${String(moduleIndex).padStart(2, '0')} · EXPLORAÇÃO GUIADA</div>
        <h1 id="exploration-heading" class="screen-title" data-screen-heading tabindex="-1">${lesson.progressTitle}</h1>
        <p>Experimente sem nota: monte o circuito, observe as leituras e complete as missões ao lado.</p>
      </header>
      <div class="guided-exploration-layout">
        <section class="guided-bench" aria-label="Bancada do simulador">${renderEditor(true, 'Bancada do Simulador')}</section>
        <aside class="exploration-missions" id="exploration-missions" aria-labelledby="exploration-panel-title">${renderExplorationMissions(lesson)}</aside>
      </div>
    </section>`;
  }

  if (state.screen === 'guided' && state.guidedPhase === 'practice') {
    const moduleIndex = lessons.findIndex((item) => item.id === lesson.id) + 1;
    return `<section class="screen-panel guided-screen guided-practice-screen" aria-labelledby="practice-heading">
      ${renderModuleProgress()}
      ${renderGuidedPhases()}
      <header class="screen-heading">
        <div class="eyebrow">MÓDULO ${String(moduleIndex).padStart(2, '0')} · PRÁTICA E QUESTÕES</div>
        <h1 id="practice-heading" class="screen-title" data-screen-heading tabindex="-1">${lesson.progressTitle}</h1>
        <p>Monte o circuito pedido e use as medições para conferir seu raciocínio. A bancada fica ao lado das questões.</p>
      </header>
      <div class="guided-practice-layout">
        <section class="guided-bench" aria-label="Bancada do simulador">${renderEditor(true, 'Bancada do Simulador')}</section>
        <section class="guided-notebook" aria-label="Caderno de questões">${renderQuestionCard(lesson)}</section>
      </div>
    </section>`;
  }

  if (state.screen === 'sandbox') {
    return `<section class="screen-panel sandbox-screen" aria-labelledby="sandbox-heading">
      <header class="screen-heading">
        <div class="eyebrow">LABORATÓRIO LIVRE · SANDBOX</div>
        <h1 id="sandbox-heading" class="screen-title" data-screen-heading tabindex="-1">Explore sem roteiro</h1>
        <p>Este espaço começa vazio. Adicione componentes ou abra Modelos de apoio se quiser uma referência editável.</p>
      </header>
      ${renderEditor()}
    </section>`;
  }

  const score = correctAnswerCount();
  return `<section class="screen-panel summary-screen" aria-labelledby="summary-heading">
    <div class="summary-mark" aria-hidden="true">✓</div>
    <div class="eyebrow">PERCURSO CONCLUÍDO</div>
    <h1 id="summary-heading" class="screen-title" data-screen-heading tabindex="-1">Trilha concluída!</h1>
    <p class="summary-lead">Você concluiu os 20 desafios e acertou <strong>${score} de 20</strong>.</p>
    <div class="summary-score" aria-label="${score} respostas corretas de 20 desafios"><strong>${score}<span>/ 20</span></strong><div>${lessons.map((item) => `<span class="score-module"><strong>${item.progressTitle}</strong><span>${state.correctQuestions[item.id].size}/${QUESTIONS_PER_MODULE}</span></span>`).join('')}</div></div>
    <article class="summary-learning"><h2>O que você investigou</h2><p>Tensão, corrente e resistência se relacionam pela Lei de Ohm. Em série, a corrente é comum e as quedas de tensão se somam; em paralelo, a tensão é comum e as correntes dos ramos se somam. As leis de Kirchhoff expressam a conservação de carga nos nós e de energia nas malhas.</p></article>
    <div class="screen-actions summary-actions"><button class="secondary-button" type="button" data-action="restart-guided">Reiniciar Trilha Guiada</button><button class="primary-button" type="button" data-action="open-sandbox">Abrir Sandbox <span aria-hidden="true">→</span></button></div>
  </section>`;
}

function renderFooter(): string {
  return `<footer class="footer"><button class="brand brand-button footer-brand" type="button" data-action="home" aria-label="Voltar ao início"><span class="brand-mark">C</span><span>Circuito<span class="brand-light">Lab</span></span></button><div class="footer-meta"><span>Objeto de Aprendizagem · Física · Ensino Médio</span><span>UFERSA · Prática de Ensino III</span></div><button class="license-badge" type="button" data-action="sources" aria-label="Ver créditos, fontes e licença">CC BY 4.0 <span>ⓘ</span></button></footer>`;
}

function renderAboutModal(): string {
  return `<div class="modal-backdrop" id="about-modal" hidden><section class="about-modal" role="dialog" aria-modal="true" aria-labelledby="about-title"><button class="modal-close" type="button" data-action="close-modal" aria-label="Fechar">×</button><div class="eyebrow">SOBRE O OBJETO</div><h2 id="about-title">Circuito Lab</h2><p>Objeto de aprendizagem com editor livre de circuitos resistivos CC para estudantes do ensino médio.</p><h3>Autoria</h3><p>José Pedro Fagundes Gadelha, Máspoly Gênes de Paiva Filho e Felipe Gabriel Santos da Silva.<br />UFERSA · Prática de Ensino III.</p><h3>Fontes de estudo</h3><ul><li><em>Noções básicas de circuitos elétricos: Lei de Ohm e Leis de Kirchhoff.</em> Projeto VISIR+.</li><li><em>Capítulo III — Circuitos Resistivos.</em></li><li>FERGÜTZ, Marcos. <em>Circuitos elétricos: conceitos básicos.</em> Slides de revisão, 2014.</li></ul><p>Textos e diagramas próprios elaborados para fins didáticos com base nos conceitos dessas fontes. As figuras originais não foram reproduzidas.</p><div class="license-modal">Licença do objeto: <strong>Creative Commons Atribuição 4.0 Internacional (CC BY 4.0)</strong>.</div></section></div>`;
}

function render(): void {
  const app = document.querySelector<HTMLDivElement>('#app');
  if (!app) return;
  const sandboxButton = state.screen === 'sandbox'
    ? '<button class="text-button sandbox-nav-button" type="button" data-action="back-guided">← Voltar para a Trilha</button>'
    : '<button class="text-button sandbox-nav-button" type="button" data-action="open-sandbox">Modo Sandbox</button>';
  app.innerHTML = `
    <header class="topbar">
      <button class="brand brand-button" type="button" data-action="home" aria-label="Circuito Lab, início"><span class="brand-mark">C</span><span>Circuito<span class="brand-light">Lab</span></span></button>
      <div class="topbar-right"><span class="course-tag">FÍSICA · ENSINO MÉDIO</span>${sandboxButton}<button class="text-button" type="button" data-action="sources">Sobre o projeto</button></div>
    </header>
    <main id="main-content" class="app-main">${renderScreen(currentLesson())}${renderFooter()}</main>
    ${renderAboutModal()}`;
  bindEvents();
}

function toolButton(tool: Tool, label: string, icon: string, text: string): string {
  return `<button class="tool-button ${state.tool === tool ? 'active' : ''}" type="button" data-tool="${tool}" aria-pressed="${state.tool === tool}" aria-label="${label}"><span class="tool-icon" aria-hidden="true">${icon}</span><span>${text}</span></button>`;
}

function renderAnalysisMarkup(): string {
  const analysis = getAnalysis();
  const rows = state.components.map((component) => {
    const name = componentName(component);
    if (component.type === 'resistor') {
      const reading = analysis.readings.get(component.id);
      return `<div class="measurement-row"><span><i class="measure-symbol resistor-symbol"></i>${name} · ${formatResistance(component.value)}</span><strong>${reading ? `${formatNumber(reading.voltage)} V <small>·</small> ${formatCurrent(Math.abs(reading.current))}` : 'não energizado'}</strong></div>`;
    }
    if (component.type === 'battery') {
      const current = analysis.batteryCurrents.get(component.id);
      return `<div class="measurement-row"><span><i class="measure-symbol source-symbol">±</i>${name} · fonte CC</span><strong>${formatNumber(component.value)} V <small>·</small> ${current === undefined ? '—' : `${formatCurrent(Math.abs(current))} fornecidos`}</strong></div>`;
    }
    return `<div class="measurement-row"><span><i class="measure-symbol switch-symbol">${component.closed ? '●' : '○'}</i>${name} · chave ${component.closed ? 'fechada' : 'aberta'}</span><strong>${component.closed ? 'condução' : 'sem corrente'}</strong></div>`;
  }).join('');
  return `<div class="analysis-status ${analysis.error ? 'has-error' : ''}" role="status"><span class="status-light"></span>${analysisMessage(analysis)}</div>${rows ? `<div class="measurements-list"><div class="measurements-heading">LEITURAS DO CIRCUITO <span>CC ideal</span></div>${rows}</div>` : ''}`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character);
}

function updateMessage(message: string): void {
  state.message = message;
  const output = document.querySelector<HTMLSpanElement>('#editor-message');
  if (output) output.textContent = message;
}

function canvasPoint(event: PointerEvent | MouseEvent): Point {
  const canvas = document.querySelector<SVGSVGElement>('#circuit-canvas');
  if (!canvas) return { x: 0, y: 0 };
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * HEIGHT,
  };
}

function deleteSelected(): void {
  if (!state.selectedId) return;
  const id = state.selectedId;
  state.wires = state.wires.filter((wire) => !wire.from.startsWith(`${id}:`) && !wire.to.startsWith(`${id}:`));
  state.components = state.components.filter((component) => component.id !== id);
  pruneJunctions();
  state.selectedId = null;
  state.pendingTerminal = null;
  updateMessage('Componente removido. Os fios ligados a ele também foram retirados.');
  renderInspectorAndAnalysis();
}

function rotateSelected(): void {
  if (state.selectedId) rotateComponent(state.selectedId);
}

function rotateComponent(id: string): void {
  const component = state.components.find((item) => item.id === id);
  if (!component) return;
  component.orientation = component.orientation === 'h' ? 'v' : 'h';
  updateMessage(`${componentName(component)} girado. As conexões foram atualizadas.`);
  renderInspectorAndAnalysis();
}

function applyPreset(topicId: TopicId): void {
  const battery: Component = { id: 'battery-1', type: 'battery', x: 144, y: 240, orientation: 'v', value: 6 };
  const resistor = (id: string, x: number, y: number, orientation: 'h' | 'v' = 'h'): Component => ({ id, type: 'resistor', x, y, orientation, value: 1000 });
  const components: Component[] = [battery];
  const wires: Wire[] = [];
  const connect = (id: string, from: string, to: string): void => { wires.push({ id, from, to, points: [] }); };
  if (topicId === 'ohm') {
    components.push(resistor('resistor-1', 384, 216));
    connect('wire-1', terminalId(battery.id, 'a'), terminalId('resistor-1', 'a'));
    connect('wire-2', terminalId('resistor-1', 'b'), terminalId(battery.id, 'b'));
  } else if (topicId === 'series') {
    components.push(resistor('resistor-1', 336, 216), resistor('resistor-2', 480, 216));
    connect('wire-1', terminalId(battery.id, 'a'), terminalId('resistor-1', 'a'));
    connect('wire-2', terminalId('resistor-1', 'b'), terminalId('resistor-2', 'a'));
    connect('wire-3', terminalId('resistor-2', 'b'), terminalId(battery.id, 'b'));
  } else {
    components.push(resistor('resistor-1', 336, 144, 'v'), resistor('resistor-2', 480, 144, 'v'));
    connect('wire-1', terminalId(battery.id, 'a'), terminalId('resistor-1', 'a'));
    connect('wire-2', terminalId('resistor-1', 'a'), terminalId('resistor-2', 'a'));
    connect('wire-3', terminalId(battery.id, 'b'), terminalId('resistor-1', 'b'));
    connect('wire-4', terminalId('resistor-1', 'b'), terminalId('resistor-2', 'b'));
  }
  state.components = components;
  state.wires = wires;
  state.junctions = [];
  state.wireDraft = null;
  state.selectedId = null;
  state.selectedWireId = null;
  state.pendingTerminal = null;
  const wireNumbers = wires.map((wire) => Number(wire.id.slice('wire-'.length))).filter(Number.isFinite);
  state.nextId = Math.max(0, ...wireNumbers) + 1;
  state.tool = 'select';
  const label = lessons.find((lesson) => lesson.id === topicId)?.shortTitle ?? 'circuito';
  updateMessage(`Modelo de ${label} carregado. Os componentes e as conexões podem ser editados.`);
  render();
}

function resetCircuitModel(): void {
  state.components = [];
  state.wires = [];
  state.junctions = [];
  state.wireDraft = null;
  state.selectedId = null;
  state.selectedWireId = null;
  state.pendingTerminal = null;
  state.tool = 'select';
  state.nextId = 1;
  updateMessage('Circuito limpo. Escolha uma fonte, um resistor ou uma chave para começar.');
}

function clearCircuit(): void {
  resetCircuitModel();
  render();
}

function bindEvents(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-module]').forEach((button) => {
    button.addEventListener('click', () => {
      const lesson = lessons.find((item) => item.id === button.dataset.module);
      if (!lesson || !isModuleUnlocked(lesson.id)) return;
      state.lesson = lesson.id;
      state.guidedPhase = 'study';
      state.screen = 'guided';
      state.selectedOption = -1;
      state.checked = false;
      state.tool = 'select';
      render();
      document.querySelector<HTMLButtonElement>(`[data-module="${lesson.id}"]`)?.focus({ preventScroll: true });
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-guided-phase]').forEach((button) => {
    button.addEventListener('click', () => {
      const phase = button.dataset.guidedPhase;
      if (phase !== 'study' && phase !== 'exploration' && phase !== 'practice') return;
      const lesson = currentLesson();
      if (phase === 'exploration' && !isStudyComplete(lesson)) return;
      if (phase === 'practice' && !isExplorationComplete(lesson)) return;
      if (phase === 'exploration' && state.guidedPhase !== 'exploration') resetCircuitModel();
      state.guidedPhase = phase;
      state.screen = 'guided';
      state.selectedOption = -1;
      state.checked = false;
      render();
      document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
    });
  });
  document.querySelector<HTMLElement>('#exploration-missions')?.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest('[data-ready-for-questions]')) return;
    handleAction('ready-for-questions');
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach((button) => {
    button.addEventListener('click', () => {
      const requestedTool = button.dataset.tool;
      if (requestedTool !== 'select' && requestedTool !== 'wire' && requestedTool !== 'battery' && requestedTool !== 'resistor' && requestedTool !== 'switch' && requestedTool !== 'eraser') return;
      const tool: Tool = requestedTool;
      state.tool = tool;
      state.pendingTerminal = null;
      if (tool !== 'wire') state.wireDraft = null;
      updateMessage(tool === 'wire'
        ? 'Clique em um terminal para iniciar. Clique na grade para criar quinas e em outro terminal ou fio para concluir.'
        : tool === 'select'
          ? 'Arraste um componente para mover, arraste a partir de um terminal para ligar, ou pressione R para girar.'
          : tool === 'eraser'
            ? 'Passe sobre um fio ou componente e clique para apagar.'
            : `Clique em um espaço vazio da grade para posicionar: ${tool === 'battery' ? 'fonte CC' : tool === 'resistor' ? 'resistor' : 'chave'}.`);
      render();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = lessons.find((lesson) => lesson.id === button.dataset.preset)?.id;
      if (id) applyPreset(id);
    });
  });
  document.querySelector<HTMLButtonElement>('[data-preset-menu]')?.addEventListener('click', () => {
    const menu = document.querySelector<HTMLDivElement>('#preset-menu');
    const button = document.querySelector<HTMLButtonElement>('[data-preset-menu]');
    if (menu && button) {
      menu.hidden = !menu.hidden;
      button.setAttribute('aria-expanded', String(!menu.hidden));
    }
  });
  document.querySelectorAll<HTMLButtonElement>('[data-option]').forEach((button) => {
    button.addEventListener('click', () => {
      state.selectedOption = Number(button.dataset.option);
      render();
      document.querySelector<HTMLButtonElement>(`[data-option="${state.selectedOption}"]`)?.focus({ preventScroll: true });
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
    button.addEventListener('click', () => handleAction(button.dataset.action ?? ''));
  });
  const canvas = document.querySelector<SVGSVGElement>('#circuit-canvas');
  if (canvas) {
    canvas.addEventListener('pointerdown', (event) => {
      if (!(event.target instanceof Element)) return;
      state.suppressCanvasClick = false;
      const handle = event.target.closest<SVGGElement>('[data-rotate-handle]');
      if (handle) {
        event.preventDefault();
        rotateSelected();
        return;
      }
      const point = canvasPoint(event);
      const terminal = event.target.closest<SVGGElement>('[data-terminal]')?.dataset.terminal;
      if (terminal && (state.tool === 'select' || state.tool === 'wire')) {
        event.preventDefault();
        if (state.wireDraft) return;
        state.selectedId = terminal.split(':')[0];
        state.selectedWireId = null;
        state.wireDraft = { from: terminal, points: [], cursor: point, pointerId: event.pointerId, moved: false };
        canvas.setPointerCapture(event.pointerId);
        event.target.closest<SVGGElement>('[data-component-id]')?.classList.add('selected');
        renderInspector();
        updateWirePreviewElement();
        updateMessage('Arraste até outro terminal ou trecho de fio; mova-se pela grade para criar um ponto final.');
        return;
      }
      if (state.tool !== 'select') return;
      const componentGroup = event.target.closest<SVGGElement>('[data-component-id]');
      const id = componentGroup?.dataset.componentId;
      if (id) {
        const component = state.components.find((item) => item.id === id);
        if (!component) return;
        state.selectedId = id;
        state.selectedWireId = null;
        canvas.querySelectorAll('.component.selected').forEach((item) => item.classList.remove('selected'));
        componentGroup.classList.add('selected');
        renderInspector();
        if (event.ctrlKey) {
          state.rotating = { id, pointerId: event.pointerId, start: point, rotated: false };
          canvas.setPointerCapture(event.pointerId);
        } else {
          state.suppressCanvasClick = true;
          state.dragging = { id, pointerId: event.pointerId, offsetX: point.x - component.x, offsetY: point.y - component.y };
          canvas.setPointerCapture(event.pointerId);
        }
        return;
      }
      const wireGroup = event.target.closest<SVGGElement>('[data-wire-id]');
      if (wireGroup?.dataset.wireId) {
        state.selectedId = null;
        state.selectedWireId = wireGroup.dataset.wireId;
        canvas.querySelectorAll('.wire-segment.selected').forEach((item) => item.classList.remove('selected'));
        wireGroup.classList.add('selected');
        renderInspector();
      }
    });
    canvas.addEventListener('pointermove', (event) => {
      const point = canvasPoint(event);
      if (state.wireDraft?.pointerId === null) {
        state.wireDraft.cursor = { x: snap(point.x), y: snap(point.y) };
        const start = endpointPoint(state.wireDraft.from);
        const preview = canvas.querySelector<SVGPathElement>('.wire-preview');
        if (start && preview) preview.setAttribute('d', makeWirePath(start, state.wireDraft.cursor, state.wireDraft.points));
      }
      if (state.wireDraft?.pointerId === event.pointerId) {
        const start = endpointPoint(state.wireDraft.from);
        if (start && Math.hypot(point.x - start.x, point.y - start.y) > 4) state.wireDraft.moved = true;
        state.wireDraft.cursor = { x: snap(point.x), y: snap(point.y) };
        const preview = canvas.querySelector<SVGPathElement>('.wire-preview');
        if (preview && start) preview.setAttribute('d', makeWirePath(start, state.wireDraft.cursor, state.wireDraft.points));
      }
      if (state.rotating?.pointerId === event.pointerId) {
        const rotation = state.rotating;
        if (!rotation.rotated && Math.hypot(point.x - rotation.start.x, point.y - rotation.start.y) >= GRID / 2) {
          rotateComponent(rotation.id);
          rotation.rotated = true;
        }
      }
      if (state.dragging?.pointerId === event.pointerId) {
        const component = state.components.find((item) => item.id === state.dragging?.id);
        if (!component) return;
        component.x = Math.min(WIDTH - GRID, Math.max(GRID, snap(point.x - state.dragging.offsetX)));
        component.y = Math.min(HEIGHT - GRID, Math.max(GRID, snap(point.y - state.dragging.offsetY)));
        updateDraggedComponent(component);
      }
    });
    const stopPointerOperation = (event: PointerEvent): void => {
      if (state.wireDraft?.pointerId === event.pointerId) {
        const draft = state.wireDraft;
        if (event.type === 'pointercancel') {
          state.wireDraft = null;
          removeWirePreviewElement();
        } else if (!draft.moved && state.tool === 'wire') {
          draft.pointerId = null;
          draft.cursor = endpointPoint(draft.from) ?? draft.cursor;
          updateMessage('Fio iniciado. Clique na grade para criar quinas ou em um terminal ou fio para concluir.');
          updateWirePreviewElement();
        } else {
          if (!draft.moved) {
            state.wireDraft = null;
            removeWirePreviewElement();
          } else {
            const hit = document.elementFromPoint(event.clientX, event.clientY);
            const terminalTarget = hit instanceof Element ? hit.closest<SVGGElement>('[data-terminal]')?.dataset.terminal : undefined;
            const wireId = hit instanceof Element ? hit.closest<SVGGElement>('[data-wire-id]')?.dataset.wireId : undefined;
            if (terminalTarget) finishWireDraft(terminalTarget);
            else if (wireId) {
              const junctionId = splitWireAtPoint(wireId, canvasPoint(event));
              if (junctionId) finishWireDraft(junctionId);
              else finishWireAtCanvas(canvasPoint(event));
            } else finishWireAtCanvas(canvasPoint(event));
          }
        }
        state.suppressCanvasClick = event.type === 'pointercancel' || draft.moved;
      }
      if (state.dragging?.pointerId === event.pointerId) {
        state.dragging = null;
        renderInspector();
        renderAnalysis();
      }
      if (state.rotating?.pointerId === event.pointerId) state.rotating = null;
      if (event.type === 'pointercancel') state.suppressCanvasClick = false;
    };
    canvas.addEventListener('pointerup', stopPointerOperation);
    canvas.addEventListener('pointercancel', stopPointerOperation);
    canvas.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      if (state.suppressCanvasClick) {
        state.suppressCanvasClick = false;
        return;
      }
      if (state.tool === 'eraser') {
        const wireId = event.target.closest<SVGGElement>('[data-wire-id]')?.dataset.wireId;
        if (wireId) {
          state.wires = state.wires.filter((wire) => wire.id !== wireId);
          pruneJunctions();
          state.selectedWireId = null;
          updateMessage('Fio apagado pela borracha.');
          renderInspectorAndAnalysis();
          return;
        }
        const componentId = event.target.closest<SVGGElement>('[data-component-id]')?.dataset.componentId;
        if (componentId) {
          state.selectedId = componentId;
          deleteSelected();
          return;
        }
        updateMessage('A borracha apaga um fio ou componente. Clique sobre o item desejado.');
        return;
      }
      const terminal = event.target.closest<SVGGElement>('[data-terminal]')?.dataset.terminal;
      if (terminal && state.wireDraft?.pointerId === null) {
        if (terminal === state.wireDraft.from) return;
        finishWireDraft(terminal);
        return;
      }
      if (terminal && state.tool === 'wire') {
        connectTerminal(terminal);
        return;
      }
      if (state.wireDraft && state.wireDraft.pointerId === null) {
        const wireId = event.target.closest<SVGGElement>('[data-wire-id]')?.dataset.wireId;
        if (wireId) {
          const junctionId = splitWireAtPoint(wireId, canvasPoint(event));
          if (junctionId) finishWireDraft(junctionId);
          return;
        }
        const point = canvasPoint(event);
        const start = endpointPoint(state.wireDraft.from);
        if (start && Math.hypot(point.x - start.x, point.y - start.y) < 16) return;
        const vertex = { x: snap(point.x), y: snap(point.y) };
        state.wireDraft.points.push(vertex);
        state.wireDraft.cursor = vertex;
        updateMessage('Quina fixada. Continue pela grade ou selecione um terminal ou fio para concluir.');
        renderCanvasContents();
        return;
      }
      const wireId = event.target.closest<SVGGElement>('[data-wire-id]')?.dataset.wireId;
      if (wireId && state.tool === 'select') {
        state.selectedId = null;
        state.selectedWireId = wireId;
        renderInspector();
        renderCanvasContents();
        return;
      }
      if (event.target.closest('[data-component-id]')) return;
      if (state.tool === 'wire') {
        if (state.wireDraft) {
          const point = canvasPoint(event);
          const vertex = { x: snap(point.x), y: snap(point.y) };
          state.wireDraft.points.push(vertex);
          state.wireDraft.cursor = vertex;
          updateMessage('Quina fixada. Clique em outro terminal ou fio para concluir o traçado.');
          renderCanvasContents();
        } else updateMessage('Clique em um terminal para iniciar o fio. Clique na grade para criar quinas.');
        return;
      }
      if (state.tool === 'battery' || state.tool === 'resistor' || state.tool === 'switch') {
        addComponent(state.tool, canvasPoint(event));
        return;
      }
      state.selectedId = null;
      state.selectedWireId = null;
      renderInspector();
      renderCanvasContents();
    });
    canvas.addEventListener('keydown', (event) => {
      if ((event.key !== 'Enter' && event.key !== ' ') || !(event.target instanceof Element)) return;
      if (event.target.closest('[data-rotate-handle]')) {
        event.preventDefault();
        rotateSelected();
        return;
      }
      const terminal = event.target.closest<SVGGElement>('[data-terminal]')?.dataset.terminal;
      if (terminal && state.tool === 'wire') {
        event.preventDefault();
        connectTerminal(terminal);
        return;
      }
      if (state.tool !== 'select') return;
      const wireGroup = event.target.closest<SVGGElement>('[data-wire-id]');
      if (wireGroup?.dataset.wireId) {
        event.preventDefault();
        state.selectedId = null;
        state.selectedWireId = wireGroup.dataset.wireId;
        canvas.querySelectorAll('.wire-segment.selected').forEach((item) => item.classList.remove('selected'));
        wireGroup.classList.add('selected');
        renderInspector();
        return;
      }
      const componentGroup = event.target.closest<SVGGElement>('[data-component-id]');
      if (componentGroup?.dataset.componentId) {
        event.preventDefault();
        state.selectedId = componentGroup.dataset.componentId;
        state.selectedWireId = null;
        canvas.querySelectorAll('.component.selected').forEach((item) => item.classList.remove('selected'));
        componentGroup.classList.add('selected');
        renderInspector();
      }
    });
    canvas.addEventListener('dblclick', (event) => {
      if (!(event.target instanceof Element)) return;
      const componentId = event.target.closest<SVGGElement>('[data-component-id]')?.dataset.componentId;
      if (!componentId) return;
      state.selectedId = componentId;
      state.selectedWireId = null;
      rotateComponent(componentId);
    });
  }
}

function renderInspectorMeasurements(component: Component): void {
  const inspector = document.querySelector<HTMLDivElement>('#component-inspector');
  const currentInput = inspector?.querySelector<HTMLInputElement>('[data-property="value"]');
  if (currentInput && document.activeElement !== currentInput) currentInput.value = String(component.value);
  const analysis = getAnalysis();
  const reading = analysis.readings.get(component.id);
  const measurements = inspector?.querySelectorAll<HTMLElement>('.measurement strong');
  if (component.type === 'resistor' && measurements?.length === 2) {
    measurements[0].textContent = reading ? `${formatNumber(reading.voltage)} V` : 'sem malha energizada';
    measurements[1].textContent = reading ? `${formatCurrent(Math.abs(reading.current))} ${reading.current >= 0 ? 'a → b' : 'b → a'}` : '—';
  }
  if (component.type === 'battery' && measurements?.length === 1) {
    const current = analysis.batteryCurrents.get(component.id);
    measurements[0].textContent = current === undefined ? '—' : formatCurrent(Math.abs(current));
  }
}

function projectToSegment(point: Point, from: Point, to: Point): { point: Point; distance: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lengthSquared = dx * dx + dy * dy;
  const ratio = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((point.x - from.x) * dx + (point.y - from.y) * dy) / lengthSquared));
  const projected = { x: from.x + ratio * dx, y: from.y + ratio * dy };
  return { point: projected, distance: Math.hypot(point.x - projected.x, point.y - projected.y) };
}

function splitWireAtPoint(wireId: string, point: Point): string | null {
  const wire = state.wires.find((item) => item.id === wireId);
  if (!wire) return null;
  const from = endpointPoint(wire.from);
  const to = endpointPoint(wire.to);
  if (!from || !to) return null;
  const route = orthogonalRoute(from, to, wire.points);
  let best: { point: Point; distance: number; index: number } | null = null;
  for (let index = 1; index < route.length; index++) {
    const projection = projectToSegment(point, route[index - 1], route[index]);
    if (!best || projection.distance < best.distance) best = { ...projection, index };
  }
  if (!best || best.distance > 20) return null;
  if (Math.hypot(best.point.x - from.x, best.point.y - from.y) < 2) return wire.from;
  if (Math.hypot(best.point.x - to.x, best.point.y - to.y) < 2) return wire.to;

  const junctionId = `junction-${state.nextId++}`;
  state.junctions.push({ id: junctionId, ...best.point });
  const before = [...route.slice(1, best.index), best.point];
  const after = route.slice(best.index, -1);
  state.wires = state.wires.filter((item) => item.id !== wireId);
  state.wires.push(
    { id: wireId, from: wire.from, to: junctionId, points: before },
    { id: `wire-${state.nextId++}`, from: junctionId, to: wire.to, points: after },
  );
  return junctionId;
}

function finishWireDraft(target: string): void {
  const draft = state.wireDraft;
  if (!draft || target === draft.from) return;
  const duplicate = state.wires.some((wire) => (wire.from === draft.from && wire.to === target) || (wire.to === draft.from && wire.from === target));
  if (duplicate) {
    state.wireDraft = null;
    updateMessage('Esses pontos já estão conectados por um fio.');
    renderCanvasContents();
    return;
  }
  const from = endpointPoint(draft.from);
  const to = endpointPoint(target);
  if (!from || !to) return;
  state.wires.push({ id: `wire-${state.nextId++}`, from: draft.from, to: target, points: [...draft.points] });
  state.wireDraft = null;
  state.pendingTerminal = null;
  state.selectedWireId = null;
  updateMessage('Fio conectado. Os nós e as medidas foram atualizados.');
  renderCanvasContents();
  renderInspector();
  renderAnalysis();
}

function finishWireAtCanvas(point: Point): void {
  const draft = state.wireDraft;
  if (!draft || draft.pointerId === null) return;
  const snapped = { x: snap(point.x), y: snap(point.y) };
  if (draft.points.length === 0 && Math.hypot(snapped.x - (endpointPoint(draft.from)?.x ?? snapped.x), snapped.y - (endpointPoint(draft.from)?.y ?? snapped.y)) < 1) {
    state.wireDraft = null;
    renderCanvasContents();
    return;
  }
  const endpointId = `junction-${state.nextId++}`;
  state.junctions.push({ id: endpointId, ...snapped });
  state.wires.push({ id: `wire-${state.nextId++}`, from: draft.from, to: endpointId, points: [...draft.points] });
  state.wireDraft = null;
  updateMessage('Trecho de fio finalizado em um novo ponto de conexão.');
  renderInspectorAndAnalysis();
}

function connectTerminal(terminal: string): void {
  if (!state.wireDraft) {
    const point = endpointPoint(terminal);
    if (!point) return;
    state.wireDraft = { from: terminal, points: [], cursor: point, pointerId: null, moved: false };
    updateMessage('Fio iniciado. Clique na grade para criar quinas ou em outro terminal para concluir.');
    renderCanvasContents();
    return;
  }
  finishWireDraft(terminal);
}

function handleCommand(command: string): void {
  const component = state.components.find((item) => item.id === state.selectedId);
  if (command === 'clear') clearCircuit();
  if (command === 'rotate') rotateSelected();
  if (command === 'delete') deleteSelected();
  if (command === 'delete-wire' && state.selectedWireId) {
    state.wires = state.wires.filter((wire) => wire.id !== state.selectedWireId);
    pruneJunctions();
    state.selectedWireId = null;
    updateMessage('Fio removido.');
    renderInspectorAndAnalysis();
  }
  if (command === 'toggle-switch' && component?.type === 'switch') {
    component.closed = !component.closed;
    updateMessage(`${componentName(component)} ${component.closed ? 'fechada' : 'aberta'}. A análise foi atualizada.`);
    renderInspectorAndAnalysis();
  }
}

function handleAction(action: string): void {
  if (action === 'next-slide' || action === 'previous-slide') {
    const current = state.slideIndex[state.lesson];
    const last = lessonSlides[state.lesson].length - 1;
    state.slideIndex[state.lesson] = action === 'next-slide'
      ? Math.min(last, current + 1)
      : Math.max(0, current - 1);
    render();
    document.querySelector<HTMLElement>('.slides-header h2')?.focus({ preventScroll: true });
  }
  if (action === 'check' && state.selectedOption >= 0 && !state.checked) {
    const question = currentQuestion();
    state.answeredQuestions[state.lesson].add(state.questionIndex[state.lesson]);
    if (state.selectedOption === question.answer) {
      state.correctQuestions[state.lesson].add(state.questionIndex[state.lesson]);
    }
    state.checked = true;
    render();
    document.querySelector<HTMLElement>('.feedback')?.focus({ preventScroll: true });
  }
  if (action === 'next-question' && state.checked) {
    const questionIndex = state.questionIndex[state.lesson];
    if (questionIndex < QUESTIONS_PER_MODULE - 1) {
      state.questionIndex[state.lesson] = questionIndex + 1;
    } else {
      if (!isModuleComplete(state.lesson)) return;
      const currentIndex = lessons.findIndex((lesson) => lesson.id === state.lesson);
      if (currentIndex === lessons.length - 1) {
        state.screen = 'summary';
      } else {
        const nextLesson = lessons[currentIndex + 1];
        state.lesson = nextLesson.id;
        state.guidedPhase = 'study';
        resetCircuitModel();
      }
    }
    state.selectedOption = -1;
    state.checked = false;
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'start-guided') {
    state.lesson = lessons.find((lesson) => !isModuleComplete(lesson.id))?.id ?? lessons[0].id;
    state.screen = 'guided';
    state.guidedPhase = 'study';
    state.selectedOption = -1;
    state.checked = false;
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'begin-exploration' && isStudyComplete(currentLesson())) {
    resetCircuitModel();
    state.screen = 'guided';
    state.guidedPhase = 'exploration';
    state.selectedOption = -1;
    state.checked = false;
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'ready-for-questions' && state.guidedPhase === 'exploration' && isExplorationComplete(currentLesson())) {
    state.screen = 'guided';
    state.guidedPhase = 'practice';
    state.selectedOption = -1;
    state.checked = false;
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'open-sandbox') {
    resetCircuitModel();
    state.screen = 'sandbox';
    state.selectedOption = -1;
    state.checked = false;
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'back-guided') {
    resetCircuitModel();
    state.screen = 'guided';
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'home') {
    state.screen = 'welcome';
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'restart-guided') {
    state.lesson = lessons[0].id;
    state.screen = 'guided';
    state.guidedPhase = 'study';
    state.slideIndex = { ohm: 0, series: 0, parallel: 0, kirchhoff: 0 };
    state.questionIndex = { ohm: 0, series: 0, parallel: 0, kirchhoff: 0 };
    state.answeredQuestions = { ohm: new Set(), series: new Set(), parallel: new Set(), kirchhoff: new Set() };
    state.correctQuestions = { ohm: new Set(), series: new Set(), parallel: new Set(), kirchhoff: new Set() };
    state.selectedOption = -1;
    state.checked = false;
    resetCircuitModel();
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'sources') {
    const modal = document.querySelector<HTMLDivElement>('#about-modal');
    if (modal) modal.hidden = false;
    document.querySelector<HTMLButtonElement>('.modal-close')?.focus();
  }
  if (action === 'close-modal') {
    const modal = document.querySelector<HTMLDivElement>('#about-modal');
    if (modal) modal.hidden = true;
    document.querySelector<HTMLButtonElement>('[data-action="sources"]')?.focus();
  }
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    const modal = document.querySelector<HTMLDivElement>('#about-modal');
    if (modal && !modal.hidden) modal.hidden = true;
    if (state.pendingTerminal) {
      state.pendingTerminal = null;
      updateMessage('Conexão cancelada.');
      renderCanvasContents();
    }
    if (state.wireDraft) {
      state.wireDraft = null;
      state.pendingTerminal = null;
      updateMessage('Traçado de fio cancelado.');
      renderCanvasContents();
    }
  }
  if ((event.key === 'Delete' || event.key === 'Backspace') && !(event.target instanceof HTMLInputElement)) {
    if (state.selectedWireId) {
      state.wires = state.wires.filter((wire) => wire.id !== state.selectedWireId);
      pruneJunctions();
      state.selectedWireId = null;
      updateMessage('Fio removido.');
      renderInspectorAndAnalysis();
    } else deleteSelected();
  }
  if ((event.key === 'r' || event.key === 'R') && !event.ctrlKey && !event.altKey && !event.metaKey && !(event.target instanceof HTMLInputElement) && state.selectedId && document.querySelector('#circuit-canvas')) {
    event.preventDefault();
    rotateSelected();
  }
});

document.addEventListener('click', (event) => {
  const target = event.target;
  if (target instanceof Element) {
    const command = target.closest<HTMLButtonElement>('[data-command]');
    if (command) {
      handleCommand(command.dataset.command ?? '');
      return;
    }
  }
  const modal = document.querySelector<HTMLDivElement>('#about-modal');
  if (target === modal && modal) modal.hidden = true;
});

document.addEventListener('input', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.dataset.property !== 'value') return;
  const component = state.components.find((item) => item.id === state.selectedId);
  const value = Number(input.value);
  if (!component || !Number.isFinite(value) || value <= 0) {
    updateMessage('Informe um valor maior que zero para continuar a simulação.');
    return;
  }
  component.value = value;
  renderCanvasContents();
  renderAnalysis();
  renderInspectorMeasurements(component);
});

render();
