export const PRICE_GROWTH_RATE = 1.15;
export const INITIAL_ASCENSION_BITS = 1_000;
export const PRESTIGE_CURVE_EXPONENT = 2.5;
export const PRESTIGE_BONUS_PER_POINT = 0.25;
export const SAVE_STORAGE_KEY = "clicker-project-save-v2";
export const MAX_OFFLINE_SECONDS = 8 * 60 * 60; // 8 horas

export type BuyMode = "1" | "10" | "max";

export type UpgradeId =
  | "disquete"
  | "autoclicker"
  | "macro_script"
  | "cd"
  | "dvd"
  | "pendrive"
  | "turbo_bus"
  | "hd"
  | "ram"
  | "internet"
  | "mainframe"
  | "hyper_thread"
  | "gpu_cluster"
  | "clock_multiplier"
  | "quantum_pc"
  | "ai_core"
  | "neural_link"
  | "quantum_swarm"
  | "dyson_server"
  | "singularity_os";

export interface UpgradeItem {
  id: UpgradeId;
  nome: string;
  descricao: string;
  quantidade: number;
  precoBase: number;
  preco: number;
  multiplicador: number;
  clicksPerSecond?: number;
  extraClicksPerManual?: number;
  speedBonus?: number;
}

export type PrestigeBranch = "core" | "click" | "auto" | "economy" | "emp" | "omega";

export type PrestigeSkillId =
  | "kernel_boot"
  // Ramo Clique & Crítico
  | "rapid_fire"
  | "crit_mastery"
  | "combo_mastery"
  | "precision_click"
  | "hyper_combo"
  | "overclock_turbo"
  | "god_finger"
  // Ramo Automação & Bots
  | "start_auto"
  | "bot_overclock"
  | "offline_boost"
  | "auto_crit"
  | "offline_vault"
  | "swarm_protocol"
  | "self_replicator"
  // Ramo Economia & Prestígio
  | "shop_discount"
  | "compound_interest"
  | "wholesale_deal"
  | "prestige_amplifier"
  | "starter_pack"
  | "quantum_economy"
  | "ascension_echo"
  // Ramo EMP & Glitches
  | "emp_overdrive"
  | "emp_capacitor"
  | "glitch_magnet"
  | "frenzy_extender"
  | "jackpot_hacker"
  | "emp_singularity"
  | "glitch_overlord"
  // Convergência Ômega
  | "neural_synergy"
  | "cyber_dominion"
  | "omega_singularity";

export interface PrestigeSkillDef {
  id: PrestigeSkillId;
  nome: string;
  descricao: string;
  custo: number;
  branch: PrestigeBranch;
  tier: number;
  requires: PrestigeSkillId[];
  x: number;
  y: number;
}

export type AchievementId =
  | "first_click"
  | "fifty_clicks"
  | "first_upgrade"
  | "ten_upgrades"
  | "hundred_bits"
  | "kilobit"
  | "million_bits"
  | "first_ascension"
  | "mainframe_master"
  | "crit_hit"
  | "overclock_mode"
  | "glitch_hunter"
  | "quantum_era"
  | "combo_king"
  | "emp_master"
  | "singularity_era"
  | "tree_architect"
  | "omega_ascended";

export interface AchievementDef {
  id: AchievementId;
  titulo: string;
  descricao: string;
}

export interface PcTier {
  nome: string;
  minBits: number;
  badgeClass: string;
}

export interface OfflineReport {
  elapsedSec: number;
  bitsEarned: number;
  efficiency: number;
}

export interface GameState {
  nome: string;
  bits: number;
  contAsc: number;
  nextAscBits: number;
  prestigeLevel: number;
  prestigeCurrency: number;
  ascensionCount: number;
  totalClicks: number;
  totalBitsEarned: number;
  upgrades: UpgradeItem[];
  prestigeSkills: PrestigeSkillId[];
  achievements: AchievementId[];
  soundEnabled: boolean;
  critCount: number;
  overclockCount: number;
  glitchesCaught: number;
  maxCombo: number;
  empCount: number;
  isAscending: boolean;
}

export const PRESTIGE_TREE_WIDTH = 1400;
export const PRESTIGE_TREE_HEIGHT = 1140;

