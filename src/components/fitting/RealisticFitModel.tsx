"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { BodyMeasurements, MeasurementUnit, ZoneFitResult } from "@/types/api";
import { FIT_STATUS_META, inToCm } from "@/utils/format";
import { BodyFitModel, type BodyFitModelProps } from "@/components/fitting/BodyFitModel";

type ZoneName = ZoneFitResult["zone"];
type BodyType = "women" | "men";

const ZONE_ORDER: ZoneName[] = ["shoulders", "chest", "waist", "hips"];

const MODEL_URLS: Record<BodyType, string> = {
  women: "/models/fit/woman.glb",
  men: "/models/fit/man.glb",
};

const G = {
  OTHER: 0,
  HEAD: 1,
  NECK: 2,
  TORSO: 3,
  HIPS: 4,
  UPLEG: 5,
  LEG: 6,
  FOOT: 7,
  SHOULDER: 8,
  ARM: 9,
  FOREARM: 10,
  HAND: 11,
} as const;

interface Landmarks {
  kneeY: number;
  upLegY: number;
  crotchY: number;
  hipY: number;
  waistY: number;
  chestY: number;
  armY: number;
  neckY: number;
  armX: number;
  legAxis: { upX: [number, number]; kneeX: [number, number]; z: number };
}

interface BodyRig {
  root: THREE.Group;
  mesh: THREE.SkinnedMesh;
  bones: Record<"hips" | "waist" | "chest" | "armL" | "armR" | "neck", THREE.Bone>;
  base: Float32Array;
  group: Uint8Array;
  landmarks: Landmarks;
  girth: Record<"hips" | "waist" | "chest", { perimeter: number; cx: number; cz: number; halfX: number; halfZ: number }>;
  shoulderWidth: number;
  baseWeight: number;
  minY: number;
  heightWorld: number;
  worldBottom: number;
  worldPerUnit: number;
}

interface StageUpdate {
  zones: ZoneFitResult[];
  activeZone: ZoneName | null;
  measurements: BodyMeasurements;
  unit: MeasurementUnit;
}

function boneGroup(name: string): number {
  const n = name.toLowerCase();
  if (n.includes("forearm")) return G.FOREARM;
  if (n.includes("hand")) return G.HAND;
  if (n.includes("shoulder")) return G.SHOULDER;
  if (n.endsWith("arm")) return G.ARM;
  if (n.includes("upleg")) return G.UPLEG;
  if (n.includes("foot") || n.includes("toe")) return G.FOOT;
  if (n.endsWith("leg")) return G.LEG;
  if (n.includes("spine")) return G.TORSO;
  if (n.includes("hips")) return G.HIPS;
  if (n.includes("neck")) return G.NECK;
  if (n.includes("head")) return G.HEAD;
  return G.OTHER;
}

const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function piecewise(y: number, points: Array<[number, number]>) {
  if (y <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [y1, v1] = points[i];
    if (y <= y1) {
      const [y0, v0] = points[i - 1];
      return lerp(v0, v1, (y - y0) / Math.max(y1 - y0, 1e-6));
    }
  }
  return points[points.length - 1][1];
}

function hullPerimeter(points: Array<[number, number]>) {
  const empty = { perimeter: 0, cx: 0, cz: 0, halfX: 0.1, halfZ: 0.1 };
  if (points.length < 3) return empty;
  const sorted = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Array<[number, number]> = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Array<[number, number]> = [];
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
  let perimeter = 0;
  let cx = 0;
  let cz = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < hull.length; i += 1) {
    const a = hull[i];
    const b = hull[(i + 1) % hull.length];
    perimeter += Math.hypot(b[0] - a[0], b[1] - a[1]);
    cx += a[0];
    cz += a[1];
    minX = Math.min(minX, a[0]);
    maxX = Math.max(maxX, a[0]);
    minZ = Math.min(minZ, a[1]);
    maxZ = Math.max(maxZ, a[1]);
  }
  return {
    perimeter,
    cx: cx / hull.length,
    cz: cz / hull.length,
    halfX: (maxX - minX) / 2,
    halfZ: (maxZ - minZ) / 2,
  };
}

