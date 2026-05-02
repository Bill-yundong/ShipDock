import type { ShipParameters, BallastTank } from './stability';

export { ShipParameters, BallastTank };

export interface StabilityResult {
  gm: number;
  rightingArm: number;
  heelAngle: number;
  trimAngle: number;
  isSafe: boolean;
  maxAllowableHeel: number;
  safetyMargin: number;
}

export interface HydrostaticsResult {
  displacement: number;
  buoyancy: number;
  draft: number;
  trim: number;
  lcb: number;
  lcf: number;
  metacentricHeight: number;
}

export function calculateHydrostatics(ship: ShipParameters, loadDistribution: number[]): HydrostaticsResult {
  const totalLoad = loadDistribution.reduce((sum, load) => sum + load, 0);
  const displacement = ship.displacement + totalLoad;
  const draft = ship.draft * Math.sqrt(displacement / ship.displacement);
  const trim = (loadDistribution[0] || 0) - (loadDistribution[loadDistribution.length - 1] || 0) * 0.001;
  
  return {
    displacement,
    buoyancy: displacement * 9.81,
    draft,
    trim,
    lcb: ship.length * 0.5,
    lcf: ship.length * 0.5,
    metacentricHeight: ship.metacentricHeight * (ship.displacement / displacement)
  };
}

export function calculateStability(
  ship: ShipParameters, 
  hydrostatics: HydrostaticsResult, 
  heelAngle: number,
  trimAngle: number
): StabilityResult {
  const gm = hydrostatics.metacentricHeight;
  const rightingArm = gm * Math.sin(heelAngle * Math.PI / 180);
  const maxAllowableHeel = 12;
  const isSafe = Math.abs(heelAngle) < maxAllowableHeel && gm > 0.5;
  const safetyMargin = isSafe ? (maxAllowableHeel - Math.abs(heelAngle)) / maxAllowableHeel * 100 : 0;
  
  return {
    gm,
    rightingArm,
    heelAngle,
    trimAngle,
    isSafe,
    maxAllowableHeel,
    safetyMargin
  };
}