"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Lock,
  Sparkles,
} from "lucide-react";
import {
  formatNumber,
  GameState,
  getPrestigeBonusPerPoint,
  getPrestigeMultiplier,
  getPrestigeSkillDef,
  PRESTIGE_SKILLS,
} from "@/lib/game";

interface AscensionPanelProps {
  state: GameState;
  onStartAscension: () => void;
}

export function AscensionPanel({
  state,
  onStartAscension,
}: AscensionPanelProps) {
  const [confirming, setConfirming] = useState(false);

  const bonusPerPoint = getPrestigeBonusPerPoint(state.prestigeSkills);
  const currentMult = getPrestigeMultiplier(
    state.prestigeLevel,
    state.prestigeSkills
  );
  const projectedLevel = state.prestigeLevel + state.contAsc;
  const projectedMult = getPrestigeMultiplier(
    projectedLevel,
    state.prestigeSkills
  );
  const canAscend = state.contAsc > 0;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-sm font-bold tracking-[0.18em] text-cyan-300 uppercase">
          {"// Protocolo de Ascensão"}
        </h2>
        <p className="text-xs text-slate-400">
          Converta prestígio pendente em multiplicador global permanente (+
          {(bonusPerPoint * 100).toFixed(0)}% por nível) e pontos para a Árvore
          de Prestígio.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
          <p className="text-[11px] text-slate-400 uppercase">Prestígio Total</p>
          <p className="mt-1 text-xl font-bold text-cyan-300">
            Nv. {state.prestigeLevel}
          </p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
          <p className="text-[11px] text-slate-400 uppercase">Bônus Global</p>
          <p className="mt-1 text-xl font-bold text-emerald-300">
            {currentMult.toFixed(2)}x
          </p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
          <p className="text-[11px] text-slate-400 uppercase">Pendentes</p>
          <p className="mt-1 text-xl font-bold text-amber-300">
            +{state.contAsc}
          </p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
          <p className="text-[11px] text-slate-400 uppercase">Pts Guardados</p>
          <p className="mt-1 text-xl font-bold text-fuchsia-300">
            {state.prestigeCurrency}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-cyan-500/30 bg-slate-950/85 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-slate-300">
              {currentMult.toFixed(2)}x
            </span>
            <ArrowRight className="h-4 w-4 text-cyan-400" />
            <span className="text-2xl font-extrabold text-emerald-300 drop-shadow-[0_0_10px_rgba(0,255,157,0.45)]">
              {projectedMult.toFixed(2)}x
            </span>
          </div>
          <span className="text-xs text-slate-400">
            Próximo ponto em{" "}
            <strong className="text-cyan-300">
              {formatNumber(state.nextAscBits, 0)} Bits totais
            </strong>
          </span>
        </div>

        <ul className="mt-4 space-y-1.5 text-xs text-slate-300">
          <li>
            • Abre o{" "}
            <strong className="text-fuchsia-300">Plano de Ascensão</strong> com
            a Árvore Gigante de Prestígio ({PRESTIGE_SKILLS.length} nós).
          </li>
          <li>
            • Converte{" "}
            <strong className="text-emerald-300">+{state.contAsc}</strong>{" "}
            ponto(s) em prestígio permanente e pontos para gastar na árvore.
          </li>
          <li>
            • Ao finalizar suas escolhas na árvore, seus Bits e upgrades são
            resetados já aplicando todos os novos bônus!
          </li>
        </ul>

        <div className="mt-4">
          {!canAscend ? (
            <div className="rounded-md border border-slate-800 bg-slate-900/70 p-3 text-center text-xs text-slate-400">
              Acumule{" "}
              <strong className="text-emerald-300">
                {formatNumber(state.nextAscBits, 0)} Bits totais
              </strong>{" "}
              para ganhar seu próximo ponto de prestígio e liberar a ascensão.
            </div>
          ) : confirming ? (
            <div className="flex flex-col gap-3 rounded-md border border-amber-400/50 bg-amber-950/30 p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  Ascender agora por{" "}
                  <strong>{projectedMult.toFixed(2)}x</strong> e abrir a Árvore
                  de Prestígio?
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onStartAscension();
                    setConfirming(false);
                  }}
                  className="cursor-pointer rounded-md bg-emerald-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-300"
                >
                  Confirmar Ascensão
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="cursor-pointer rounded-md border border-slate-600 px-3.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-400/60 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 px-4 py-3 text-sm font-bold tracking-wider text-emerald-200 uppercase shadow-[0_0_20px_rgba(0,255,157,0.18)] transition hover:from-emerald-500/30 hover:to-cyan-500/30"
            >
              <Sparkles className="h-4 w-4 text-cyan-300" />
              Ascender e Abrir Árvore (+{state.contAsc} Prestígio)
            </button>
          )}
        </div>
      </div>

      {/* Resumo das habilidades já ativas (a árvore completa abre apenas ao ascender) */}
      <div className="rounded-lg border border-fuchsia-500/25 bg-slate-950/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.16em] text-fuchsia-300 uppercase">
            <Cpu className="h-4 w-4" />
            Nós Ativos da Árvore ({state.prestigeSkills.length}/
            {PRESTIGE_SKILLS.length})
          </h3>
          <span className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
            <Lock className="h-3 w-3" />
            Árvore abre somente ao ascender
          </span>
        </div>

        {state.prestigeSkills.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">
            Nenhum nó desbloqueado ainda. Acumule pontos de prestígio e ascenda
            para abrir a Árvore Gigante de Prestígio e montar sua build!
          </p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {state.prestigeSkills.map((id) => {
              const def = getPrestigeSkillDef(id);
              if (!def) return null;
              return (
                <span
                  key={id}
                  title={def.descricao}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-400/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-200"
                >
                  <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  {def.nome}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
