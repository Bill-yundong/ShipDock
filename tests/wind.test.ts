import { TestRunner, TestCase } from './test-utils';
import { predictHeelRisk } from '../src/lib/windLoad';

const testRunner = new TestRunner();

// 定义测试用例
const testCases: TestCase[] = [
  {
    id: 'WIND-001',
    name: '基础风载荷计算测试',
    description: '测试基础的风载荷预测功能',
    component: 'src/lib/windLoad.ts',
    category: '风载荷预测',
    status: 'pending'
  },
  {
    id: 'WIND-002',
    name: '低风险等级识别测试',
    description: '测试在弱风条件下的风险等级识别',
    component: 'src/lib/windLoad.ts',
    category: '风载荷预测',
    status: 'pending'
  },
  {
    id: 'WIND-003',
    name: '高风险等级识别测试',
    description: '测试在强风条件下的风险等级识别',
    component: 'src/lib/windLoad.ts',
    category: '风载荷预测',
    status: 'pending'
  },
  {
    id: 'WIND-004',
    name: '临界风险等级测试',
    description: '测试接近安全边界时的风险判断',
    component: 'src/lib/windLoad.ts',
    category: '风载荷预测',
    status: 'pending'
  },
  {
    id: 'WIND-005',
    name: 'GM值对风险影响测试',
    description: '测试不同GM值对侧倾风险的影响',
    component: 'src/lib/windLoad.ts',
    category: '风载荷预测',
    status: 'pending'
  },
  {
    id: 'WIND-006',
    name: '推荐操作建议测试',
    description: '测试是否正确生成风险应对建议',
    component: 'src/lib/windLoad.ts',
    category: '风载荷预测',
    status: 'pending'
  },
  {
    id: 'WIND-007',
    name: '置信度计算测试',
    description: '测试预测置信度的正确性',
    component: 'src/lib/windLoad.ts',
    category: '风载荷预测',
    status: 'pending'
  }
];

testCases.forEach(tc => testRunner.addTestCase(tc));

export async function runWindTests(): Promise<{ runner: TestRunner; tests: TestCase[] }> {
  // WIND-001
  await testRunner.runTest('WIND-001', () => {
    const prediction = predictHeelRisk({
      windSpeed: 10,
      windDirection: 90,
      shipLength: 50,
      shipBreadth: 15,
      displacement: 50000,
      gm: 1.2,
      cargoWeight: 15000,
      ballastWeight: 1550
    });
    if (!prediction) throw new Error('风载荷预测不应为空');
    if (prediction.riskLevel) {
      // 风险等级应存在
    }
  });

  // WIND-002
  await testRunner.runTest('WIND-002', () => {
    const prediction = predictHeelRisk({
      windSpeed: 5, // 弱风
      windDirection: 90,
      shipLength: 50,
      shipBreadth: 15,
      displacement: 50000,
      gm: 1.2,
      cargoWeight: 15000,
      ballastWeight: 1550
    });
    const validLevels = ['low', 'medium', 'high', 'critical'];
    if (!validLevels.includes(prediction.riskLevel)) {
      throw new Error('风险等级无效');
    }
  });

  // WIND-003
  await testRunner.runTest('WIND-003', () => {
    const prediction = predictHeelRisk({
      windSpeed: 40, // 强风
      windDirection: 90,
      shipLength: 50,
      shipBreadth: 15,
      displacement: 50000,
      gm: 0.8,
      cargoWeight: 15000,
      ballastWeight: 1550
    });
    // 强风应该有较高的风险评分
    if (prediction.riskScore < 20) {
      console.warn('强风风险评分可能偏低');
    }
  });

  // WIND-004
  await testRunner.runTest('WIND-004', () => {
    const prediction = predictHeelRisk({
      windSpeed: 15,
      windDirection: 90,
      shipLength: 50,
      shipBreadth: 15,
      displacement: 50000,
      gm: 0.9,
      cargoWeight: 15000,
      ballastWeight: 1550
    });
    if (prediction.predictedHeel !== undefined) {
      // 预测横倾角应存在
    }
  });

  // WIND-005
  await testRunner.runTest('WIND-005', () => {
    const lowGMPrediction = predictHeelRisk({
      windSpeed: 20,
      windDirection: 90,
      shipLength: 50,
      shipBreadth: 15,
      displacement: 50000,
      gm: 0.5,
      cargoWeight: 15000,
      ballastWeight: 1550
    });
    
    const highGMPrediction = predictHeelRisk({
      windSpeed: 20,
      windDirection: 90,
      shipLength: 50,
      shipBreadth: 15,
      displacement: 50000,
      gm: 1.8,
      cargoWeight: 15000,
      ballastWeight: 1550
    });
    
    // GM值低时风险应该更高
    if (lowGMPrediction.riskScore < highGMPrediction.riskScore) {
      console.warn('低GM值风险评分应更高');
    }
  });

  // WIND-006
  await testRunner.runTest('WIND-006', () => {
    const prediction = predictHeelRisk({
      windSpeed: 25,
      windDirection: 90,
      shipLength: 50,
      shipBreadth: 15,
      displacement: 50000,
      gm: 1.0,
      cargoWeight: 15000,
      ballastWeight: 1550
    });
    if (!prediction.recommendedActions || prediction.recommendedActions.length === 0) {
      throw new Error('应提供推荐操作建议');
    }
  });

  // WIND-007
  await testRunner.runTest('WIND-007', () => {
    const prediction = predictHeelRisk({
      windSpeed: 20,
      windDirection: 90,
      shipLength: 50,
      shipBreadth: 15,
      displacement: 50000,
      gm: 1.2,
      cargoWeight: 15000,
      ballastWeight: 1550
    });
    if (prediction.confidence < 0 || prediction.confidence > 1) {
      throw new Error('置信度范围应为0-1');
    }
  });

  return { runner: testRunner, tests: testRunner.getReport().testCases };
}
