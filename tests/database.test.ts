import { TestRunner, TestCase } from './test-utils';
import { PortDatabase } from '../src/lib/database';

const testRunner = new TestRunner();

// 定义测试用例
const testCases: TestCase[] = [
  {
    id: 'DB-001',
    name: 'IndexedDB初始化测试',
    description: '测试IndexedDB数据库的正确初始化',
    component: 'src/lib/database.ts',
    category: '数据存储',
    status: 'pending'
  },
  {
    id: 'DB-002',
    name: '示例数据加载测试',
    description: '测试示例港口装卸方案数据的加载',
    component: 'src/lib/database.ts',
    category: '数据存储',
    status: 'pending'
  },
  {
    id: 'DB-003',
    name: '装卸方案保存测试',
    description: '测试新装卸方案的保存功能',
    component: 'src/lib/database.ts',
    category: '数据存储',
    status: 'pending'
  },
  {
    id: 'DB-004',
    name: '港口筛选查询测试',
    description: '测试按港口名称筛选方案的功能',
    component: 'src/lib/database.ts',
    category: '数据存储',
    status: 'pending'
  },
  {
    id: 'DB-005',
    name: '国家筛选查询测试',
    description: '测试按国家筛选方案的功能',
    component: 'src/lib/database.ts',
    category: '数据存储',
    status: 'pending'
  },
  {
    id: 'DB-006',
    name: '方案删除测试',
    description: '测试装卸方案的删除功能',
    component: 'src/lib/database.ts',
    category: '数据存储',
    status: 'pending'
  },
  {
    id: 'DB-007',
    name: '数据完整性测试',
    description: '测试方案数据结构的完整性',
    component: 'src/lib/database.ts',
    category: '数据存储',
    status: 'pending'
  }
];

testCases.forEach(tc => testRunner.addTestCase(tc));

export async function runDatabaseTests(): Promise<{ runner: TestRunner; tests: TestCase[] }> {
  let db: PortDatabase;

  // DB-001
  await testRunner.runTest('DB-001', async () => {
    db = new PortDatabase();
    await db.init();
  });

  // DB-002
  await testRunner.runTest('DB-002', async () => {
    await db.initSampleData();
    const plans = await db.getAllPlans();
    if (plans.length === 0) throw new Error('示例数据未加载');
  });

  // DB-003
  await testRunner.runTest('DB-003', async () => {
    const newPlan = {
      id: 'test-001',
      portName: '测试港口',
      country: '中国',
      vesselName: '测试船',
      cargoDetails: [
        { name: '货物A', weight: 5000 },
        { name: '货物B', weight: 3000 }
      ],
      ballastPlan: [
        { name: '艏尖舱', level: 250 },
        { name: '艉尖舱', level: 200 }
      ],
      stabilityReport: {
        gm: 1.2,
        draft: 8.0,
        displacement: 50000,
        heelAngle: 0,
        trimAngle: 0
      },
      timestamp: Date.now()
    };
    const id = await db.savePlan(newPlan);
    if (!id) throw new Error('保存失败');
  });

  // DB-004
  await testRunner.runTest('DB-004', async () => {
    await db.initSampleData();
    const plans = await db.getPlansByPort('Shanghai');
    if (plans.length === 0) throw new Error('港口筛选功能失败');
  });

  // DB-005
  await testRunner.runTest('DB-005', async () => {
    await db.initSampleData();
    const plans = await db.getPlansByCountry('China');
    if (plans.length === 0) throw new Error('国家筛选功能失败');
  });

  // DB-006
  await testRunner.runTest('DB-006', async () => {
    const newPlan = {
      id: 'to-delete',
      portName: '删除港口',
      country: '测试国',
      vesselName: '',
      cargoDetails: [],
      ballastPlan: [],
      stabilityReport: {
        gm: 1,
        draft: 8,
        displacement: 50000,
        heelAngle: 0,
        trimAngle: 0
      },
      timestamp: Date.now()
    };
    await db.savePlan(newPlan);
    await db.deletePlan('to-delete');
    const plans = await db.getAllPlans();
    const deleted = plans.find(p => p.id === 'to-delete');
    if (deleted) throw new Error('删除功能失败');
  });

  // DB-007
  await testRunner.runTest('DB-007', async () => {
    const plans = await db.getAllPlans();
    plans.forEach(plan => {
      if (!plan.id || !plan.portName || !plan.country) {
        throw new Error('方案数据结构不完整');
      }
      if (!plan.stabilityReport) {
        throw new Error('缺少稳性报告');
      }
    });
  });

  return { runner: testRunner, tests: testRunner.getReport().testCases };
}
