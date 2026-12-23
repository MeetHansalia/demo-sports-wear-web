"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type {
  BodyMeasurements,
  FitZoneStatus,
  GarmentMeasurementRow,
  MeasurementUnit,
  ZoneFitResult,
} from "@/types/api";
import { FIT_STATUS_META, inToCm } from "@/utils/format";
import { BodyFitIllustration } from "@/components/fitting/BodyFitIllustration";

export interface BodyFitModelProps {
  zones: ZoneFitResult[];
  gender?: "women" | "men" | "unisex" | "accessories";
  activeZone: ZoneFitResult["zone"] | null;
  onSelectZone: (zone: ZoneFitResult["zone"]) => void;
  measurements: BodyMeasurements;
  unit: MeasurementUnit;
  garment: GarmentMeasurementRow | null;
  categorySlug?: string;
  productImage?: string;
  productName?: string;
  inspectedSize?: string;
}

type ZoneName = ZoneFitResult["zone"];

const ZONE_ORDER: ZoneName[] = ["shoulders", "chest", "waist", "hips"];
const ZONE_HEIGHT: Record<ZoneName, number> = {
  shoulders: 1.36,
  chest: 1.22,
  waist: 1.02,
  hips: 0.88,
};

function toCm(value: number, unit: MeasurementUnit) {
  return unit === "in" ? inToCm(value) : value;
}

function radiusFromCm(circumferenceCm: number) {
  return Math.max(0.035, circumferenceCm / (2 * Math.PI) / 100);
}

function zoneStatus(zones: ZoneFitResult[], zone: ZoneName): FitZoneStatus {
  return zones.find((item) => item.zone === zone)?.status ?? "just_right";
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((item) => item.dispose());
    else if (material) material.dispose();
  });
}

