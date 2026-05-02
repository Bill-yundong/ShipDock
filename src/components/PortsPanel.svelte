<script lang="ts">
  import type { PortLoadingPlan } from '../lib/database';
  
  export let plans: PortLoadingPlan[];
  export let onSelectPlan: (plan: PortLoadingPlan) => void;
  export let onRefresh: () => void;
</script>

<div class="ports-panel">
  <div class="panel-header">
    <h3>全球港口装卸方案</h3>
    <button class="refresh-btn" onclick={onRefresh}>🔄 刷新</button>
  </div>
  
  <div class="plans-list">
    {#if plans.length === 0}
      <div class="empty-state">暂无装卸方案数据</div>
    {:else}
      {#each plans as plan}
        <div class="plan-card" onclick={() => onSelectPlan(plan)}>
          <div class="plan-port">
            <span class="port-name">{plan.portName}</span>
            <span class="country">{plan.country}</span>
          </div>
          <div class="plan-details">
            <div class="detail-item">
              <span class="detail-label">货物数量:</span>
              <span>{plan.cargoDetails.length} 项</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">GM:</span>
              <span>{plan.stabilityReport.gm.toFixed(2)} m</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">横倾角:</span>
              <span>{plan.stabilityReport.heelAngle.toFixed(2)}°</span>
            </div>
          </div>
          <div class="plan-date">
            {new Date(plan.timestamp).toLocaleDateString('zh-CN')}
          </div>
        </div>
      {/each}
    {/if}
  </div>
</div>

<style>
  .ports-panel {
    background: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    max-height: 400px;
    overflow-y: auto;
  }
  
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
  }
  
  h3 {
    margin: 0;
    color: #333;
  }
  
  .refresh-btn {
    padding: 6px 12px;
    border: none;
    border-radius: 4px;
    background: #2196F3;
    color: white;
    cursor: pointer;
  }
  
  .plans-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  
  .plan-card {
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 15px;
    cursor: pointer;
    transition: all 0.2s;
  }
  
  .plan-card:hover {
    border-color: #2196F3;
    background: #f0f8ff;
  }
  
  .plan-port {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;
  }
  
  .port-name {
    font-weight: 600;
    font-size: 16px;
  }
  
  .country {
    color: #666;
    font-size: 14px;
  }
  
  .plan-details {
    display: flex;
    gap: 20px;
    margin-bottom: 8px;
  }
  
  .detail-label {
    color: #888;
    font-size: 12px;
  }
  
  .plan-date {
    font-size: 12px;
    color: #999;
  }
  
  .empty-state {
    text-align: center;
    color: #999;
    padding: 40px;
  }
</style>