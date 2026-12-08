import { describe, expect, it } from "vitest";
import { estimateSiteSustainability } from "../sustainability";

describe("Site Sustainability & Energy Reference Estimator", () => {
  it("computes metric area, solar kWp, rainwater catchment, and EV allowance accurately", () => {
    const res = estimateSiteSustainability({
      plotAreaSqFt: 10000,
      canopyAreaSqFt: 3200,
      annualRainfallMm: 1000,
      evChargersCount: 2,
    });

    expect(res.plotAreaSqM).toBe(929);
    expect(res.canopyAreaSqM).toBe(297);
    expect(res.solarCapacityKwp).toBeGreaterThan(20);
    expect(res.annualSolarKwh).toBe(Math.round(res.solarCapacityKwp * 1350));
    expect(res.rainwaterHarvestLitersPerYear).toBeGreaterThan(200000);
    expect(res.evLoadKw).toBe(120);
  });
});
