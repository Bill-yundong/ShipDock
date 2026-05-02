export interface PortLoadingPlan {
  id?: string;
  portName: string;
  country: string;
  timestamp: number;
  cargoDetails: CargoItem[];
  ballastPlan: BallastTankState[];
  stabilityReport: StabilitySnapshot;
  notes?: string;
  portLocation?: { lat: number; lng: number };
  vesselName?: string;
}

export interface CargoItem {
  id: string;
  name: string;
  weight: number;
  position: { x: number; y: number; z: number };
  type: string;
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
          store.createIndex('country', 'country', { unique: false });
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
  
  async getPlansByCountry(country: string): Promise<PortLoadingPlan[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }
      
      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('country');
      const request = index.getAll(country);
      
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
  
  async getPlanById(id: string): Promise<PortLoadingPlan | null> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }
      
      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);
      
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }
  
  async initSampleData(): Promise<void> {
    const samplePlans: PortLoadingPlan[] = [
      {
        portName: '上海港',
        country: '中国',
        timestamp: Date.now(),
        portLocation: { lat: 31.2304, lng: 121.4737 },
        vesselName: '东方明珠号',
        cargoDetails: [
          { id: 'c1', name: '集装箱 - 电子产品', weight: 25000, position: { x: 5, y: 2, z: 0 }, type: 'container' },
          { id: 'c2', name: '钢材 - 建筑用', weight: 15000, position: { x: -3, y: -1, z: 0 }, type: 'steel' },
          { id: 'c3', name: '化工品 - 桶装', weight: 8000, position: { x: 0, y: 3, z: 0 }, type: 'chemical' }
        ],
        ballastPlan: [
          { id: 't1', name: '艏尖舱 (Fore Peak)', level: 250, capacity: 500 },
          { id: 't2', name: '艉尖舱 (Aft Peak)', level: 200, capacity: 450 },
          { id: 't3', name: '左舷1号舱 (Port 1)', level: 150, capacity: 300 },
          { id: 't4', name: '右舷1号舱 (Stbd 1)', level: 150, capacity: 300 }
        ],
        stabilityReport: {
          gm: 1.2,
          heelAngle: 0.5,
          trimAngle: 0.2,
          displacement: 55000,
          draft: 8.5
        },
        notes: '标准装载方案，适用于好天气'
      },
      {
        portName: '新加坡港',
        country: '新加坡',
        timestamp: Date.now() - 86400000,
        portLocation: { lat: 1.3521, lng: 103.8198 },
        vesselName: '海洋之星号',
        cargoDetails: [
          { id: 'c4', name: '石油产品 - 原油', weight: 30000, position: { x: 0, y: 0, z: -2 }, type: 'oil' }
        ],
        ballastPlan: [
          { id: 't1', name: '艏尖舱 (Fore Peak)', level: 300, capacity: 500 },
          { id: 't2', name: '艉尖舱 (Aft Peak)', level: 250, capacity: 450 },
          { id: 't5', name: '左舷2号舱 (Port 2)', level: 200, capacity: 350 },
          { id: 't6', name: '右舷2号舱 (Stbd 2)', level: 200, capacity: 350 }
        ],
        stabilityReport: {
          gm: 1.5,
          heelAngle: 0.3,
          trimAngle: 0.1,
          displacement: 60000,
          draft: 9.0
        },
        notes: '重油运输方案，注意稳性'
      },
      {
        portName: '鹿特丹港',
        country: '荷兰',
        timestamp: Date.now() - 172800000,
        portLocation: { lat: 51.9225, lng: 4.4792 },
        vesselName: '欧洲快运号',
        cargoDetails: [
          { id: 'c5', name: '化工品 - 液体', weight: 20000, position: { x: -5, y: 3, z: -1 }, type: 'chemical' },
          { id: 'c6', name: '汽车 - 整车', weight: 12000, position: { x: 8, y: 0, z: 0 }, type: 'vehicle' }
        ],
        ballastPlan: [
          { id: 't1', name: '艏尖舱 (Fore Peak)', level: 200, capacity: 500 },
          { id: 't2', name: '艉尖舱 (Aft Peak)', level: 300, capacity: 450 },
          { id: 't7', name: '双层底左舱 (DB Port)', level: 300, capacity: 400 },
          { id: 't8', name: '双层底右舱 (DB Stbd)', level: 300, capacity: 400 }
        ],
        stabilityReport: {
          gm: 1.0,
          heelAngle: 0.8,
          trimAngle: -0.3,
          displacement: 52000,
          draft: 8.2
        },
        notes: '危险品运输方案，需特别注意'
      },
      {
        portName: '洛杉矶港',
        country: '美国',
        timestamp: Date.now() - 259200000,
        portLocation: { lat: 33.7537, lng: -118.2817 },
        vesselName: '太平洋先锋号',
        cargoDetails: [
          { id: 'c7', name: '集装箱 - 家具', weight: 18000, position: { x: -8, y: 4, z: 0 }, type: 'container' },
          { id: 'c8', name: '粮食 - 散装', weight: 22000, position: { x: 2, y: -3, z: -1 }, type: 'grain' }
        ],
        ballastPlan: [
          { id: 't1', name: '艏尖舱 (Fore Peak)', level: 180, capacity: 500 },
          { id: 't2', name: '艉尖舱 (Aft Peak)', level: 220, capacity: 450 },
          { id: 't3', name: '左舷1号舱 (Port 1)', level: 180, capacity: 300 },
          { id: 't4', name: '右舷1号舱 (Stbd 1)', level: 170, capacity: 300 }
        ],
        stabilityReport: {
          gm: 1.3,
          heelAngle: 0.2,
          trimAngle: 0.4,
          displacement: 58000,
          draft: 8.8
        },
        notes: '美国航线标准方案'
      },
      {
        portName: '横滨港',
        country: '日本',
        timestamp: Date.now() - 345600000,
        portLocation: { lat: 35.4437, lng: 139.6380 },
        vesselName: '樱花轮',
        cargoDetails: [
          { id: 'c9', name: '汽车 - 全新', weight: 35000, position: { x: 0, y: 0, z: 0 }, type: 'vehicle' },
          { id: 'c10', name: '电子产品 - 精密', weight: 5000, position: { x: 10, y: 2, z: 1 }, type: 'container' }
        ],
        ballastPlan: [
          { id: 't1', name: '艏尖舱 (Fore Peak)', level: 350, capacity: 500 },
          { id: 't2', name: '艉尖舱 (Aft Peak)', level: 150, capacity: 450 },
          { id: 't7', name: '双层底左舱 (DB Port)', level: 350, capacity: 400 },
          { id: 't8', name: '双层底右舱 (DB Stbd)', level: 350, capacity: 400 }
        ],
        stabilityReport: {
          gm: 1.8,
          heelAngle: 0.1,
          trimAngle: 0.6,
          displacement: 65000,
          draft: 9.5
        },
        notes: '日本出口汽车专用方案'
      },
      {
        portName: '迪拜港',
        country: '阿联酋',
        timestamp: Date.now() - 432000000,
        portLocation: { lat: 25.2048, lng: 55.2708 },
        vesselName: '沙漠玫瑰号',
        cargoDetails: [
          { id: 'c11', name: '石油产品 - 成品油', weight: 40000, position: { x: -5, y: 0, z: -2 }, type: 'oil' }
        ],
        ballastPlan: [
          { id: 't1', name: '艏尖舱 (Fore Peak)', level: 100, capacity: 500 },
          { id: 't2', name: '艉尖舱 (Aft Peak)', level: 350, capacity: 450 },
          { id: 't5', name: '左舷2号舱 (Port 2)', level: 120, capacity: 350 },
          { id: 't6', name: '右舷2号舱 (Stbd 2)', level: 130, capacity: 350 }
        ],
        stabilityReport: {
          gm: 0.9,
          heelAngle: 1.0,
          trimAngle: -0.5,
          displacement: 48000,
          draft: 7.8
        },
        notes: '中东航线方案，注意高温'
      }
    ];
    
    for (const plan of samplePlans) {
      await this.savePlan(plan);
    }
  }
  
  async clearAll(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }
      
      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}