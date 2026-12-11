"use client";

import { useRef, useState, type ComponentType, type PointerEvent } from "react";
import {
  Activity,
  Bot,
  CheckCircle2,
  Coins,
  Cpu,
  Crown,
  Flame,
  Gauge,
  Infinity as InfinityIcon,
  Lock,
  Maximize2,
  Minimize2,
  MousePointerClick,
  Radio,
  RotateCcw,
  Sparkles,
  Target,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  arePrerequisitesMet,
  canBuyPrestigeSkill,
  GameState,
  getPrestigeSkillDef,
  getSpentPrestigePoints,
  hasPrestigeSkill,
  PRESTIGE_SKILLS,
  PRESTIGE_TREE_HEIGHT,
  PRESTIGE_TREE_WIDTH,
  PrestigeBranch,
  PrestigeSkillDef,
  PrestigeSkillId,
} from "@/lib/game";

interface PrestigeTreeProps {
  state: GameState;
  onBuySkill: (skillId: PrestigeSkillId) => void;
  onRespec: () => void;
}

const BRANCH_META: Record<
  PrestigeBranch,
  {
    label: string;
    strokeOwned: string;
    strokeReady: string;
    badgeClass: string;
    nodeOwned: string;
    nodeBuyable: string;
    iconClass: string;
  }
> = {
  core: {
    label: "Núcleo",
    strokeOwned: "#34d399",
    strokeReady: "#22d3ee",
    badgeClass: "border-emerald-400/50 bg-emerald-500/15 text-emerald-300",
    nodeOwned:
      "border-emerald-300 bg-emerald-950/90 text-emerald-100 shadow-[0_0_24px_rgba(52,211,153,0.45)]",
    nodeBuyable:
      "border-cyan-300 bg-slate-950/95 text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.3)] hover:scale-105",
    iconClass: "text-emerald-300",
  },
  click: {
    label: "Clique & Crítico",
    strokeOwned: "#fbbf24",
    strokeReady: "#f97316",
    badgeClass: "border-amber-400/50 bg-amber-500/15 text-amber-300",
    nodeOwned:
      "border-amber-300 bg-amber-950/85 text-amber-100 shadow-[0_0_22px_rgba(251,191,36,0.4)]",
    nodeBuyable:
      "border-orange-400/80 bg-slate-950/95 text-amber-100 shadow-[0_0_16px_rgba(249,115,22,0.28)] hover:scale-105",
    iconClass: "text-amber-300",
  },
  auto: {
    label: "Automação & Bots",
    strokeOwned: "#38bdf8",
    strokeReady: "#22d3ee",
    badgeClass: "border-sky-400/50 bg-sky-500/15 text-sky-300",
    nodeOwned:
      "border-sky-300 bg-sky-950/85 text-sky-100 shadow-[0_0_22px_rgba(56,189,248,0.4)]",
    nodeBuyable:
      "border-cyan-400/80 bg-slate-950/95 text-sky-100 shadow-[0_0_16px_rgba(34,211,238,0.28)] hover:scale-105",
    iconClass: "text-sky-300",
  },
  economy: {
    label: "Economia & Prestígio",
    strokeOwned: "#34d399",
    strokeReady: "#10b981",
    badgeClass: "border-emerald-400/50 bg-emerald-500/15 text-emerald-300",
    nodeOwned:
      "border-emerald-300 bg-emerald-950/85 text-emerald-100 shadow-[0_0_22px_rgba(52,211,153,0.4)]",
    nodeBuyable:
      "border-emerald-400/80 bg-slate-950/95 text-emerald-100 shadow-[0_0_16px_rgba(16,185,129,0.28)] hover:scale-105",
    iconClass: "text-emerald-300",
  },
  emp: {
    label: "EMP & Glitches",
    strokeOwned: "#e879f9",
    strokeReady: "#c084fc",
    badgeClass: "border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-300",
    nodeOwned:
      "border-fuchsia-300 bg-fuchsia-950/85 text-fuchsia-100 shadow-[0_0_22px_rgba(232,121,249,0.4)]",
    nodeBuyable:
      "border-fuchsia-400/80 bg-slate-950/95 text-fuchsia-100 shadow-[0_0_16px_rgba(192,132,252,0.28)] hover:scale-105",
    iconClass: "text-fuchsia-300",
  },
  omega: {
    label: "Protocolo Ômega",
    strokeOwned: "#fb7185",
    strokeReady: "#f59e0b",
    badgeClass: "border-rose-400/60 bg-rose-500/15 text-rose-200",
    nodeOwned:
      "border-rose-300 bg-gradient-to-br from-rose-950/95 via-fuchsia-950/90 to-amber-950/90 text-rose-100 shadow-[0_0_28px_rgba(251,113,133,0.55)]",
    nodeBuyable:
      "border-amber-300 bg-slate-950/95 text-amber-100 shadow-[0_0_22px_rgba(251,191,36,0.35)] hover:scale-105",
    iconClass: "text-rose-300",
  },
};

