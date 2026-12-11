import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyOfflineProgress,
  createInitialState,
  createInitialUpgrades,
  evaluateAchievements,
  exportSaveCode,
  formatNumber,
  getBitsPerClick,
  getBitsPerSecond,
  getBulkPurchaseInfo,
  getComboMultiplier,
  getHoldClickIntervalMs,
  importSaveCode,
  MAX_OFFLINE_SECONDS,
  PRICE_GROWTH_RATE,
} from "./game.ts";

describe("game.ts — motor e economia", () => {
  it("ordena todos os upgrades em ordem crescente de precoBase", () => {
    const upgrades = createInitialUpgrades();
    for (let i = 1; i < upgrades.length; i++) {
      assert.ok(
        upgrades[i].precoBase >= upgrades[i - 1].precoBase,
        `Upgrade ${upgrades[i].id} (${upgrades[i].precoBase}) deveria vir depois de ${upgrades[i - 1].id} (${upgrades[i - 1].precoBase})`
      );
    }
  });

  it("calcula compra em lote (1x, 10x, max) com e sem desconto", () => {
    const disquete = createInitialUpgrades()[0];
    const single = getBulkPurchaseInfo(disquete, 100, "1", 1);
    assert.equal(single.count, 1);
    assert.equal(single.totalCost, 2);

    const discounted = getBulkPurchaseInfo(disquete, 100, "1", 0.85);
    assert.equal(discounted.count, 1);
    assert.ok(Math.abs(discounted.totalCost - 1.7) < 1e-9);

    const ten = getBulkPurchaseInfo(disquete, 1000, "10", 1);
    assert.equal(ten.count, 10);
    const expectedTen =
      2 * ((Math.pow(PRICE_GROWTH_RATE, 10) - 1) / (PRICE_GROWTH_RATE - 1));
    assert.ok(Math.abs(ten.totalCost - expectedTen) < 1e-6);

    const maxAffordable = getBulkPurchaseInfo(disquete, 10, "max", 1);
    assert.ok(maxAffordable.count >= 3);
    assert.ok(maxAffordable.totalCost <= 10);
  });

  it("formata números grandes além de trilhões (Qa, Qi, etc.)", () => {
    assert.ok(formatNumber(1_500_000).endsWith("M"));
    assert.ok(formatNumber(2_500_000_000).endsWith("B"));
    assert.ok(formatNumber(3_500_000_000_000).endsWith("T"));
    assert.ok(formatNumber(4.2e15).endsWith("Qa"));
    assert.ok(formatNumber(9.1e18).endsWith("Qi"));
    assert.ok(formatNumber(1.2e33).includes("e+33"));
    assert.equal(formatNumber(Number.NaN), "0");
  });

  it("calcula combo respeitando teto máximo", () => {
    assert.equal(getComboMultiplier(0, 2.0), 1);
    assert.equal(getComboMultiplier(10, 2.0), 1.1);
    assert.equal(getComboMultiplier(150, 2.0), 2.0);
    assert.equal(getComboMultiplier(250, 3.0), 3.0);
  });

  it("reduz intervalo de disparo contínuo com rapid_fire", () => {
    const base = createInitialState();
    const withSkill = { ...base, prestigeSkills: ["rapid_fire" as const] };
    assert.ok(
      getHoldClickIntervalMs(withSkill) < getHoldClickIntervalMs(base)
    );
  });

  it("desbloqueia conquistas corretamente", () => {
    const state = {
      ...createInitialState(),
      totalClicks: 55,
      totalBitsEarned: 1500,
      critCount: 1,
      maxCombo: 50,
    };
    const { nextAchievements } = evaluateAchievements(state);
    assert.ok(nextAchievements.includes("first_click"));
    assert.ok(nextAchievements.includes("fifty_clicks"));
    assert.ok(nextAchievements.includes("hundred_bits"));
    assert.ok(nextAchievements.includes("kilobit"));
    assert.ok(nextAchievements.includes("crit_hit"));
    assert.ok(nextAchievements.includes("combo_king"));
  });

  it("calcula produção offline com teto de 8h e bônus offline_boost", () => {
    const state = createInitialState();
    state.upgrades = state.upgrades.map((u) =>
      u.id === "autoclicker" ? { ...u, quantidade: 2 } : u
    );

    const now = 1_700_000_000_000;
    const tenHoursAgo = now - 10 * 3600 * 1000;
    const bps = getBitsPerSecond(state);
    assert.equal(bps, 2 * getBitsPerClick(state));

    const res50 = applyOfflineProgress(state, tenHoursAgo, now);
    assert.ok(res50.offlineReport);
    assert.equal(res50.offlineReport.elapsedSec, MAX_OFFLINE_SECONDS);
    assert.equal(res50.offlineReport.efficiency, 0.5);
    assert.equal(res50.offlineReport.bitsEarned, MAX_OFFLINE_SECONDS * bps * 0.5);

    const stateBoost = { ...state, prestigeSkills: ["offline_boost" as const] };
    const res100 = applyOfflineProgress(stateBoost, tenHoursAgo, now);
    assert.ok(res100.offlineReport);
    assert.equal(res100.offlineReport.efficiency, 1.0);
    assert.equal(res100.offlineReport.bitsEarned, MAX_OFFLINE_SECONDS * bps);
  });

  it("exporta e importa código de save preservando dados e rejeitando inválidos", () => {
    const state = createInitialState("MAINFRAME-BR");
    state.bits = 12345.67;
    state.prestigeLevel = 4;
    state.prestigeCurrency = 2;
    state.prestigeSkills = ["shop_discount", "rapid_fire"];
    state.totalClicks = 99;

    const code = exportSaveCode(state);
    assert.ok(code.startsWith("CLKR2:"));

    const restored = importSaveCode(code);
    assert.ok(restored);
    assert.equal(restored.nome, "MAINFRAME-BR");
    assert.equal(restored.bits, 12345.67);
    assert.equal(restored.prestigeLevel, 4);
    assert.equal(restored.prestigeCurrency, 2);
    assert.deepEqual(restored.prestigeSkills, ["shop_discount", "rapid_fire"]);

    assert.equal(importSaveCode("codigo-invalido"), null);
    assert.equal(importSaveCode(""), null);
  });
});
