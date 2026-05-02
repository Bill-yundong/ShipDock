import * as THREE from 'three';
import type { ShipParameters, BallastTank } from './stability';

export class Ship3DViewer {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private shipGroup: THREE.Group;
  private waterSurface: THREE.Mesh;
  private tankVisuals: Map<string, THREE.Mesh> = new Map();
  private animationId: number | null = null;
  
  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB);
    
    this.camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
    this.camera.position.set(30, 15, 30);
    this.camera.lookAt(0, 0, 0);
    
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(this.renderer.domElement);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(20, 30, 20);
    this.scene.add(directionalLight);
    
    this.shipGroup = new THREE.Group();
    this.scene.add(this.shipGroup);
    
    this.waterSurface = this.createWaterSurface();
    this.scene.add(this.waterSurface);
    
    const gridHelper = new THREE.GridHelper(100, 20, 0x444444, 0x222222);
    this.scene.add(gridHelper);
    
    this.animate();
  }
  
  private createWaterSurface(): THREE.Mesh {
    const geometry = new THREE.PlaneGeometry(100, 100);
    const material = new THREE.MeshPhongMaterial({
      color: 0x1E90FF,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -3;
    return mesh;
  }
  
  createShip(shipParams: ShipParameters): void {
    this.clearShip();
    
    const hullGeometry = new THREE.BoxGeometry(shipParams.length, 6, shipParams.breadth);
    const hullMaterial = new THREE.MeshPhongMaterial({ color: 0x8B4513 });
    const hull = new THREE.Mesh(hullGeometry, hullMaterial);
    hull.position.y = 0;
    this.shipGroup.add(hull);
    
    const superstructureGeometry = new THREE.BoxGeometry(shipParams.length * 0.4, 4, shipParams.breadth * 0.6);
    const superstructureMaterial = new THREE.MeshPhongMaterial({ color: 0xFFFFFF });
    const superstructure = new THREE.Mesh(superstructureGeometry, superstructureMaterial);
    superstructure.position.set(shipParams.length * 0.1, 5, 0);
    this.shipGroup.add(superstructure);
    
    const funnelsGeometry = new THREE.CylinderGeometry(1, 1.5, 4, 8);
    const funnelsMaterial = new THREE.MeshPhongMaterial({ color: 0xFF0000 });
    const funnel = new THREE.Mesh(funnelsGeometry, funnelsMaterial);
    funnel.position.set(shipParams.length * 0.2, 8, 0);
    this.shipGroup.add(funnel);
  }
  
  createBallastTanks(tanks: BallastTank[]): void {
    tanks.forEach(tank => {
      const width = 3;
      const height = 2;
      const depth = 4;
      
      const geometry = new THREE.BoxGeometry(width, height, depth);
      const material = new THREE.MeshPhongMaterial({
        color: 0x006400,
        transparent: true,
        opacity: 0.6
      });
      
      const tankMesh = new THREE.Mesh(geometry, material);
      tankMesh.position.set(tank.position.x, tank.position.z + 1, tank.position.y);
      
      this.shipGroup.add(tankMesh);
      this.tankVisuals.set(tank.id, tankMesh);
    });
  }
  
  updateTankLevels(tanks: BallastTank[]): void {
    tanks.forEach(tank => {
      const mesh = this.tankVisuals.get(tank.id);
      if (mesh) {
        const fillRatio = tank.currentLevel / tank.maxCapacity;
        (mesh.material as THREE.MeshPhongMaterial).opacity = 0.3 + fillRatio * 0.5;
        (mesh.material as THREE.MeshPhongMaterial).color.setHex(fillRatio > 0.7 ? 0xFF6347 : 0x006400);
      }
    });
  }
  
  updateHeelAndTrim(heelAngle: number, trimAngle: number): void {
    this.shipGroup.rotation.z = heelAngle * Math.PI / 180;
    this.shipGroup.rotation.x = trimAngle * Math.PI / 180;
  }
  
  private clearShip(): void {
    while (this.shipGroup.children.length > 0) {
      const child = this.shipGroup.children[0];
      this.shipGroup.remove(child);
    }
    this.tankVisuals.clear();
  }
  
  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());
    
    const time = Date.now() * 0.001;
    this.waterSurface.position.y = -3 + Math.sin(time) * 0.2;
    
    this.renderer.render(this.scene, this.camera);
  }
  
  resize(width: number, height: number): void {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
  
  destroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.renderer.dispose();
  }
}