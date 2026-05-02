export interface BallastTank {
  id: string;
  name: string;
  capacity: number;
  currentLevel: number;
  position: { x: number; y: number; z: number };
  maxCapacity: number;
}

export interface BallastPlan {
  tanks: BallastTank[];
  totalBallast: number;
  targetHeel: number;
  targetTrim: number;
}

export function initializeTanks(): BallastTank[] {
  return [
    { id: 't1', name: '艏尖舱', capacity: 500, currentLevel: 250, position: { x: 10, y: 0, z: 0 }, maxCapacity: 500 },
    { id: 't2', name: '艉尖舱', capacity: 450, currentLevel: 200, position: { x: -10, y: 0, z: 0 }, maxCapacity: 450 },
    { id: 't3', name: '左舷1号舱', capacity: 300, currentLevel: 150, position: { x: 0, y: 5, z: 0 }, maxCapacity: 300 },
    { id: 't4', name: '右舷1号舱', capacity: 300, currentLevel: 150, position: { x: 0, y: -5, z: 0 }, maxCapacity: 300 },
    { id: 't5', name: '左舷2号舱', capacity: 350, currentLevel: 100, position: { x: 5, y: 5, z: 0 }, maxCapacity: 350 },
    { id: 't6', name: '右舷2号舱', capacity: 350, currentLevel: 100, position: { x: 5, y: -5, z: 0 }, maxCapacity: 350 }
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

export function generateBallastPlan(tanks: BallastTank[], targetHeel: number, targetTrim: number): BallastPlan {
  const adjustedTanks = tanks.map(tank => {
    let newLevel = tank.currentLevel;
    if (targetHeel > 0) {
      if (tank.position.y < 0) newLevel = Math.min(tank.currentLevel + 50, tank.maxCapacity);
      if (tank.position.y > 0) newLevel = Math.max(tank.currentLevel - 50, 0);
    } else if (targetHeel < 0) {
      if (tank.position.y > 0) newLevel = Math.min(tank.currentLevel + 50, tank.maxCapacity);
      if (tank.position.y < 0) newLevel = Math.max(tank.currentLevel - 50, 0);
    }
    return { ...tank, currentLevel: newLevel };
  });
  
  return {
    tanks: adjustedTanks,
    totalBallast: calculateTotalBallast(adjustedTanks),
    targetHeel,
    targetTrim
  };
}