const BRANCH_ICONS: Record<
  PrestigeBranch,
  ComponentType<{ className?: string }>
> = {
  core: Cpu,
  click: MousePointerClick,
  auto: Bot,
  economy: Coins,
  emp: Zap,
  omega: Crown,
};

const SKILL_ICON_OVERRIDES: Partial<
  Record<PrestigeSkillId, ComponentType<{ className?: string }>>
> = {
  crit_mastery: Target,
  precision_click: Target,
  combo_mastery: Activity,
  hyper_combo: Activity,
  overclock_turbo: Flame,
  bot_overclock: Gauge,
  swarm_protocol: Gauge,
  glitch_magnet: Radio,
  glitch_overlord: Radio,
  frenzy_extender: Sparkles,
  omega_singularity: InfinityIcon,
};

const SKILL_MAP = new Map<PrestigeSkillId, PrestigeSkillDef>(
  PRESTIGE_SKILLS.map((s) => [s.id, s])
);

const EDGES: Array<{ from: PrestigeSkillDef; to: PrestigeSkillDef }> = [];
for (const skill of PRESTIGE_SKILLS) {
  for (const reqId of skill.requires) {
    const parent = SKILL_MAP.get(reqId);
    if (parent) {
      EDGES.push({ from: parent, to: skill });
    }
  }
}

