<script lang="ts">
  import type { BallastTank } from '../lib/ballast';
  
  export let tanks: BallastTank[];
  export let onUpdateTank: (tankId: string, newLevel: number) => void;
  export let totalBallast: number;
  
  function handleTankInput(e: Event, tankId: string) {
    const target = e.target as HTMLInputElement;
    onUpdateTank(tankId, Number(target.value));
  }
  
  function getTankStatus(fillRatio: number): { class: string; text: string } {
    if (fillRatio > 0.85) return { class: 'status-critical', text: '高' };
    if (fillRatio > 0.7) return { class: 'status-warning', text: '中' };
    if (fillRatio > 0.3) return { class: 'status-normal', text: '正常' };
    return { class: 'status-low', text: '低' };
  }
</script>

<div class="ballast-panel">
  <div class="panel-header">
    <h3>压载水舱位动态看板</h3>
    <div class="total-info">
      <span class="total-label">总压载水:</span>
      <span class="total-value">{Math.round(totalBallast)} t</span>
    </div>
  </div>
  
  <div class="tanks-grid">
    {#each tanks as tank}
      <div class="tank-card">
        <div class="tank-header">
          <span class="tank-name">{tank.name}</span>
          <span class={`tank-status ${getTankStatus(tank.currentLevel / tank.maxCapacity).class}`}>
            {getTankStatus(tank.currentLevel / tank.maxCapacity).text}
          </span>
        </div>
        <div class="tank-bar-container">
          <div class="tank-bar-scale">
            <span class="scale-top">{tank.maxCapacity}</span>
            <span class="scale-bottom">0</span>
          </div>
          <div 
            class="tank-bar" 
            style="height: {tank.currentLevel / tank.maxCapacity * 100}%; background-color: {tank.currentLevel / tank.maxCapacity > 0.7 ? '#e53e3e' : tank.currentLevel / tank.maxCapacity > 0.5 ? '#dd6b20' : '#38a169'}"
          >
            <div class="tank-water-effect"></div>
          </div>
          <div class="tank-bar-bg"></div>
        </div>
        <div class="tank-level-display">
          <span class="level-current">{Math.round(tank.currentLevel)}</span>
          <span class="level-separator">/</span>
          <span class="level-max">{tank.maxCapacity}</span>
          <span class="level-unit">t</span>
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
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  }
  
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
  }
  
  h3 {
    margin: 0;
    color: #1a202c;
    font-size: 20px;
    font-weight: 700;
  }
  
  .total-info {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 8px 16px;
    border-radius: 8px;
    color: white;
    font-weight: 600;
  }
  
  .total-label {
    margin-right: 8px;
    opacity: 0.9;
  }
  
  .tanks-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 16px;
  }
  
  .tank-card {
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px;
    background: linear-gradient(180deg, #f7fafc 0%, #edf2f7 100%);
    transition: all 0.3s ease;
  }
  
  .tank-card:hover {
    border-color: #667eea;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
  }
  
  .tank-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  
  .tank-name {
    font-weight: 600;
    color: #2d3748;
    font-size: 14px;
  }
  
  .tank-status {
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
  }
  
  .status-critical {
    background: #fed7d7;
    color: #c53030;
  }
  
  .status-warning {
    background: #feebc8;
    color: #c05621;
  }
  
  .status-normal {
    background: #c6f6d5;
    color: #276749;
  }
  
  .status-low {
    background: #e2e8f0;
    color: #4a5568;
  }
  
  .tank-bar-container {
    height: 120px;
    position: relative;
    margin-bottom: 12px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }
  
  .tank-bar-scale {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 4px 0;
    font-size: 10px;
    color: #718096;
  }
  
  .tank-bar-bg {
    width: 60px;
    height: 100%;
    background: #e2e8f0;
    border-radius: 8px;
    border: 2px solid #cbd5e0;
  }
  
  .tank-bar {
    position: absolute;
    width: 56px;
    bottom: 2px;
    left: 50%;
    transform: translateX(-50%);
    border-radius: 6px 6px 4px 4px;
    transition: height 0.3s ease, background-color 0.3s ease;
    overflow: hidden;
    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  .tank-water-effect {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 30%;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, transparent 100%);
  }
  
  .tank-level-display {
    text-align: center;
    margin-bottom: 8px;
    font-weight: 600;
    color: #4a5568;
  }
  
  .level-current {
    font-size: 18px;
    color: #2d3748;
  }
  
  .level-separator, .level-max, .level-unit {
    font-size: 12px;
    color: #718096;
  }
  
  input[type="range"] {
    width: 100%;
    height: 6px;
    -webkit-appearance: none;
    background: #e2e8f0;
    border-radius: 3px;
    outline: none;
  }
  
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 18px;
    height: 18px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    cursor: pointer;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    transition: transform 0.2s ease;
  }
  
  input[type="range"]::-webkit-slider-thumb:hover {
    transform: scale(1.1);
  }
  
  input[type="range"]::-moz-range-thumb {
    width: 18px;
    height: 18px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    cursor: pointer;
    border: none;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
</style>