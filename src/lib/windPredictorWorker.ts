import type { HeelRiskPrediction, WindLoadParams } from './windLoad';

export class WindPredictorWorker {
  private worker: Worker | null = null;
  
  constructor() {
    this.init();
  }
  
  private init() {
    this.worker = new Worker(new URL('./windPredictor.worker.ts', import.meta.url), { type: 'module' });
  }
  
  predict(params: WindLoadParams): Promise<HeelRiskPrediction> {
    return new Promise((resolve, reject) => {
      if (!this.worker) {
        reject(new Error('Worker not initialized'));
        return;
      }
      
      const handleMessage = (e: MessageEvent) => {
        if (e.data.type === 'result') {
          this.worker?.removeEventListener('message', handleMessage);
          resolve(e.data.data);
        }
      };
      
      this.worker.addEventListener('message', handleMessage);
      this.worker.postMessage({ type: 'predict', params });
    });
  }
  
  terminate() {
    this.worker?.terminate();
    this.worker = null;
  }
}