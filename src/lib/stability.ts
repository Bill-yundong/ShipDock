export interface ShipParameters {
  length: number;
  breadth: number;
  draft: number;
  displacement: number;
  metacentricHeight: number;
  waterPlaneArea: number;
}

export interface StabilityResult {
  gm: number;
  rightingArm: number;
  heelAngle: number;
  trimAngle: number;
  isSafe: boolean;
  maxAllowableHeel: number;
}

export interface HydrostaticsResult {
  displacement: number;
  buoyancy: number;
  draft: number;
  trim: number;
  lcb: number;
  lcf: number;
}

export function calculateHydrostatics(ship: ShipParameters, loadDistribution: number[]): HydrostaticsResult {
  const totalLoad = loadDistribution.reduce((sum, load) => sum + load, 0);
  const displacement = ship.displacement + totalLoad;
  const draft = ship.draft * (displacement / ship.displacement);
  
  return {
    displacement,
    buoyancy: displacement * 9.81,
    draft,
    trim: totalLoad * 0.001,
    lcb: ship.length * 0.5,
    lcf: ship.length * 0.5
  };
}

export function calculateStability(ship: ShipParameters, hydrostatics: HydrostaticsResult, windLoad: number): StabilityResult {
  const heelAngle = Math.min(windLoad / (ship.metacentricHeight * 100), 15);
  const rightingArm = ship.metacentricHeight * Math.sin(heelAngle * Math.PI / 180);
  const maxAllowableHeel = 10;
  const isSafe = heelAngle < maxAllowableHeel && ship.metacentricHeight > 0.5;
  
  return {
    gm: ship.metacentricHeight,
    rightingArm,
    heelAngle,
    trimAngle: hydrostatics.trim,
    isSafe,
    maxAllowableHeel
  };
}