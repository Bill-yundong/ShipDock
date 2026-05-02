import type { BallastTank } from './stability';

export { BallastTank };

export interface BallastPlan {
  tanks: BallastTank[];
  totalBallast: number;
  targetHeel: number;
  targetTrim: number;
  optimizationScore: number;
}

export function initializeTanks(): BallastTank[] {
  return [
    { id: 't1', name: '艏尖舱 (Fore Peak)', capacity: 500, currentLevel: 250, position: { x: 15, y: 0, z: -2 }, maxCapacity: 500 },
    { id: 't2', name: '艉尖舱 (Aft Peak)', capacity: 450, currentLevel: 200, position: { x: -15, y: 0, z: -2 }, maxCapacity: 450 },
    { id: 't3', name: '左舷1号舱 (Port 1)', capacity: 300, currentLevel: 150, position: { x: 5, y: 8, z: -2 }, maxCapacity: 300 },
    { id: 't4', name: '右舷1号舱 (Stbd 1)', capacity: 300, currentLevel: 150, position: { x: 5, y: -8, z: -2 }, maxCapacity: 300 },
    { id: 't5', name: '左舷2号舱 (Port 2)', capacity: 350, currentLevel: 100, position: { x: -5, y: 8, z: -2 }, maxCapacity: 350 },
    { id: 't6', name: '右舷2号舱 (Stbd 2)', capacity: 350, currentLevel: 100, position: { x: -5, y: -8, z: -2 }, maxCapacity: 350 },
    { id: 't7', name: '双层底左舱 (DB Port)', capacity: 400, currentLevel: 300, position: { x: 0, y: 6, z: -5 }, maxCapacity: 400 },
    { id: 't8', name: '双层底右舱 (DB Stbd)', capacity: 400, currentLevel: 300, position: { x: 0, y: -6, z: -5 }, maxCapacity: 400 }
  ];
}

export function calculateTotalBallast(tanks: BallastTank[]): number {
  return tanks.reduce((sum, tank) => sum + tank.currentLevel, 0);
}

export function updateBallastTank(tanks: BallastTank[], tankId: string, newLevel: number): BallastTank[] {
  return tanks.map(tank => {
    if (tank.id === tankId) {
      const clampedLevel = Math.max(0, Math.min(newLevel, tank.maxCapacity));
      return { ...tank, currentLevel: clampedLevel };
    }
    return tank;
  });
}

export function generateBallastPlan(
  tanks: BallastTank[], 
  targetHeel: number, 
  targetTrim: number
): BallastPlan {
  let adjustedTanks = [...tanks];
  let optimizationScore = 0;
  
  // Adjust for heel
  if (targetHeel !== 0) {
    adjustedTanks = adjustedTanks.map(tank => {
      let newLevel = tank.currentLevel;
      if (targetHeel > 0) {
        if (tank.position.y < 0) { // Starboard side tanks
          newLevel = Math.min(tank.currentLevel + 80, tank.maxCapacity);
        }
        if (tank.position.y > 0) { // Port side tanks
          newLevel = Math.max(tank.currentLevel - 80, 0);
        }
      } else {
        if (tank.position.y > 0) { // Port side tanks
          newLevel = Math.min(tank.currentLevel + 80, tank.maxCapacity);
        }
        if (tank.position.y < 0) { // Starboard side tanks
          newLevel = Math.max(tank.currentLevel - 80, 0);
        }
      }
      return { ...tank, currentLevel: newLevel };
    });
  }
  
  // Adjust for trim
  if (targetTrim !== 0) {
    adjustedTanks = adjustedTanks.map(tank => {
      let newLevel = tank.currentLevel;
      if (targetTrim > 0) {
        if (tank.position.x < 0) { // Aft tanks
          newLevel = Math.min(newLevel + 60, tank.maxCapacity);
        }
        if (tank.position.x > 0) { // Forward tanks
          newLevel = Math.max(newLevel - 60, 0);
        }
      } else {
        if (tank.position.x > 0) { // Forward tanks
          newLevel = Math.min(newLevel + 60, tank.maxCapacity);
        }
        if (tank.position.x < 0) { // Aft tanks
          newLevel = Math.max(newLevel - 60, 0);
        }
      }
      return { ...tank, currentLevel: newLevel };
    });
  }
  
  // Calculate optimization score
  const leftWeight = adjustedTanks
    .filter(t => t.position.y > 0)
    .reduce((sum, t) => sum + t.currentLevel, 0);
  const rightWeight = adjustedTanks
    .filter(t => t.position.y < 0)
    .reduce((sum, t) => sum + t.currentLevel, 0);
  const balanceScore = 100 - Math.abs(leftWeight - rightWeight) / (leftWeight + rightWeight + 1) * 100;
  optimizationScore = Math.round(balanceScore * 0.7 + 30);
  
  return {
    tanks: adjustedTanks,
    totalBallast: calculateTotalBallast(adjustedTanks),
    targetHeel,
    targetTrim,
    optimizationScore
  };
}

export function quickBalance(tanks: BallastTank[]): BallastTank[] {
  const leftWeight = tanks.filter(t => t.position.y > 0).reduce((sum, t) => sum + t.currentLevel, 0);
  const rightWeight = tanks.filter(t => t.position.y < 0).reduce((sum, t) => sum + t.currentLevel, 0);
  const difference = leftWeight - rightWeight;
  
  if (Math.abs(difference) < 50) return tanks;
  
  const halfDiff = difference / 2;
  
  return tanks.map(tank => {
    if (halfDiff > 0 && tank.position.y > 0) {
      return { ...tank, currentLevel: Math.max(0, tank.currentLevel - halfDiff / 3) };
    }
    if (halfDiff < 0 && tank.position.y < 0) {
      return { ...tank, currentLevel: Math.min(tank.maxCapacity, tank.currentLevel + Math.abs(halfDiff) / 3) };
    }
    return tank;
  });
}