export const PRESTIGE_SKILLS: PrestigeSkillDef[] = [
  // Tier 0 — Núcleo
  {
    id: "kernel_boot",
    nome: "Boot do Kernel",
    descricao: "Nó raiz da árvore: +15% de Bits globais em todas as fontes.",
    custo: 1,
    branch: "core",
    tier: 0,
    requires: [],
    x: 700,
    y: 70,
  },

  // === RAMO 1: CLIQUE & CRÍTICO ===
  {
    id: "rapid_fire",
    nome: "Disparo Contínuo",
    descricao: "Dobra a velocidade ao segurar clique/tecla e adiciona +2 cliques por ação manual.",
    custo: 2,
    branch: "click",
    tier: 1,
    requires: ["kernel_boot"],
    x: 200,
    y: 210,
  },
  {
    id: "crit_mastery",
    nome: "Algoritmo Crítico",
    descricao: "Chance de crítico sobe para 15% e multiplicador crítico para 5x.",
    custo: 2,
    branch: "click",
    tier: 2,
    requires: ["rapid_fire"],
    x: 115,
    y: 360,
  },
  {
    id: "combo_mastery",
    nome: "Mestre do Combo",
    descricao: "Combo máximo sobe para 3.0x e demora o dobro do tempo para expirar.",
    custo: 2,
    branch: "click",
    tier: 2,
    requires: ["rapid_fire"],
    x: 285,
    y: 360,
  },
  {
    id: "precision_click",
    nome: "Pulso Cirúrgico",
    descricao: "Chance de crítico sobe para 25% e multiplicador crítico para 7x.",
    custo: 3,
    branch: "click",
    tier: 3,
    requires: ["crit_mastery"],
    x: 115,
    y: 515,
  },
  {
    id: "hyper_combo",
    nome: "Sobrecarga Combo",
    descricao: "Combo acumula 2x mais rápido (+0.1x a cada 5 cliques) com teto de 5.0x.",
    custo: 3,
    branch: "click",
    tier: 3,
    requires: ["combo_mastery"],
    x: 285,
    y: 515,
  },
  {
    id: "overclock_turbo",
    nome: "Overclock Extremo",
    descricao: "Overclock carrega 50% mais rápido, dura 15s e multiplica por 3x.",
    custo: 4,
    branch: "click",
    tier: 4,
    requires: ["precision_click", "hyper_combo"],
    x: 200,
    y: 665,
  },
  {
    id: "god_finger",
    nome: "Dedo Quântico",
    descricao: "+5 cliques extras por ação manual e multiplicador crítico sobe para 10x.",
    custo: 6,
    branch: "click",
    tier: 5,
    requires: ["overclock_turbo"],
    x: 200,
    y: 805,
  },

  // === RAMO 2: AUTOMAÇÃO & BOTS ===
  {
    id: "start_auto",
    nome: "Boot Automático",
    descricao: "Começa toda nova run já com 1 Auto-Clicker grátis.",
    custo: 1,
    branch: "auto",
    tier: 1,
    requires: ["kernel_boot"],
    x: 530,
    y: 210,
  },
  {
    id: "bot_overclock",
    nome: "Clock de Bots",
    descricao: "Aumenta em +50% a velocidade global de todos os Auto-Clickers.",
    custo: 2,
    branch: "auto",
    tier: 2,
    requires: ["start_auto"],
    x: 445,
    y: 360,
  },
  {
    id: "offline_boost",
    nome: "Mineração Offline",
    descricao: "Aumenta a eficiência da produção offline de 50% para 100%.",
    custo: 1,
    branch: "auto",
    tier: 2,
    requires: ["start_auto"],
    x: 615,
    y: 360,
  },
  {
    id: "auto_crit",
    nome: "Bots Críticos",
    descricao: "Cliques automáticos passam a ter metade da sua chance de crítico.",
    custo: 3,
    branch: "auto",
    tier: 3,
    requires: ["bot_overclock"],
    x: 445,
    y: 515,
  },
  {
    id: "offline_vault",
    nome: "Cofre Offline",
    descricao: "Limite de mineração offline sobe para 16 horas com 150% de eficiência.",
    custo: 3,
    branch: "auto",
    tier: 3,
    requires: ["offline_boost"],
    x: 615,
    y: 515,
  },
  {
    id: "swarm_protocol",
    nome: "Protocolo Enxame",
    descricao: "Bots ganham 100% da sua chance de crítico e +100% de velocidade extra.",
    custo: 4,
    branch: "auto",
    tier: 4,
    requires: ["auto_crit"],
    x: 445,
    y: 665,
  },
  {
    id: "self_replicator",
    nome: "Auto-Replicação",
    descricao: "Começa cada run com 5 Auto-Clickers e 1 Barramento Turbo; produção auto +100%.",
    custo: 6,
    branch: "auto",
    tier: 5,
    requires: ["swarm_protocol", "offline_vault"],
    x: 530,
    y: 805,
  },

  // === RAMO 3: ECONOMIA & PRESTÍGIO ===
  {
    id: "shop_discount",
    nome: "Cache Otimizado",
    descricao: "Desconto permanente de 15% em todos os upgrades da loja.",
    custo: 2,
    branch: "economy",
    tier: 1,
    requires: ["kernel_boot"],
    x: 870,
    y: 210,
  },
  {
    id: "compound_interest",
    nome: "Juros Binários",
    descricao: "Aumenta todos os ganhos de Bits por clique em +25% permanentes.",
    custo: 2,
    branch: "economy",
    tier: 2,
    requires: ["shop_discount"],
    x: 785,
    y: 360,
  },
  {
    id: "wholesale_deal",
    nome: "Atacado Hardware",
    descricao: "Desconto permanente na loja sobe de 15% para 30%.",
    custo: 3,
    branch: "economy",
    tier: 2,
    requires: ["shop_discount"],
    x: 955,
    y: 360,
  },
  {
    id: "prestige_amplifier",
    nome: "Amplificador",
    descricao: "Cada nível de prestígio passa a dar +40% de bônus (em vez de +25%).",
    custo: 4,
    branch: "economy",
    tier: 3,
    requires: ["compound_interest"],
    x: 785,
    y: 515,
  },
  {
    id: "starter_pack",
    nome: "Kit Inicial",
    descricao: "Começa toda nova run com 250 Bits e 5 Disquetes pré-instalados.",
    custo: 3,
    branch: "economy",
    tier: 3,
    requires: ["wholesale_deal"],
    x: 955,
    y: 515,
  },
  {
    id: "quantum_economy",
    nome: "Economia Quântica",
    descricao: "Desconto na loja sobe para 45% e bônus por nível de prestígio vai a +60%.",
    custo: 5,
    branch: "economy",
    tier: 4,
    requires: ["prestige_amplifier", "starter_pack"],
    x: 870,
    y: 665,
  },
  {
    id: "ascension_echo",
    nome: "Eco da Ascensão",
    descricao: "Recebe +1 ponto bônus de habilidade ao ascender com 2 ou mais pontos pendentes.",
    custo: 6,
    branch: "economy",
    tier: 5,
    requires: ["quantum_economy"],
    x: 870,
    y: 805,
  },

  // === RAMO 4: EMP & GLITCHES ===
  {
    id: "emp_overdrive",
    nome: "Pulso Otimizado",
    descricao: "Reduz cooldown do Pulso EMP para 30s e dobra a duração do crítico garantido.",
    custo: 2,
    branch: "emp",
    tier: 1,
    requires: ["kernel_boot"],
    x: 1200,
    y: 210,
  },
  {
    id: "emp_capacitor",
    nome: "Capacitor EMP",
    descricao: "Aumenta a rajada do Pulso EMP para 60 cliques críticos instantâneos.",
    custo: 3,
    branch: "emp",
    tier: 2,
    requires: ["emp_overdrive"],
    x: 1115,
    y: 360,
  },
  {
    id: "glitch_magnet",
    nome: "Ímã de Glitches",
    descricao: "Eventos aleatórios surgem 35% mais rápido e ficam 18s disponíveis.",
    custo: 2,
    branch: "emp",
    tier: 2,
    requires: ["emp_overdrive"],
    x: 1285,
    y: 360,
  },
  {
    id: "frenzy_extender",
    nome: "Frenesi Estendido",
    descricao: "Glitch de Frenesi dura 25s e multiplica produção por 7x (em vez de 5x).",
    custo: 3,
    branch: "emp",
    tier: 3,
    requires: ["glitch_magnet"],
    x: 1115,
    y: 515,
  },
  {
    id: "jackpot_hacker",
    nome: "Hacker de Pacotes",
    descricao: "Pacotes Criptografados rendem 3x mais Bits (75x clique atual).",
    custo: 4,
    branch: "emp",
    tier: 3,
    requires: ["glitch_magnet"],
    x: 1285,
    y: 515,
  },
  {
    id: "emp_singularity",
    nome: "Singularidade EMP",
    descricao: "Cooldown do EMP cai para 18s, rajada de 100 cliques e ativa 5s de Overclock!",
    custo: 5,
    branch: "emp",
    tier: 4,
    requires: ["emp_capacitor", "frenzy_extender"],
    x: 1200,
    y: 665,
  },
  {
    id: "glitch_overlord",
    nome: "Senhor dos Glitches",
    descricao: "Eventos surgem 2x mais rápido e o Frenesi multiplica produção por 10x.",
    custo: 6,
    branch: "emp",
    tier: 5,
    requires: ["emp_singularity", "jackpot_hacker"],
    x: 1200,
    y: 805,
  },

  // === CONVERGÊNCIA ÔMEGA ===
  {
    id: "neural_synergy",
    nome: "Sinergia Neural",
    descricao: "Cada clique manual adiciona +20% da sua produção automática por segundo.",
    custo: 7,
    branch: "omega",
    tier: 6,
    requires: ["god_finger", "self_replicator"],
    x: 365,
    y: 930,
  },
  {
    id: "cyber_dominion",
    nome: "Domínio Cibernético",
    descricao: "Multiplicador global permanente de 2.5x em todos os ganhos de Bits.",
    custo: 7,
    branch: "omega",
    tier: 6,
    requires: ["ascension_echo", "glitch_overlord"],
    x: 1035,
    y: 930,
  },
  {
    id: "omega_singularity",
    nome: "Protocolo Ômega",
    descricao: "Ápice da árvore: 5x Bits globais, +10 cliques/ação e -5s no cooldown do EMP.",
    custo: 12,
    branch: "omega",
    tier: 7,
    requires: ["neural_synergy", "cyber_dominion"],
    x: 700,
    y: 1055,
  },
];

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  {
    id: "first_click",
    titulo: "Primeiro Clique",
    descricao: "Faça seu primeiro clique.",
  },
  {
    id: "fifty_clicks",
    titulo: "Dedos Rápidos",
    descricao: "Realize 50 cliques no total.",
  },
  {
    id: "first_upgrade",
    titulo: "Primeiro Upgrade",
    descricao: "Compre seu primeiro upgrade na loja.",
  },
  {
    id: "ten_upgrades",
    titulo: "Colecionador",
    descricao: "Possua 10 upgrades ao mesmo tempo.",
  },
  {
    id: "hundred_bits",
    titulo: "Centena de Bits",
    descricao: "Acumule 100 Bits no total.",
  },
  {
    id: "kilobit",
    titulo: "Kilobit",
    descricao: "Acumule 1.024 Bits no total.",
  },
  {
    id: "first_ascension",
    titulo: "Ascendido",
    descricao: "Realize sua primeira ascensão.",
  },
  {
    id: "mainframe_master",
    titulo: "Mainframe Master",
    descricao: "Compre pelo menos 1 Mainframe.",
  },
  {
    id: "crit_hit",
    titulo: "Golpe Crítico",
    descricao: "Acerte seu primeiro clique crítico.",
  },
  {
    id: "overclock_mode",
    titulo: "Overclock Ativo",
    descricao: "Ative o modo Overclock (2x) pela primeira vez.",
  },
  {
    id: "glitch_hunter",
    titulo: "Caçador de Glitches",
    descricao: "Capture um Pacote Criptografado no terminal.",
  },
  {
    id: "quantum_era",
    titulo: "Era Quântica",
    descricao: "Compre pelo menos 1 PC Quântico.",
  },
  {
    id: "million_bits",
    titulo: "Megabit",
    descricao: "Acumule 1.000.000 de Bits no total.",
  },
  {
    id: "combo_king",
    titulo: "Rei do Combo",
    descricao: "Alcance uma sequência de 50 cliques em combo.",
  },
  {
    id: "emp_master",
    titulo: "Pulso Eletromagnético",
    descricao: "Dispare o Pulso EMP pela primeira vez.",
  },
  {
    id: "singularity_era",
    titulo: "Singularidade",
    descricao: "Compre pelo menos 1 Singularidade OS.",
  },
  {
    id: "tree_architect",
    titulo: "Arquiteto de Prestígio",
    descricao: "Desbloqueie 10 nós na Árvore de Prestígio.",
  },
  {
    id: "omega_ascended",
    titulo: "Protocolo Ômega",
    descricao: "Desbloqueie o nó final Protocolo Ômega na árvore.",
  },
];

