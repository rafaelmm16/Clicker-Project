"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  Pencil,
  RotateCcw,
  Save,
  Terminal,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { getPcTier } from "@/lib/game";

interface HeaderBarProps {
  pcName: string;
  totalBitsEarned: number;
  soundEnabled: boolean;
  onRename: (name: string) => void;
  onToggleSound: () => void;
  onSave: () => void;
  onExportSave: () => string;
  onImportSave: (code: string) => boolean;
  onReset: () => void;
}

export function HeaderBar({
  pcName,
  totalBitsEarned,
  soundEnabled,
  onRename,
  onToggleSound,
  onSave,
  onExportSave,
  onImportSave,
  onReset,
}: HeaderBarProps) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(pcName);
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [exportedCode, setExportedCode] = useState("");
  const [importDraft, setImportDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const openBackupModal = () => {
    setExportedCode(onExportSave());
    setImportDraft("");
    setCopied(false);
    setBackupOpen(true);
  };

  const handleCopyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: usuário pode copiar manualmente do textarea
    }
  };

  const handleImportSubmit = () => {
    if (!importDraft.trim()) return;
    if (onImportSave(importDraft)) {
      setBackupOpen(false);
      setImportDraft("");
    }
  };

  const tier = getPcTier(totalBitsEarned);

  const startEdit = () => {
    setDraftName(pcName);
    setEditing(true);
  };

  const submitEdit = () => {
    if (draftName.trim()) {
      onRename(draftName);
    }
    setEditing(false);
  };

  return (
    <header className="border-b border-emerald-500/25 bg-[#070c16]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-400/40 bg-emerald-500/10 text-emerald-400 shadow-[0_0_16px_rgba(0,255,157,0.18)]">
            <Terminal className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold tracking-[0.2em] text-cyan-400 uppercase">
                CLICKER_OS v2.5
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${tier.badgeClass}`}
              >
                {tier.nome}
              </span>
            </div>

            {editing ? (
              <div className="mt-1 flex items-center gap-1.5">
                <span className="text-xs text-slate-400">root@</span>
                <input
                  type="text"
                  value={draftName}
                  maxLength={32}
                  autoFocus
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") submitEdit();
                    if (e.key === "Escape") setEditing(false);
                  }}
                  className="w-40 rounded border border-cyan-400/60 bg-slate-950 px-2 py-0.5 text-sm text-cyan-200 outline-none focus:ring-1 focus:ring-cyan-400"
                />
                <button
                  type="button"
                  onClick={submitEdit}
                  className="rounded border border-emerald-400/40 bg-emerald-500/15 p-1 text-emerald-300 hover:bg-emerald-500/25"
                  title="Salvar nome"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded border border-slate-600/50 bg-slate-800/70 p-1 text-slate-300 hover:bg-slate-700"
                  title="Cancelar"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={startEdit}
                className="group mt-0.5 flex items-center gap-1.5 text-left text-sm font-semibold text-emerald-200 transition hover:text-cyan-300"
                title="Clique para renomear seu PC"
              >
                <span>root@{pcName}:~#</span>
                <Pencil className="h-3.5 w-3.5 text-slate-500 transition group-hover:text-cyan-400" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
              soundEnabled
                ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                : "border-slate-700 bg-slate-900/70 text-slate-400 hover:bg-slate-800"
            }`}
            title={soundEnabled ? "Silenciar efeitos sonoros" : "Ativar efeitos sonoros"}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? "Som ON" : "Mudo"}
            </span>
          </button>

          <button
            type="button"
            onClick={onSave}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-400/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20 hover:shadow-[0_0_12px_rgba(0,229,255,0.25)]"
          >
            <Save className="h-3.5 w-3.5" />
            Salvar
          </button>

          <button
            type="button"
            onClick={openBackupModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-fuchsia-400/40 bg-fuchsia-500/10 px-2.5 py-1.5 text-xs font-semibold text-fuchsia-200 transition hover:bg-fuchsia-500/20"
            title="Exportar ou importar código de save"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Backup</span>
          </button>

          {confirmReset ? (
            <div className="flex items-center gap-1.5 rounded-md border border-rose-500/50 bg-rose-950/50 px-2.5 py-1 text-xs">
              <span className="text-rose-200">Resetar?</span>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="cursor-pointer rounded bg-rose-500 px-2 py-0.5 font-bold text-slate-950 hover:bg-rose-400"
              >
                Sim
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="cursor-pointer rounded border border-slate-600 px-2 py-0.5 text-slate-300 hover:bg-slate-800"
              >
                Não
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
              title="Resetar progresso salvo"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Resetar
            </button>
          )}
        </div>
      </div>

      {backupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-cyan-400/50 bg-[#08101f] p-5 shadow-[0_0_40px_rgba(0,229,255,0.2)]">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold tracking-[0.18em] text-cyan-300 uppercase">
                {"// Backup de Save (Exportar / Importar)"}
              </h2>
              <button
                type="button"
                onClick={() => setBackupOpen(false)}
                className="cursor-pointer rounded border border-slate-700 p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                title="Fechar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-emerald-300 uppercase">
                    Exportar Save Atual
                  </label>
                  <button
                    type="button"
                    onClick={handleCopyExport}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-emerald-400/50 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copiar Código
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={3}
                  value={exportedCode}
                  onFocus={(e) => e.currentTarget.select()}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 font-mono text-[11px] text-slate-300 outline-none focus:border-cyan-400"
                />
              </div>

              <div className="border-t border-slate-800 pt-4">
                <label className="text-xs font-bold text-fuchsia-300 uppercase">
                  Importar Código de Save
                </label>
                <textarea
                  rows={3}
                  value={importDraft}
                  onChange={(e) => setImportDraft(e.target.value)}
                  placeholder="Cole aqui o código CLKR2:... ou JSON do seu save"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 font-mono text-[11px] text-slate-200 placeholder:text-slate-600 outline-none focus:border-fuchsia-400"
                />
                <button
                  type="button"
                  disabled={!importDraft.trim()}
                  onClick={handleImportSubmit}
                  className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-fuchsia-400/60 bg-fuchsia-500/20 px-4 py-2 text-xs font-bold tracking-wider text-fuchsia-200 uppercase transition hover:bg-fuchsia-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Importar e Substituir Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
