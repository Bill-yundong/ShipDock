// Enhanced Wind Prediction Web Worker
interface WorkerMessage {
  type: 'predict';
  params: {
    windSpeed: number;
    windDirection: number;
    shipLength: number;
    shipBreadth: number;
    displacement: number;
    gm: number;
    cargoWeight: number;
    ballastWeight: number;
  };
}

interface WorkerResult {
  type: 'result';
  data: {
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
  };
}

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  if (e.data.type === 'predict') {
    const result = performDetailedAnalysis(e.data.params);
    const response: WorkerResult = {
      type: 'result',
      data: result
    };
    self.postMessage(response);
  }
};

function performDetailedAnalysis(params: WorkerMessage['params']) {
  const startTime = performance.now();
  
  // Simulate complex computation
  let computationProgress = 0;
  for (let i = 0; i < 1000000; i++) {
    computationProgress += Math.sin(i * 0.001);
  }
  
  const { 
    windSpeed, 
    windDirection, 
    shipLength, 
    shipBreadth, 
    displacement, 
    gm,
    cargoWeight,
    ballastWeight 
  } = params;
  
  // Calculate projected area (simplified)
  const projectedArea = shipBreadth * 10 + (shipLength * 0.3);
  
  // Wind force calculation (simplified but detailed)
  const airDensity = 1.225; // kg/m^3
  const windForce = 0.5 * airDensity * Math.pow(windSpeed, 2) * projectedArea * 1.2;
  
  // Calculate righting and overturning moments
  const rightingMoment = displacement * 1000 * 9.81 * gm;
  const leverArm = shipBreadth / 2 + 3; // Distance from waterline to wind center
  const overturningMoment = windForce * leverArm;
  
  // Calculate predicted heel angle
  let predictedHeel = 0;
  if (rightingMoment > 0) {
    predictedHeel = Math.min(
      Math.max(
        Math.atan(overturningMoment / rightingMoment) * 180 / Math.PI,
        -45
      ),
      45
    );
  }
  
  // Calculate predicted trim
  const weightDifference = cargoWeight - ballastWeight;
  const predictedTrim = weightDifference * 0.0001;
  
  // Calculate risk score (0-100)
  let riskScore = 0;
  const heelContribution = Math.abs(predictedHeel) / 15 * 50;
  const windContribution = windSpeed / 30 * 30;
  const gmContribution = Math.max(0, (1 - gm / 2)) * 20;
  
  riskScore = heelContribution + windContribution + gmContribution;
  riskScore = Math.min(100, Math.max(0, riskScore));
  
  // Determine risk level
  let riskLevel: 'low' | 'medium' | 'high' | 'critical';
  if (riskScore < 25) {
    riskLevel = 'low';
  } else if (riskScore < 50) {
    riskLevel = 'medium';
  } else if (riskScore < 75) {
    riskLevel = 'high';
  } else {
    riskLevel = 'critical';
  }
  
  // Generate detailed recommendations
  const recommendedActions = generateRecommendations(
    riskLevel, 
    predictedHeel, 
    windSpeed, 
    gm,
    ballastWeight
  );
  
  // Calculate margin of safety
  const marginOfSafety = rightingMoment > 0 
    ? Math.max(0, 100 - (overturningMoment / rightingMoment) * 100)
    : 0;
  
  const calculationTime = performance.now() - startTime;
  
  return {
    predictedHeel,
    predictedTrim,
    riskLevel,
    riskScore,
    recommendedActions,
    detailedAnalysis: {
      windForce: Math.round(windForce),
      rightingMoment: Math.round(rightingMoment),
      overturningMoment: Math.round(overturningMoment),
      marginOfSafety: Math.round(marginOfSafety)
    },
    confidence: Math.max(0.7, Math.min(0.98, 1 - riskScore / 200)),
    calculationTime: Math.round(calculationTime * 10) / 10
  };
}

function generateRecommendations(
  riskLevel: string,
  heelAngle: number,
  windSpeed: number,
  gm: number,
  ballastWeight: number
): string[] {
  const recommendations: string[] = [];
  
  switch (riskLevel) {
    case 'low':
      recommendations.push('✓ 正常作业可以继续');
      recommendations.push('继续监控天气和船舶状态');
      break;
      
    case 'medium':
      recommendations.push('⚠️ 提高监控频率');
      recommendations.push('考虑调整压载水分布以增加稳性');
      if (gm < 1) {
        recommendations.push('GM 值偏低，建议增加压载水');
      }
      break;
      
    case 'high':
      recommendations.push('🚨 暂停装卸作业');
      recommendations.push('立即启动压载水调节程序');
      recommendations.push('准备应急响应方案');
      recommendations.push('通知船长和甲板部');
      break;
      
    case 'critical':
      recommendations.push('🛑 紧急停止所有作业');
      recommendations.push('启动最高级别应急响应');
      recommendations.push('立即通知船长、港口当局和公司');
      recommendations.push('准备弃船预案（如必要）');
      recommendations.push('紧急转移所有人员到安全位置');
      break;
  }
  
  // Wind specific recommendations
  if (windSpeed > 15) {
    recommendations.push('建议等待风速降低后再作业');
  }
  
  // Heel specific recommendations
  if (Math.abs(heelAngle) > 5) {
    recommendations.push('横倾角偏大，考虑向另一侧加压载');
  }
  
  return recommendations;
}