export const PC_TIERS: PcTier[] = [
  {
    nome: "Terminal 486",
    minBits: 0,
    badgeClass: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  },
  {
    nome: "Workstation 90s",
    minBits: 500,
    badgeClass: "border-teal-400/40 bg-teal-500/10 text-teal-300",
  },
  {
    nome: "Estação Cyberpunk",
    minBits: 5_000,
    badgeClass: "border-cyan-400/50 bg-cyan-500/15 text-cyan-300",
  },
  {
    nome: "Servidor Neural",
    minBits: 50_000,
    badgeClass: "border-sky-400/50 bg-sky-500/15 text-sky-300",
  },
  {
    nome: "Núcleo Quântico",
    minBits: 500_000,
    badgeClass: "border-amber-400/60 bg-amber-500/15 text-amber-300",
  },
  {
    nome: "Singularidade Digital",
    minBits: 5_000_000,
    badgeClass: "border-fuchsia-400/60 bg-fuchsia-500/15 text-fuchsia-300",
  },
  {
    nome: "Matriz Cósmica",
    minBits: 50_000_000,
    badgeClass: "border-rose-400/60 bg-rose-500/15 text-rose-300",
  },
];

export function getPcTier(totalBitsEarned: number): PcTier {
  let current = PC_TIERS[0];
  for (const tier of PC_TIERS) {
    if (totalBitsEarned >= tier.minBits) {
      current = tier;
    }
  }
  return current;
}

