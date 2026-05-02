<script lang="ts">
  import type { StabilityResult, ShipParameters } from '../lib/stability';
  import type { HeelRiskPrediction } from '../lib/windLoad';
  
  export let shipParams: ShipParameters;
  export let stability: StabilityResult;
  export let heelRisk: HeelRiskPrediction | undefined;
  export let onUpdateParams: (params: Partial<ShipParameters>) => void;
  
  function handleParamChange(e: Event, param: keyof ShipParameters) {
    const target = e.target as HTMLInputElement;
    onUpdateParams({ [param]: Number(target.value) } as Partial<ShipParameters>);
  }
  
  function getRiskColor(riskLevel: string): string {
    switch(riskLevel) {
      case 'low': return '#48bb78';
      case 'medium': return '#ed8936';
      case 'high': return '#f56565';
      case 'critical': return '#c53030';
      default: return '#a0aec0';
    }
  }
  
  function formatNumber(num: number, decimals: number = 2): string {
    return num.toFixed(decimals);
  }
</script>

<div class="control-panel">
  <div class="panel-section">
    <h3>🚢 船舶参数配置</h3>
    <div class="params-grid">
      <div class="param-item">
        <label for="shipLength">船长 (m)</label>
        <input id="shipLength" type="number" value={shipParams.length} oninput={(e) => handleParamChange(e, 'length')} />
      </div>
      <div class="param-item">
        <label for="shipBreadth">船宽 (m)</label>
        <input id="shipBreadth" type="number" value={shipParams.breadth} oninput={(e) => handleParamChange(e, 'breadth')} />
      </div>
      <div class="param-item">
        <label for="shipDraft">吃水 (m)</label>
        <input id="shipDraft" type="number" step="0.1" value={shipParams.draft} oninput={(e) => handleParamChange(e, 'draft')} />
      </div>
      <div class="param-item">
        <label for="shipDisplacement">排水量 (t)</label>
        <input id="shipDisplacement" type="number" value={shipParams.displacement} oninput={(e) => handleParamChange(e, 'displacement')} />
      </div>
      <div class="param-item">
        <label for="shipGM">初稳性高度 GM (m)</label>
        <input id="shipGM" type="number" step="0.1" value={shipParams.metacentricHeight} oninput={(e) => handleParamChange(e, 'metacentricHeight')} />
      </div>
    </div>
  </div>
  
  <div class="panel-section">
    <h3>⚖️ 稳性状态</h3>
    <div class={`status-badge ${stability.isSafe ? 'status-safe' : 'status-danger'}`}>
      {stability.isSafe ? '✓ 安全' : '⚠ 危险'}
    </div>
    <div class="safety-indicator">
      <div class="safety-bar">
        <div class="safety-fill" style="width: {stability.safetyMargin}%; background: {stability.isSafe ? '#48bb78' : '#f56565'}"></div>
      </div>
      <span class="safety-text">安全余量 {formatNumber(stability.safetyMargin)}%</span>
    </div>
    <div class="metrics-grid">
      <div class="metric">
        <span class="label">GM 值</span>
        <span class="value">{formatNumber(stability.gm)} m</span>
      </div>
      <div class="metric">
        <span class="label">横倾角</span>
        <span class="value">{formatNumber(stability.heelAngle)}°</span>
      </div>
      <div class="metric">
        <span class="label">纵倾角</span>
        <span class="value">{formatNumber(stability.trimAngle)}°</span>
      </div>
      <div class="metric">
        <span class="label">复原力臂</span>
        <span class="value">{formatNumber(stability.rightingArm, 3)} m</span>
      </div>
    </div>
  </div>
  
  {#if heelRisk}
    <div class="panel-section risk-section">
      <div class="risk-header">
        <h3>🌪️ 风载荷侧倾风险预测</h3>
        <span class="worker-badge">⚡ Web Worker 异步计算</span>
      </div>
      
      <!-- 技术说明 -->
      <div class="tech-explanation">
        <span class="tech-icon">🔄</span>
        <span class="tech-text">使用 Web Worker 在后台线程执行复杂的流体力学计算，不阻塞用户界面</span>
      </div>
      
      <div class="risk-badge-container">
        <div class={`risk-badge ${heelRisk.riskLevel}`} style="background-color: {getRiskColor(heelRisk.riskLevel)}">
          {heelRisk.riskLevel === 'low' ? '🟢 低风险' : 
           heelRisk.riskLevel === 'medium' ? '🟡 中风险' : 
           heelRisk.riskLevel === 'high' ? '🟠 高风险' : '🔴 危险'}
        </div>
        <div class="risk-score">风险评分: <span class="score-value">{Math.round(heelRisk.riskScore)}</span></div>
      </div>
      
      <div class="risk-progress-container">
        <div class="risk-progress">
          <div class="risk-progress-fill" style="width: {heelRisk.riskScore}%; background-color: {getRiskColor(heelRisk.riskLevel)}"></div>
        </div>
        <div class="risk-scale">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </div>
      
      <div class="prediction-metrics">
        <div class="prediction-metric">
          <span class="label">预测横倾角</span>
          <span class="value">{formatNumber(heelRisk.predictedHeel)}°</span>
        </div>
        <div class="prediction-metric">
          <span class="label">安全余量</span>
          <span class="value">{formatNumber(heelRisk.detailedAnalysis.marginOfSafety)}%</span>
        </div>
      </div>
      
      <div class="detailed-analysis">
        <div class="analysis-header">
          <h4>📊 详细分析</h4>
          <span class="analysis-time">计算耗时: {heelRisk.calculationTime} ms</span>
        </div>
        <div class="analysis-grid">
          <div class="analysis-item">
            <span class="analysis-label">风力</span>
            <span class="analysis-value">{heelRisk.detailedAnalysis.windForce.toLocaleString()} N</span>
          </div>
          <div class="analysis-item">
            <span class="analysis-label">复原力矩</span>
            <span class="analysis-value">{(heelRisk.detailedAnalysis.rightingMoment / 1000000).toFixed(2)} MN·m</span>
          </div>
          <div class="analysis-item">
            <span class="analysis-label">倾覆力矩</span>
            <span class="analysis-value">{(heelRisk.detailedAnalysis.overturningMoment / 1000000).toFixed(2)} MN·m</span>
          </div>
          <div class="analysis-item">
            <span class="analysis-label">置信度</span>
            <span class="analysis-value confidence">{Math.round(heelRisk.confidence * 100)}%</span>
          </div>
        </div>
      </div>
      
      <div class="recommendations">
        <h4>💡 推荐操作</h4>
        <ul>
          {#each heelRisk.recommendedActions as action}
            <li>{action}</li>
          {/each}
        </ul>
      </div>
    </div>
  {/if}
</div>

<style>
  .control-panel {
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  }
  
  .panel-section {
    margin-bottom: 28px;
  }
  
  .panel-section:last-child {
    margin-bottom: 0;
  }
  
  h3 {
    margin: 0 0 16px 0;
    color: #1a202c;
    font-size: 18px;
    font-weight: 700;
  }
  
  h4 {
    margin: 0;
    color: #2d3748;
    font-size: 15px;
    font-weight: 600;
  }
  
  .params-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
  }
  
  .param-item label {
    display: block;
    font-size: 12px;
    color: #4a5568;
    margin-bottom: 6px;
    font-weight: 500;
  }
  
  .param-item input {
    width: 100%;
    padding: 10px 12px;
    border: 2px solid #e2e8f0;
    border-radius: 8px;
    font-size: 14px;
    transition: all 0.2s ease;
  }
  
  .param-item input:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
  
  .status-badge {
    display: inline-flex;
    align-items: center;
    padding: 12px 24px;
    border-radius: 12px;
    font-weight: 700;
    font-size: 16px;
    margin-bottom: 16px;
  }
  
  .status-safe {
    background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
    color: white;
  }
  
  .status-danger {
    background: linear-gradient(135deg, #f56565 0%, #c53030 100%);
    color: white;
  }
  
  .safety-indicator {
    margin-bottom: 20px;
  }
  
  .safety-bar {
    height: 12px;
    background: #e2e8f0;
    border-radius: 6px;
    overflow: hidden;
    margin-bottom: 6px;
  }
  
  .safety-fill {
    height: 100%;
    transition: width 0.5s ease, background 0.3s ease;
    border-radius: 6px;
  }
  
  .safety-text {
    font-size: 12px;
    color: #4a5568;
    font-weight: 500;
  }
  
  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  
  .metric, .prediction-metric {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #f7fafc;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
  }
  
  .label {
    color: #718096;
    font-size: 13px;
    font-weight: 500;
  }
  
  .value {
    font-weight: 700;
    color: #2d3748;
    font-size: 15px;
  }
  
  .risk-section {
    background: linear-gradient(180deg, #fff7ed 0%, #ffffff 100%);
    padding: 20px;
    border-radius: 12px;
    border: 2px solid #fed7aa;
  }
  
  .risk-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .worker-badge {
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    color: white;
    padding: 6px 12px;
    border-radius: 16px;
    font-size: 11px;
    font-weight: 600;
  }
  
  .tech-explanation {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px;
    background: #fef3c7;
    border-radius: 8px;
    border: 1px solid #fcd34d;
    margin-bottom: 16px;
  }
  
  .tech-icon {
    font-size: 20px;
  }
  
  .tech-text {
    font-size: 12px;
    color: #92400e;
    line-height: 1.5;
  }
  
  .risk-badge-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }
  
  .risk-badge {
    padding: 10px 20px;
    border-radius: 10px;
    font-weight: 700;
    color: white;
    font-size: 15px;
  }
  
  .risk-score {
    font-size: 16px;
    font-weight: 600;
    color: #4a5568;
  }
  
  .score-value {
    font-size: 22px;
    color: #1f2937;
  }
  
  .risk-progress-container {
    margin-bottom: 16px;
  }
  
  .risk-progress {
    height: 16px;
    background: #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 4px;
  }
  
  .risk-progress-fill {
    height: 100%;
    transition: width 0.5s ease, background 0.3s ease;
    border-radius: 8px;
  }
  
  .risk-scale {
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    color: #a0aec0;
  }
  
  .prediction-metrics {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    margin-bottom: 20px;
  }
  
  .detailed-analysis {
    background: white;
    padding: 16px;
    border-radius: 8px;
    margin-bottom: 16px;
    border: 1px solid #e2e8f0;
  }
  
  .analysis-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .analysis-time {
    font-size: 11px;
    color: #a0aec0;
    font-style: italic;
    background: #f3f4f6;
    padding: 4px 8px;
    border-radius: 4px;
  }
  
  .analysis-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  
  .analysis-item {
    display: flex;
    justify-content: space-between;
    padding: 10px 14px;
    background: #f7fafc;
    border-radius: 6px;
  }
  
  .analysis-label {
    font-size: 12px;
    color: #718096;
  }
  
  .analysis-value {
    font-weight: 600;
    color: #2d3748;
    font-size: 13px;
  }
  
  .analysis-value.confidence {
    color: #059669;
  }
  
  .recommendations {
    background: white;
    padding: 16px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
  }
  
  .recommendations h4 {
    margin-bottom: 10px;
  }
  
  .recommendations ul {
    margin: 0;
    padding-left: 20px;
  }
  
  .recommendations li {
    margin: 8px 0;
    color: #4a5568;
    font-size: 14px;
    line-height: 1.5;
  }
</style>