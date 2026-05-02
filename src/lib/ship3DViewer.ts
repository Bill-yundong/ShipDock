import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ShipParameters, BallastTank } from './stability';

export class Ship3DViewer {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private shipGroup: THREE.Group;
  private waterGroup: THREE.Group;
  private tankMeshes: Map<string, { mesh: THREE.Mesh; water: THREE.Mesh }> = new Map();
  private controls: OrbitControls;
  private animationId: number | null = null;
  private clock: THREE.Clock;
  
  constructor(container: HTMLElement) {
    this.clock = new THREE.Clock();
    
    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB);
    this.scene.fog = new THREE.Fog(0x87CEEB, 50, 200);
    
    // Camera
    this.camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
    this.camera.position.set(40, 25, 40);
    this.camera.lookAt(0, 0, 0);
    
    // Renderer
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);
    
    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxPolarAngle = Math.PI / 2.1;
    this.controls.minDistance = 20;
    this.controls.maxDistance = 150;
    
    // Lighting
    this.setupLighting();
    
    // Main groups
    this.shipGroup = new THREE.Group();
    this.scene.add(this.shipGroup);
    
    this.waterGroup = new THREE.Group();
    this.scene.add(this.waterGroup);
    
    // Create environment
    this.createOcean();
    this.createSeaBed();
    
    // Start animation
    this.animate();
  }
  
  private setupLighting(): void {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    
    // Directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(50, 60, 40);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -50;
    directionalLight.shadow.camera.right = 50;
    directionalLight.shadow.camera.top = 50;
    directionalLight.shadow.camera.bottom = -50;
    this.scene.add(directionalLight);
    
    // Hemisphere light for better ambient
    const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x1a5e20, 0.4);
    this.scene.add(hemisphereLight);
  }
  
  private createOcean(): void {
    // Water surface with animation
    const waterGeometry = new THREE.PlaneGeometry(400, 400, 80, 80);
    const waterMaterial = new THREE.MeshPhongMaterial({
      color: 0x1e90ff,
      transparent: true,
      opacity: 0.8,
      shininess: 100,
      side: THREE.DoubleSide
    });
    
    const waterMesh = new THREE.Mesh(waterGeometry, waterMaterial);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.y = -4;
    waterMesh.receiveShadow = true;
    waterMesh.name = 'water';
    
    this.waterGroup.add(waterMesh);
    
    // Store original positions for wave animation
    const positions = waterGeometry.attributes.position;
    const originalPositions = new Float32Array(positions.array.length);
    originalPositions.set(positions.array);
    (waterMesh.userData as any).originalPositions = originalPositions;
  }
  
  private createSeaBed(): void {
    // Simple sea bed for context
    const geometry = new THREE.PlaneGeometry(400, 400);
    const material = new THREE.MeshPhongMaterial({
      color: 0x1a472a,
      side: THREE.DoubleSide
    });
    
    const seaBed = new THREE.Mesh(geometry, material);
    seaBed.rotation.x = -Math.PI / 2;
    seaBed.position.y = -25;
    seaBed.receiveShadow = true;
    this.scene.add(seaBed);
  }
  
  createShip(shipParams: ShipParameters): void {
    this.clearShip();
    
    const ship = new THREE.Group();
    
    // Hull (more detailed)
    const hullGeometry = new THREE.BoxGeometry(
      shipParams.length, 
      8, 
      shipParams.breadth
    );
    const hullMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x8B4513,
      shininess: 60
    });
    const hull = new THREE.Mesh(hullGeometry, hullMaterial);
    hull.position.y = -1;
    hull.castShadow = true;
    hull.receiveShadow = true;
    ship.add(hull);
    
    // Bow (pointy front)
    const bowGeometry = new THREE.ConeGeometry(shipParams.breadth / 2, 8, 4);
    const bow = new THREE.Mesh(bowGeometry, hullMaterial);
    bow.rotation.z = -Math.PI / 2;
    bow.position.x = shipParams.length / 2;
    bow.position.y = -1;
    bow.castShadow = true;
    ship.add(bow);
    
    // Stern
    const sternGeometry = new THREE.CylinderGeometry(
      shipParams.breadth / 2.5, 
      shipParams.breadth / 2, 
      8, 
      8
    );
    const stern = new THREE.Mesh(sternGeometry, hullMaterial);
    stern.position.x = -shipParams.length / 2;
    stern.position.y = -1;
    stern.castShadow = true;
    ship.add(stern);
    
    // Superstructure
    const superstructureGeometry = new THREE.BoxGeometry(
      shipParams.length * 0.35, 
      6, 
      shipParams.breadth * 0.7
    );
    const superstructureMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xFFFFFF,
      shininess: 80
    });
    const superstructure = new THREE.Mesh(superstructureGeometry, superstructureMaterial);
    superstructure.position.set(shipParams.length * 0.15, 4, 0);
    superstructure.castShadow = true;
    superstructure.receiveShadow = true;
    ship.add(superstructure);
    
    // Bridge
    const bridgeGeometry = new THREE.BoxGeometry(
      shipParams.length * 0.2, 
      3, 
      shipParams.breadth * 0.5
    );
    const bridgeMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xE0E0E0,
      shininess: 100
    });
    const bridge = new THREE.Mesh(bridgeGeometry, bridgeMaterial);
    bridge.position.set(shipParams.length * 0.2, 8, 0);
    bridge.castShadow = true;
    ship.add(bridge);
    
    // Funnel/Exhaust
    const funnelGeometry = new THREE.CylinderGeometry(1.2, 1.8, 5, 12);
    const funnelMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xDC143C,
      shininess: 30
    });
    const funnel = new THREE.Mesh(funnelGeometry, funnelMaterial);
    funnel.position.set(shipParams.length * 0.25, 10, 0);
    funnel.castShadow = true;
    ship.add(funnel);
    
    // Deck details
    const deckGeometry = new THREE.BoxGeometry(
      shipParams.length * 0.9, 
      0.5, 
      shipParams.breadth * 0.9
    );
    const deckMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x8B7355
    });
    const deck = new THREE.Mesh(deckGeometry, deckMaterial);
    deck.position.set(0, 2.5, 0);
    deck.castShadow = true;
    deck.receiveShadow = true;
    ship.add(deck);
    
    // Waterline indicator
    const waterlineGeometry = new THREE.BoxGeometry(shipParams.length + 4, 0.2, shipParams.breadth + 2);
    const waterlineMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xFF4500,
      emissive: 0xFF4500,
      emissiveIntensity: 0.2
    });
    const waterline = new THREE.Mesh(waterlineGeometry, waterlineMaterial);
    waterline.position.y = -4;
    waterline.material.transparent = true;
    waterline.material.opacity = 0.7;
    ship.add(waterline);
    
    this.shipGroup.add(ship);
  }
  
  createBallastTanks(tanks: BallastTank[]): void {
    tanks.forEach(tank => {
      // Tank structure
      const width = 5;
      const height = 4;
      const depth = 6;
      
      const tankGeometry = new THREE.BoxGeometry(width, height, depth);
      const tankMaterial = new THREE.MeshPhongMaterial({
        color: 0x2F4F4F,
        transparent: true,
        opacity: 0.5,
        wireframe: false
      });
      
      const tankMesh = new THREE.Mesh(tankGeometry, tankMaterial);
      tankMesh.position.set(tank.position.x, tank.position.z, tank.position.y);
      tankMesh.castShadow = true;
      
      // Water inside tank
      const waterGeometry = new THREE.BoxGeometry(width * 0.9, height * 0.9, depth * 0.9);
      const waterMaterial = new THREE.MeshPhongMaterial({
        color: 0x0066CC,
        transparent: true,
        opacity: 0.8
      });
      
      const waterMesh = new THREE.Mesh(waterGeometry, waterMaterial);
      waterMesh.position.copy(tankMesh.position);
      
      this.shipGroup.add(tankMesh);
      this.shipGroup.add(waterMesh);
      
      this.tankMeshes.set(tank.id, { mesh: tankMesh, water: waterMesh });
      
      // Initial update
      this.updateSingleTank(tank);
    });
  }
  
  updateTankLevels(tanks: BallastTank[]): void {
    tanks.forEach(tank => this.updateSingleTank(tank));
  }
  
  private updateSingleTank(tank: BallastTank): void {
    const tankData = this.tankMeshes.get(tank.id);
    if (!tankData) return;
    
    const { mesh, water } = tankData;
    const fillRatio = tank.currentLevel / tank.maxCapacity;
    
    // Update tank appearance
    const tankMaterial = mesh.material as THREE.MeshPhongMaterial;
    if (fillRatio > 0.8) {
      tankMaterial.color.setHex(0xDC143C);
      tankMaterial.emissive?.setHex(0x330000);
    } else if (fillRatio > 0.5) {
      tankMaterial.color.setHex(0xFF8C00);
      tankMaterial.emissive?.setHex(0x221100);
    } else {
      tankMaterial.color.setHex(0x2F4F4F);
      tankMaterial.emissive?.setHex(0x000000);
    }
    tankMaterial.opacity = 0.4 + fillRatio * 0.3;
    
    // Update water inside tank
    const scaleY = Math.max(0.05, fillRatio);
    water.scale.y = scaleY;
    const baseY = tank.position.z - 1.8;
    water.position.y = baseY + (scaleY - 1) * 1.8;
    
    const waterMaterial = water.material as THREE.MeshPhongMaterial;
    waterMaterial.opacity = 0.5 + fillRatio * 0.4;
  }
  
  updateHeelAndTrim(heelAngle: number, trimAngle: number): void {
    this.shipGroup.rotation.z = THREE.MathUtils.lerp(
      this.shipGroup.rotation.z, 
      heelAngle * Math.PI / 180, 
      0.1
    );
    this.shipGroup.rotation.x = THREE.MathUtils.lerp(
      this.shipGroup.rotation.x, 
      trimAngle * Math.PI / 180, 
      0.1
    );
  }
  
  private clearShip(): void {
    while (this.shipGroup.children.length > 0) {
      const child = this.shipGroup.children[0];
      this.shipGroup.remove(child);
      if ((child as THREE.Mesh).geometry) {
        (child as THREE.Mesh).geometry.dispose();
      }
    }
    this.tankMeshes.clear();
  }
  
  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());
    
    const elapsedTime = this.clock.getElapsedTime();
    
    // Animate water waves
    this.waterGroup.children.forEach(child => {
      if (child.name === 'water' && (child as THREE.Mesh).geometry) {
        const mesh = child as THREE.Mesh;
        const geometry = mesh.geometry as THREE.PlaneGeometry;
        const positions = geometry.attributes.position;
        const originalPositions = (mesh.userData as any).originalPositions;
        
        if (originalPositions) {
          for (let i = 0; i < positions.count; i++) {
            const x = originalPositions[i * 3];
            const y = originalPositions[i * 3 + 1];
            const z = originalPositions[i * 3 + 2];
            
            const wave1 = Math.sin(x * 0.05 + elapsedTime * 0.8) * 0.5;
            const wave2 = Math.sin(z * 0.06 + elapsedTime * 1.1) * 0.4;
            const wave3 = Math.sin((x + z) * 0.04 + elapsedTime * 0.6) * 0.3;
            
            positions.setZ(i, y + wave1 + wave2 + wave3);
          }
          positions.needsUpdate = true;
          geometry.computeVertexNormals();
        }
      }
    });
    
    // Update controls
    this.controls.update();
    
    this.renderer.render(this.scene, this.camera);
  }
  
  resize(width: number, height: number): void {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
  
  resetCamera(): void {
    this.camera.position.set(40, 25, 40);
    this.camera.lookAt(0, 0, 0);
    this.controls.reset();
  }
  
  destroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.controls.dispose();
    this.renderer.dispose();
  }
}