export function createInitialUpgrades(freeAutoClicker = false): UpgradeItem[] {
  return [
    {
      id: "disquete",
      nome: "Disquete",
      descricao: "Armazenamento magnético retrô de 1.44 MB.",
      quantidade: 0,
      precoBase: 2,
      preco: 2,
      multiplicador: 0.1,
    },
    {
      id: "autoclicker",
      nome: "Auto-Clicker",
      descricao: "Script robótico que executa 1 clique automático por segundo.",
      quantidade: freeAutoClicker ? 1 : 0,
      precoBase: 50,
      preco: freeAutoClicker ? 50 * PRICE_GROWTH_RATE : 50,
      multiplicador: 0,
      clicksPerSecond: 1,
    },
    {
      id: "cd",
      nome: "CD",
      descricao: "Disco óptico clássico de 700 MB.",
      quantidade: 0,
      precoBase: 100,
      preco: 100,
      multiplicador: 0.25,
    },
    {
      id: "dvd",
      nome: "DVD",
      descricao: "Mais camadas, mais Bits por pulso.",
      quantidade: 0,
      precoBase: 200,
      preco: 200,
      multiplicador: 0.5,
    },
    {
      id: "macro_script",
      nome: "Macro de Clique",
      descricao: "Executa +1 clique extra a cada clique manual.",
      quantidade: 0,
      precoBase: 250,
      preco: 250,
      multiplicador: 0,
      extraClicksPerManual: 1,
    },
    {
      id: "pendrive",
      nome: "Pendrive",
      descricao: "Memória flash portátil de alta resposta.",
      quantidade: 0,
      precoBase: 500,
      preco: 500,
      multiplicador: 1.0,
    },
    {
      id: "hd",
      nome: "HD",
      descricao: "Disco rígido mecânico com cache dedicado.",
      quantidade: 0,
      precoBase: 1024,
      preco: 1024,
      multiplicador: 2.048,
    },
    {
      id: "turbo_bus",
      nome: "Barramento Turbo",
      descricao: "Acelera em +15% a velocidade de todos os Auto-Clickers.",
      quantidade: 0,
      precoBase: 1500,
      preco: 1500,
      multiplicador: 0,
      speedBonus: 0.15,
    },
    {
      id: "ram",
      nome: "Memória RAM",
      descricao: "Acesso ultrarrápido para multiplicação de Bits.",
      quantidade: 0,
      precoBase: 2048,
      preco: 2048,
      multiplicador: 4.096,
    },
    {
      id: "internet",
      nome: "Internet",
      descricao: "Conexão fibra ótica puxando pacotes da rede.",
      quantidade: 0,
      precoBase: 4096,
      preco: 4096,
      multiplicador: 8.192,
    },
    {
      id: "mainframe",
      nome: "Mainframe",
      descricao: "Supercomputador corporativo de processamento massivo.",
      quantidade: 0,
      precoBase: 8192,
      preco: 8192,
      multiplicador: 16.384,
    },
    {
      id: "hyper_thread",
      nome: "Hyper-Threading",
      descricao: "Paralelismo de hardware: +3 cliques extras por clique manual.",
      quantidade: 0,
      precoBase: 25000,
      preco: 25000,
      multiplicador: 0,
      extraClicksPerManual: 3,
    },
    {
      id: "gpu_cluster",
      nome: "Cluster GPU",
      descricao: "Centenas de núcleos paralelos minerando Bits em rajada.",
      quantidade: 0,
      precoBase: 32768,
      preco: 32768,
      multiplicador: 65.536,
    },
    {
      id: "clock_multiplier",
      nome: "Multiplicador Clock",
      descricao: "Overclock de barramento: +25% de velocidade nos Auto-Clickers.",
      quantidade: 0,
      precoBase: 120000,
      preco: 120000,
      multiplicador: 0,
      speedBonus: 0.25,
    },
    {
      id: "quantum_pc",
      nome: "PC Quântico",
      descricao: "Qubits em superposição multiplicando cada pulso.",
      quantidade: 0,
      precoBase: 131072,
      preco: 131072,
      multiplicador: 262.144,
    },
    {
      id: "ai_core",
      nome: "IA Autônoma",
      descricao: "Rede neural dedicada executando +5 cliques/s automaticamente.",
      quantidade: 0,
      precoBase: 524288,
      preco: 524288,
      multiplicador: 0,
      clicksPerSecond: 5,
    },
    {
      id: "neural_link",
      nome: "Link Neural",
      descricao: "Interface cérebro-máquina que amplifica cada pulso elétrico.",
      quantidade: 0,
      precoBase: 1048576,
      preco: 1048576,
      multiplicador: 1024,
    },
    {
      id: "quantum_swarm",
      nome: "Enxame Quântico",
      descricao: "Enxame de bots quânticos executando +15 cliques/s.",
      quantidade: 0,
      precoBase: 4194304,
      preco: 4194304,
      multiplicador: 0,
      clicksPerSecond: 15,
    },
    {
      id: "dyson_server",
      nome: "Servidor Dyson",
      descricao: "Megaestrutura orbital convertendo energia estelar em Bits.",
      quantidade: 0,
      precoBase: 16777216,
      preco: 16777216,
      multiplicador: 4096,
    },
    {
      id: "singularity_os",
      nome: "Singularidade OS",
      descricao: "Sistema autoconsciente: +16.384/clique e +30 cliques/s.",
      quantidade: 0,
      precoBase: 67108864,
      preco: 67108864,
      multiplicador: 16384,
      clicksPerSecond: 30,
    },
  ];
}

export function createInitialState(nome = "CYBER-PC"): GameState {
  return {
    nome,
    bits: 0,
    contAsc: 0,
    nextAscBits: INITIAL_ASCENSION_BITS,
    prestigeLevel: 0,
    prestigeCurrency: 0,
    ascensionCount: 0,
    totalClicks: 0,
    totalBitsEarned: 0,
    upgrades: createInitialUpgrades(false),
    prestigeSkills: [],
    achievements: [],
    soundEnabled: true,
    critCount: 0,
    overclockCount: 0,
    glitchesCaught: 0,
    maxCombo: 0,
    empCount: 0,
    isAscending: false,
  };
}

export function getTotalPrestigeFromBits(totalBitsEarned: number): number {
  if (!Number.isFinite(totalBitsEarned) || totalBitsEarned < INITIAL_ASCENSION_BITS) {
    return 0;
  }
  return Math.floor(
    Math.pow(totalBitsEarned / INITIAL_ASCENSION_BITS, 1 / PRESTIGE_CURVE_EXPONENT)
  );
}

export function getBitsForPrestigePoint(pointNumber: number): number {
  if (!Number.isFinite(pointNumber) || pointNumber <= 0) return 0;
  return Math.ceil(
    INITIAL_ASCENSION_BITS * Math.pow(pointNumber, PRESTIGE_CURVE_EXPONENT)
  );
}

