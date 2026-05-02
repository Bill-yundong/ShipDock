import { runStabilityTests } from './stability.test';
import { runBallastTests } from './ballast.test';
import { runWindTests } from './wind.test';
import { runDatabaseTests } from './database.test';
import { TestReport, TestRunner, TestCase } from './test-utils';

const mainTestRunner = new TestRunner();

// 合并测试用例
const allTestCases: TestCase[] = [];

async function runAllTests(): Promise<TestReport> {
  console.log('========================================');
  console.log('  ShipDock 项目集成测试');
  console.log('  开始时间:', new Date().toLocaleString());
  console.log('========================================\n');

  // 1. 稳性计算测试
  console.log('📍 测试模块: 稳性计算');
  const stabilityResult = await runStabilityTests();
  allTestCases.push(...stabilityResult.tests);
  console.log('   完成:', stabilityResult.tests.filter(t => t.status === 'passed').length, '/', stabilityResult.tests.length, '\n');

  // 2. 压载水管理测试
  console.log('📍 测试模块: 压载水管理');
  const ballastResult = await runBallastTests();
  allTestCases.push(...ballastResult.tests);
  console.log('   完成:', ballastResult.tests.filter(t => t.status === 'passed').length, '/', ballastResult.tests.length, '\n');

  // 3. 风载荷预测测试
  console.log('📍 测试模块: 风载荷预测');
  const windResult = await runWindTests();
  allTestCases.push(...windResult.tests);
  console.log('   完成:', windResult.tests.filter(t => t.status === 'passed').length, '/', windResult.tests.length, '\n');

  // 4. 数据库测试
  console.log('📍 测试模块: 数据存储 (IndexedDB)');
  const dbResult = await runDatabaseTests();
  allTestCases.push(...dbResult.tests);
  console.log('   完成:', dbResult.tests.filter(t => t.status === 'passed').length, '/', dbResult.tests.length, '\n');

  // 构建报告
  allTestCases.forEach(tc => mainTestRunner.addTestCase(tc));
  const report = mainTestRunner.getReport();

  console.log('========================================');
  console.log('  测试完成');
  console.log('  结束时间:', new Date().toLocaleString());
  console.log('========================================');
  console.log('\n📊 测试摘要:');
  console.log('   总测试数:', report.totalTests);
  console.log('   通过:', report.passedTests);
  console.log('   失败:', report.failedTests);
  console.log('   通过率:', ((report.passedTests / report.totalTests) * 100).toFixed(1) + '%');
  console.log('\n' + report.summary);
  console.log('========================================');

  if (report.failedTests > 0) {
    console.log('\n❌ 失败的测试:');
    allTestCases.filter(t => t.status === 'failed').forEach(t => {
      console.log(`   ${t.id}: ${t.name}`);
      console.log(`      ${t.error}`);
    });
  }

  return report;
}

// 如果是直接运行
if (typeof require !== 'undefined' && require.main === module) {
  runAllTests().catch(console.error);
}

export { runAllTests, allTestCases };
