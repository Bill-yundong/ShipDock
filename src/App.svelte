<script lang="ts">
  import { onMount } from 'svelte';
  import ShipViewport from './components/ShipViewport.svelte';
  import ControlPanel from './components/ControlPanel.svelte';
  import BallastPanel from './components/BallastPanel.svelte';
  import PortsPanel from './components/PortsPanel.svelte';
  import { 
    calculateHydrostatics, 
    calculateStability, 
    type ShipParameters 
  } from './lib/stability';
  import { 
    initializeTanks, 
    updateBallastTank, 
    calculateTotalBallast,
    type BallastTank 
  } from './lib/ballast';
  import { WindPredictorWorker } from './lib/windPredictorWorker';
  import { PortDatabase, type PortLoadingPlan } from './lib/database';
  
  let shipParams: ShipParameters = {
    length: 50,
    breadth: 15,
    draft: 8,
    displacement: 50000,
    metacentricHeight: 1.2,
    waterPlaneArea: 600
  };
  
  let tanks: BallastTank[] = [];
  let hydrostatics = calculateHydrostatics(shipParams, [0]);
  let stability = calculateStability(shipParams, hydrostatics, 0, 0);
  let heelRisk: ReturnType<typeof import('./lib/windLoad')['predictHeelRisk']> | undefined;
  let loadingPlans: PortLoadingPlan[] = [];
  
  let windSpeed = 10;
  let windPredictor: WindPredictorWorker | null = null;
  let db: PortDatabase | null = null;
  let isPredicting = false;
  let dbStatus = 'initializing';
  
  $: totalBallast = calculateTotalBallast(tanks);
  $: cargoWeight = shipParams.displacement * 0.3;
  
  async function handleWindChange(e: Event) {
    const target = e.target as HTMLInputElement;
    windSpeed = Number(target.value);
    await updatePrediction();
  }
  
  async function updatePrediction() {
    if (!windPredictor) return;
    
    isPredicting = true;
    try {
      heelRisk = await windPredictor.predict({
        windSpeed,
        windDirection: 90,
        shipLength: shipParams.length,
        shipBreadth: shipParams.breadth,
        displacement: shipParams.displacement,
        gm: shipParams.metacentricHeight,
        cargoWeight,
        ballastWeight: totalBallast
      });
      
      stability = calculateStability(
        shipParams, 
        hydrostatics, 
        heelRisk.predictedHeel, 
        heelRisk.predictedTrim
      );
    } finally {
      isPredicting = false;
    }
  }
  
  function handleUpdateParams(params: Partial<ShipParameters>) {
    shipParams = { ...shipParams, ...params };
    hydrostatics = calculateHydrostatics(shipParams, [totalBallast]);
    updatePrediction();
  }
  
  function handleUpdateTank(tankId: string, newLevel: number) {
    tanks = updateBallastTank(tanks, tankId, newLevel);
    hydrostatics = calculateHydrostatics(shipParams, [totalBallast]);
    updatePrediction();
  }
  
  async function handleRefreshPlans() {
    dbStatus = 'syncing';
    if (db) {
      loadingPlans = await db.getAllPlans();
    }
    dbStatus = 'synced';
  }
  
  function handleSelectPlan(plan: PortLoadingPlan) {
    shipParams = {
      ...shipParams,
      metacentricHeight: plan.stabilityReport.gm,
      draft: plan.stabilityReport.draft,
      displacement: plan.stabilityReport.displacement
    };
    
    tanks = tanks.map(tank => {
      const matchedTank = plan.ballastPlan.find(bp => bp.name.includes(tank.name.split(' ')[0]));
      if (matchedTank) {
        return { ...tank, currentLevel: matchedTank.level };
      }
      return tank;
    });
    
    hydrostatics = calculateHydrostatics(shipParams, [totalBallast]);
    stability = calculateStability(
      shipParams, 
      hydrostatics, 
      plan.stabilityReport.heelAngle, 
      plan.stabilityReport.trimAngle
    );
  }
  
  onMount(async () => {
    tanks = initializeTanks();
    windPredictor = new WindPredictorWorker();
    
    dbStatus = 'initializing';
    db = new PortDatabase();
    await db.init();
    const existingPlans = await db.getAllPlans();
    if (existingPlans.length === 0) {
      dbStatus = 'loading';
      await db.initSampleData();
    }
    loadingPlans = await db.getAllPlans();
    dbStatus = 'synced';
    
    await updatePrediction();
  });
</script>