export function BodyFitModel({
  zones,
  gender = "women",
  activeZone,
  onSelectZone,
  measurements,
  unit,
  productName,
}: BodyFitModelProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onSelectZoneRef = useRef(onSelectZone);
  const [webgl] = useState(() => Boolean(document.createElement("canvas").getContext("webgl")));

  useEffect(() => {
    onSelectZoneRef.current = onSelectZone;
  }, [onSelectZone]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !webgl) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#faf9f7");

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.cursor = "grab";
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.setAttribute("aria-label", "3D body fit model");

    scene.add(new THREE.HemisphereLight("#fffaf4", "#cfc6ba", 1.2));
    const key = new THREE.DirectionalLight("#ffffff", 1.45);
    key.position.set(1.5, 2.6, 2.4);
    scene.add(key);
    const fill = new THREE.DirectionalLight("#f3efe8", 0.5);
    fill.position.set(-1.8, 1.3, -1.1);
    scene.add(fill);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 48),
      new THREE.MeshStandardMaterial({ color: "#ece7df", roughness: 1 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.002;
    scene.add(floor);

    const figure = new THREE.Group();
    scene.add(figure);

    const feminine = gender !== "men";
    const heightCm = toCm(measurements.height, unit);
    const shoulderCm = toCm(measurements.shoulder, unit);
    const chestCm = toCm(measurements.chest, unit);
    const waistCm = toCm(measurements.waist, unit);
    const hipCm = toCm(measurements.hip, unit);
    const weightKg = unit === "in" ? measurements.weight * 0.45359237 : measurements.weight;
    const weightGirth = THREE.MathUtils.clamp(Math.sqrt(Math.max(weightKg, 30) / (feminine ? 62 : 75)), 0.88, 1.18);
    const chestR = radiusFromCm(chestCm) * weightGirth;
    const waistR = radiusFromCm(waistCm) * (feminine ? 0.96 : 1.02) * weightGirth;
    const hipR = radiusFromCm(hipCm) * (feminine ? 1.02 : 0.96) * weightGirth;
    const shoulderHalf = THREE.MathUtils.clamp(shoulderCm / 200, chestR + 0.035, chestR + 0.09);
    const heightScale = THREE.MathUtils.clamp(heightCm / 170, 0.88, 1.14);
    const depth = feminine ? 0.86 : 0.9;

    const skin = new THREE.MeshStandardMaterial({
      color: "#d7c4b4",
      roughness: 0.7,
      metalness: 0.02,
    });
    const addMesh = (
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      position?: THREE.Vector3,
      zone?: ZoneName,
    ) => {
      const mesh = new THREE.Mesh(geometry, material);
      if (position) mesh.position.copy(position);
      if (zone) mesh.userData.zone = zone;
      figure.add(mesh);
      return mesh;
    };

    const torsoPoints = [
      new THREE.Vector2(hipR * 0.42, 0.74),
      new THREE.Vector2(hipR * 0.92, 0.82),
      new THREE.Vector2(hipR, 0.88),
      new THREE.Vector2((hipR + waistR) * 0.52, 0.96),
      new THREE.Vector2(waistR, 1.03),
      new THREE.Vector2(chestR * (feminine ? 0.94 : 0.98), 1.16),
      new THREE.Vector2(chestR, 1.23),
      new THREE.Vector2(shoulderHalf * 0.92, 1.34),
      new THREE.Vector2(shoulderHalf * 0.7, 1.39),
      new THREE.Vector2(0.048, 1.46),
    ];
    const torso = addMesh(new THREE.LatheGeometry(torsoPoints, 48), skin);
    torso.scale.z = depth;

    const head = addMesh(new THREE.SphereGeometry(0.1, 32, 24), skin, new THREE.Vector3(0, 1.585, 0));
    head.scale.set(0.9, 1.08, 0.94);
    addMesh(new THREE.CylinderGeometry(0.038, 0.046, 0.07, 18), skin, new THREE.Vector3(0, 1.475, 0));

    const limb = (
      radius: number,
      length: number,
      x: number,
      y: number,
      material: THREE.Material,
      zone?: ZoneName,
      tilt = 0,
    ) => {
      const mesh = addMesh(new THREE.CapsuleGeometry(radius, length, 8, 14), material, new THREE.Vector3(x, y, 0), zone);
      mesh.rotation.z = tilt;
      return mesh;
    };

    const armR = feminine ? 0.032 : 0.036;
    const legR = Math.max(0.042, hipR * 0.34);
    const legX = Math.max(0.055, hipR * 0.52);
    const addArm = (side: -1 | 1, material: THREE.Material, radius: number, zone?: ZoneName, sleeve = false) => {
      const shoulderX = side * (shoulderHalf + 0.012);
      addMesh(new THREE.SphereGeometry(radius + 0.004, 14, 12), material, new THREE.Vector3(shoulderX, 1.325, 0), zone);
      limb(radius, sleeve ? 0.12 : 0.2, shoulderX + side * 0.012, sleeve ? 1.24 : 1.18, material, zone, side * -0.1);
      if (!sleeve) {
        addMesh(new THREE.SphereGeometry(radius * 0.92, 12, 10), material, new THREE.Vector3(side * (shoulderHalf + 0.03), 1.045, 0), zone);
        limb(radius * 0.88, 0.18, side * (shoulderHalf + 0.036), 0.93, material, zone, side * -0.04);
        addMesh(new THREE.SphereGeometry(0.026, 12, 10), material, new THREE.Vector3(side * (shoulderHalf + 0.042), 0.81, 0.012), zone);
      }
    };
    addArm(-1, skin, armR);
    addArm(1, skin, armR);

    const addLeg = (side: -1 | 1, material: THREE.Material, radius: number, zone?: ZoneName, short = false) => {
      const x = side * legX;
      limb(radius, short ? 0.12 : 0.26, x, short ? 0.66 : 0.58, material, zone);
      addMesh(new THREE.SphereGeometry(radius * 0.9, 12, 10), material, new THREE.Vector3(x, short ? 0.58 : 0.42, 0), zone);
      if (!short) {
        limb(radius * 0.8, 0.24, x, 0.27, material, zone);
      }
    };
    addLeg(-1, skin, legR);
    addLeg(1, skin, legR);
    const foot = (x: number) => {
      const mesh = addMesh(new THREE.SphereGeometry(0.038, 14, 10), skin, new THREE.Vector3(x, 0.035, 0.02));
      mesh.scale.set(0.85, 0.42, 1.45);
    };
    foot(-legX);
    foot(legX);

    const bandRadius = (zone: ZoneName) => {
      if (zone === "shoulders") return shoulderHalf + 0.012;
      if (zone === "chest") return chestR + 0.02;
      if (zone === "waist") return waistR + 0.022;
      return hipR + 0.022;
    };

    ZONE_ORDER.forEach((zone) => {
      const status = zoneStatus(zones, zone);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(bandRadius(zone), activeZone === zone ? 0.008 : 0.005, 8, 40),
        new THREE.MeshStandardMaterial({
          color: FIT_STATUS_META[status].color,
          roughness: 0.4,
          metalness: 0.05,
          emissive: new THREE.Color(FIT_STATUS_META[status].color),
          emissiveIntensity: activeZone === zone ? 0.45 : 0.12,
        }),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ZONE_HEIGHT[zone];
      ring.scale.z = depth + 0.03;
      ring.userData.zone = zone;
      figure.add(ring);
    });

    figure.scale.setScalar(heightScale);
    figure.position.y = 0.01;

    let rotation = 0.18;
    const renderFrame = () => {
      figure.rotation.y = rotation;
      renderer.render(scene, camera);
    };

    const resize = () => {
      const width = mount.clientWidth || 320;
      const height = mount.clientHeight || 480;
      camera.aspect = width / Math.max(height, 1);
      const figureH = 1.78 * heightScale;
      const figureW = 0.78;
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const distV = (figureH * 0.58) / Math.tan(vFov / 2);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
      const distH = (figureW * 0.62) / Math.tan(hFov / 2);
      const dist = Math.max(distV, distH, 2.7);
      camera.position.set(0, 0.96 * heightScale, dist);
      camera.lookAt(0, 0.9 * heightScale, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderFrame();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    let dragging = false;
    let moved = false;
    let lastX = 0;
    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      moved = false;
      lastX = event.clientX;
      renderer.domElement.style.cursor = "grabbing";
      renderer.domElement.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      if (Math.abs(event.clientX - lastX) > 2) moved = true;
      rotation += (event.clientX - lastX) * 0.01;
      lastX = event.clientX;
      renderFrame();
    };
    const onPointerUp = () => {
      dragging = false;
      renderer.domElement.style.cursor = "grab";
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerUp);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onClick = (event: PointerEvent) => {
      if (moved) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(figure.children, false).find((item) => item.object.userData.zone);
      const zone = hit?.object.userData.zone as ZoneName | undefined;
      if (zone) onSelectZoneRef.current(zone);
    };
    renderer.domElement.addEventListener("click", onClick);

    renderFrame();

    let frame = 0;
    const tick = () => {
      renderFrame();
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerUp);
      renderer.domElement.removeEventListener("click", onClick);
      disposeObject(figure);
      floor.geometry.dispose();
      (floor.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [webgl, zones, gender, activeZone, measurements, unit]);

  if (!webgl) {
    return (
      <BodyFitIllustration
        zones={zones}
        gender={gender}
        activeZone={activeZone}
        onSelectZone={onSelectZone}
      />
    );
  }

  return (
    <div className="w-full">
      <div ref={mountRef} className="relative h-[480px] w-full" />
      <div className="mt-2 flex items-center justify-between gap-3 text-[10px] text-[#6b6862]">
        <span>{productName ? `${productName} on the fit model` : "Fit model"}</span>
        <span>Drag to rotate</span>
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
              <span className="text-[10px] font-medium" style={{ color: meta.color }}>
                {meta.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
