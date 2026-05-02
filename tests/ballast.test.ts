import { TestRunner, TestCase } from './test-utils';
import {
  initializeTanks,
  calculateTotalBallast,
  updateBallastTank,
  generateBallastPlan,
  quickBalance
} from '../src/lib/ballast';

const testRunner = new TestRunner();

// 定义测试用例
const testCases: TestCase[] = [
  {
    id: 'BALL-001',
    name: '压载水舱初始化测试',
    description: '测试压载水舱的正确初始化',
    component: 'src/lib/ballast.ts',
    category: '压载水管理',
    status: 'pending'
  },
  {
    id: 'BALL-002',
    name: '总压载水量计算测试',
    description: '测试所有舱位总压载水量的计算',
    component: 'src/lib/ballast.ts',
    category: '压载水管理',
    status: 'pending'
  },
  {
    id: 'BALL-003',
    name: '单个舱位更新测试',
    description: '测试单个压载水舱位的水量更新',
    component: 'src/lib/ballast.ts',
    category: '压载水管理',
    status: 'pending'
  },
  {
    id: 'BALL-004',
    name: '舱位容量边界测试',
    description: '测试水量是否正确限制在最大容量内',
    component: 'src/lib/ballast.ts',
    category: '压载水管理',
    status: 'pending'
  },
  {
    id: 'BALL-005',
    name: '压载计划生成测试',
    description: '测试根据目标横倾和纵倾生成压载计划',
    component: 'src/lib/ballast.ts',
    category: '压载水管理',
    status: 'pending'
  },
  {
    id: 'BALL-006',
    name: '快速平衡功能测试',
    description: '测试快速平衡压载水的功能',
    component: 'src/lib/ballast.ts',
    category: '压载水管理',
    status: 'pending'
  },
  {
    id: 'BALL-007',
    name: '压载优化评分测试',
    description: '测试压载计划的优化评分计算',
    component: 'src/lib/ballast.ts',
    category: '压载水管理',
    status: 'pending'
  }
];

testCases.forEach(tc => testRunner.addTestCase(tc));

export async function runBallastTests(): Promise<{ runner: TestRunner; tests: TestCase[] }> {
  // BALL-001
  await testRunner.runTest('BALL-001', () => {
    const tanks = initializeTanks();
    if (!tanks || tanks.length === 0) throw new Error('舱位初始化失败');
    if (tanks.length !== 8) throw new Error('应初始化8个压载水舱');
    const tankIds = tanks.map(t => t.id);
    const expectedIds = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'];
    expectedIds.forEach(id => {
      if (!tankIds.includes(id)) throw new Error(`缺少舱位: ${id}`);
    });
  });

  // BALL-002
  await testRunner.runTest('BALL-002', () => {
    const tanks = initializeTanks();
    const total = calculateTotalBallast(tanks);
    const expected = tanks.reduce((sum, t) => sum + t.currentLevel, 0);
    if (Math.abs(total - expected) > 0.001) {
      throw new Error('总压载水量计算错误');
    }
  });

  // BALL-003
  await testRunner.runTest('BALL-003', () => {
    const tanks = initializeTanks();
    const updated = updateBallastTank(tanks, 't1', 400);
    const t1 = updated.find(t => t.id === 't1');
    if (!t1 || t1.currentLevel !== 400) {
      throw new Error('舱位更新失败');
    }
  });

  // BALL-004
  await testRunner.runTest('BALL-004', () => {
    const tanks = initializeTanks();
    const tank = tanks.find(t => t.id === 't1')!;
    const overflowed = updateBallastTank(tanks, 't1', tank.maxCapacity + 1000);
    const updatedTank = overflowed.find(t => t.id === 't1')!;
    if (updatedTank.currentLevel > tank.maxCapacity) {
      throw new Error('应限制在最大容量内');
    }
  });

  // BALL-005
  await testRunner.runTest('BALL-005', () => {
    const tanks = initializeTanks();
    const plan = generateBallastPlan(tanks, 5, 3);
    if (!plan) throw new Error('压载计划生成失败');
    if (!plan.tanks || plan.tanks.length !== 8) {
      throw new Error('压载计划应包含8个舱位');
    }
  });

  // BALL-006
  await testRunner.runTest('BALL-006', () => {
    const tanks = initializeTanks();
    // 故意制造不平衡
    const unbalanced = tanks.map((t, idx) => {
      if (t.position.y > 0) return { ...t, currentLevel: t.maxCapacity };
      if (t.position.y < 0) return { ...t, currentLevel: 0 };
      return t;
    });
    const balanced = quickBalance(unbalanced);
    const leftWeight = balanced.filter(t => t.position.y > 0).reduce((s, t) => s + t.currentLevel, 0);
    const rightWeight = balanced.filter(t => t.position.y < 0).reduce((s, t) => s + t.currentLevel, 0);
    if (Math.abs(leftWeight - rightWeight) > 50) {
      throw new Error('快速平衡未生效');
    }
  });

  // BALL-007
  await testRunner.runTest('BALL-007', () => {
    const tanks = initializeTanks();
    const plan = generateBallastPlan(tanks, 0, 0);
    if (plan.optimizationScore < 0 || plan.optimizationScore > 100) {
      throw new Error('优化评分范围错误');
    }
  });

  return { runner: testRunner, tests: testRunner.getReport().testCases };
}
