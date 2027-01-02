import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import type { Dataset, TerrainGrid, SceneSettings, Inspection, Landmark } from '../domain';
import { project, unproject } from '../geography/coordinates';
import { drapeSegment, gridPosition, sampleTerrain } from '../geography/terrain';
import type { CameraAngle } from '../timeline/cameraAngles';
import { createCameraTimeline } from '../timeline/cameraTimeline';
import { createRouteTimeline } from '../timeline/routeTimeline';

export class TerrainScene {
  private renderer: THREE.WebGLRenderer;
  private labelRenderer = new CSS2DRenderer();
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(42, 1, 10, 65000);
  private controls: OrbitControls;
  private mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  private route: Line2;
  private routeMaterial: LineMaterial;
  private routeTip: Line2;
  private traveler: THREE.Mesh;
  private filmTime: number | null = null;
  private manualCamera = false;
  private followTarget = new THREE.Vector3();
  private cameraAngles: readonly CameraAngle[] = [];
  private evaluateRoute: ReturnType<typeof createRouteTimeline>;
  private labelsDirty = true;
  private evaluateCamera: ReturnType<typeof createCameraTimeline>;
  private markers = new THREE.Group();
  private labels: { object: CSS2DObject; landmark: Landmark }[] = [];
  private texture: THREE.Texture | null = null;
  private selection: THREE.Mesh;
  private selected: Inspection | null = null;
  private observer: ResizeObserver;
  private settings: SceneSettings;
  private alive = true;
  private exportMode = false;
  private frame = 0;
  private raycaster = new THREE.Raycaster();
  private pointerStart = { x: 0, y: 0 };
  private baseElevation = 1000;
  private onInspection: (value: Inspection) => void;
  private onReady: () => void;
  private onError: (message: string) => void;
  private host: HTMLElement;
  private grid: TerrainGrid;
  private data: Dataset;