export function PrestigeTree({
  state,
  onBuySkill,
  onRespec,
}: PrestigeTreeProps) {
  const [selectedId, setSelectedId] = useState<PrestigeSkillId>("kernel_boot");
  const [zoom, setZoom] = useState(0.56);
  const [pan, setPan] = useState({ x: -135, y: 8 });
  const [expanded, setExpanded] = useState(false);
  const [confirmRespec, setConfirmRespec] = useState(false);

  const draggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const spentPoints = getSpentPrestigePoints(state);
  const selectedSkill = SKILL_MAP.get(selectedId) ?? PRESTIGE_SKILLS[0];
  const selectedOwned = hasPrestigeSkill(state, selectedSkill.id);
  const selectedReqsMet = arePrerequisitesMet(state, selectedSkill.id);
  const selectedCanBuy = canBuyPrestigeSkill(state, selectedSkill.id);
  const selectedMeta = BRANCH_META[selectedSkill.branch];

  const resetView = (isExpanded = expanded) => {
    if (isExpanded) {
      setZoom(0.76);
      setPan({ x: 40, y: 12 });
    } else {
      setZoom(0.56);
      setPan({ x: -135, y: 8 });
    }
  };

  const toggleExpand = () => {
    const next = !expanded;
    setExpanded(next);
    resetView(next);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button[data-node='true']")) return;
    draggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const adjustZoom = (delta: number) => {
    setZoom((z) => Math.max(0.38, Math.min(1.25, Number((z + delta).toFixed(2)))));
  };

  const treeContent = (
    <div
      className={`flex flex-col rounded-xl border border-fuchsia-500/35 bg-[#060b16] ${
        expanded
          ? "fixed inset-3 z-50 shadow-[0_0_60px_rgba(0,0,0,0.85)]"
          : "relative"
      }`}
    >
      {/* Barra superior da árvore */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-950/90 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[0.16em] text-fuchsia-300 uppercase">
            <Cpu className="h-4 w-4" />
            Árvore de Prestígio
          </h3>
          <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-slate-300">
            {state.prestigeSkills.length} / {PRESTIGE_SKILLS.length} nós
          </span>
          <span className="rounded border border-fuchsia-400/40 bg-fuchsia-500/15 px-2 py-0.5 text-[11px] font-bold text-fuchsia-200">
            Disponível: {state.prestigeCurrency} pt(s)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => adjustZoom(-0.1)}
            className="cursor-pointer rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:bg-slate-800"
            title="Diminuir zoom"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-10 text-center text-[11px] font-bold text-slate-400">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => adjustZoom(0.1)}
            className="cursor-pointer rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:bg-slate-800"
            title="Aumentar zoom"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => resetView()}
            className="cursor-pointer rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-bold text-slate-300 uppercase hover:bg-slate-800"
          >
            Centralizar
          </button>
          <button
            type="button"
            onClick={toggleExpand}
            className="inline-flex cursor-pointer items-center gap-1 rounded border border-cyan-400/40 bg-cyan-500/10 px-2 py-1 text-[10px] font-bold text-cyan-200 uppercase hover:bg-cyan-500/20"
            title={expanded ? "Minimizar árvore" : "Expandir em tela cheia"}
          >
            {expanded ? (
              <>
                <Minimize2 className="h-3 w-3" />
                Fechar
              </>
            ) : (
              <>
                <Maximize2 className="h-3 w-3" />
                Expandir
              </>
            )}
          </button>

          {spentPoints > 0 &&
            (confirmRespec ? (
              <div className="flex items-center gap-1 rounded border border-amber-400/50 bg-amber-950/50 px-2 py-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    onRespec();
                    setConfirmRespec(false);
                  }}
                  className="cursor-pointer rounded bg-amber-400 px-1.5 py-0.5 font-extrabold text-slate-950 hover:bg-amber-300"
                >
                  Reembolsar +{spentPoints}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRespec(false)}
                  className="cursor-pointer px-1 text-slate-300 hover:text-white"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmRespec(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-rose-500/40 bg-rose-500/10 px-2 py-1 text-[10px] font-bold text-rose-300 uppercase hover:bg-rose-500/20"
                title="Reembolsar todos os pontos gastos na árvore"
              >
                <RotateCcw className="h-3 w-3" />
                Respec
              </button>
            ))}
        </div>
      </div>

      {/* Legenda dos ramos */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900 bg-slate-950/60 px-3.5 py-1.5 text-[10px] text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          {(["click", "auto", "economy", "emp", "omega"] as PrestigeBranch[]).map(
            (b) => (
              <span
                key={b}
                className={`rounded border px-1.5 py-0.5 font-bold ${BRANCH_META[b].badgeClass}`}
              >
                {BRANCH_META[b].label}
              </span>
            )
          )}
        </div>
        <span>Arraste para navegar · Clique no nó para inspecionar · Duplo clique para comprar</span>
      </div>

      {/* Viewport interativo com Pan & Zoom */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative w-full cursor-grab overflow-hidden bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.07),transparent_65%)] select-none active:cursor-grabbing ${
          expanded ? "flex-1" : "h-[430px]"
        }`}
        style={{
          backgroundImage:
            "radial-gradient(rgba(148,163,184,0.12) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        <div
          style={{
            width: PRESTIGE_TREE_WIDTH,
            height: PRESTIGE_TREE_HEIGHT,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "0 0",
          }}
          className="relative"
        >
          {/* Rótulos dos ramos dentro do canvas */}
          <div className="pointer-events-none absolute top-[148px] left-[200px] -translate-x-1/2 rounded-full border border-amber-400/30 bg-amber-950/70 px-3 py-0.5 text-[11px] font-extrabold tracking-widest text-amber-300 uppercase">
            Clique & Crítico
          </div>
          <div className="pointer-events-none absolute top-[148px] left-[530px] -translate-x-1/2 rounded-full border border-sky-400/30 bg-sky-950/70 px-3 py-0.5 text-[11px] font-extrabold tracking-widest text-sky-300 uppercase">
            Automação & Bots
          </div>
          <div className="pointer-events-none absolute top-[148px] left-[870px] -translate-x-1/2 rounded-full border border-emerald-400/30 bg-emerald-950/70 px-3 py-0.5 text-[11px] font-extrabold tracking-widest text-emerald-300 uppercase">
            Economia & Prestígio
          </div>
          <div className="pointer-events-none absolute top-[148px] left-[1200px] -translate-x-1/2 rounded-full border border-fuchsia-400/30 bg-fuchsia-950/70 px-3 py-0.5 text-[11px] font-extrabold tracking-widest text-fuchsia-300 uppercase">
            EMP & Glitches
          </div>
          <div className="pointer-events-none absolute top-[872px] left-[700px] -translate-x-1/2 rounded-full border border-rose-400/40 bg-rose-950/75 px-3.5 py-0.5 text-[11px] font-extrabold tracking-widest text-rose-200 uppercase">
            Convergência Ômega
          </div>

          {/* Conexões SVG entre os nós */}
          <svg
            width={PRESTIGE_TREE_WIDTH}
            height={PRESTIGE_TREE_HEIGHT}
            className="pointer-events-none absolute inset-0"
          >
            {EDGES.map(({ from, to }) => {
              const fromOwned = hasPrestigeSkill(state, from.id);
              const toOwned = hasPrestigeSkill(state, to.id);
              const toReqsMet = arePrerequisitesMet(state, to.id);
              const meta = BRANCH_META[to.branch];

              const midY = (from.y + to.y) / 2;
              const d = `M ${from.x} ${from.y} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`;

              const stroke =
                fromOwned && toOwned
                  ? meta.strokeOwned
                  : fromOwned && toReqsMet
                    ? meta.strokeReady
                    : fromOwned
                      ? "#475569"
                      : "#1e293b";

              return (
                <path
                  key={`${from.id}->${to.id}`}
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={fromOwned && toOwned ? 3.5 : fromOwned ? 2.4 : 1.8}
                  strokeDasharray={
                    fromOwned && !toOwned ? "7 5" : undefined
                  }
                  opacity={fromOwned ? 0.95 : 0.55}
                />
              );
            })}
          </svg>

          {/* Nós da árvore */}
          {PRESTIGE_SKILLS.map((skill) => {
            const owned = hasPrestigeSkill(state, skill.id);
            const reqsMet = arePrerequisitesMet(state, skill.id);
            const canBuy = canBuyPrestigeSkill(state, skill.id);
            const isSelected = selectedId === skill.id;
            const meta = BRANCH_META[skill.branch];
            const Icon =
              SKILL_ICON_OVERRIDES[skill.id] ?? BRANCH_ICONS[skill.branch];
            const isApex = skill.id === "omega_singularity";

            return (
              <button
                key={skill.id}
                type="button"
                data-node="true"
                onClick={() => setSelectedId(skill.id)}
                onDoubleClick={() => {
                  if (canBuy) onBuySkill(skill.id);
                }}
                style={{ left: skill.x, top: skill.y }}
                className={`absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center rounded-xl border-2 px-2.5 py-2 text-center transition-all ${
                  isApex ? "w-[176px] py-3" : "w-[144px]"
                } ${
                  owned
                    ? meta.nodeOwned
                    : canBuy
                      ? meta.nodeBuyable
                      : reqsMet
                        ? "border-slate-600 bg-slate-950/90 text-slate-200 hover:border-slate-400"
                        : "border-slate-800/90 bg-slate-950/75 text-slate-500 opacity-70 hover:opacity-95"
                } ${
                  isSelected
                    ? "ring-2 ring-white/85 ring-offset-2 ring-offset-[#060b16]"
                    : ""
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      owned || canBuy ? meta.iconClass : "text-slate-500"
                    }`}
                  />
                  <span className="line-clamp-1 text-[11px] font-extrabold leading-tight">
                    {skill.nome}
                  </span>
                </div>

                <div className="mt-1 flex items-center gap-1 text-[10px] font-bold">
                  {owned ? (
                    <span className="inline-flex items-center gap-0.5 text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      ATIVA
                    </span>
                  ) : !reqsMet ? (
                    <span className="inline-flex items-center gap-0.5 text-slate-500">
                      <Lock className="h-3 w-3" />
                      {skill.custo} pt
                    </span>
                  ) : (
                    <span
                      className={
                        canBuy ? "text-cyan-300" : "text-rose-400"
                      }
                    >
                      {skill.custo} pt(s)
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Painel Inspetor do Nó Selecionado */}
      <div className="flex flex-col gap-3 border-t border-slate-800 bg-slate-950/95 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${selectedMeta.badgeClass}`}
            >
              {selectedMeta.label} · Tier {selectedSkill.tier}
            </span>
            <h4 className="text-sm font-extrabold text-slate-100">
              {selectedSkill.nome}
            </h4>
          </div>
          <p className="text-xs text-slate-300">{selectedSkill.descricao}</p>

          {selectedSkill.requires.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]">
              <span className="text-slate-500">Requer:</span>
              {selectedSkill.requires.map((reqId) => {
                const reqDef = getPrestigeSkillDef(reqId);
                const met = hasPrestigeSkill(state, reqId);
                return (
                  <span
                    key={reqId}
                    className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-semibold ${
                      met
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                    }`}
                  >
                    {met ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Lock className="h-3 w-3" />
                    )}
                    {reqDef?.nome ?? reqId}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <div className="shrink-0">
          {selectedOwned ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-4 py-2 text-xs font-extrabold text-emerald-300 uppercase">
              <CheckCircle2 className="h-4 w-4" />
              Habilidade Ativa
            </div>
          ) : (
            <button
              type="button"
              disabled={!selectedCanBuy}
              onClick={() => onBuySkill(selectedSkill.id)}
              className={`inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-extrabold tracking-wider uppercase transition sm:w-auto ${
                selectedCanBuy
                  ? "bg-gradient-to-r from-fuchsia-500 to-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(232,121,249,0.3)] hover:brightness-110"
                  : "cursor-not-allowed border border-slate-800 bg-slate-900 text-slate-500"
              }`}
            >
              {!selectedReqsMet ? (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Bloqueado ({selectedSkill.custo} pt)
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Desbloquear ({selectedSkill.custo} pt)
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {expanded && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/85 backdrop-blur-sm"
          onClick={() => setExpanded(false)}
        />
      )}
      {treeContent}
    </>
  );
}
