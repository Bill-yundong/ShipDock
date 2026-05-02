export interface WindLoadParams {
  windSpeed: number;
  windDirection: number;
  projectedArea: number;
  shipBreadth: number;
}

export interface HeelRiskPrediction {
  predictedHeel: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  recommendedActions: string[];
  confidence: number;
}

export function predictHeelRisk(params: WindLoadParams): HeelRiskPrediction {
  const windForce = 0.5 * 1.225 * params.windSpeed * params.windSpeed * params.projectedArea;
  const windMoment = windForce * (params.shipBreadth / 2);
  const predictedHeel = Math.min(windMoment / 50000, 25);
  
  let riskLevel: 'low' | 'medium' | 'high' | 'critical';
  const recommendedActions: string[] = [];
  
  if (predictedHeel < 5) {
    riskLevel = 'low';
    recommendedActions.push('正常作业可继续');
  } else if (predictedHeel < 10) {
    riskLevel = 'medium';
    recommendedActions.push('密切监控稳性参数', '考虑调整压载水分布');
  } else if (predictedHeel < 15) {
    riskLevel = 'high';
    recommendedActions.push('暂停装卸作业', '立即启动压载水调节', '准备应急方案');
  } else {
    riskLevel = 'critical';
    recommendedActions.push('紧急停止所有作业', '启动最高级别应急响应', '通知船长和港口当局');
  }
  
  return {
    predictedHeel,
    riskLevel,
    recommendedActions,
    confidence: 0.92
  };
}