function prepareRig(scene: THREE.Group, bodyType: BodyType): BodyRig {
  let mesh: THREE.SkinnedMesh | null = null;
  scene.traverse((child) => {
    if (!mesh && (child as THREE.SkinnedMesh).isSkinnedMesh) mesh = child as THREE.SkinnedMesh;
  });
  if (!mesh) throw new Error("Fit model has no skinned mesh");
  const body = mesh as THREE.SkinnedMesh;
  body.frustumCulled = false;
  body.castShadow = true;
  body.receiveShadow = true;

  const root = new THREE.Group();
  root.add(scene);
  root.updateMatrixWorld(true);

  const geometry = body.geometry;
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    if (!(attribute as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute) continue;
    const source = attribute as THREE.InterleavedBufferAttribute;
    const ArrayType = source.array.constructor as new (length: number) => THREE.TypedArray;
    const flat = new THREE.BufferAttribute(new ArrayType(source.count * source.itemSize), source.itemSize, source.normalized);
    for (let i = 0; i < source.count; i += 1) {
      for (let k = 0; k < source.itemSize; k += 1) flat.setComponent(i, k, source.getComponent(i, k));
    }
    geometry.setAttribute(name, flat);
  }
  const position = geometry.getAttribute("position") as THREE.BufferAttribute;
  const base = new Float32Array(position.array as ArrayLike<number>);
  const skinIndex = geometry.getAttribute("skinIndex");
  const skinWeight = geometry.getAttribute("skinWeight");
  const bones = body.skeleton.bones;
  const boneGroups = bones.map((bone) => boneGroup(bone.name));

  const count = position.count;
  const group = new Uint8Array(count);
  let minY = Infinity;
  let maxY = -Infinity;
  let minIndex = 0;
  let maxIndex = 0;
  for (let i = 0; i < count; i += 1) {
    let best = 0;
    let bestWeight = -1;
    for (let k = 0; k < 4; k += 1) {
      const w = skinWeight.getComponent(i, k);
      if (w > bestWeight) {
        bestWeight = w;
        best = skinIndex.getComponent(i, k);
      }
    }
    group[i] = boneGroups[best] ?? G.OTHER;
    const y = base[i * 3 + 1];
    if (y < minY) {
      minY = y;
      minIndex = i;
    }
    if (y > maxY) {
      maxY = y;
      maxIndex = i;
    }
  }

  const boneByName = (name: string) => {
    const bone = bones.find((item) => item.name === name);
    if (!bone) throw new Error(`Fit model is missing bone ${name}`);
    return bone;
  };
  const bonePos = (name: string) => {
    const index = bones.findIndex((bone) => bone.name === name);
    if (index < 0) throw new Error(`Fit model is missing bone ${name}`);
    return new THREE.Vector3().setFromMatrixPosition(body.skeleton.boneInverses[index].clone().invert());
  };
  const hips = bonePos("Hips");
  const upL = bonePos("LeftUpLeg");
  const upR = bonePos("RightUpLeg");
  const kneeL = bonePos("LeftLeg");
  const kneeR = bonePos("RightLeg");
  const spineLow = bonePos("Spine02");
  const spineMid = bonePos("Spine01");
  const spineTop = bonePos("Spine");
  const armL = bonePos("LeftArm");
  const armR = bonePos("RightArm");
  const neck = bonePos("neck");

  const upLegY = (upL.y + upR.y) / 2;
  const landmarks: Landmarks = {
    kneeY: (kneeL.y + kneeR.y) / 2,
    upLegY,
    crotchY: upLegY - (hips.y - upLegY) * 0.8,
    hipY: upLegY - (hips.y - upLegY) * 0.25,
    waistY: lerp(hips.y, spineLow.y, 0.9),
    chestY: lerp(spineMid.y, spineTop.y, 0.4),
    armY: (armL.y + armR.y) / 2,
    neckY: neck.y,
    armX: (armL.x - armR.x) / 2,
    legAxis: {
      upX: [upL.x, upR.x],
      kneeX: [kneeL.x, kneeR.x],
      z: (upL.z + upR.z + kneeL.z + kneeR.z) / 4,
    },
  };

  const slice = (y: number, groups: number[], maxAbsX = Infinity) => {
    const points: Array<[number, number]> = [];
    for (let i = 0; i < count; i += 1) {
      const vy = base[i * 3 + 1];
      if (Math.abs(vy - y) > 0.008) continue;
      if (!groups.includes(group[i])) continue;
      const vx = base[i * 3];
      if (Math.abs(vx) > maxAbsX) continue;
      points.push([vx, base[i * 3 + 2]]);
    }
    return hullPerimeter(points);
  };
  const girth = {
    hips: slice(landmarks.hipY, [G.TORSO, G.HIPS, G.UPLEG]),
    waist: slice(landmarks.waistY, [G.TORSO, G.HIPS]),
    chest: slice(landmarks.chestY, [G.TORSO, G.SHOULDER], landmarks.armX),
  };

  const top = body.getVertexPosition(maxIndex, new THREE.Vector3()).applyMatrix4(body.matrixWorld);
  const bottom = body.getVertexPosition(minIndex, new THREE.Vector3()).applyMatrix4(body.matrixWorld);
  root.position.y = -bottom.y;
  root.updateMatrixWorld(true);
  const heightWorld = Math.max(top.y - bottom.y, 0.5);

  return {
    root,
    mesh: body,
    bones: {
      hips: boneByName("Hips"),
      waist: boneByName("Spine02"),
      chest: boneByName("Spine"),
      armL: boneByName("LeftArm"),
      armR: boneByName("RightArm"),
      neck: boneByName("neck"),
    },
    base,
    group,
    landmarks,
    girth,
    shoulderWidth: armL.x - armR.x + 0.02,
    baseWeight: 22 * heightWorld * heightWorld * (bodyType === "men" ? 1.06 : 1),
    minY,
    heightWorld,
    worldBottom: 0,
    worldPerUnit: heightWorld / Math.max(maxY - minY, 1e-3),
  };
}