export function computePrestigeProgress(
  totalBitsEarned: number,
  prestigeLevel: number
): {
  totalEarned: number;
  pending: number;
  prevThreshold: number;
  nextThreshold: number;
  progressPct: number;
} {
  const totalEarned = getTotalPrestigeFromBits(totalBitsEarned);
  const currentMilestone = Math.max(totalEarned, Math.max(0, prestigeLevel));
  const pending = Math.max(0, totalEarned - Math.max(0, prestigeLevel));
  const prevThreshold = getBitsForPrestigePoint(currentMilestone);
  const nextThreshold = getBitsForPrestigePoint(currentMilestone + 1);
  const span = nextThreshold - prevThreshold;
  const progressPct =
    span > 0
      ? Math.max(0, Math.min(100, ((totalBitsEarned - prevThreshold) / span) * 100))
      : 0;
  return {
    totalEarned,
    pending,
    prevThreshold,
    nextThreshold,
    progressPct,
  };
}

export function hasPrestigeSkill(
  state: Pick<GameState, "prestigeSkills">,
  skillId: PrestigeSkillId
): boolean {
  return state.prestigeSkills.includes(skillId);
}

export function getPrestigeSkillDef(
  skillId: PrestigeSkillId
): PrestigeSkillDef | undefined {
  return PRESTIGE_SKILLS.find((s) => s.id === skillId);
}

export function arePrerequisitesMet(
  state: Pick<GameState, "prestigeSkills">,
  skillId: PrestigeSkillId
): boolean {
  const def = getPrestigeSkillDef(skillId);
  if (!def) return false;
  return def.requires.every((req) => hasPrestigeSkill(state, req));
}

export function canBuyPrestigeSkill(
  state: Pick<GameState, "prestigeSkills" | "prestigeCurrency">,
  skillId: PrestigeSkillId
): boolean {
  if (hasPrestigeSkill(state, skillId)) return false;
  const def = getPrestigeSkillDef(skillId);
  if (!def) return false;
  if (state.prestigeCurrency < def.custo) return false;
  return arePrerequisitesMet(state, skillId);
}

export function getSpentPrestigePoints(
  state: Pick<GameState, "prestigeSkills">
): number {
  return state.prestigeSkills.reduce((sum, id) => {
    const def = getPrestigeSkillDef(id);
    return sum + (def?.custo ?? 0);
  }, 0);
}

export function getShopDiscountMultiplier(
  state: Pick<GameState, "prestigeSkills">
): number {
  if (hasPrestigeSkill(state, "quantum_economy")) return 0.55;
  if (hasPrestigeSkill(state, "wholesale_deal")) return 0.7;
  if (hasPrestigeSkill(state, "shop_discount")) return 0.85;
  return 1.0;
}

export function getGlobalSkillMultiplier(
  prestigeSkills?: PrestigeSkillId[]
): number {
  if (!prestigeSkills || prestigeSkills.length === 0) return 1;
  const s = { prestigeSkills };
  let mult = 1;
  if (hasPrestigeSkill(s, "kernel_boot")) mult *= 1.15;
  if (hasPrestigeSkill(s, "compound_interest")) mult *= 1.25;
  if (hasPrestigeSkill(s, "cyber_dominion")) mult *= 2.5;
  if (hasPrestigeSkill(s, "omega_singularity")) mult *= 5.0;
  return mult;
}

export function getPrestigeBonusPerPoint(
  prestigeSkills?: PrestigeSkillId[]
): number {
  if (!prestigeSkills) return PRESTIGE_BONUS_PER_POINT;
  const s = { prestigeSkills };
  if (hasPrestigeSkill(s, "quantum_economy")) return 0.6;
  if (hasPrestigeSkill(s, "prestige_amplifier")) return 0.4;
  return PRESTIGE_BONUS_PER_POINT;
}

export function getCritConfig(state: Pick<GameState, "prestigeSkills">): {
  chance: number;
  multiplier: number;
} {
  let chance = 0.05;
  let multiplier = 3;
  if (hasPrestigeSkill(state, "crit_mastery")) {
    chance = 0.15;
    multiplier = 5;
  }
  if (hasPrestigeSkill(state, "precision_click")) {
    chance = 0.25;
    multiplier = 7;
  }
  if (hasPrestigeSkill(state, "god_finger")) {
    multiplier = 10;
  }
  return { chance, multiplier };
}

export function getAutoCritChance(
  state: Pick<GameState, "prestigeSkills">
): number {
  if (hasPrestigeSkill(state, "swarm_protocol")) {
    return getCritConfig(state).chance;
  }
  if (hasPrestigeSkill(state, "auto_crit")) {
    return getCritConfig(state).chance * 0.5;
  }
  return 0;
}

export function getComboConfig(state: Pick<GameState, "prestigeSkills">): {
  maxMultiplier: number;
  decayMs: number;
  clicksPerStep: number;
} {
  if (hasPrestigeSkill(state, "hyper_combo")) {
    return { maxMultiplier: 5.0, decayMs: 3600, clicksPerStep: 5 };
  }
  if (hasPrestigeSkill(state, "combo_mastery")) {
    return { maxMultiplier: 3.0, decayMs: 3600, clicksPerStep: 10 };
  }
  return { maxMultiplier: 2.0, decayMs: 1800, clicksPerStep: 10 };
}

export function getComboMultiplier(
  comboCount: number,
  maxMultiplier: number,
  clicksPerStep = 10
): number {
  const bonus = Math.floor(Math.max(0, comboCount) / clicksPerStep) * 0.1;
  return Math.min(maxMultiplier, Number((1 + bonus).toFixed(2)));
}

export function getOverclockConfig(state: Pick<GameState, "prestigeSkills">): {
  chargePerClick: number;
  durationSec: number;
  multiplier: number;
} {
  if (hasPrestigeSkill(state, "overclock_turbo")) {
    return { chargePerClick: 12, durationSec: 15, multiplier: 3 };
  }
  return { chargePerClick: 8, durationSec: 10, multiplier: 2 };
}

export function getEmpConfig(state: Pick<GameState, "prestigeSkills">): {
  cooldownSec: number;
  surgeDurationSec: number;
  burstClicks: number;
  triggersOverclockSec: number;
} {
  let cooldownSec = 45;
  let surgeDurationSec = 5;
  let burstClicks = 20;
  let triggersOverclockSec = 0;

  if (hasPrestigeSkill(state, "emp_overdrive")) {
    cooldownSec = 30;
    surgeDurationSec = 10;
    burstClicks = 25;
  }
  if (hasPrestigeSkill(state, "emp_capacitor")) {
    burstClicks = 60;
  }
  if (hasPrestigeSkill(state, "emp_singularity")) {
    cooldownSec = 18;
    burstClicks = 100;
    triggersOverclockSec = 5;
  }
  if (hasPrestigeSkill(state, "omega_singularity")) {
    cooldownSec = Math.max(8, cooldownSec - 5);
  }
  return { cooldownSec, surgeDurationSec, burstClicks, triggersOverclockSec };
}

