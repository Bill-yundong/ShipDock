<script lang="ts">
  import type { StabilityResult, ShipParameters } from '../lib/stability';
  import type { HeelRiskPrediction } from '../lib/windLoad';
  
  export let shipParams: ShipParameters;
  export let stability: StabilityResult;
  export let heelRisk: HeelRiskPrediction | undefined;
  export let onUpdateParams: (params: Partial<ShipParameters>) => void;
  
  function handleLengthChange(e: Event, param: keyof ShipParameters) {
    const target = e.target as HTMLInputElement;
    onUpdateParams({ [param]: Number(target.value) } as Partial<ShipParameters>);
  }
</script>

<div class="control-panel">
  <h3>船舶参数配置</h3>
  
  <div class="params-grid">
    <div class="param-item">
      <label for="shipLength">船长 (m)</label>
      <input id="shipLength" type="number" value={shipParams.length} oninput={(e) => handleLengthChange(e, 'length')} />
    </div>
    <div class="param-item">
      <label for="shipBreadth">船宽 (m)</label>
      <input id="shipBreadth" type="number" value={shipParams.breadth} oninput={(e) => handleLengthChange(e, 'breadth')} />
    </div>
    <div class="param-item">
      <label for="shipDraft">吃水 (m)</label>
      <input id="shipDraft" type="number" step="0.1" value={shipParams.draft} oninput={(e) => handleLengthChange(e, 'draft')} />
    </div>
    <div class="param-item">
      <label for="shipDisplacement">排水量 (t)</label>
      <input id="shipDisplacement" type="number" value={shipParams.displacement} oninput={(e) => handleLengthChange(e, 'displacement')} />
    </div>
    <div class="param-item">
      <label for="shipGM">初稳性高度 GM (m)</label>
      <input id="shipGM" type="number" step="0.1" value={shipParams.metacentricHeight} oninput={(e) => handleLengthChange(e, 'metacentricHeight')} />
    </div>
  </div>
  
  <div class="status-section">
    <h4>稳性状态</h4>
    <div class={`status-badge ${stability.isSafe ? 'safe' : 'danger'}`}>
      {stability.isSafe ? '✓ 安全' : '⚠ 危险'}
    </div>
    <div class="metrics-grid">
      <div class="metric">
        <span class="label">GM 值</span>
        <span class="value">{stability.gm.toFixed(2)} m</span>
      </div>
      <div class="metric">
        <span class="label">横倾角</span>
        <span class="value">{stability.heelAngle.toFixed(2)}°</span>
      </div>
      <div class="metric">
        <span class="label">纵倾角</span>
        <span class="value">{stability.trimAngle.toFixed(2)}°</span>
      </div>
      <div class="metric">
        <span class="label">复原力臂</span>
        <span class="value">{stability.rightingArm.toFixed(3)} m</span>
      </div>
    </div>
  </div>
  
  {#if heelRisk}
    <div class="risk-section">
      <h4>风载荷侧倾风险预测</h4>
      <div class={`risk-badge ${heelRisk.riskLevel}`}>
        {heelRisk.riskLevel === 'low' ? '低风险' : 
         heelRisk.riskLevel === 'medium' ? '中风险' : 
         heelRisk.riskLevel === 'high' ? '高风险' : '危险'}
      </div>
      <div class="prediction-metric">
        <span class="label">预测横倾角</span>
        <span class="value">{heelRisk.predictedHeel.toFixed(2)}°</span>
      </div>
      <ul class="recommendations">
        {#each heelRisk.recommendedActions as action}
          <li>{action}</li>
        {/each}
      </ul>
    </div>
  {/if}
</div>

<style>
  .control-panel {
    background: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  }
  
  h3, h4 {
    margin: 0 0 15px 0;
    color: #333;
  }
  
  .params-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
    margin-bottom: 25px;
  }
  
  .param-item label {
    display: block;
    font-size: 12px;
    color: #666;
    margin-bottom: 4px;
  }
  
  .param-item input {
    width: 100%;
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
  }
  
  .status-section, .risk-section {
    margin-bottom: 20px;
    padding: 15px;
    background: #f5f5f5;
    border-radius: 6px;
  }
  
  .status-badge, .risk-badge {
    display: inline-block;
    padding: 8px 16px;
    border-radius: 20px;
    font-weight: 600;
    margin-bottom: 15px;
  }
  
  .safe { background: #4CAF50; color: white; }
  .danger { background: #f44336; color: white; }
  .low { background: #4CAF50; color: white; }
  .medium { background: #FF9800; color: white; }
  .high { background: #f44336; color: white; }
  .critical { background: #8B0000; color: white; }
  
  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  
  .metric, .prediction-metric {
    display: flex;
    justify-content: space-between;
    padding: 8px 12px;
    background: white;
    border-radius: 4px;
  }
  
  .label { color: #666; }
  .value { font-weight: 600; }
  
  .recommendations {
    margin: 10px 0 0 0;
    padding-left: 20px;
  }
  
  .recommendations li {
    margin: 5px 0;
    color: #555;
  }
</style>