"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  BuyMode,
  canBuyPrestigeSkill,
  clearGameState,
  computePrestigeProgress,
  createInitialState,
  createInitialUpgrades,
  createUpgradesForNewRun,
  evaluateAchievements,
  exportSaveCode,
  formatNumber,
  GameState,
  getAutoCritChance,
  getAutoProductionMultiplier,
  getBitsPerClick,
  getBitsPerSecond,
  getBulkPurchaseInfo,
  getClicksPerManualAction,
  getComboConfig,
  getComboMultiplier,
  getCritConfig,
  getEffectiveAutoClicksPerSecond,
  getEmpConfig,
  getEventConfig,
  getHoldClickIntervalMs,
  getOverclockConfig,
  getPrestigeMultiplier,
  getPrestigeSkillDef,
  getShopDiscountMultiplier,
  getSpentPrestigePoints,
  hasPrestigeSkill,
  importSaveCode,
  loadGameStateWithOffline,
  OfflineReport,
  PrestigeSkillId,
  PRICE_GROWTH_RATE,
  saveGameState,
  UpgradeId,
} from "@/lib/game";
import {
  playAscendSound,
  playBuySound,
  playClickSound,
  playEmpSound,
  playEventSound,
  playOverclockSound,
} from "@/lib/sound";

export interface ToastMessage {
  id: number;
  title: string;
  description: string;
  variant: "achievement" | "prestige" | "info";
}

export interface FloatingGain {
  id: number;
  text: string;
  x: number;
  y: number;
  isCrit?: boolean;
}

export interface CyberEvent {
  id: number;
  kind: "frenzy" | "jackpot";
  label: string;
  expiresAt: number;
  durationMs: number;
}

interface StoreData {
  game: GameState;
  offlineReport: OfflineReport | null;
}

const SERVER_SNAPSHOT: StoreData = {
  game: createInitialState(),
  offlineReport: null,
};

let clientSnapshot: StoreData | null = null;
const storeListeners = new Set<() => void>();
let hasPendingSave = false;
let pendingSaveTimer: number | null = null;
const AUTO_SAVE_DEBOUNCE_MS = 3000;

function flushPendingSave(): void {
  if (pendingSaveTimer !== null && typeof window !== "undefined") {
    window.clearTimeout(pendingSaveTimer);
    pendingSaveTimer = null;
  }
  if (!hasPendingSave || clientSnapshot === null) return;
  hasPendingSave = false;
  saveGameState(clientSnapshot.game);
}

function scheduleDeferredSave(): void {
  hasPendingSave = true;
  if (typeof window === "undefined" || pendingSaveTimer !== null) return;
  pendingSaveTimer = window.setTimeout(() => {
    pendingSaveTimer = null;
    flushPendingSave();
  }, AUTO_SAVE_DEBOUNCE_MS);
}

function getServerSnapshot(): StoreData {
  return SERVER_SNAPSHOT;
}

function getClientSnapshot(): StoreData {
  if (clientSnapshot === null) {
    const loaded = loadGameStateWithOffline();
    if (loaded) {
      clientSnapshot = {
        game: loaded.state,
        offlineReport: loaded.offlineReport,
      };
      if (loaded.offlineReport) {
        saveGameState(loaded.state);
      }
    } else {
      clientSnapshot = {
        game: createInitialState(),
        offlineReport: null,
      };
    }
  }
  return clientSnapshot;
}

function subscribeStore(listener: () => void): () => void {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}

function emitStore(): void {
  for (const listener of storeListeners) {
    listener();
  }
}

function commitGameState(
  next: GameState,
  persist: "deferred" | "immediate" | "none" = "deferred"
): void {
  const current = getClientSnapshot();
  clientSnapshot = { ...current, game: next };
  if (persist === "immediate") {
    if (pendingSaveTimer !== null && typeof window !== "undefined") {
      window.clearTimeout(pendingSaveTimer);
      pendingSaveTimer = null;
    }
    hasPendingSave = false;
    saveGameState(next);
  } else if (persist === "deferred") {
    scheduleDeferredSave();
  } else {
    if (pendingSaveTimer !== null && typeof window !== "undefined") {
      window.clearTimeout(pendingSaveTimer);
      pendingSaveTimer = null;
    }
    hasPendingSave = false;
  }
  emitStore();
}

