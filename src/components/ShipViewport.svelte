<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { Ship3DViewer } from '../lib/ship3DViewer';
  import type { ShipParameters, BallastTank } from '../lib/stability';
  
  export let shipParams: ShipParameters;
  export let tanks: BallastTank[];
  export let heelAngle: number;
  export let trimAngle: number;
  
  let container: HTMLDivElement;
  let viewer: Ship3DViewer | null = null;
  let isLoading = true;
  let error: string | null = null;
  let showTankLabels = true;
  let showWaterline = true;
  let animationSpeed = 1;
  
  onMount(() => {
    try {
      viewer = new Ship3DViewer(container);
      viewer.createShip(shipParams);
      viewer.createBallastTanks(tanks);
      
      const resizeObserver = new ResizeObserver(() => {
        if (container && viewer) {
          viewer.resize(container.clientWidth, container.clientHeight);
        }
      });
      resizeObserver.observe(container);
      
      isLoading = false;
      
      return () => {
        resizeObserver.disconnect();
      };
    } catch (err) {
      error = '3D视图初始化失败';
      isLoading = false;
      console.error('3D viewer error:', err);
    }
  });
  
  onDestroy(() => {
    viewer?.destroy();
  });
  
  $: if (viewer) {
    viewer.updateTankLevels(tanks);
  }
  
  $: if (viewer) {
    viewer.updateHeelAndTrim(heelAngle, trimAngle);
  }
  
  function resetView() {
    viewer?.resetCamera();
  }
  
  function toggleTankLabels() {
    showTankLabels = !showTankLabels;
  }
</script>

<div class="viewport-container">
  <div class="viewport-header">
    <div class="header-left">
      <h3>🚢 船体浮态 3D 视图</h3>
      <span class="tech-badge">Powered by Three.js</span>
    </div>
    <div class="viewport-controls">
      <span class="control-hint">🖱️ 拖拽旋转 | 滚轮缩放 | 右键平移</span>
      <button class="control-btn" on:click={resetView} title="重置视图">🔄</button>
    </div>
  </div>
  
  <!-- 交互提示 -->
  <div class="interactive-tips">
    <div class="tip-item">💡 拖动船体查看不同角度</div>
    <div class="tip-item">💡 观察压载水变化对浮态的影响</div>
  </div>
  
  {#if isLoading}
    <div class="viewport-loading">
      <div class="loading-spinner"></div>
      <span>正在初始化 Three.js 场景...</span>
      <span class="loading-detail">加载 3D 模型、环境、光照系统</span>
    </div>
  {:else if error}
    <div class="viewport-error">
      <div class="error-icon">⚠️</div>
      <span>{error}</span>
    </div>
  {:else}
    <div bind:this={container} class="viewport"></div>
  {/if}
  
  <!-- 3D 视图统计信息 -->
  <div class="viewport-stats">
    <div class="stat-item">
      <span class="stat-icon">📐</span>
      <div class="stat-content">
        <span class="stat-label">横倾角</span>
        <span class="stat-value heel {Math.abs(heelAngle) > 5 ? 'warning' : 'safe'}">
          {heelAngle.toFixed(2)}°
        </span>
      </div>
    </div>
    <div class="stat-item">
      <span class="stat-icon">📏</span>
      <div class="stat-content">
        <span class="stat-label">纵倾角</span>
        <span class="stat-value trim {Math.abs(trimAngle) > 3 ? 'warning' : 'safe'}">
          {trimAngle.toFixed(2)}°
        </span>
      </div>
    </div>
    <div class="stat-item">
      <span class="stat-icon">🛢️</span>
      <div class="stat-content">
        <span class="stat-label">舱位数</span>
        <span class="stat-value">{tanks.length}</span>
      </div>
    </div>
  </div>
  
  <!-- 功能说明 -->
  <div class="feature-description">
    <span class="desc-title">✨ 功能特点：</span>
    <ul>
      <li>实时 3D 渲染船体浮态变化</li>
      <li>动态显示各压载水舱水位</li>
      <li>交互式相机控制和视角调整</li>
      <li>模拟真实的海洋波浪动画</li>
    </ul>
  </div>
</div>

<style>
  .viewport-container {
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  }
  
  .viewport-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    flex-wrap: wrap;
    gap: 12px;
  }
  
  .header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  h3 {
    margin: 0;
    color: #1a202c;
    font-size: 18px;
    font-weight: 700;
  }
  
  .tech-badge {
    background: linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%);
    color: white;
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
  }
  
  .viewport-controls {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  .control-hint {
    font-size: 12px;
    color: #718096;
    background: #f7fafc;
    padding: 6px 12px;
    border-radius: 6px;
  }
  
  .control-btn {
    width: 36px;
    height: 36px;
    border: 2px solid #e2e8f0;
    background: white;
    border-radius: 8px;
    cursor: pointer;
    font-size: 16px;
    transition: all 0.2s ease;
  }
  
  .control-btn:hover {
    border-color: #667eea;
    background: #f5f3ff;
    transform: scale(1.05);
  }
  
  .interactive-tips {
    display: flex;
    gap: 16px;
    margin-bottom: 12px;
    flex-wrap: wrap;
  }
  
  .tip-item {
    font-size: 12px;
    color: #64748b;
    background: #f1f5f9;
    padding: 6px 12px;
    border-radius: 8px;
    border-left: 3px solid #3b82f6;
  }
  
  .viewport {
    width: 100%;
    height: 400px;
    border-radius: 10px;
    overflow: hidden;
    background: linear-gradient(180deg, #87CEEB 0%, #98D8E8 50%, #1E90FF 100%);
    border: 2px solid #e2e8f0;
  }
  
  .viewport-loading, .viewport-error {
    width: 100%;
    height: 400px;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 12px;
    background: linear-gradient(180deg, #f7fafc 0%, #edf2f7 100%);
    color: #4a5568;
    font-size: 16px;
    font-weight: 500;
    border: 2px solid #e2e8f0;
  }
  
  .loading-detail {
    font-size: 13px;
    color: #94a3b8;
    font-weight: 400;
  }
  
  .loading-spinner {
    width: 56px;
    height: 56px;
    border: 5px solid #e2e8f0;
    border-top-color: #667eea;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  .error-icon {
    font-size: 56px;
  }
  
  .viewport-stats {
    display: flex;
    justify-content: center;
    gap: 32px;
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid #e2e8f0;
  }
  
  .stat-item {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .stat-icon {
    font-size: 24px;
  }
  
  .stat-content {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  
  .stat-label {
    font-size: 11px;
    color: #718096;
    font-weight: 500;
    text-transform: uppercase;
  }
  
  .stat-value {
    font-size: 20px;
    font-weight: 700;
    color: #2d3748;
  }
  
  .stat-value.safe {
    color: #10b981;
  }
  
  .stat-value.warning {
    color: #f59e0b;
  }
  
  .feature-description {
    margin-top: 16px;
    padding: 16px;
    background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
    border-radius: 10px;
    border: 1px solid #bfdbfe;
  }
  
  .desc-title {
    font-size: 13px;
    font-weight: 700;
    color: #1e40af;
    display: block;
    margin-bottom: 8px;
  }
  
  .feature-description ul {
    margin: 0;
    padding-left: 20px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px 24px;
  }
  
  .feature-description li {
    font-size: 12px;
    color: #374151;
  }
  
  @media (max-width: 600px) {
    .viewport-stats {
      gap: 16px;
      flex-wrap: wrap;
    }
    
    .interactive-tips {
      flex-direction: column;
      gap: 8px;
    }
  }
</style>