export function getEventConfig(state: Pick<GameState, "prestigeSkills">): {
  minDelaySec: number;
  maxDelaySec: number;
  visibleMs: number;
  frenzyDurationSec: number;
  frenzyMultiplier: number;
  jackpotClickMultiplier: number;
} {
  let minDelaySec = 35;
  let maxDelaySec = 55;
  let visibleMs = 12_000;
  let frenzyDurationSec = 15;
  let frenzyMultiplier = 5;
  let jackpotClickMultiplier = 25;

  if (hasPrestigeSkill(state, "glitch_magnet")) {
    minDelaySec = 23;
    maxDelaySec = 36;
    visibleMs = 18_000;
  }
  if (hasPrestigeSkill(state, "frenzy_extender")) {
    frenzyDurationSec = 25;
    frenzyMultiplier = 7;
  }
  if (hasPrestigeSkill(state, "jackpot_hacker")) {
    jackpotClickMultiplier = 75;
  }
  if (hasPrestigeSkill(state, "glitch_overlord")) {
    minDelaySec = 16;
    maxDelaySec = 26;
    frenzyMultiplier = 10;
  }

  return {
    minDelaySec,
    maxDelaySec,
    visibleMs,
    frenzyDurationSec,
    frenzyMultiplier,
    jackpotClickMultiplier,
  };
}

export function getOfflineConfig(state: Pick<GameState, "prestigeSkills">): {
  maxSeconds: number;
  efficiency: number;
} {
  if (hasPrestigeSkill(state, "offline_vault")) {
    return { maxSeconds: MAX_OFFLINE_SECONDS * 2, efficiency: 1.5 };
  }
  if (hasPrestigeSkill(state, "offline_boost")) {
    return { maxSeconds: MAX_OFFLINE_SECONDS, efficiency: 1.0 };
  }
  return { maxSeconds: MAX_OFFLINE_SECONDS, efficiency: 0.5 };
}

export function getPrestigeMultiplier(
  prestigeLevel: number,
  prestigeSkills?: PrestigeSkillId[]
): number {
  const perPoint = getPrestigeBonusPerPoint(prestigeSkills);
  return 1 + Math.max(0, prestigeLevel) * perPoint;
}

export function calculateTotalBonus(upgrades: UpgradeItem[]): number {
  return upgrades.reduce(
    (sum, item) => sum + item.quantidade * item.multiplicador,
    0
  );
}

export function getBitsPerClick(
  state: Pick<GameState, "upgrades" | "prestigeLevel"> & {
    prestigeSkills?: PrestigeSkillId[];
  },
  tempMultiplier = 1
): number {
  const base = 1 + calculateTotalBonus(state.upgrades);
  return (
    base *
    getPrestigeMultiplier(state.prestigeLevel, state.prestigeSkills) *
    getGlobalSkillMultiplier(state.prestigeSkills) *
    tempMultiplier
  );
}

export function getAutoClicksPerSecond(upgrades: UpgradeItem[]): number {
  return upgrades.reduce(
    (sum, item) => sum + item.quantidade * (item.clicksPerSecond ?? 0),
    0
  );
}

export function getAutoSpeedMultiplier(
  upgrades: UpgradeItem[],
  prestigeSkills?: PrestigeSkillId[]
): number {
  const upgradeBonus = upgrades.reduce(
    (sum, item) => sum + item.quantidade * (item.speedBonus ?? 0),
    0
  );
  let skillBonus = 0;
  if (prestigeSkills) {
    const s = { prestigeSkills };
    if (hasPrestigeSkill(s, "bot_overclock")) skillBonus += 0.5;
    if (hasPrestigeSkill(s, "swarm_protocol")) skillBonus += 1.0;
  }
  return 1 + upgradeBonus + skillBonus;
}

export function getEffectiveAutoClicksPerSecond(
  upgrades: UpgradeItem[],
  prestigeSkills?: PrestigeSkillId[]
): number {
  return (
    getAutoClicksPerSecond(upgrades) *
    getAutoSpeedMultiplier(upgrades, prestigeSkills)
  );
}

export function getAutoProductionMultiplier(
  prestigeSkills?: PrestigeSkillId[]
): number {
  if (!prestigeSkills) return 1;
  return hasPrestigeSkill({ prestigeSkills }, "self_replicator") ? 2 : 1;
}

export function getClicksPerManualAction(
  state: Pick<GameState, "upgrades" | "prestigeSkills">
): number {
  const extraFromUpgrades = state.upgrades.reduce(
    (sum, item) => sum + item.quantidade * (item.extraClicksPerManual ?? 0),
    0
  );
  let extraFromSkill = 0;
  if (hasPrestigeSkill(state, "rapid_fire")) extraFromSkill += 2;
  if (hasPrestigeSkill(state, "god_finger")) extraFromSkill += 5;
  if (hasPrestigeSkill(state, "omega_singularity")) extraFromSkill += 10;
  return 1 + extraFromUpgrades + extraFromSkill;
}

export function getHoldClickIntervalMs(
  state: Pick<GameState, "upgrades" | "prestigeSkills">
): number {
  const speedFactor = Math.min(
    3,
    getAutoSpeedMultiplier(state.upgrades, state.prestigeSkills)
  );
  const skillFactor = hasPrestigeSkill(state, "rapid_fire") ? 2 : 1;
  return Math.max(35, Math.round(140 / (speedFactor * skillFactor)));
}

export function getBitsPerSecond(
  state: Pick<GameState, "upgrades" | "prestigeLevel"> & {
    prestigeSkills?: PrestigeSkillId[];
  },
  tempMultiplier = 1
): number {
  return (
    getEffectiveAutoClicksPerSecond(state.upgrades, state.prestigeSkills) *
    getBitsPerClick(state, tempMultiplier) *
    getAutoProductionMultiplier(state.prestigeSkills)
  );
}