function clearOfflineReport(): void {
  const current = getClientSnapshot();
  if (!current.offlineReport) return;
  clientSnapshot = { ...current, offlineReport: null };
  emitStore();
}

export function useClickerGame() {
  const store = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );
  const state = store.game;
  const offlineReport = store.offlineReport;

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [floatingGains, setFloatingGains] = useState<FloatingGain[]>([]);
  const [lastBitChar, setLastBitChar] = useState<"0" | "1">("1");

  // Mecânicas temporárias de gameplay (Overclock, Frenesi, Combo, Pulso EMP e Eventos)
  const [overclockCharge, setOverclockCharge] = useState(0);
  const [overclockSecondsLeft, setOverclockSecondsLeft] = useState(0);
  const [frenzySecondsLeft, setFrenzySecondsLeft] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [empCooldownLeft, setEmpCooldownLeft] = useState(0);
  const [empSurgeSecondsLeft, setEmpSurgeSecondsLeft] = useState(0);
  const [activeEvent, setActiveEvent] = useState<CyberEvent | null>(null);

  const overclockSecRef = useRef(0);
  const frenzySecRef = useRef(0);
  const overclockChargeRef = useRef(0);
  const comboCountRef = useRef(0);
  const comboTimeoutRef = useRef<number | null>(null);
  const empCooldownRef = useRef(0);
  const empSurgeRef = useRef(0);
  const autoClickAccRef = useRef(0);
  const holdTimerRef = useRef<number | null>(null);
  const heldKeyRef = useRef<string | null>(null);
  const nextIdRef = useRef(1);

  // Garante persistência ao fechar ou ocultar a aba
  useEffect(() => {
    const onBeforeUnload = () => flushPendingSave();
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushPendingSave();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      flushPendingSave();
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  const comboConfig = getComboConfig(state);
  const comboMultiplier = getComboMultiplier(
    comboCount,
    comboConfig.maxMultiplier,
    comboConfig.clicksPerStep
  );
  const empConfig = getEmpConfig(state);
  const overclockConfig = getOverclockConfig(state);
  const eventConfig = getEventConfig(state);

  const activeTempMultiplier =
    (overclockSecondsLeft > 0 ? overclockConfig.multiplier : 1) *
    (frenzySecondsLeft > 0 ? eventConfig.frenzyMultiplier : 1) *
    comboMultiplier;

  const getCurrentTempMultiplier = useCallback(() => {
    const currentGame = getClientSnapshot().game;
    const cfg = getComboConfig(currentGame);
    const ocCfg = getOverclockConfig(currentGame);
    const evCfg = getEventConfig(currentGame);
    const cMult = getComboMultiplier(
      comboCountRef.current,
      cfg.maxMultiplier,
      cfg.clicksPerStep
    );
    return (
      (overclockSecRef.current > 0 ? ocCfg.multiplier : 1) *
      (frenzySecRef.current > 0 ? evCfg.frenzyMultiplier : 1) *
      cMult
    );
  }, []);

  const pushToast = useCallback(
    (
      title: string,
      description: string,
      variant: ToastMessage["variant"] = "info"
    ) => {
      const id = nextIdRef.current++;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const applyClicks = useCallback(
    (
      clickCount: number,
      options?: {
        coords?: { x: number; y: number };
        manual?: boolean;
        forceCrit?: boolean;
        empUsed?: boolean;
      }
    ) => {
      if (clickCount <= 0) return;

      const manual = options?.manual ?? false;
      const prev = getClientSnapshot().game;
      if (prev.isAscending) return;

      // Atualiza Combo em cliques manuais
      let nextMaxCombo = prev.maxCombo;
      if (manual) {
        comboCountRef.current += 1;
        setComboCount(comboCountRef.current);
        nextMaxCombo = Math.max(prev.maxCombo, comboCountRef.current);

        if (comboTimeoutRef.current !== null) {
          window.clearTimeout(comboTimeoutRef.current);
        }
        const { decayMs } = getComboConfig(prev);
        comboTimeoutRef.current = window.setTimeout(() => {
          comboCountRef.current = 0;
          setComboCount(0);
          comboTimeoutRef.current = null;
        }, decayMs);
      }

      const tempMult = getCurrentTempMultiplier();

      const critCfg = getCritConfig(prev);
      let isCrit = false;
      let critMult = 1;
      if (options?.forceCrit) {
        isCrit = true;
        critMult = critCfg.multiplier;
      } else if (manual) {
        if (empSurgeRef.current > 0 || Math.random() < critCfg.chance) {
          isCrit = true;
          critMult = critCfg.multiplier;
        }
      } else {
        const autoCritChance = getAutoCritChance(prev);
        if (autoCritChance > 0 && Math.random() < autoCritChance) {
          isCrit = true;
          critMult = critCfg.multiplier;
        }
      }

      // Atualiza barra de Overclock em cliques manuais
      const ocCfg = getOverclockConfig(prev);
      let triggeredOverclock = false;
      if (manual && overclockSecRef.current === 0) {
        const nextCharge = Math.min(
          100,
          overclockChargeRef.current + ocCfg.chargePerClick
        );
        if (nextCharge >= 100) {
          overclockChargeRef.current = 0;
          setOverclockCharge(0);
          overclockSecRef.current = ocCfg.durationSec;
          setOverclockSecondsLeft(ocCfg.durationSec);
          triggeredOverclock = true;
        } else {
          overclockChargeRef.current = nextCharge;
          setOverclockCharge(nextCharge);
        }
      }

      const effectiveTempMult = triggeredOverclock
        ? tempMult * ocCfg.multiplier
        : tempMult;
      const autoMult =
        !manual && !options?.empUsed
          ? getAutoProductionMultiplier(prev.prestigeSkills)
          : 1;
      const synergyBonus =
        manual && hasPrestigeSkill(prev, "neural_synergy")
          ? getBitsPerSecond(prev, effectiveTempMult) * 0.2
          : 0;
      const perClickGain =
        getBitsPerClick(prev, effectiveTempMult) * autoMult + synergyBonus;
      const gain = perClickGain * clickCount * critMult;
      const nextBits = prev.bits + gain;
      const nextTotalBits = prev.totalBitsEarned + gain;
      const progress = computePrestigeProgress(nextTotalBits, prev.prestigeLevel);
      const prestigeGained = Math.max(0, progress.pending - prev.contAsc);

      const draft: GameState = {
        ...prev,
        bits: nextBits,
        contAsc: progress.pending,
        nextAscBits: progress.nextThreshold,
        totalClicks: prev.totalClicks + clickCount,
        totalBitsEarned: nextTotalBits,
        critCount: prev.critCount + (isCrit ? 1 : 0),
        overclockCount: prev.overclockCount + (triggeredOverclock ? 1 : 0),
        maxCombo: nextMaxCombo,
        empCount: prev.empCount + (options?.empUsed ? 1 : 0),
      };

      const { nextAchievements, newlyUnlocked } = evaluateAchievements(draft);
      commitGameState({ ...draft, achievements: nextAchievements }, "deferred");

      setLastBitChar(Math.random() > 0.5 ? "1" : "0");

      if (manual && prev.soundEnabled) {
        if (triggeredOverclock) {
          playOverclockSound();
        } else {
          playClickSound(isCrit);
        }
      }

      const floatId = nextIdRef.current++;
      const x = options?.coords?.x ?? 50 + (Math.random() * 24 - 12);
      const y = options?.coords?.y ?? 42 + (Math.random() * 14 - 7);
      const label = isCrit
        ? `CRIT! +${formatNumber(gain, 2)}`
        : `+${formatNumber(gain, 2)}`;

      setFloatingGains((curr) => [
        ...curr.slice(-14),
        { id: floatId, text: label, x, y, isCrit },
      ]);

      window.setTimeout(() => {
        setFloatingGains((curr) => curr.filter((f) => f.id !== floatId));
      }, 750);

      if (triggeredOverclock) {
        pushToast(
          "OVERCLOCK ATIVADO!",
          `Produção em ${ocCfg.multiplier}x por ${ocCfg.durationSec} segundos!`,
          "prestige"
        );
      }

      if (prestigeGained > 0) {
        pushToast(
          "MARCO DE PRESTÍGIO!",
          `+${prestigeGained} ponto(s) pendente(s) para ascensão.`,
          "prestige"
        );
      }

      for (const ach of newlyUnlocked) {
        pushToast(`CONQUISTA: ${ach.titulo}`, ach.descricao, "achievement");
      }
    },
    [getCurrentTempMultiplier, pushToast]
  );

  const handleClick = useCallback(
    (coords?: { x: number; y: number }) => {
      const prev = getClientSnapshot().game;
      const clicks = getClicksPerManualAction(prev);
      applyClicks(clicks, { coords, manual: true });
    },
    [applyClicks]
  );

  const stopHoldClick = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const startHoldClick = useCallback(
    (coords?: { x: number; y: number }) => {
      stopHoldClick();
      const scheduleTick = () => {
        const currentGame = getClientSnapshot().game;
        const intervalMs = getHoldClickIntervalMs(currentGame);
        holdTimerRef.current = window.setTimeout(() => {
          handleClick(coords);
          scheduleTick();
        }, intervalMs);
      };
      scheduleTick();
    },
    [handleClick, stopHoldClick]
  );

  useEffect(() => stopHoldClick, [stopHoldClick]);

  const triggerEmp = useCallback(() => {
    if (empCooldownRef.current > 0) return;
    const prev = getClientSnapshot().game;
    if (prev.isAscending) return;
    const cfg = getEmpConfig(prev);

    empCooldownRef.current = cfg.cooldownSec;
    setEmpCooldownLeft(cfg.cooldownSec);
    empSurgeRef.current = cfg.surgeDurationSec;
    setEmpSurgeSecondsLeft(cfg.surgeDurationSec);

    if (cfg.triggersOverclockSec > 0) {
      const nextOc = Math.max(overclockSecRef.current, cfg.triggersOverclockSec);
      overclockSecRef.current = nextOc;
      setOverclockSecondsLeft(nextOc);
    }

    if (prev.soundEnabled) {
      playEmpSound();
    }

    pushToast(
      "PULSO EMP DISPARADO!",
      `Rajada de ${cfg.burstClicks} cliques críticos + 100% crítico por ${cfg.surgeDurationSec}s${
        cfg.triggersOverclockSec > 0 ? ` + Overclock ${cfg.triggersOverclockSec}s` : ""
      }!`,
      "prestige"
    );

    applyClicks(cfg.burstClicks, {
      manual: false,
      forceCrit: true,
      empUsed: true,
      coords: { x: 50, y: 35 },
    });
  }, [applyClicks, pushToast]);

  // Loop rápido de Auto-Clicker (100ms) escalando com bônus de velocidade
  useEffect(() => {
    const fastTimer = window.setInterval(() => {
      const currentGame = getClientSnapshot().game;
      if (currentGame.isAscending) return;
      const effectiveCps = getEffectiveAutoClicksPerSecond(
        currentGame.upgrades,
        currentGame.prestigeSkills
      );
      if (effectiveCps <= 0) return;

      autoClickAccRef.current += effectiveCps * 0.1;
      if (autoClickAccRef.current >= 1) {
        const wholeClicks = Math.floor(autoClickAccRef.current);
        autoClickAccRef.current -= wholeClicks;
        applyClicks(wholeClicks, { manual: false });
      }
    }, 100);

    return () => window.clearInterval(fastTimer);
  }, [applyClicks]);

  // Tick de 1s: contagem regressiva de buffs (Overclock / Frenesi / EMP)
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (overclockSecRef.current > 0) {
        overclockSecRef.current -= 1;
        setOverclockSecondsLeft(overclockSecRef.current);
      } else if (overclockChargeRef.current > 0) {
        overclockChargeRef.current = Math.max(
          0,
          overclockChargeRef.current - 5
        );
        setOverclockCharge(overclockChargeRef.current);
      }

      if (frenzySecRef.current > 0) {
        frenzySecRef.current -= 1;
        setFrenzySecondsLeft(frenzySecRef.current);
      }

      if (empCooldownRef.current > 0) {
        empCooldownRef.current -= 1;
        setEmpCooldownLeft(empCooldownRef.current);
      }

      if (empSurgeRef.current > 0) {
        empSurgeRef.current -= 1;
        setEmpSurgeSecondsLeft(empSurgeRef.current);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  // Spawner de Eventos Aleatórios ("Pacote Criptografado") escalando com habilidades
  useEffect(() => {
    let spawnTimeout = 0;
    let expireTimeout = 0;

    const scheduleNext = () => {
      const evCfg = getEventConfig(getClientSnapshot().game);
      const delayMs =
        (evCfg.minDelaySec +
          Math.random() * (evCfg.maxDelaySec - evCfg.minDelaySec)) *
        1000;
      spawnTimeout = window.setTimeout(() => {
        const current = getClientSnapshot().game;
        if (current.isAscending) {
          scheduleNext();
          return;
        }
        const liveCfg = getEventConfig(current);
        const isFrenzy = Math.random() > 0.45;
        const durationMs = liveCfg.visibleMs;
        const ev: CyberEvent = {
          id: nextIdRef.current++,
          kind: isFrenzy ? "frenzy" : "jackpot",
          label: isFrenzy
            ? `GLITCH DETECTADO: Frenesi ${liveCfg.frenzyMultiplier}x (${liveCfg.frenzyDurationSec}s)`
            : "PACOTE CRIPTOGRAFADO: Chuva de Bits!",
          expiresAt: Date.now() + durationMs,
          durationMs,
        };
        setActiveEvent(ev);

        expireTimeout = window.setTimeout(() => {
          setActiveEvent((curr) => (curr && curr.id === ev.id ? null : curr));
          scheduleNext();
        }, durationMs);
      }, delayMs);
    };

    scheduleNext();
    return () => {
      window.clearTimeout(spawnTimeout);
      window.clearTimeout(expireTimeout);
    };
  }, []);

  const claimEvent = useCallback(() => {
    if (!activeEvent) return;
    const ev = activeEvent;
    setActiveEvent(null);

    const prev = getClientSnapshot().game;
    const evCfg = getEventConfig(prev);
    if (prev.soundEnabled) {
      playEventSound();
    }

    let nextBits = prev.bits;
    let bonusBits = 0;

    if (ev.kind === "frenzy") {
      frenzySecRef.current = evCfg.frenzyDurationSec;
      setFrenzySecondsLeft(evCfg.frenzyDurationSec);
      pushToast(
        `FRENESI ${evCfg.frenzyMultiplier}X ATIVADO!`,
        `Todos os ganhos multiplicados por ${evCfg.frenzyMultiplier}x por ${evCfg.frenzyDurationSec}s!`,
        "prestige"
      );
    } else {
      bonusBits = Math.max(
        25,
        getBitsPerClick(prev, getCurrentTempMultiplier()) *
          evCfg.jackpotClickMultiplier
      );
      nextBits += bonusBits;
      pushToast(
        "PACOTE DESCRIPTOGRAFADO!",
        `Você recebeu +${formatNumber(bonusBits, 2)} Bits!`,
        "prestige"
      );
    }

    const nextTotalBits = prev.totalBitsEarned + bonusBits;
    const progress = computePrestigeProgress(nextTotalBits, prev.prestigeLevel);

    const draft: GameState = {
      ...prev,
      bits: nextBits,
      contAsc: progress.pending,
      nextAscBits: progress.nextThreshold,
      totalBitsEarned: nextTotalBits,
      glitchesCaught: prev.glitchesCaught + 1,
    };

    const { nextAchievements, newlyUnlocked } = evaluateAchievements(draft);
    commitGameState({ ...draft, achievements: nextAchievements }, "immediate");

    for (const ach of newlyUnlocked) {
      pushToast(`CONQUISTA: ${ach.titulo}`, ach.descricao, "achievement");
    }
  }, [activeEvent, getCurrentTempMultiplier, pushToast]);

  // Atalhos de teclado: 0, 1 ou Espaço clicam (e segurar usa o mesmo ritmo de Disparo Contínuo)
  useEffect(() => {
    const isClickKey = (e: KeyboardEvent) =>
      e.key === "0" || e.key === "1" || e.code === "Space";

    const onKeyDown = (e: KeyboardEvent) => {
      if (getClientSnapshot().game.isAscending) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (isClickKey(e)) {
        e.preventDefault();
        if (e.repeat) return;
        heldKeyRef.current = e.code;
        handleClick();
        startHoldClick();
      } else if (e.key === "e" || e.key === "E") {
        e.preventDefault();
        if (!e.repeat) {
          triggerEmp();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (heldKeyRef.current && e.code === heldKeyRef.current) {
        heldKeyRef.current = null;
        stopHoldClick();
      }
    };

    const onBlur = () => {
      heldKeyRef.current = null;
      stopHoldClick();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [handleClick, startHoldClick, stopHoldClick, triggerEmp]);

  const buyUpgrade = useCallback(
    (id: UpgradeId, mode: BuyMode = "1") => {
      const prev = getClientSnapshot().game;
      const idx = prev.upgrades.findIndex((u) => u.id === id);
      if (idx === -1) return;

      const target = prev.upgrades[idx];
      const discount = getShopDiscountMultiplier(prev);
      const { count, totalCost } = getBulkPurchaseInfo(
        target,
        prev.bits,
        mode,
        discount
      );

      if (count <= 0 || prev.bits < totalCost) return;

      const nextUpgrades = prev.upgrades.map((u, i) =>
        i === idx
          ? {
              ...u,
              quantidade: u.quantidade + count,
              preco: u.preco * Math.pow(PRICE_GROWTH_RATE, count),
            }
          : u
      );

      const draft: GameState = {
        ...prev,
        bits: Math.max(0, prev.bits - totalCost),
        upgrades: nextUpgrades,
      };

      const { nextAchievements, newlyUnlocked } = evaluateAchievements(draft);
      commitGameState({ ...draft, achievements: nextAchievements }, "immediate");

      if (prev.soundEnabled) {
        playBuySound();
      }

      for (const ach of newlyUnlocked) {
        pushToast(`CONQUISTA: ${ach.titulo}`, ach.descricao, "achievement");
      }
    },
    [pushToast]
  );

  const buyPrestigeSkill = useCallback(
    (skillId: PrestigeSkillId) => {
      const prev = getClientSnapshot().game;
      if (!prev.isAscending) return;
      if (!canBuyPrestigeSkill(prev, skillId)) return;

      const def = getPrestigeSkillDef(skillId);
      if (!def) return;

      const draft: GameState = {
        ...prev,
        prestigeCurrency: prev.prestigeCurrency - def.custo,
        prestigeSkills: [...prev.prestigeSkills, skillId],
      };

      const { nextAchievements, newlyUnlocked } = evaluateAchievements(draft);
      commitGameState({ ...draft, achievements: nextAchievements }, "immediate");

      if (prev.soundEnabled) {
        playBuySound();
      }
      pushToast("NÓ DESBLOQUEADO!", `${def.nome}: ${def.descricao}`, "prestige");
      for (const ach of newlyUnlocked) {
        pushToast(`CONQUISTA: ${ach.titulo}`, ach.descricao, "achievement");
      }
    },
    [pushToast]
  );

  const respecPrestigeTree = useCallback(() => {
    const prev = getClientSnapshot().game;
    if (!prev.isAscending) return;
    const spent = getSpentPrestigePoints(prev);
    if (spent <= 0 && prev.prestigeSkills.length === 0) return;

    const draft: GameState = {
      ...prev,
      prestigeCurrency: prev.prestigeCurrency + spent,
      prestigeSkills: [],
    };
    commitGameState(draft, "immediate");
    if (prev.soundEnabled) {
      playBuySound();
    }
    pushToast(
      "ÁRVORE RESETADA!",
      `+${spent} ponto(s) de habilidade reembolsado(s) para redistribuir.`,
      "info"
    );
  }, [pushToast]);

  const resetTemporaryEffects = useCallback(() => {
    overclockSecRef.current = 0;
    frenzySecRef.current = 0;
    overclockChargeRef.current = 0;
    comboCountRef.current = 0;
    empCooldownRef.current = 0;
    empSurgeRef.current = 0;
    autoClickAccRef.current = 0;
    if (comboTimeoutRef.current !== null) {
      window.clearTimeout(comboTimeoutRef.current);
      comboTimeoutRef.current = null;
    }
    setOverclockSecondsLeft(0);
    setFrenzySecondsLeft(0);
    setOverclockCharge(0);
    setComboCount(0);
    setEmpCooldownLeft(0);
    setEmpSurgeSecondsLeft(0);
    setActiveEvent(null);
  }, []);

  const startAscension = useCallback(() => {
    const prev = getClientSnapshot().game;
    if (prev.isAscending || prev.contAsc <= 0) return;

    const echoBonus =
      hasPrestigeSkill(prev, "ascension_echo") && prev.contAsc >= 2 ? 1 : 0;
    const currencyGain = prev.contAsc + echoBonus;
    const nextPrestigeLevel = prev.prestigeLevel + prev.contAsc;
    const nextPrestigeCurrency = prev.prestigeCurrency + currencyGain;
    const progress = computePrestigeProgress(
      prev.totalBitsEarned,
      nextPrestigeLevel
    );

    resetTemporaryEffects();
    stopHoldClick();

    const draft: GameState = {
      ...prev,
      bits: 0,
      contAsc: progress.pending,
      nextAscBits: progress.nextThreshold,
      prestigeLevel: nextPrestigeLevel,
      prestigeCurrency: nextPrestigeCurrency,
      ascensionCount: prev.ascensionCount + 1,
      upgrades: createInitialUpgrades(false),
      isAscending: true,
    };

    const { nextAchievements, newlyUnlocked } = evaluateAchievements(draft);
    commitGameState({ ...draft, achievements: nextAchievements }, "immediate");

    if (prev.soundEnabled) {
      playAscendSound();
    }

    pushToast(
      "PLANO DE ASCENSÃO ABERTO!",
      `+${currencyGain} pt(s) de habilidade${echoBonus > 0 ? " (com Eco!)" : ""}. Monte sua árvore e inicie a nova run!`,
      "prestige"
    );
    for (const ach of newlyUnlocked) {
      pushToast(`CONQUISTA: ${ach.titulo}`, ach.descricao, "achievement");
    }
  }, [pushToast, resetTemporaryEffects, stopHoldClick]);

  const completeAscension = useCallback(() => {
    const prev = getClientSnapshot().game;
    if (!prev.isAscending) return;

    const { upgrades: nextUpgrades, startingBits } = createUpgradesForNewRun(
      prev.prestigeSkills
    );
    const newMult = getPrestigeMultiplier(
      prev.prestigeLevel,
      prev.prestigeSkills
    );
    const progress = computePrestigeProgress(
      prev.totalBitsEarned,
      prev.prestigeLevel
    );

    const draft: GameState = {
      ...prev,
      bits: startingBits,
      contAsc: progress.pending,
      nextAscBits: progress.nextThreshold,
      upgrades: nextUpgrades,
      isAscending: false,
    };

    const { nextAchievements, newlyUnlocked } = evaluateAchievements(draft);
    commitGameState({ ...draft, achievements: nextAchievements }, "immediate");

    if (prev.soundEnabled) {
      playAscendSound();
    }

    pushToast(
      "NOVA RUN INICIADA!",
      `Sistema reiniciado com ${newMult.toFixed(2)}x de prestígio e ${prev.prestigeSkills.length} nó(s) ativo(s)!`,
      "prestige"
    );
    for (const ach of newlyUnlocked) {
      pushToast(`CONQUISTA: ${ach.titulo}`, ach.descricao, "achievement");
    }
  }, [pushToast]);

  const renamePc = useCallback(
    (newName: string) => {
      const cleaned = newName.trim().slice(0, 32);
      if (!cleaned) return;
      commitGameState({ ...getClientSnapshot().game, nome: cleaned }, "immediate");
      pushToast("SISTEMA RENOMEADO", `Host atualizado para ${cleaned}.`, "info");
    },
    [pushToast]
  );

  const toggleSound = useCallback(() => {
    const prev = getClientSnapshot().game;
    commitGameState({ ...prev, soundEnabled: !prev.soundEnabled }, "immediate");
  }, []);

  const manualSave = useCallback(() => {
    hasPendingSave = false;
    const ok = saveGameState(getClientSnapshot().game);
    if (ok) {
      pushToast("JOGO SALVO", "Progresso gravado no navegador.", "info");
    }
  }, [pushToast]);

  const exportSave = useCallback(() => {
    return exportSaveCode(getClientSnapshot().game);
  }, []);

  const importSave = useCallback(
    (rawCode: string): boolean => {
      const imported = importSaveCode(rawCode);
      if (!imported) {
        pushToast(
          "CÓDIGO INVÁLIDO",
          "Não foi possível importar o save informado.",
          "info"
        );
        return false;
      }
      resetTemporaryEffects();
      clearOfflineReport();
      commitGameState(imported, "immediate");
      pushToast(
        "SAVE IMPORTADO",
        `Progresso de ${imported.nome} carregado com sucesso.`,
        "prestige"
      );
      return true;
    },
    [pushToast, resetTemporaryEffects]
  );

  const resetSave = useCallback(() => {
    clearGameState();
    resetTemporaryEffects();
    commitGameState(createInitialState(), "none");
    clearOfflineReport();
    pushToast("SAVE RESETADO", "Um novo sistema foi inicializado.", "info");
  }, [pushToast, resetTemporaryEffects]);

  return {
    state,
    offlineReport,
    toasts,
    floatingGains,
    lastBitChar,
    overclockCharge,
    overclockSecondsLeft,
    overclockDurationMax: overclockConfig.durationSec,
    overclockMultiplier: overclockConfig.multiplier,
    frenzySecondsLeft,
    frenzyMultiplier: eventConfig.frenzyMultiplier,
    comboCount,
    comboMultiplier,
    empCooldownLeft,
    empCooldownMax: empConfig.cooldownSec,
    empSurgeSecondsLeft,
    activeTempMultiplier,
    activeEvent,
    handleClick,
    startHoldClick,
    stopHoldClick,
    triggerEmp,
    claimEvent,
    buyUpgrade,
    buyPrestigeSkill,
    respecPrestigeTree,
    startAscension,
    completeAscension,
    renamePc,
    toggleSound,
    manualSave,
    exportSave,
    importSave,
    resetSave,
    dismissOfflineReport: clearOfflineReport,
  };
}
