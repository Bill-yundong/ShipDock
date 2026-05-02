import { TestRunner, TestCase } from './test-utils';
import {
  calculateHydrostatics,
  calculateStability,
  ShipParameters
} from '../src/lib/stability';

const testRunner = new TestRunner();

const testShip: ShipParameters = {
  length: 50,
  breadth: 15,
  draft: 8,
  displacement: 50000,
  metacentricHeight: 1.2,
  waterPlaneArea: 600
};

// 定义测试用例
const testCases: TestCase[] = [
  {
    id: 'STAB-001',
    name: '静水压力计算基础测试',
    description: '测试基础的流体静力学计算功能',
    component: 'src/lib/stability.ts',
    category: '稳性计算',
    status: 'pending'
  },
  {
    id: 'STAB-002',
    name: '装载对吃水影响测试',
    description: '验证载荷增加时吃水变化的正确性',
    component: 'src/lib/stability.ts',
    category: '稳性计算',
    status: 'pending'
  },
  {
    id: 'STAB-003',
    name: '安全状态评估（安全）',
    description: '测试在安全横倾角范围内的状态评估',
    component: 'src/lib/stability.ts',
    category: '稳性计算',
    status: 'pending'
  },
  {
    id: 'STAB-004',
    name: '安全状态评估（危险）',
    description: '测试超过安全横倾角时的状态评估',
    component: 'src/lib/stability.ts',
    category: '稳性计算',
    status: 'pending'
  },
  {
    id: 'STAB-005',
    name: 'GM值计算验证',
    description: '验证初稳心高度的计算准确性',
    component: 'src/lib/stability.ts',
    category: '稳性计算',
    status: 'pending'
  },
  {
    id: 'STAB-006',
    name: '复原力臂计算验证',
    description: '验证不同横倾角下的复原力臂计算',
    component: 'src/lib/stability.ts',
    category: '稳性计算',
    status: 'pending'
  },
  {
    id: 'STAB-007',
    name: '安全边界计算测试',
    description: '测试安全余量百分比的计算',
    component: 'src/lib/stability.ts',
    category: '稳性计算',
    status: 'pending'
  }
];

testCases.forEach(tc => testRunner.addTestCase(tc));

export async function runStabilityTests(): Promise<{ runner: TestRunner; tests: TestCase[] }> {
  // STAB-001
  await testRunner.runTest('STAB-001', () => {
    const hydrostatics = calculateHydrostatics(testShip, [0]);
    if (!hydrostatics) throw new Error('计算结果不应为空');
    if (hydrostatics.displacement !== testShip.displacement) {
      throw new Error('排水量计算错误');
    }
  });

  // STAB-002
  await testRunner.runTest('STAB-002', () => {
    const load = [1000];
    const hydrostatics = calculateHydrostatics(testShip, load);
    if (hydrostatics.draft <= testShip.draft) {
      throw new Error('载荷增加时吃水应该增加');
    }
  });

  // STAB-003
  await testRunner.runTest('STAB-003', () => {
    const hydrostatics = calculateHydrostatics(testShip, [0]);
    const stability = calculateStability(testShip, hydrostatics, 5, 0);
    if (!stability.isSafe) throw new Error('5度横倾角应判定为安全');
    if (stability.safetyMargin <= 0) throw new Error('安全余量应大于0');
  });

  // STAB-004
  await testRunner.runTest('STAB-004', () => {
    const hydrostatics = calculateHydrostatics(testShip, [0]);
    const stability = calculateStability(testShip, hydrostatics, 15, 0);
    if (stability.isSafe) throw new Error('15度横倾角应判定为危险');
  });

  // STAB-005
  await testRunner.runTest('STAB-005', () => {
    const hydrostatics = calculateHydrostatics(testShip, [0]);
    const stability = calculateStability(testShip, hydrostatics, 0, 0);
    if (Math.abs(stability.gm - testShip.metacentricHeight) > 0.001) {
      throw new Error('GM值计算错误');
    }
  });

  // STAB-006
  await testRunner.runTest('STAB-006', () => {
    const hydrostatics = calculateHydrostatics(testShip, [0]);
    const stability = calculateStability(testShip, hydrostatics, 10, 0);
    const expected = testShip.metacentricHeight * Math.sin(10 * Math.PI / 180);
    if (Math.abs(stability.rightingArm - expected) > 0.001) {
      throw new Error('复原力臂计算错误');
    }
  });

  // STAB-007
  await testRunner.runTest('STAB-007', () => {
    const hydrostatics = calculateHydrostatics(testShip, [0]);
    const stability = calculateStability(testShip, hydrostatics, 6, 0);
    const expected = (12 - 6) / 12 * 100;
    if (Math.abs(stability.safetyMargin - expected) > 0.1) {
      throw new Error('安全余量计算错误');
    }
  });

  return { runner: testRunner, tests: testRunner.getReport().testCases };
}