export function createUpgradesForNewRun(
  prestigeSkills: PrestigeSkillId[]
): { upgrades: UpgradeItem[]; startingBits: number } {
  const s = { prestigeSkills };
  const freeAuto = hasPrestigeSkill(s, "self_replicator")
    ? 5
    : hasPrestigeSkill(s, "start_auto")
      ? 1
      : 0;
  const freeTurbo = hasPrestigeSkill(s, "self_replicator") ? 1 : 0;
  const freeDisquetes = hasPrestigeSkill(s, "starter_pack") ? 5 : 0;
  const startingBits = hasPrestigeSkill(s, "starter_pack") ? 250 : 0;

  const upgrades = createInitialUpgrades(false).map((u) => {
    if (u.id === "autoclicker" && freeAuto > 0) {
      return {
        ...u,
        quantidade: freeAuto,
        preco: u.precoBase * Math.pow(PRICE_GROWTH_RATE, freeAuto),
      };
    }
    if (u.id === "turbo_bus" && freeTurbo > 0) {
      return {
        ...u,
        quantidade: freeTurbo,
        preco: u.precoBase * Math.pow(PRICE_GROWTH_RATE, freeTurbo),
      };
    }
    if (u.id === "disquete" && freeDisquetes > 0) {
      return {
        ...u,
        quantidade: freeDisquetes,
        preco: u.precoBase * Math.pow(PRICE_GROWTH_RATE, freeDisquetes),
      };
    }
    return u;
  });

  return { upgrades, startingBits };
}

export function getTotalUpgradesOwned(upgrades: UpgradeItem[]): number {
  return upgrades.reduce((sum, item) => sum + item.quantidade, 0);
}

export function getBulkPurchaseInfo(
  item: UpgradeItem,
  bits: number,
  mode: BuyMode,
  discountMultiplier: number
): { count: number; totalCost: number } {
  const unitPrice = item.preco * discountMultiplier;
  if (mode === "1") {
    return { count: 1, totalCost: unitPrice };
  }
  if (mode === "10") {
    const cost =
      unitPrice *
      ((Math.pow(PRICE_GROWTH_RATE, 10) - 1) / (PRICE_GROWTH_RATE - 1));
    return { count: 10, totalCost: cost };
  }

  // mode === "max"
  let count = 0;
  let totalCost = 0;
  let nextCost = unitPrice;
  while (count < 500 && totalCost + nextCost <= bits) {
    totalCost += nextCost;
    nextCost *= PRICE_GROWTH_RATE;
    count++;
  }

  if (count === 0) {
    return { count: 1, totalCost: unitPrice };
  }
  return { count, totalCost };
}

export function evaluateAchievements(state: GameState): {
  nextAchievements: AchievementId[];
  newlyUnlocked: AchievementDef[];
} {
  const unlockedSet = new Set<AchievementId>(state.achievements);
  const newlyUnlocked: AchievementDef[] = [];

  const totalUpgrades = getTotalUpgradesOwned(state.upgrades);
  const hasMainframe =
    (state.upgrades.find((u) => u.id === "mainframe")?.quantidade ?? 0) > 0;
  const hasQuantum =
    (state.upgrades.find((u) => u.id === "quantum_pc")?.quantidade ?? 0) > 0;
  const hasSingularity =
    (state.upgrades.find((u) => u.id === "singularity_os")?.quantidade ?? 0) > 0;

  const checks: Record<AchievementId, boolean> = {
    first_click: state.totalClicks >= 1,
    fifty_clicks: state.totalClicks >= 50,
    first_upgrade: totalUpgrades >= 1,
    ten_upgrades: totalUpgrades >= 10,
    hundred_bits: state.totalBitsEarned >= 100,
    kilobit: state.totalBitsEarned >= 1024,
    million_bits: state.totalBitsEarned >= 1_000_000,
    first_ascension: state.ascensionCount >= 1,
    mainframe_master: hasMainframe,
    crit_hit: state.critCount >= 1,
    overclock_mode: state.overclockCount >= 1,
    glitch_hunter: state.glitchesCaught >= 1,
    quantum_era: hasQuantum,
    combo_king: state.maxCombo >= 50,
    emp_master: state.empCount >= 1,
    singularity_era: hasSingularity,
    tree_architect: state.prestigeSkills.length >= 10,
    omega_ascended: hasPrestigeSkill(state, "omega_singularity"),
  };

  for (const def of ACHIEVEMENT_DEFS) {
    if (checks[def.id] && !unlockedSet.has(def.id)) {
      unlockedSet.add(def.id);
      newlyUnlocked.push(def);
    }
  }

  return {
    nextAchievements: Array.from(unlockedSet),
    newlyUnlocked,
  };
}

const NUMBER_SUFFIXES: ReadonlyArray<{ threshold: number; suffix: string }> = [
  { threshold: 1e30, suffix: "No" },
  { threshold: 1e27, suffix: "Oc" },
  { threshold: 1e24, suffix: "Sp" },
  { threshold: 1e21, suffix: "Sx" },
  { threshold: 1e18, suffix: "Qi" },
  { threshold: 1e15, suffix: "Qa" },
  { threshold: 1e12, suffix: "T" },
  { threshold: 1e9, suffix: "B" },
  { threshold: 1e6, suffix: "M" },
];

export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "0";
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);

  if (abs >= 1e33) {
    return `${sign}${abs.toExponential(2)}`;
  }

  for (const { threshold, suffix } of NUMBER_SUFFIXES) {
    if (abs >= threshold) {
      return `${sign}${(abs / threshold).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}${suffix}`;
    }
  }

  return `${sign}${abs.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatDuration(seconds: number): string {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${rem}s`;
  return `${rem}s`;
}

interface PersistedSave {
  version: number;
  lastSavedAt?: number;
  nome: string;
  bits: number;
  contAsc: number;
  nextAscBits: number;
  prestigeLevel: number;
  prestigeCurrency?: number;
  ascensionCount: number;
  totalClicks: number;
  totalBitsEarned: number;
  upgrades: Array<{ id: UpgradeId; quantidade: number; preco: number }>;
  prestigeSkills?: PrestigeSkillId[];
  achievements: AchievementId[];
  soundEnabled?: boolean;
  critCount?: number;
  overclockCount?: number;
  glitchesCaught?: number;
  maxCombo?: number;
  empCount?: number;
  isAscending?: boolean;
}

const SAVE_EXPORT_PREFIX = "CLKR2:";

function buildPersistedSave(state: GameState): PersistedSave {
  return {
    version: 2,
    lastSavedAt: Date.now(),
    nome: state.nome,
    bits: state.bits,
    contAsc: state.contAsc,
    nextAscBits: state.nextAscBits,
    prestigeLevel: state.prestigeLevel,
    prestigeCurrency: state.prestigeCurrency,
    ascensionCount: state.ascensionCount,
    totalClicks: state.totalClicks,
    totalBitsEarned: state.totalBitsEarned,
    upgrades: state.upgrades.map((u) => ({
      id: u.id,
      quantidade: u.quantidade,
      preco: u.preco,
    })),
    prestigeSkills: state.prestigeSkills,
    achievements: state.achievements,
    soundEnabled: state.soundEnabled,
    critCount: state.critCount,
    overclockCount: state.overclockCount,
    glitchesCaught: state.glitchesCaught,
    maxCombo: state.maxCombo,
    empCount: state.empCount,
    isAscending: state.isAscending,
  };
}