const rigCache = new Map<string, Promise<BodyRig>>();

function loadRig(url: string, bodyType: BodyType, onProgress: (value: number) => void) {
  const cached = rigCache.get(url);
  if (cached) return cached;
  const promise = new Promise<BodyRig>((resolve, reject) => {
    new GLTFLoader().load(
      url,
      (gltf) => {
        try {
          resolve(prepareRig(gltf.scene, bodyType));
        } catch (error) {
          reject(error);
        }
      },
      (event) => {
        if (event.total) onProgress(event.loaded / event.total);
      },
      reject,
    );
  });
  promise.catch(() => rigCache.delete(url));
  rigCache.set(url, promise);
  return promise;
}

function toCm(value: number, unit: MeasurementUnit) {
  return unit === "in" ? inToCm(value) : value;
}

function zoneOf(zones: ZoneFitResult[], zone: ZoneName) {
  return zones.find((item) => item.zone === zone);
}

class FitStage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.05, 30);
  private controls: OrbitControls;
  private holder = new THREE.Group();
  private rings = new THREE.Group();
  private ringMeshes = new Map<ZoneName, THREE.Mesh<THREE.TorusGeometry, THREE.MeshStandardMaterial>>();
  private rig: BodyRig | null = null;
  private envTexture: THREE.Texture;
  private frame = 0;
  private observer: ResizeObserver;
  private scale = 1;
  private framedHeight = 0;
  private downAt: { x: number; y: number } | null = null;
  private labelKey = "";

  constructor(
    private mount: HTMLDivElement,
    private onSelectZone: (zone: ZoneName) => void,
    private onLabelTops: (tops: Partial<Record<ZoneName, number>>) => void,
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    const canvas = this.renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.touchAction = "none";
    canvas.setAttribute("aria-label", "3D body fit model");
    mount.appendChild(canvas);

    this.scene.background = new THREE.Color("#f5f3ef");
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.envTexture;
    this.scene.environmentIntensity = 0.85;

    const key = new THREE.DirectionalLight("#fffaf2", 2.1);
    key.position.set(1.6, 3.2, 2.4);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -1.2;
    key.shadow.camera.right = 1.2;
    key.shadow.camera.top = 2.4;
    key.shadow.camera.bottom = -0.4;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 8;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight("#e9eef5", 1.1);
    rim.position.set(-2, 2.2, -2.4);
    this.scene.add(rim);
    this.scene.add(new THREE.HemisphereLight("#ffffff", "#d8d0c4", 0.35));

    const shadowFloor = new THREE.Mesh(new THREE.CircleGeometry(1.6, 64), new THREE.ShadowMaterial({ opacity: 0.2 }));
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.receiveShadow = true;
    this.scene.add(shadowFloor);

    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = 128;
    glowCanvas.height = 128;
    const ctx = glowCanvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, "rgba(120,110,96,0.22)");
      gradient.addColorStop(1, "rgba(120,110,96,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 128, 128);
    }
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 1.4),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowCanvas), transparent: true, depthWrite: false }),
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.001;
    this.scene.add(glow);

    this.scene.add(this.holder);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minPolarAngle = 0.15 * Math.PI;
    this.controls.maxPolarAngle = 0.56 * Math.PI;
    this.camera.position.set(0.7, 1.1, 3.6);

    canvas.addEventListener("pointerdown", this.handlePointerDown);
    canvas.addEventListener("pointerup", this.handlePointerUp);

    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(mount);
    this.resize();

    const tick = () => {
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      this.publishLabelTops();
      this.frame = window.requestAnimationFrame(tick);
    };
    tick();
  }

  private resize = () => {
    const width = this.mount.clientWidth || 320;
    const height = this.mount.clientHeight || 520;
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    if (this.framedHeight) this.frameBody(this.framedHeight, false);
  };

  private frameBody(heightWorld: number, resetDirection: boolean) {
    this.framedHeight = heightWorld;
    const target = new THREE.Vector3(0, heightWorld * 0.52, 0);
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * this.camera.aspect);
    const distance = Math.max(
      (heightWorld * 0.58) / Math.tan(vFov / 2),
      (heightWorld * 0.36) / Math.tan(hFov / 2),
    );
    const direction = resetDirection
      ? new THREE.Vector3(0.22, 0.08, 1).normalize()
      : this.camera.position.clone().sub(this.controls.target).normalize();
    this.controls.target.copy(target);
    this.camera.position.copy(target).addScaledVector(direction, distance);
    this.controls.minDistance = distance * 0.4;
    this.controls.maxDistance = distance * 1.5;
    this.controls.update();
  }

  private handlePointerDown = (event: PointerEvent) => {
    this.downAt = { x: event.clientX, y: event.clientY };
  };

  private handlePointerUp = (event: PointerEvent) => {
    const start = this.downAt;
    this.downAt = null;
    if (!start || !this.rig) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 4) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, this.camera);
    const ringHit = raycaster.intersectObjects([...this.ringMeshes.values()], false)[0];
    if (ringHit) {
      this.onSelectZone(ringHit.object.userData.zone as ZoneName);
      return;
    }
    const hit = raycaster.intersectObject(this.holder, true)[0];
    if (!hit) return;
    const L = this.rig.landmarks;
    const rig = this.rig;
    const y = (hit.point.y / this.scale - rig.worldBottom) / rig.worldPerUnit + rig.minY;
    if (y > L.neckY + 0.02 || y < L.kneeY) return;
    const zone: ZoneName =
      y > (L.chestY + L.armY) / 2
        ? "shoulders"
        : y > (L.waistY + L.chestY) / 2
          ? "chest"
          : y > (L.hipY + L.waistY) / 2
            ? "waist"
            : "hips";
    this.onSelectZone(zone);
  };

  private publishLabelTops() {
    const height = this.mount.clientHeight || 520;
    const parts: string[] = [];
    const tops: Partial<Record<ZoneName, number>> = {};
    for (const zone of ZONE_ORDER) {
      const ring = this.ringMeshes.get(zone);
      if (!ring) continue;
      const point = new THREE.Vector3();
      ring.getWorldPosition(point);
      point.project(this.camera);
      const top = ((1 - point.y) / 2) * 100;
      tops[zone] = top;
      parts.push(`${zone}:${top.toFixed(1)}`);
    }
    const key = `${height}:${parts.join("|")}`;
    if (key === this.labelKey || parts.length === 0) return;
    this.labelKey = key;
    this.onLabelTops(tops);
  }

  private clearRings() {
    for (const ring of this.ringMeshes.values()) {
      ring.geometry.dispose();
      ring.material.dispose();
      ring.removeFromParent();
    }
    this.ringMeshes.clear();
    this.rings.removeFromParent();
  }

  setRig(rig: BodyRig) {
    if (this.rig === rig) return;
    this.clearRings();
    this.rings.removeFromParent();
    if (this.rig) this.holder.remove(this.rig.root);
    this.rig = rig;
    this.holder.add(rig.root);
    this.holder.add(this.rings);
    this.framedHeight = 0;

    for (const zone of ZONE_ORDER) {
      const material = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.05 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.005, 8, 48), material);
      ring.rotation.x = Math.PI / 2;
      ring.userData.zone = zone;
      this.rings.add(ring);
      this.ringMeshes.set(zone, ring);
    }
  }

  update(params: StageUpdate) {
    const rig = this.rig;
    if (!rig) return;
    const L = rig.landmarks;
    const m = params.measurements;
    const hipCm = toCm(m.hip, params.unit);
    const waistCm = toCm(m.waist, params.unit);
    const chestCm = toCm(m.chest, params.unit);
    const shoulderCm = toCm(m.shoulder, params.unit);
    const heightCm = toCm(m.height, params.unit);
    const weightKg = params.unit === "in" ? m.weight * 0.45359237 : m.weight;

    const fWeight = clamp(Math.sqrt(Math.max(weightKg, 30) / rig.baseWeight), 0.86, 1.22);
    const weightGirth = 1 + (fWeight - 1) * 0.85;
    const fHip = clamp((hipCm / 100 / rig.girth.hips.perimeter) * weightGirth, 0.75, 1.5);
    const fWaist = clamp((waistCm / 100 / rig.girth.waist.perimeter) * weightGirth, 0.72, 1.55);
    const fChest = clamp((chestCm / 100 / rig.girth.chest.perimeter) * weightGirth, 0.75, 1.5);
    const fShoulder = clamp(shoulderCm / 100 / rig.shoulderWidth, 0.84, 1.2);

    const radial: Array<[number, number]> = [
      [L.kneeY, 1],
      [L.crotchY, 1 + (fHip - 1) * 0.7],
      [L.hipY, fHip],
      [L.waistY, fWaist],
      [L.chestY, fChest],
      [L.armY, 1 + (fChest - 1) * 0.45],
      [L.neckY, 1],
    ];
    const centerZ: Array<[number, number]> = [
      [L.hipY, rig.girth.hips.cz],
      [L.waistY, rig.girth.waist.cz],
      [L.chestY, rig.girth.chest.cz],
    ];
    const centerX = rig.girth.waist.cx;
    const armExtra =
      Math.max(0, fWeight - 1) * 0.12 +
      Math.max(0, fHip - 1) * 0.09 +
      Math.max(0, fWaist - 1) * 0.06 +
      Math.max(0, fChest - 1) * 0.05;

    const position = rig.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
    const out = position.array as Float32Array;
    const base = rig.base;
    for (let i = 0; i < rig.group.length; i += 1) {
      const g = rig.group[i];
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const z = base[i * 3 + 2];
      if (g === G.TORSO || g === G.HIPS || g === G.UPLEG || g === G.LEG || g === G.SHOULDER) {
        const f = piecewise(y, radial);
        let cx = centerX;
        let cz = piecewise(y, centerZ);
        if ((g === G.UPLEG || g === G.LEG || g === G.HIPS) && y < L.crotchY + 0.04) {
          const side = x >= 0 ? 0 : 1;
          const along = clamp((y - L.kneeY) / Math.max(L.upLegY - L.kneeY, 1e-3), 0, 1);
          const legX = lerp(L.legAxis.kneeX[side], L.legAxis.upX[side], along);
          const t = smoothstep(L.crotchY - 0.04, L.crotchY + 0.04, y);
          cx = lerp(legX, cx, t);
          cz = lerp(L.legAxis.z, cz, t);
        }
        const sx = g === G.TORSO || g === G.SHOULDER ? 1 + (fShoulder - 1) * smoothstep(L.chestY, L.armY, y) : 1;
        const fullness = g === G.UPLEG || g === G.LEG ? 1 + (fWeight - 1) * 0.7 * smoothstep(L.kneeY - 0.15, L.crotchY, y) : 1;
        out[i * 3] = cx + (x - cx) * f * sx * fullness;
        out[i * 3 + 1] = y;
        out[i * 3 + 2] = cz + (z - cz) * (1 + (f - 1) * 0.85) * fullness;
      } else if (g === G.ARM || g === G.FOREARM || g === G.HAND) {
        const side = x >= 0 ? 1 : -1;
        const shift = (fShoulder - 1) * L.armX + armExtra * smoothstep(L.armY, L.armY - 0.2, y);
        out[i * 3] = x + side * shift;
        out[i * 3 + 1] = y;
        out[i * 3 + 2] = z;
      } else {
        out[i * 3] = x;
        out[i * 3 + 1] = y;
        out[i * 3 + 2] = z;
      }
    }
    position.needsUpdate = true;

    this.scale = clamp(heightCm / 100 / rig.heightWorld, 0.85, 1.2);
    this.holder.scale.setScalar(this.scale);
    const worldHeight = rig.heightWorld * this.scale;
    if (!this.framedHeight) this.frameBody(worldHeight, true);
    else if (Math.abs(this.framedHeight - worldHeight) > 0.01) this.frameBody(worldHeight, false);

    this.updateRings(params, { fHip, fWaist, fChest, fShoulder });
  }

  private updateRings(
    params: StageUpdate,
    factors: { fHip: number; fWaist: number; fChest: number; fShoulder: number },
  ) {
    const rig = this.rig;
    if (!rig) return;
    rig.root.updateWorldMatrix(true, true);
    const world = new THREE.Vector3();
    const local = new THREE.Vector3();
    const heightOf = (bone: THREE.Bone) => {
      bone.getWorldPosition(world);
      return this.holder.worldToLocal(local.copy(world)).y;
    };
    const place = (zone: ZoneName, y: number, radiusX: number, radiusZ: number) => {
      const ring = this.ringMeshes.get(zone);
      if (!ring) return;
      const status = zoneOf(params.zones, zone)?.status ?? "just_right";
      const color = FIT_STATUS_META[status].color;
      const active = params.activeZone === zone;
      ring.material.color.set(color);
      ring.material.emissive.set(color);
      ring.material.emissiveIntensity = active ? 0.45 : 0.12;
      const tube = active ? 0.008 : 0.005;
      if (Math.abs(ring.geometry.parameters.tube - tube) > 1e-6) {
        ring.geometry.dispose();
        ring.geometry = new THREE.TorusGeometry(1, tube, 8, 48);
      }
      ring.position.set(0, y, 0);
      ring.scale.set(radiusX, radiusZ, 1);
    };

    const pad = 0.028;
    const armY = (heightOf(rig.bones.armL) + heightOf(rig.bones.armR)) / 2;
    const shoulderY = lerp(armY, heightOf(rig.bones.neck), 0.72);
    place("shoulders", shoulderY, rig.landmarks.armX * factors.fShoulder + pad, rig.girth.chest.halfZ * factors.fChest + pad);
    place("chest", heightOf(rig.bones.chest), rig.girth.chest.halfX * factors.fChest + pad, rig.girth.chest.halfZ * factors.fChest + pad);
    place("waist", heightOf(rig.bones.waist), rig.girth.waist.halfX * factors.fWaist + pad, rig.girth.waist.halfZ * factors.fWaist + pad);
    place("hips", heightOf(rig.bones.hips) - 0.02, rig.girth.hips.halfX * factors.fHip + pad + 0.01, rig.girth.hips.halfZ * factors.fHip + pad + 0.01);
  }

  dispose() {
    window.cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    const canvas = this.renderer.domElement;
    canvas.removeEventListener("pointerdown", this.handlePointerDown);
    canvas.removeEventListener("pointerup", this.handlePointerUp);
    this.clearRings();
    if (this.rig) this.holder.remove(this.rig.root);
    this.controls.dispose();
    this.envTexture.dispose();
    this.scene.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.map?.dispose();
      material.dispose();
    });
    this.renderer.dispose();
    canvas.remove();
  }
}

