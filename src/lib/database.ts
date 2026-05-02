export interface PortLoadingPlan {
  id?: string;
  portName: string;
  country: string;
  timestamp: number;
  cargoDetails: CargoItem[];
  ballastPlan: BallastTankState[];
  stabilityReport: StabilitySnapshot;
  notes?: string;
}

export interface CargoItem {
  id: string;
  name: string;
  weight: number;
  position: { x: number; y: number; z: number };
}

export interface BallastTankState {
  id: string;
  name: string;
  level: number;
  capacity: number;
}

export interface StabilitySnapshot {
  gm: number;
  heelAngle: number;
  trimAngle: number;
  displacement: number;
  draft: number;
}

const DB_NAME = 'ShipDockDB';
const DB_VERSION = 1;
const STORE_NAME = 'loadingPlans';

export class PortDatabase {
  private db: IDBDatabase | null = null;
  
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('portName', 'portName', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }
  
  async savePlan(plan: PortLoadingPlan): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }
      
      const planWithId = { ...plan, id: plan.id || crypto.randomUUID() };
      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(planWithId);
      
      request.onsuccess = () => resolve(planWithId.id!);
      request.onerror = () => reject(request.error);
    });
  }
  
  async getAllPlans(): Promise<PortLoadingPlan[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }
      
      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  
  async getPlansByPort(portName: string): Promise<PortLoadingPlan[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }
      
      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('portName');
      const request = index.getAll(portName);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  
  async deletePlan(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }
      
      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
  
  async initSampleData(): Promise<void> {
    const samplePlans: PortLoadingPlan[] = [
      {
        portName: '上海港',
        country: '中国',
        timestamp: Date.now(),
        cargoDetails: [
          { id: 'c1', name: '集装箱', weight: 25000, position: { x: 5, y: 2, z: 0 } },
          { id: 'c2', name: '钢材', weight: 15000, position: { x: -3, y: -1, z: 0 } }
        ],
        ballastPlan: [
          { id: 't1', name: '艏尖舱', level: 250, capacity: 500 },
          { id: 't2', name: '艉尖舱', level: 200, capacity: 450 }
        ],
        stabilityReport: {
          gm: 1.2,
          heelAngle: 0.5,
          trimAngle: 0.2,
          displacement: 55000,
          draft: 8.5
        },
        notes: '标准装载方案'
      },
      {
        portName: '新加坡港',
        country: '新加坡',
        timestamp: Date.now() - 86400000,
        cargoDetails: [
          { id: 'c3', name: '石油产品', weight: 30000, position: { x: 0, y: 0, z: 0 } }
        ],
        ballastPlan: [
          { id: 't1', name: '艏尖舱', level: 300, capacity: 500 },
          { id: 't2', name: '艉尖舱', level: 250, capacity: 450 }
        ],
        stabilityReport: {
          gm: 1.5,
          heelAngle: 0.3,
          trimAngle: 0.1,
          displacement: 60000,
          draft: 9.0
        },
        notes: '重油运输方案'
      },
      {
        portName: '鹿特丹港',
        country: '荷兰',
        timestamp: Date.now() - 172800000,
        cargoDetails: [
          { id: 'c4', name: '化工品', weight: 20000, position: { x: -5, y: 3, z: 0 } }
        ],
        ballastPlan: [
          { id: 't1', name: '艏尖舱', level: 200, capacity: 500 },
          { id: 't2', name: '艉尖舱', level: 300, capacity: 450 }
        ],
        stabilityReport: {
          gm: 1.0,
          heelAngle: 0.8,
          trimAngle: -0.3,
          displacement: 52000,
          draft: 8.2
        },
        notes: '危险品运输方案'
      }
    ];
    
    for (const plan of samplePlans) {
      await this.savePlan(plan);
    }
  }
}