function hydratePersistedSave(parsed: Partial<PersistedSave>): GameState | null {
  if (parsed.version !== 2) return null;

  const base = createInitialState(
    typeof parsed.nome === "string" && parsed.nome.trim()
      ? parsed.nome.trim().slice(0, 32)
      : "CYBER-PC"
  );

  const savedUpgradesMap = new Map(
    Array.isArray(parsed.upgrades)
      ? parsed.upgrades.map((u) => [u.id, u])
      : []
  );

  const mergedUpgrades = base.upgrades.map((item) => {
    const saved = savedUpgradesMap.get(item.id);
    if (!saved) return item;
    const qty =
      typeof saved.quantidade === "number" &&
      Number.isFinite(saved.quantidade) &&
      saved.quantidade >= 0
        ? Math.floor(saved.quantidade)
        : 0;
    const price =
      typeof saved.preco === "number" &&
      Number.isFinite(saved.preco) &&
      saved.preco >= item.precoBase
        ? saved.preco
        : item.precoBase * Math.pow(PRICE_GROWTH_RATE, qty);
    return {
      ...item,
      quantidade: qty,
      preco: price,
    };
  });

  const validAchIds = new Set(ACHIEVEMENT_DEFS.map((a) => a.id));
  const achievements = Array.isArray(parsed.achievements)
    ? Array.from(
        new Set(
          parsed.achievements.filter((id): id is AchievementId =>
            validAchIds.has(id)
          )
        )
      )
    : [];

  const validSkillIds = new Set(PRESTIGE_SKILLS.map((s) => s.id));
  const prestigeSkills = Array.isArray(parsed.prestigeSkills)
    ? Array.from(
        new Set(
          parsed.prestigeSkills.filter((id): id is PrestigeSkillId =>
            validSkillIds.has(id)
          )
        )
      )
    : [];

  const safeNonNegInt = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;

  const safeNonNegNum = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;

  const prestigeLevel = safeNonNegInt(parsed.prestigeLevel);

  // Compatibilidade com saves antigos que não tinham prestigeCurrency
  const prestigeCurrency =
    typeof parsed.prestigeCurrency === "number" &&
    Number.isFinite(parsed.prestigeCurrency) &&
    parsed.prestigeCurrency >= 0
      ? Math.floor(parsed.prestigeCurrency)
      : prestigeLevel;

  const totalBitsEarned = safeNonNegNum(parsed.totalBitsEarned);
  const progress = computePrestigeProgress(totalBitsEarned, prestigeLevel);

  return {
    nome: base.nome,
    bits: safeNonNegNum(parsed.bits),
    contAsc: progress.pending,
    nextAscBits: progress.nextThreshold,
    prestigeLevel,
    prestigeCurrency,
    ascensionCount: safeNonNegInt(parsed.ascensionCount),
    totalClicks: safeNonNegInt(parsed.totalClicks),
    totalBitsEarned,
    upgrades: mergedUpgrades,
    prestigeSkills,
    achievements,
    soundEnabled:
      typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : true,
    critCount: safeNonNegInt(parsed.critCount),
    overclockCount: safeNonNegInt(parsed.overclockCount),
    glitchesCaught: safeNonNegInt(parsed.glitchesCaught),
    maxCombo: safeNonNegInt(parsed.maxCombo),
    empCount: safeNonNegInt(parsed.empCount),
    isAscending: parsed.isAscending === true,
  };
}

export function exportSaveCode(state: GameState): string {
  const json = JSON.stringify(buildPersistedSave(state));
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `${SAVE_EXPORT_PREFIX}${btoa(binary)}`;
}

export function importSaveCode(rawInput: string): GameState | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  try {
    let jsonStr = trimmed;
    if (trimmed.startsWith(SAVE_EXPORT_PREFIX)) {
      const b64 = trimmed.slice(SAVE_EXPORT_PREFIX.length);
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      jsonStr = new TextDecoder().decode(bytes);
    }

    const parsed = JSON.parse(jsonStr) as Partial<PersistedSave>;
    const hydrated = hydratePersistedSave(parsed);
    if (!hydrated) return null;

    const { nextAchievements } = evaluateAchievements(hydrated);
    return { ...hydrated, achievements: nextAchievements };
  } catch {
    return null;
  }
}

export function saveGameState(state: GameState): boolean {
  if (typeof window === "undefined") return false;
  try {
    const payload = buildPersistedSave(state);
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function applyOfflineProgress(
  loadedState: GameState,
  lastSavedAt: number | undefined,
  nowMs = Date.now()
): { state: GameState; offlineReport: OfflineReport | null } {
  if (typeof lastSavedAt !== "number" || !Number.isFinite(lastSavedAt) || lastSavedAt <= 0) {
    return { state: loadedState, offlineReport: null };
  }

  if (loadedState.isAscending) {
    return { state: loadedState, offlineReport: null };
  }

  const { maxSeconds, efficiency } = getOfflineConfig(loadedState);
  const rawElapsed = (nowMs - lastSavedAt) / 1000;
  const elapsedSec = Math.min(maxSeconds, Math.floor(rawElapsed));
  const bps = getBitsPerSecond(loadedState);

  if (elapsedSec < 10 || bps <= 0) {
    return { state: loadedState, offlineReport: null };
  }

  const bitsEarned = elapsedSec * bps * efficiency;
  const nextBits = loadedState.bits + bitsEarned;
  const nextTotalBits = loadedState.totalBitsEarned + bitsEarned;
  const progress = computePrestigeProgress(
    nextTotalBits,
    loadedState.prestigeLevel
  );

  const updated: GameState = {
    ...loadedState,
    bits: nextBits,
    contAsc: progress.pending,
    nextAscBits: progress.nextThreshold,
    totalBitsEarned: nextTotalBits,
  };

  const { nextAchievements } = evaluateAchievements(updated);
  return {
    state: { ...updated, achievements: nextAchievements },
    offlineReport: { elapsedSec, bitsEarned, efficiency },
  };
}

export function loadGameStateWithOffline(): {
  state: GameState;
  offlineReport: OfflineReport | null;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<PersistedSave>;
    const hydrated = hydratePersistedSave(parsed);
    if (!hydrated) return null;

    return applyOfflineProgress(hydrated, parsed.lastSavedAt);
  } catch {
    return null;
  }
}

export function clearGameState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
