<script lang="ts">
  import type { PortLoadingPlan } from '../lib/database';
  
  export let plans: PortLoadingPlan[];
  export let onSelectPlan: (plan: PortLoadingPlan) => void;
  export let onRefresh: () => void;
  
  let filterCountry = '';
  let filterPort = '';
  let sortBy = 'date';
  
  function getFilteredPlans(): PortLoadingPlan[] {
    let filtered = [...plans];
    
    if (filterCountry) {
      filtered = filtered.filter(p => p.country.toLowerCase().includes(filterCountry.toLowerCase()));
    }
    
    if (filterPort) {
      filtered = filtered.filter(p => p.portName.toLowerCase().includes(filterPort.toLowerCase()));
    }
    
    if (sortBy === 'date') {
      filtered.sort((a, b) => b.timestamp - a.timestamp);
    } else if (sortBy === 'port') {
      filtered.sort((a, b) => a.portName.localeCompare(b.portName));
    } else if (sortBy === 'country') {
      filtered.sort((a, b) => a.country.localeCompare(b.country));
    }
    
    return filtered;
  }
  
  function getUniqueCountries(): string[] {
    return [...new Set(plans.map(p => p.country))];
  }
</script>

<div class="ports-panel">
  <div class="panel-header">
    <div class="header-left">
      <h3>🌍 全球港口装卸方案</h3>
      <span class="db-badge">💾 IndexedDB 本地存储</span>
    </div>
    <div class="header-actions">
      <span class="plan-count">共 {plans.length} 个方案</span>
      <button class="refresh-btn" onclick={onRefresh}>🔄 刷新</button>
    </div>
  </div>
  
  <!-- 功能说明 -->
  <div class="feature-info">
    <span class="info-icon">📚</span>
    <span class="info-text">使用 IndexedDB 浏览器本地存储，数据持久保存，支持离线访问和快速检索</span>
  </div>
  
  <div class="filters">
    <div class="filter-item">
      <label>港口搜索</label>
      <input type="text" placeholder="搜索港口..." bind:value={filterPort} />
    </div>
    <div class="filter-item">
      <label>国家筛选</label>
      <select bind:value={filterCountry}>
        <option value="">全部国家</option>
        {#each getUniqueCountries() as country}
          <option value={country}>{country}</option>
        {/each}
      </select>
    </div>
    <div class="filter-item">
      <label>排序方式</label>
      <select bind:value={sortBy}>
        <option value="date">按日期</option>
        <option value="port">按港口</option>
        <option value="country">按国家</option>
      </select>
    </div>
  </div>
  
  <div class="plans-list">
    {#if getFilteredPlans().length === 0}
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <p>暂无装卸方案数据</p>
      </div>
    {:else}
      {#each getFilteredPlans() as plan (plan.id)}
        <div class="plan-card" onclick={() => onSelectPlan(plan)}>
          <div class="plan-port-section">
            <div class="plan-port-info">
              <span class="port-name">{plan.portName}</span>
              <span class="country">📍 {plan.country}</span>
            </div>
            {#if plan.vesselName}
              <div class="vessel-name">🚢 {plan.vesselName}</div>
            {/if}
          </div>
          
          <div class="plan-details">
            <div class="detail-item">
              <span class="detail-label">📦 货物</span>
              <span class="detail-value">{plan.cargoDetails.length} 项</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">⚖️ GM</span>
              <span class="detail-value">{plan.stabilityReport.gm.toFixed(2)} m</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">📐 横倾角</span>
              <span class="detail-value">{plan.stabilityReport.heelAngle.toFixed(2)}°</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">🚢 吃水</span>
              <span class="detail-value">{plan.stabilityReport.draft.toFixed(1)} m</span>
            </div>
          </div>
          
          {#if plan.notes}
            <div class="plan-notes">💬 {plan.notes}</div>
          {/if}
          
          <div class="plan-footer">
            <span class="plan-id">ID: {plan.id?.slice(0, 8)}...</span>
            <span class="plan-date">
              {new Date(plan.timestamp).toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          </div>
        </div>
      {/each}
    {/if}
  </div>
  
  <!-- 统计信息 -->
  <div class="stats-footer">
    <div class="stat-row">
      <span class="stat-label">涵盖港口</span>
      <span class="stat-value">{new Set(plans.map(p => p.portName)).size} 个</span>
    </div>
    <div class="stat-row">
      <span class="stat-label">覆盖国家</span>
      <span class="stat-value">{getUniqueCountries().length} 个</span>
    </div>
  </div>
</div>

<style>
  .ports-panel {
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    max-height: 550px;
    display: flex;
    flex-direction: column;
  }
  
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    flex-wrap: wrap;
    gap: 12px;
  }
  
  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  h3 {
    margin: 0;
    color: #1a202c;
    font-size: 18px;
    font-weight: 700;
  }
  
  .db-badge {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    padding: 6px 12px;
    border-radius: 16px;
    font-size: 11px;
    font-weight: 600;
  }
  
  .header-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .plan-count {
    font-size: 14px;
    color: #4a5568;
    font-weight: 500;
  }
  
  .refresh-btn {
    padding: 8px 16px;
    border: none;
    border-radius: 8px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    cursor: pointer;
    font-weight: 600;
    font-size: 14px;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  
  .refresh-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }
  
  .feature-info {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px;
    background: #d1fae5;
    border-radius: 8px;
    border: 1px solid #6ee7b7;
    margin-bottom: 16px;
  }
  
  .info-icon {
    font-size: 20px;
  }
  
  .info-text {
    font-size: 12px;
    color: #065f46;
    line-height: 1.5;
  }
  
  .filters {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 12px;
    margin-bottom: 20px;
  }
  
  .filter-item label {
    display: block;
    font-size: 12px;
    color: #4a5568;
    margin-bottom: 6px;
    font-weight: 500;
  }
  
  .filter-item input, .filter-item select {
    width: 100%;
    padding: 8px 12px;
    border: 2px solid #e2e8f0;
    border-radius: 8px;
    font-size: 13px;
    transition: all 0.2s ease;
  }
  
  .filter-item input:focus, .filter-item select:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
  
  .plans-list {
    overflow-y: auto;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-right: 4px;
  }
  
  .plans-list::-webkit-scrollbar {
    width: 6px;
  }
  
  .plans-list::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }
  
  .plans-list::-webkit-scrollbar-thumb {
    background: #cbd5e0;
    border-radius: 3px;
  }
  
  .plans-list::-webkit-scrollbar-thumb:hover {
    background: #a0aec0;
  }
  
  .plan-card {
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.3s ease;
    background: linear-gradient(180deg, #ffffff 0%, #f7fafc 100%);
  }
  
  .plan-card:hover {
    border-color: #667eea;
    background: linear-gradient(180deg, #f7fafc 0%, #ffffff 100%);
    transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
  }
  
  .plan-port-section {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
  }
  
  .plan-port-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  
  .port-name {
    font-weight: 700;
    font-size: 16px;
    color: #1a202c;
  }
  
  .country {
    color: #718096;
    font-size: 14px;
  }
  
  .vessel-name {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
  }
  
  .plan-details {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
    gap: 10px;
    margin-bottom: 10px;
  }
  
  .detail-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  
  .detail-label {
    color: #718096;
    font-size: 11px;
    font-weight: 500;
  }
  
  .detail-value {
    color: #2d3748;
    font-weight: 600;
    font-size: 14px;
  }
  
  .plan-notes {
    background: #f7fafc;
    padding: 8px 12px;
    border-radius: 6px;
    margin-bottom: 10px;
    font-size: 13px;
    color: #4a5568;
    border-left: 3px solid #667eea;
  }
  
  .plan-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 8px;
    border-top: 1px dashed #e2e8f0;
  }
  
  .plan-id {
    font-size: 10px;
    color: #a0aec0;
    font-family: monospace;
  }
  
  .plan-date {
    font-size: 12px;
    color: #718096;
  }
  
  .empty-state {
    text-align: center;
    padding: 40px 20px;
    color: #718096;
  }
  
  .empty-icon {
    font-size: 48px;
    margin-bottom: 12px;
  }
  
  .empty-state p {
    margin: 0;
    font-size: 16px;
  }
  
  .stats-footer {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-around;
    gap: 16px;
  }
  
  .stat-row {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  
  .stat-label {
    font-size: 11px;
    color: #718096;
    font-weight: 500;
    text-transform: uppercase;
  }
  
  .stat-value {
    font-size: 18px;
    font-weight: 700;
    color: #2d3748;
  }
</style>