function hasWebGL() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

export function RealisticFitModel(props: BodyFitModelProps) {
  const { zones, gender = "women", activeZone, onSelectZone, measurements, unit, productName, inspectedSize } = props;
  const body: BodyType = gender === "men" ? "men" : "women";
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<FitStage | null>(null);
  const onSelectZoneRef = useRef(onSelectZone);
  const [webgl] = useState(hasWebGL);
  const [loadedBody, setLoadedBody] = useState<BodyType | null>(null);
  const [failedBody, setFailedBody] = useState<BodyType | null>(null);
  const [progress, setProgress] = useState(0);
  const [labelTops, setLabelTops] = useState<Partial<Record<ZoneName, number>>>({});

  useEffect(() => {
    onSelectZoneRef.current = onSelectZone;
  }, [onSelectZone]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !webgl) return;
    const stage = new FitStage(
      mount,
      (zone) => onSelectZoneRef.current(zone),
      (tops) => setLabelTops(tops),
    );
    stageRef.current = stage;
    return () => {
      stage.dispose();
      stageRef.current = null;
    };
  }, [webgl]);

  useEffect(() => {
    if (!webgl) return;
    let cancelled = false;
    loadRig(MODEL_URLS[body], body, (value) => {
      if (!cancelled) setProgress(value);
    })
      .then((rig) => {
        if (cancelled || !stageRef.current) return;
        stageRef.current.setRig(rig);
        setLoadedBody(body);
      })
      .catch(() => {
        if (!cancelled) setFailedBody(body);
      });
    return () => {
      cancelled = true;
    };
  }, [body, webgl]);

  const ready = loadedBody === body;
  const labelSide = (zone: ZoneName) => (zone === "shoulders" || zone === "waist" ? "left" : "right");
  const spacedTops = (() => {
    const tops: Partial<Record<ZoneName, number>> = {};
    for (const side of ["left", "right"] as const) {
      const ordered = ZONE_ORDER.filter((zone) => labelSide(zone) === side)
        .map((zone) => ({ zone, top: labelTops[zone] ?? 40 }))
        .sort((a, b) => a.top - b.top);
      for (let i = 1; i < ordered.length; i += 1) {
        if (ordered[i].top - ordered[i - 1].top < 7) ordered[i].top = ordered[i - 1].top + 7;
      }
      for (const item of ordered) tops[item.zone] = item.top;
    }
    return tops;
  })();

  useEffect(() => {
    if (!ready) return;
    stageRef.current?.update({ zones, activeZone, measurements, unit });
  }, [ready, zones, activeZone, measurements, unit]);

  if (!webgl || failedBody === body) return <BodyFitModel {...props} />;

  return (
    <div className="w-full">
      <div ref={mountRef} className="relative h-[520px] w-full overflow-hidden">
        {ready && (
          <div className="pointer-events-none absolute inset-0 z-[1]">
            {ZONE_ORDER.map((zone) => {
              const result = zones.find((item) => item.zone === zone);
              const meta = FIT_STATUS_META[result?.status ?? "just_right"];
              const side = labelSide(zone);
              return (
                <div
                  key={zone}
                  className={`absolute -translate-y-1/2 bg-[#f5f3ef]/85 px-1 ${
                    side === "left" ? "left-1 text-left" : "right-1 text-right"
                  }`}
                  style={{ top: `${spacedTops[zone] ?? 40}%` }}
                >
                  <p className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.08em] text-[#6b6862]">
                    {result?.label ?? zone}
                  </p>
                  <p className="whitespace-nowrap text-[10px] font-semibold leading-none" style={{ color: meta.color }}>
                    {meta.label}
                  </p>
                </div>
              );
            })}
          </div>
        )}
        {!ready && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#f5f3ef] text-[11px] text-[#6b6862]">
            <span>Loading 3D fit model</span>
            <span className="h-1 w-32 bg-[#e5e2dc]">
              <span className="block h-1 bg-[#111111]" style={{ width: `${Math.round(progress * 100)}%` }} />
            </span>
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 text-[10px] text-[#6b6862]">
        <span>
          {inspectedSize ? `Size ${inspectedSize}` : "Fit model"}
          {productName ? ` · ${productName}` : ""}
        </span>
        <span>Drag to rotate · scroll to zoom</span>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px] text-[#111111]">
        {(
          [
            ["Height", measurements.height, unit === "in" ? "in" : "cm"],
            ["Weight", measurements.weight, unit === "in" ? "lb" : "kg"],
            ["Shoulder", measurements.shoulder, unit === "in" ? "in" : "cm"],
            ["Chest", measurements.chest, unit === "in" ? "in" : "cm"],
            ["Waist", measurements.waist, unit === "in" ? "in" : "cm"],
            ["Hips", measurements.hip, unit === "in" ? "in" : "cm"],
          ] as const
        ).map(([label, value, suffix]) => (
          <div key={label} className="flex items-baseline justify-between border border-[#e5e2dc] bg-white px-2 py-1">
            <span className="uppercase tracking-[0.12em] text-[#6b6862]">{label}</span>
            <span className="font-medium">
              {value} {suffix}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {ZONE_ORDER.map((zone) => {
          const result = zones.find((item) => item.zone === zone);
          const meta = FIT_STATUS_META[result?.status ?? "just_right"];
          const selected = activeZone === zone;
          return (
            <button
              key={zone}
              type="button"
              onClick={() => onSelectZone(zone)}
              className={`flex flex-col items-start gap-0.5 border px-2 py-1.5 text-left ${
                selected ? "border-[#111111] bg-white" : "border-[#e5e2dc] bg-white"
              }`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
                {result?.label ?? zone}
              </span>
              <span className="text-[11px] font-semibold" style={{ color: meta.color }}>
                {meta.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
