export interface WindLoadParams {
  windSpeed: number;
  windDirection: number;
  shipLength: number;
  shipBreadth: number;
  displacement: number;
  gm: number;
  cargoWeight: number;
  ballastWeight: number;
}

export interface HeelRiskPrediction {
  predictedHeel: number;
  predictedTrim: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskScore: number;
  recommendedActions: string[];
  detailedAnalysis: {
    windForce: number;
    rightingMoment: number;
    overturningMoment: number;
    marginOfSafety: number;
  };
  confidence: number;
  calculationTime: number;
}