export interface SustainabilityInput {
  plotAreaSqFt: number;
  canopyAreaSqFt: number;
  annualRainfallMm: number;
  evChargersCount: number;
}

export interface SustainabilityEstimate {
  plotAreaSqM: number;
  canopyAreaSqM: number;
  solarCapacityKwp: number;
  annualSolarKwh: number;
  rainwaterHarvestLitersPerYear: number;
  evLoadKw: number;
}

export function estimateSiteSustainability(input: SustainabilityInput): SustainabilityEstimate {
  const sqFtToSqM = 0.092903;
  const plotAreaSqM = Math.max(0, input.plotAreaSqFt) * sqFtToSqM;
  const canopyAreaSqM = Math.max(0, input.canopyAreaSqFt) * sqFtToSqM;

  // Preliminary conceptual factor: 70% usable canopy area, ~10 sq.m per kWp
  const solarCapacityKwp = Math.round(((canopyAreaSqM * 0.7) / 10) * 10) / 10;
  // Conservative reference yield: 1,350 kWh per kWp annually
  const annualSolarKwh = Math.round(solarCapacityKwp * 1350);

  // Rainwater catchment: canopyAreaSqM * rainfall(mm) * 0.8 runoff coefficient = liters/year
  const rainwaterHarvestLitersPerYear = Math.round(
    canopyAreaSqM * Math.max(0, input.annualRainfallMm) * 0.8
  );

  // Typical 60 kW DC fast charger allowance per EV bay
  const evLoadKw = Math.max(0, input.evChargersCount) * 60;

  return {
    plotAreaSqM: Math.round(plotAreaSqM),
    canopyAreaSqM: Math.round(canopyAreaSqM),
    solarCapacityKwp,
    annualSolarKwh,
    rainwaterHarvestLitersPerYear,
    evLoadKw,
  };
}
