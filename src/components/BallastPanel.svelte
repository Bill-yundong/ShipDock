<script lang="ts">
  import type { BallastTank } from '../lib/ballast';
  
  export let tanks: BallastTank[];
  export let onUpdateTank: (tankId: string, newLevel: number) => void;
  
  function handleTankInput(e: Event, tankId: string) {
    const target = e.target as HTMLInputElement;
    onUpdateTank(tankId, Number(target.value));
  }
</script>

<div class="ballast-panel">
  <h3>压载水舱位动态看板</h3>
  <div class="tanks-grid">
    {#each tanks as tank}
      <div class="tank-card">
        <div class="tank-header">
          <span class="tank-name">{tank.name}</span>
          <span class="tank-level">{Math.round(tank.currentLevel)}/{tank.maxCapacity}</span>
        </div>
        <div class="tank-bar-container">
          <div 
            class="tank-bar" 
            style="height: {tank.currentLevel / tank.maxCapacity * 100}%; background-color: {tank.currentLevel / tank.maxCapacity > 0.7 ? '#FF6347' : '#4CAF50'}"
          />
        </div>
        <input 
          type="range" 
          min="0" 
          max={tank.maxCapacity}
          value={tank.currentLevel}
          oninput={(e) => handleTankInput(e, tank.id)}
        />
      </div>
    {/each}
  </div>
</div>

<style>
  .ballast-panel {
    background: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  }
  
  h3 {
    margin: 0 0 20px 0;
    color: #333;
  }
  
  .tanks-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 15px;
  }
  
  .tank-card {
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 15px;
    background: #fafafa;
  }
  
  .tank-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;
    font-weight: 500;
  }
  
  .tank-bar-container {
    height: 100px;
    background: #ddd;
    border-radius: 4px;
    position: relative;
    margin-bottom: 10px;
    overflow: hidden;
  }
  
  .tank-bar {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    transition: height 0.3s, background-color 0.3s;
  }
  
  input[type="range"] {
    width: 100%;
  }
</style>