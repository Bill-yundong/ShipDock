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
  let stability = calculateStability(shipParams, hydrostatics, 0);
  let heelRisk: ReturnType<typeof import('../lib/windLoad').predictHeelRisk> | undefined;
  let loadingPlans: PortLoadingPlan[] = [];
  
  let windSpeed = 10;
  let windPredictor: WindPredictorWorker | null = null;
  let db: PortDatabase | null = null;
  
  function handleWindChange(e: Event) {
    const target = e.target as HTMLInputElement;
    windSpeed = Number(target.value);
    updatePrediction();
  }
  
  function handleTankUpdate(tankId: string, newLevel: number) {
    handleUpdateTank(tankId, newLevel);
  }
  
  onMount(async () => {
    tanks = initializeTanks();
    windPredictor = new WindPredictorWorker();
    
    db = new PortDatabase();
    await db.init();
    const existingPlans = await db.getAllPlans();
    if (existingPlans.length === 0) {
      await db.initSampleData();
    }
    loadingPlans = await db.getAllPlans();
    
    await updatePrediction();
  });
  
  async function updatePrediction() {
    if (!windPredictor) return;
    
    heelRisk = await windPredictor.predict({
      windSpeed,
      windDirection: 90,
      projectedArea: shipParams.breadth * 10,
      shipBreadth: shipParams.breadth
    });
    
    stability = calculateStability(shipParams, hydrostatics, heelRisk.predictedHeel);
  }
  
  function handleUpdateParams(params: Partial<ShipParameters>) {
    shipParams = { ...shipParams, ...params };
    hydrostatics = calculateHydrostatics(shipParams, [0]);
    stability = calculateStability(shipParams, hydrostatics, heelRisk?.predictedHeel || 0);
  }
  
  function handleUpdateTank(tankId: string, newLevel: number) {
    tanks = updateBallastTank(tanks, tankId, newLevel);
    const totalBallast = calculateTotalBallast(tanks);
    hydrostatics = calculateHydrostatics(shipParams, [totalBallast]);
    stability = calculateStability(shipParams, hydrostatics, heelRisk?.predictedHeel || 0);
  }
  
  async function handleRefreshPlans() {
    if (db) {
      loadingPlans = await db.getAllPlans();
    }
  }
  
  function handleSelectPlan(plan: PortLoadingPlan) {
    shipParams = {
      ...shipParams,
      metacentricHeight: plan.stabilityReport.gm,
      draft: plan.stabilityReport.draft,
      displacement: plan.stabilityReport.displacement
    };
    
    hydrostatics = calculateHydrostatics(shipParams, [0]);
    stability = calculateStability(shipParams, hydrostatics, plan.stabilityReport.heelAngle);
  }
</script>

<div class="app">
  <header class="header">
    <div class="logo">
      <span class="logo-icon">🚢</span>
      <h1>ShipDock - 货轮装载稳性安全系统</h1>
    </div>
  </header>
  
  <main class="main-content">
    <div class="left-column">
      <ShipViewport 
        shipParams={shipParams} 
        tanks={tanks} 
        heelAngle={stability.heelAngle} 
        trimAngle={stability.trimAngle} 
      />
      <div class="wind-control">
        <label for="windSpeed">风速 (m/s): {windSpeed}</label>
        <input 
          id="windSpeed"
          type="range" 
          min="0" 
          max="30" 
          value={windSpeed}
          oninput={handleWindChange}
        />
      </div>
    </div>
    
    <div class="right-column">
      <ControlPanel 
        shipParams={shipParams} 
        stability={stability} 
        heelRisk={heelRisk}
        onUpdateParams={handleUpdateParams}
      />
      <BallastPanel tanks={tanks} onUpdateTank={handleUpdateTank} />
      <PortsPanel 
        plans={loadingPlans} 
        onSelectPlan={handleSelectPlan} 
        onRefresh={handleRefreshPlans} 
      />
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
  }
  
  .header {
    background: rgba(255, 255, 255, 0.95);
    padding: 20px 40px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  }
  
  .logo {
    display: flex;
    align-items: center;
    gap: 15px;
  }
  
  .logo-icon {
    font-size: 32px;
  }
  
  h1 {
    font-size: 24px;
    color: #333;
  }
  
  .main-content {
    display: grid;
    grid-template-columns: 1fr 450px;
    gap: 20px;
    padding: 20px;
    max-width: 1600px;
    margin: 0 auto;
  }
  
  .left-column, .right-column {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .wind-control {
    background: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  }
  
  .wind-control label {
    display: block;
    margin-bottom: 10px;
    font-weight: 500;
    color: #333;
  }
  
  .wind-control input[type="range"] {
    width: 100%;
  }
  
  @media (max-width: 1200px) {
    .main-content {
      grid-template-columns: 1fr;
    }
  }
</style>