  constructor(host: HTMLElement, grid: TerrainGrid, data: Dataset, settings: SceneSettings,
    onInspection: (value: Inspection) => void, onReady: () => void, onError: (message: string) => void, private onInteraction: () => void, private onManualCameraChange: (manual: boolean) => void) {
    this.host = host; this.grid = grid; this.data = data; this.settings = settings;
    this.evaluateRoute = createRouteTimeline(data.route.points);
    this.evaluateCamera = createCameraTimeline(data.route.points, grid);
    this.onInspection = onInspection; this.onReady = onReady; this.onError = onError;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setClearColor('#e4e6dc');
    this.renderer.domElement.setAttribute('aria-label', 'Interactive 3D terrain of Half Dome. Drag to orbit, scroll to zoom. Use view buttons or landmark buttons for keyboard navigation.');
    this.renderer.domElement.setAttribute('role', 'img');
    this.renderer.domElement.dataset.testid = 'terrain-canvas';
    host.appendChild(this.renderer.domElement);
    this.labelRenderer.domElement.className = 'terrain-label-layer';
    host.appendChild(this.labelRenderer.domElement);
    this.scene.fog = new THREE.Fog('#e4e6dc', 17000, 36000);
    this.scene.add(new THREE.HemisphereLight('#fff8e8', '#8eaa96', 2.4));
    const sun = new THREE.DirectionalLight('#fff6de', 2.1);
    sun.position.set(-6000, 10000, 4000);
    this.scene.add(sun);
    this.mesh = new THREE.Mesh(this.makeTerrain(), new THREE.MeshStandardMaterial({ color: '#ddd9bd', roughness: 1, metalness: 0, vertexColors: true }));
    this.mesh.name = 'USGS 3DEP terrain';
    this.scene.add(this.mesh);
    this.addSkirt();
    this.routeMaterial = new LineMaterial({ color: '#f3a356', linewidth: 3.4, depthTest: true, depthWrite: false });
    this.route = new Line2(new LineGeometry(), this.routeMaterial);
    this.route.renderOrder = 3;
    this.routeTip = new Line2(new LineGeometry().setPositions([0, 0, 0, 0, 0, 0]), this.routeMaterial);
    this.routeTip.renderOrder = 3;
    this.routeTip.visible = false;
    this.traveler = new THREE.Mesh(new THREE.SphereGeometry(32, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff7da' }));
    this.traveler.visible = false;
    this.scene.add(this.route, this.routeTip, this.traveler, this.markers);
    this.selection = new THREE.Mesh(new THREE.SphereGeometry(18, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    this.selection.visible = false;
    this.scene.add(this.selection);
    for (const landmark of data.landmarks) {
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'map-label'; el.textContent = landmark.shortName;
      el.setAttribute('aria-label', `Inspect ${landmark.name}`);
      el.addEventListener('click', () => this.focusLandmark(landmark.id));
      const label = new CSS2DObject(el);
      this.labels.push({ object: label, landmark }); this.scene.add(label);
    }
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = false;
    this.controls.minDistance = 450;
    this.controls.maxDistance = 23000;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.07;
    this.controls.screenSpacePanning = false;
    this.controls.zoomSpeed = 0.85;
    this.controls.addEventListener('change', this.cameraChanged);
    this.controls.addEventListener('start', this.beginManualCamera);
    this.renderer.domElement.addEventListener('pointerdown', this.pointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.pointerUp);
    this.renderer.domElement.addEventListener('webglcontextlost', this.contextLost);
    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(host);
    this.update(settings);
    this.setView('overview');
    this.resize();
    new THREE.TextureLoader().load('/demo/half-dome/' + data.terrain.imageryFile, texture => {
      if (!this.alive) { texture.dispose(); return; }
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      this.texture = texture;
      this.update(this.settings);
      this.onReady();
    }, undefined, () => this.alive && this.onError('Aerial imagery could not load. Reload the local page or check the terrain package.'));
  }

  private position(east: number, north: number, elevation: number, lift = 0): THREE.Vector3 {
    return new THREE.Vector3(east - this.grid.meta.origin[0], (elevation - this.baseElevation) * this.settings.exaggeration + lift, -(north - this.grid.meta.origin[1]));
  }

  private makeTerrain(): THREE.BufferGeometry {
    const { width, height, bounds, minElevation, maxElevation } = this.grid.meta;
    const vertices = new Float32Array(width * height * 3);
    const uv = new Float32Array(width * height * 2);
    const colors = new Float32Array(width * height * 3);
    const low = new THREE.Color('#6d8c74'), high = new THREE.Color('#e5dcc0'), color = new THREE.Color();
    for (let row = 0; row < height; row++) for (let col = 0; col < width; col++) {
      const index = row * width + col;
      const [east, north] = gridPosition(this.grid, col, row);
      const h = this.grid.elevations[index];
      this.position(east, north, h).toArray(vertices, index * 3);
      uv[index * 2] = (east - bounds[0]) / (bounds[2] - bounds[0]);
      uv[index * 2 + 1] = (north - bounds[1]) / (bounds[3] - bounds[1]);
      color.copy(low).lerp(high, (h - minElevation) / (maxElevation - minElevation));
      color.toArray(colors, index * 3);
    }
    const indices = new Uint32Array((width - 1) * (height - 1) * 6);
    let i = 0;
    for (let row = 0; row < height - 1; row++) for (let col = 0; col < width - 1; col++) {
      const a = row * width + col, b = a + 1, c = a + width, d = c + 1;
      indices.set([a, c, b, b, c, d], i); i += 6;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    geometry.computeVertexNormals();
    return geometry;
  }

  private addSkirt() {
    const { width, height } = this.grid.meta;
    const edge: [number, number][] = [];
    for (let c = 0; c < width; c++) edge.push([c, 0]);
    for (let r = 1; r < height; r++) edge.push([width - 1, r]);
    for (let c = width - 2; c >= 0; c--) edge.push([c, height - 1]);
    for (let r = height - 2; r >= 0; r--) edge.push([0, r]);
    const positions: number[] = [];
    for (let i = 1; i < edge.length; i++) {
      const [ac, ar] = edge[i - 1], [bc, br] = edge[i];
      const a = this.position(...gridPosition(this.grid, ac, ar), this.grid.elevations[ar * width + ac]);
      const b = this.position(...gridPosition(this.grid, bc, br), this.grid.elevations[br * width + bc]);
      const bottomA = a.clone().setY(-100), bottomB = b.clone().setY(-100);
      for (const p of [a, bottomA, b, b, bottomA, bottomB]) positions.push(...p.toArray());
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    const old = this.scene.getObjectByName('terrain-edge');
    if (old instanceof THREE.Mesh) { old.geometry.dispose(); old.material.dispose(); this.scene.remove(old); }
    const skirt = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: '#b8baa5', roughness: 1, side: THREE.DoubleSide }));
    skirt.name = 'terrain-edge'; this.scene.add(skirt);
  }

  update(settings: SceneSettings) {
    this.labelsDirty = true;
    const changeHeight = this.settings.exaggeration !== settings.exaggeration;
    this.settings = settings;
    if (changeHeight) {
      const pos = this.mesh.geometry.getAttribute('position');
      for (let i = 0; i < pos.count; i++) pos.setY(i, (this.grid.elevations[i] - this.baseElevation) * settings.exaggeration);
      pos.needsUpdate = true;
      this.mesh.geometry.computeVertexNormals();
      this.mesh.geometry.computeBoundingSphere();
      this.mesh.geometry.computeBoundingBox();
      this.addSkirt();
    }
    const imagery = settings.mode === 'imagery' && this.texture !== null;
    const mat = this.mesh.material;
    mat.map = imagery ? this.texture : null;
    mat.vertexColors = !imagery;
    mat.color.set(imagery ? '#ffffff' : '#ffffff');
    mat.wireframe = settings.mode === 'mesh';
    mat.needsUpdate = true;
    this.route.visible = settings.routeVisible;
    const positions: number[] = [];
    for (const p of this.data.route.points) positions.push(...this.position(...p.projected, p.elevation, settings.routeOffset).toArray());
    this.route.geometry.dispose();
    this.route.geometry = new LineGeometry().setPositions(positions);
    this.route.computeLineDistances();
    for (const { object, landmark } of this.labels) {
      object.position.copy(this.position(...project(landmark.coordinates), landmark.elevation, 75));
      object.visible = settings.labelsVisible;
    }
    for (const child of [...this.markers.children]) {
      const m = child as THREE.Mesh; m.geometry.dispose(); (m.material as THREE.Material).dispose(); this.markers.remove(child);
    }
    for (const landmark of this.data.landmarks) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(19, 12, 8), new THREE.MeshBasicMaterial({ color: landmark.id === 'summit' ? '#f3a356' : '#fff8e8' }));
      dot.position.copy(this.position(...project(landmark.coordinates), landmark.elevation, 24));
      this.markers.add(dot);
    }
    this.markers.visible = settings.labelsVisible;
    if (this.selected) this.selection.position.copy(this.position(...project(this.selected.coordinates), this.selected.elevation, 16));
    this.setFilmTime(this.filmTime, changeHeight);
  }

  /** Reuse the full route buffer; only the final, partial segment changes each frame. */
  setFilmTime(time: number | null, moveCamera = true) {
    const previousTime = this.filmTime;
    this.filmTime = time;
    const frame = time === null ? null : this.evaluateRoute(time);
    this.route.geometry.instanceCount = frame ? frame.lowerIndex : this.data.route.points.length - 1;
    this.route.visible = this.settings.routeVisible && (!frame || frame.lowerIndex > 0);
    this.routeTip.visible = this.settings.routeVisible && frame !== null && frame.fraction > 0;
    this.traveler.visible = this.settings.routeVisible && frame !== null;
    if (frame) {
      const previous = this.data.route.points[frame.lowerIndex];
      const start = this.position(...previous.projected, previous.elevation, this.settings.routeOffset);
      const end = this.position(...frame.projected, frame.elevation, this.settings.routeOffset);
      this.routeTip.geometry.setPositions([...start.toArray(), ...end.toArray()]);
      this.traveler.position.copy(end).add(new THREE.Vector3(0, 32, 0));
      if (moveCamera) {
        const pose = this.evaluateCamera(frame.time, this.settings.exaggeration, this.cameraAngles);
        const target = new THREE.Vector3(...pose.target);
        if (this.manualCamera) {
          // Carry the user's camera and pan offset with the moving tracking target.
          // OrbitControls owns orientation/zoom; the film clock keeps advancing.
          const movement = target.clone().sub(this.followTarget);
          this.camera.position.add(movement);
          this.controls.target.add(movement);
        } else {
          this.camera.position.fromArray(pose.position);
          this.controls.target.copy(target);
        }
        this.followTarget.copy(target);
        this.controls.update();
      }
    }
    const canvas = this.renderer.domElement;
    canvas.dataset.filmTime = frame ? frame.time.toFixed(3) : 'inspection';
    canvas.dataset.routeProgress = frame ? String(frame.progress) : '1';
    canvas.dataset.markerDistance = frame ? String(frame.distance) : '';
    canvas.dataset.visibleRouteSegments = String(this.route.visible ? this.route.geometry.instanceCount : 0);
    if (time === null && previousTime !== null) this.setView('overview');
    this.requestRender();
  }

  setCameraAngles(angles: readonly CameraAngle[]) {
    this.cameraAngles = angles;
    this.setManualCamera(false);
    if (this.filmTime !== null) this.setFilmTime(this.filmTime);
  }

  captureCameraAngle(): CameraAngle | null {
    if (this.filmTime === null) return null;
    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.y /= this.settings.exaggeration;
    return {
      time: Math.round(Math.max(5, Math.min(25, this.filmTime)) * 10) / 10,
      yaw: Math.atan2(offset.x, offset.z),
      pitch: Math.max(0.07, Math.min(Math.PI / 2, Math.atan2(offset.y, Math.hypot(offset.x, offset.z)))),
      distance: Math.max(450, Math.min(23000, offset.length())),
    };
  }

  private setManualCamera(manual: boolean) {
    if (manual === this.manualCamera) return;
    this.manualCamera = manual;
    this.onManualCameraChange(manual);
  }

  private beginManualCamera = () => {
    if (this.filmTime !== null) this.setManualCamera(true);
  };

  resumeCameraPath() {
    this.setManualCamera(false);
    if (this.filmTime !== null) this.setFilmTime(this.filmTime);
  }

  private cameraChanged = () => { this.labelsDirty = true; this.requestRender(); };

  setView(view: 'overview' | 'top' | 'summit') {
    this.onInteraction();
    this.setManualCamera(false);
    if (view === 'summit') { this.focusLandmark('summit'); return; }
    const target = new THREE.Vector3(0, 900 * this.settings.exaggeration, 150);
    this.controls.target.copy(target);
    if (view === 'top') this.camera.position.copy(target).add(new THREE.Vector3(0, 13500, 1));
    else this.camera.position.copy(target).add(new THREE.Vector3(-7300, 6500, 9800));
    this.controls.update(); this.requestRender();
  }

  focusLandmark(id: string) {
    this.onInteraction();
    this.setManualCamera(false);
    const landmark = this.data.landmarks.find(l => l.id === id);
    if (!landmark) return;
    this.inspect(landmark.coordinates, landmark.elevation);
    const target = this.position(...project(landmark.coordinates), landmark.elevation);
    this.controls.target.copy(target);
    this.camera.position.copy(target).add(new THREE.Vector3(-2300, 2100, 2700));
    this.controls.update(); this.requestRender();
  }

  selectRoutePoint(index: number) {
    const point = this.data.route.points[index];
    if (point) this.inspect(point.coordinates, point.elevation);
  }

  private inspect(coordinates: [number, number], elevation: number) {
    this.selected = { coordinates, elevation };
    this.selection.position.copy(this.position(...project(coordinates), elevation, 16));
    this.selection.visible = true; this.onInspection(this.selected); this.requestRender();
  }
  private pointerDown = (event: PointerEvent) => { this.pointerStart = { x: event.clientX, y: event.clientY }; };
  private pointerUp = (event: PointerEvent) => {
    if (event.button !== 0 || Math.hypot(event.clientX - this.pointerStart.x, event.clientY - this.pointerStart.y) > 4) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.raycaster.setFromCamera(new THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1), this.camera);
    const hit = this.raycaster.intersectObject(this.mesh, false)[0];
    if (!hit) return;
    const point: [number, number] = [hit.point.x + this.grid.meta.origin[0], this.grid.meta.origin[1] - hit.point.z];
    const height = sampleTerrain(this.grid, point);
    if (height !== null) this.inspect(unproject(point), height);
  };
  private contextLost = (event: Event) => { event.preventDefault(); this.onError('The graphics context was interrupted. Reload to restore the terrain.'); };
  private resize = () => {
    const { width, height } = this.host.getBoundingClientRect();
    if (!width || !height || !this.alive) return;
    this.camera.aspect = width / height; this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height); this.labelRenderer.setSize(width, height);
    this.routeMaterial.resolution.set(width, height);
    this.labelsDirty = true;
    this.requestRender();
  };
  private requestRender = () => {
    if (!this.alive || this.frame || this.exportMode) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.renderer.render(this.scene, this.camera);
      // Hide far-side labels behind terrain. They remain reachable in the sidebar.
      if (this.labelsDirty) for (const { object } of this.labels) {
        if (!this.settings.labelsVisible) continue;
        // Traverse crossed heightfield triangles instead of raycasting the entire mesh.
        const from = this.camera.position, to = object.position;
        const start: [number, number] = [from.x + this.grid.meta.origin[0], this.grid.meta.origin[1] - from.z];
        const end: [number, number] = [to.x + this.grid.meta.origin[0], this.grid.meta.origin[1] - to.z];
        const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
        object.visible = !drapeSegment(this.grid, start, end).some(point => {
          const t = length ? Math.hypot(point[0] - start[0], point[1] - start[1]) / length : 0;
          const height = sampleTerrain(this.grid, point);
          return height !== null && (height - this.baseElevation) * this.settings.exaggeration > from.y + (to.y - from.y) * t + 2;
        });
      }
      this.labelsDirty = false;
      this.labelRenderer.render(this.scene, this.camera);
      this.renderListeners.forEach(listener => listener());
      this.renderer.domElement.dataset.rendered = 'true';
      this.renderer.domElement.dataset.cameraMode = this.manualCamera ? 'manual' : 'automatic';
      this.renderer.domElement.dataset.cameraOffset = this.camera.position.clone().sub(this.controls.target).toArray().join(',');
      this.renderer.domElement.dataset.cameraPosition = this.camera.position.toArray().join(',');
      this.renderer.domElement.dataset.cameraDistance = String(this.camera.position.distanceTo(this.controls.target));
      this.renderer.domElement.dataset.triangles = String(this.renderer.info.render.triangles);
      this.host.style.setProperty('--compass-angle', `${Math.atan2(this.camera.position.x - this.controls.target.x, this.camera.position.z - this.controls.target.z)}rad`);
    });
  };

  private renderListeners = new Set<() => void>();
  subscribeRender(listener: () => void) {
    this.renderListeners.add(listener);
    return () => { this.renderListeners.delete(listener); };
  }

  projectTrailPoint(point: { projected: [number, number]; elevation: number }) {
    const position = this.position(...point.projected, point.elevation, this.settings.routeOffset + 8);
    const projected = position.project(this.camera);
    const size = this.renderer.getSize(new THREE.Vector2());
    return { x: (projected.x + 1) * size.x / 2, y: (1 - projected.y) * size.y / 2,
      visible: projected.z >= -1 && projected.z <= 1 && Math.abs(projected.x) < .98 && Math.abs(projected.y) < .98 };
  }

  /** Render synchronously into an isolated export scene; no preview clock or DOM labels. */
  renderFilmFrame(time: number, width: number, height: number): HTMLCanvasElement {
    if (!this.alive || this.renderer.getContext().isContextLost()) throw new Error('The graphics context was interrupted. Reload and retry the export.');
    if (!this.exportMode) {
      this.exportMode = true;
      this.observer.disconnect();
      cancelAnimationFrame(this.frame); this.frame = 0;
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(width, height);
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.routeMaterial.resolution.set(width, height);
      this.routeMaterial.linewidth = 5;
      this.traveler.scale.setScalar(.65);
    }
    this.manualCamera = false;
    this.setFilmTime(time);
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement;
  }

  dispose() {
    this.alive = false; this.renderListeners.clear(); cancelAnimationFrame(this.frame);
    this.observer.disconnect(); this.controls.dispose();
    this.renderer.domElement.removeEventListener('pointerdown', this.pointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.pointerUp);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.contextLost);
    this.scene.traverse(object => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) material.dispose();
      }
    });
    this.route.geometry.dispose(); this.routeMaterial.dispose(); this.texture?.dispose();
    this.renderer.dispose(); this.renderer.forceContextLoss();
    this.renderer.domElement.remove(); this.labelRenderer.domElement.remove();
    this.labels.forEach(({ object }) => object.element.remove());
  }
}