<div class="app">
  <header class="header">
    <div class="header-content">
      <div class="logo">
        <span class="logo-icon">🚢</span>
        <div class="logo-text">
          <h1>ShipDock</h1>
          <p>货轮装载稳性安全系统</p>
        </div>
      </div>
      <div class="header-stats">
        <div class="header-stat">
          <span class="stat-label">排水量</span>
          <span class="stat-value">{shipParams.displacement.toLocaleString()} t</span>
        </div>
        <div class="header-stat">
          <span class="stat-label">吃水</span>
          <span class="stat-value">{shipParams.draft.toFixed(1)} m</span>
        </div>
        <div class="header-stat">
          <span class="stat-label">GM</span>
          <span class="stat-value">{shipParams.metacentricHeight.toFixed(2)} m</span>
        </div>
      </div>
    </div>
  </header>
  
  <main class="main-content">
    <div class="left-column">
      <!-- 功能一：Three.js 船体浮态 3D 渲染与压载水舱位动态看板 -->
      <div class="feature-section">
        <div class="feature-header">
          <span class="feature-badge threejs">功能一</span>
          <span class="feature-title">Three.js 船体浮态 3D 渲染与压载水舱位动态看板</span>
        </div>
        <ShipViewport 
          shipParams={shipParams} 
          tanks={tanks} 
          heelAngle={stability.heelAngle} 
          trimAngle={stability.trimAngle} 
        />
      </div>
      
      <!-- 功能二：Web Worker 异步预测受风载荷影响的侧倾风险 -->
      <div class="feature-section">
        <div class="feature-header">
          <span class="feature-badge webworker">功能二</span>
          <span class="feature-title">Web Worker 异步预测受风载荷影响的侧倾风险</span>
        </div>
        <div class="wind-control">
          <div class="wind-header">
            <h4>🌪️ 风速控制</h4>
            {#if isPredicting}
              <span class="predicting-badge">⚙️ 异步计算中...</span>
            {/if}
          </div>
          <div class="worker-status">
            <span class="status-dot {isPredicting ? 'computing' : 'ready'}"></span>
            <span class="status-text">{isPredicting ? 'Web Worker 正在执行复杂流体计算' : 'Web Worker 就绪'}</span>
          </div>
          <div class="wind-slider-container">
            <span class="wind-value">{windSpeed} m/s</span>
            <input 
              id="windSpeed"
              type="range" 
              min="0" 
              max="50" 
              value={windSpeed}
              oninput={handleWindChange}
            />
            <div class="wind-scale">
              <span class="wind-level calm">无风</span>
              <span class="wind-level light">轻风</span>
              <span class="wind-level moderate">和风</span>
              <span class="wind-level strong">强风</span>
              <span class="wind-level storm">暴风</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="right-column">
      <ControlPanel 
        shipParams={shipParams} 
        stability={stability} 
        heelRisk={heelRisk}
        onUpdateParams={handleUpdateParams}
      />
      <BallastPanel 
        tanks={tanks} 
        onUpdateTank={handleUpdateTank}
        totalBallast={totalBallast}
      />
      <!-- 功能三：IndexedDB 同步全球港口的装卸方案 -->
      <div class="feature-section">
        <div class="feature-header">
          <span class="feature-badge indexeddb">功能三</span>
          <span class="feature-title">IndexedDB 同步全球港口的装卸方案</span>
        </div>
        <div class="db-status-indicator">
          <span class="db-dot {dbStatus}"></span>
          <span class="db-text">
            {dbStatus === 'initializing' ? '数据库初始化中' :
             dbStatus === 'loading' ? '正在加载示例数据' :
             dbStatus === 'syncing' ? '正在同步数据' :
             '本地数据库已同步'}
          </span>
        </div>
        <PortsPanel 
          plans={loadingPlans} 
          onSelectPlan={handleSelectPlan} 
          onRefresh={handleRefreshPlans} 
        />
      </div>
    </div>
  </main>
</div>

<style>
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  .app {
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  }
  
  .header {
    background: rgba(255, 255, 255, 0.98);
    padding: 20px 40px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    position: sticky;
    top: 0;
    z-index: 100;
  }
  
  .header-content {
    max-width: 1600px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 20px;
  }
  
  .logo {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  
  .logo-icon {
    font-size: 48px;
  }
  
  .logo-text h1 {
    font-size: 28px;
    color: #1a202c;
    margin: 0;
    font-weight: 800;
  }
  
  .logo-text p {
    margin: 0;
    color: #718096;
    font-size: 14px;
  }
  
  .header-stats {
    display: flex;
    gap: 24px;
  }
  
  .header-stat {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 10px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 10px;
    color: white;
  }
  
  .header-stat .stat-label {
    font-size: 12px;
    opacity: 0.9;
    font-weight: 500;
  }
  
  .header-stat .stat-value {
    font-size: 18px;
    font-weight: 700;
  }
  
  .main-content {
    display: grid;
    grid-template-columns: 1fr 480px;
    gap: 24px;
    padding: 24px;
    max-width: 1600px;
    margin: 0 auto;
  }
  
  .left-column, .right-column {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  
  /* 功能区域样式 */
  .feature-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  
  .feature-header {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .feature-badge {
    padding: 6px 14px;
    border-radius: 20px;
    font-weight: 700;
    font-size: 13px;
    color: white;
  }
  
  .feature-badge.threejs {
    background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  }
  
  .feature-badge.webworker {
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  }
  
  .feature-badge.indexeddb {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  }
  
  .feature-title {
    color: white;
    font-weight: 600;
    font-size: 15px;
    text-shadow: 0 1px 2px rgba(0,0,0,0.1);
  }
  
  /* Worker 状态指示器 */
  .worker-status {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    background: #fef3c7;
    border-radius: 8px;
    margin-bottom: 16px;
    border: 1px solid #f59e0b;
  }
  
  .status-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }
  
  .status-dot.ready {
    background: #10b981;
    animation: none;
  }
  
  .status-dot.computing {
    background: #f59e0b;
    animation: pulse 1s ease-in-out infinite;
  }
  
  .status-text {
    font-size: 13px;
    color: #92400e;
    font-weight: 500;
  }
  
  /* 数据库状态指示器 */
  .db-status-indicator {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    background: #d1fae5;
    border-radius: 8px;
    margin-bottom: 12px;
    border: 1px solid #10b981;
  }
  
  .db-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }
  
  .db-dot.initializing, .db-dot.loading, .db-dot.syncing {
    background: #f59e0b;
    animation: pulse 1s ease-in-out infinite;
  }
  
  .db-dot.synced {
    background: #10b981;
  }
  
  .db-text {
    font-size: 13px;
    color: #065f46;
    font-weight: 500;
  }
  
  .wind-control {
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  }
  
  .wind-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }
  
  .wind-header h4 {
    margin: 0;
    color: #1a202c;
    font-size: 18px;
    font-weight: 700;
  }
  
  .predicting-badge {
    padding: 4px 12px;
    background: #fef5e7;
    color: #d68910;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    animation: pulse 1.5s ease-in-out infinite;
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.6; transform: scale(1.1); }
  }
  
  .wind-slider-container {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  
  .wind-value {
    font-size: 24px;
    font-weight: 700;
    color: #2d3748;
    text-align: center;
  }
  
  .wind-control input[type="range"] {
    width: 100%;
    height: 10px;
    -webkit-appearance: none;
    background: linear-gradient(90deg, 
      #48bb78 0%, 
      #48bb78 20%, 
      #ed8936 20%, 
      #ed8936 40%, 
      #f56565 40%, 
      #f56565 60%, 
      #c53030 60%, 
      #c53030 100%);
    border-radius: 5px;
    outline: none;
  }
  
  .wind-control input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 24px;
    height: 24px;
    background: white;
    border: 3px solid #667eea;
    border-radius: 50%;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    transition: transform 0.2s ease;
  }
  
  .wind-control input[type="range"]::-webkit-slider-thumb:hover {
    transform: scale(1.15);
  }
  
  .wind-control input[type="range"]::-moz-range-thumb {
    width: 24px;
    height: 24px;
    background: white;
    border: 3px solid #667eea;
    border-radius: 50%;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  }
  
  .wind-scale {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    font-weight: 600;
    color: #4a5568;
  }
  
  .wind-level.calm { color: #48bb78; }
  .wind-level.light { color: #68d391; }
  .wind-level.moderate { color: #ed8936; }
  .wind-level.strong { color: #f56565; }
  .wind-level.storm { color: #c53030; }
  
  @media (max-width: 1200px) {
    .main-content {
      grid-template-columns: 1fr;
    }
  }
  
  @media (max-width: 768px) {
    .header {
      padding: 16px 20px;
    }
    
    .header-stats {
      gap: 12px;
    }
    
    .header-stat {
      padding: 8px 14px;
    }
    
    .main-content {
      padding: 16px;
      gap: 16px;
    }
    
    .feature-title {
      font-size: 13px;
    }
  }
</style>