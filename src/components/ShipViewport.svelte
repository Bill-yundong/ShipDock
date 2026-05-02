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
  let isBrowser = typeof window !== 'undefined';
  
  onMount(() => {
    if (!isBrowser || !container) return;
    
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
      
      return () => resizeObserver.disconnect();
    } catch (error) {
      console.error('Error initializing 3D viewer:', error);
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
</script>

<div class="viewport-container">
  <div class="viewport-title">船体浮态 3D 视图</div>
  <div bind:this={container} class="viewport" />
</div>

<style>
  .viewport-container {
    background: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  }
  
  .viewport-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin-bottom: 15px;
  }
  
  .viewport {
    width: 100%;
    height: 400px;
    border-radius: 6px;
    overflow: hidden;
    background: #87CEEB;
  }
</style>