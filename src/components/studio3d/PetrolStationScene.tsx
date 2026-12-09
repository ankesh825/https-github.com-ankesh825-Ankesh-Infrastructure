"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, Grid, Html, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

export type ConceptStyle = "MODERN" | "PREMIUM" | "MINIMALIST" | "HIGHWAY" | "URBAN" | "COMPACT";
export type ViewMode = "SOLID" | "WIREFRAME" | "TRANSPARENT" | "CUTAWAY";
export type CameraPreset =
  | "ISOMETRIC"
  | "FRONT"
  | "REAR"
  | "LEFT"
  | "RIGHT"
  | "TOP"
  | "BOTTOM"
  | "AERIAL"
  | "WALKTHROUGH"
  | "UNDERGROUND";

export interface StudioConfig {
  conceptStyle: ConceptStyle;
  canopyColor: string;
  fasciaAccent: string;
  buildingFacade: string;
  pavingColor: string;
  lightingMode: "DAY" | "NIGHT";
  bayCount: number;
  explodeFactor: number;
  sectionCut: number; // 0 = off, 0.1..1 = active X clipping plane
  viewMode: ViewMode;
  autoRotate: boolean;
  showLabels: boolean;
  showDimensions: boolean;
  layers: {
    canopy: boolean;
    structure: boolean;
    islands: boolean;
    envelope: boolean;
    interior: boolean;
    underground: boolean;
    evZone: boolean;
    site: boolean;
    landscape: boolean;
    signage: boolean;
  };
}

const CAMERA_TARGETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  ISOMETRIC: { pos: [25, 16, 26], target: [0, 2, 0] },
  FRONT: { pos: [0, 6.5, 32], target: [0, 2.5, 0] },
  REAR: { pos: [0, 7.5, -32], target: [0, 2.5, 0] },
  LEFT: { pos: [-32, 7.5, 0], target: [0, 2.5, 0] },
  RIGHT: { pos: [32, 7.5, 0], target: [0, 2.5, 0] },
  TOP: { pos: [0, 42, 0.01], target: [0, 0, 0] },
  BOTTOM: { pos: [12, -12, 16], target: [0, -1, 0] },
  AERIAL: { pos: [34, 28, 34], target: [0, 1, 0] },
  WALKTHROUGH: { pos: [-14, 2.4, 15], target: [0, 2.4, -2] },
  UNDERGROUND: { pos: [22, 6, 16], target: [10, -2, 2] },
};

function SceneInvalidator({ config, importedGlbUrl }: { config: StudioConfig; importedGlbUrl?: string | null }) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
  }, [config, importedGlbUrl, invalidate]);
  return null;
}

function CameraRig({
  preset,
  presetTrigger,
  autoRotate,
}: {
  preset: CameraPreset;
  presetTrigger: number;
  autoRotate: boolean;
}) {
  const { camera, invalidate } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const animatingRef = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(25, 16, 26));
  const desiredTarget = useRef(new THREE.Vector3(0, 2, 0));

  useEffect(() => {
    const cfg = CAMERA_TARGETS[preset];
    desiredPos.current.set(...cfg.pos);
    desiredTarget.current.set(...cfg.target);
    animatingRef.current = true;
    invalidate();
  }, [preset, presetTrigger, invalidate]);

  useFrame((state, delta) => {
    if (preset === "WALKTHROUGH" && !animatingRef.current) {
      const t = state.clock.getElapsedTime() * 0.28;
      camera.position.x = Math.sin(t) * 16;
      camera.position.z = 8 + Math.cos(t) * 10;
      camera.position.y = 2.6 + Math.sin(t * 2) * 0.35;
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 2.2, -1);
        controlsRef.current.update();
      }
      return;
    }

    if (animatingRef.current) {
      const step = Math.min(1, delta * 5.5);
      camera.position.lerp(desiredPos.current, step);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget.current, step);
        controlsRef.current.update();
      }
      invalidate();
      if (camera.position.distanceTo(desiredPos.current) < 0.15) {
        animatingRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      autoRotate={autoRotate && preset !== "WALKTHROUGH"}
      autoRotateSpeed={1.1}
      onStart={() => {
        animatingRef.current = false;
      }}
      maxPolarAngle={preset === "BOTTOM" || preset === "UNDERGROUND" ? Math.PI * 0.92 : Math.PI * 0.49}
      minDistance={5}
      maxDistance={80}
    />
  );
}

function FuelHose({ side }: { side: -1 | 1 }) {
  const tubeGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.46, 1.55, 0.12),
      new THREE.Vector3(side * 0.62, 1.15, 0.22),
      new THREE.Vector3(side * 0.58, 0.68, 0.16),
      new THREE.Vector3(side * 0.48, 1.05, 0.05),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.028, 8, false);
  }, [side]);

  return (
    <mesh geometry={tubeGeo}>
      <meshStandardMaterial color="#0f172a" roughness={0.6} />
    </mesh>
  );
}

function DetailedDispenser({ accent, isNight, isWire }: { accent: string; isNight: boolean; isWire: boolean }) {
  return (
    <group>
      {/* Stainless Base Sump Plinth */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <boxGeometry args={[1.05, 0.24, 0.66]} />
        <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} wireframe={isWire} />
      </mesh>
      {/* Main Dispenser Cabinet */}
      <mesh position={[0, 0.96, 0]} castShadow>
        <boxGeometry args={[0.92, 1.44, 0.56]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.22} roughness={0.35} wireframe={isWire} />
      </mesh>
      {/* Side Nozzle Bays */}
      {[-0.47, 0.47].map((sx, idx) => (
        <mesh key={idx} position={[sx, 1.0, 0]}>
          <boxGeometry args={[0.04, 0.9, 0.44]} />
          <meshStandardMaterial color="#1e293b" wireframe={isWire} />
        </mesh>
      ))}
      {/* Dual Digital Price/Volume Displays */}
      {[-0.29, 0.29].map((zFace, idx) => (
        <mesh key={idx} position={[0, 1.28, zFace]}>
          <boxGeometry args={[0.72, 0.42, 0.02]} />
          <meshStandardMaterial
            color="#020617"
            emissive={isNight ? "#38bdf8" : "#0ea5e9"}
            emissiveIntensity={isNight ? 1.4 : 0.35}
            wireframe={isWire}
          />
        </mesh>
      ))}
      {/* Top Valance Header */}
      <mesh position={[0, 1.82, 0]} castShadow>
        <boxGeometry args={[1.02, 0.28, 0.62]} />
        <meshStandardMaterial color={accent} metalness={0.35} roughness={0.35} wireframe={isWire} />
      </mesh>
      {/* Overhead Hose Retractor Mast */}
      <mesh position={[0, 2.15, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.5, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} wireframe={isWire} />
      </mesh>
      {/* Flexible Fuel Hoses */}
      {!isWire && (
        <>
          <FuelHose side={-1} />
          <FuelHose side={1} />
        </>
      )}
    </group>
  );
}

function StationGeometry({
  config,
  stationGroupRef,
  clipPlane,
}: {
  config: StudioConfig;
  stationGroupRef: React.RefObject<THREE.Group>;
  clipPlane: THREE.Plane | null;
}) {
  const e = config.explodeFactor;
  const isWire = config.viewMode === "WIREFRAME";
  const isTransparent = config.viewMode === "TRANSPARENT";
  const isCutaway = config.viewMode === "CUTAWAY";
  const isNight = config.lightingMode === "NIGHT";

  const canopyWidth = config.bayCount >= 6 ? 23 : config.bayCount >= 4 ? 17.5 : 12.5;
  const canopyDepth = config.conceptStyle === "HIGHWAY" ? 13.5 : 10.5;
  const columnSpanX = canopyWidth / 2 - 2.3;
  const islandPositions = config.bayCount >= 6 ? [-6.8, 0, 6.8] : config.bayCount >= 4 ? [-4.3, 4.3] : [0];

  const roofLift = e * 7.8;
  const structLift = e * 4.6;
  const envelopeLift = e * 2.4;
  const interiorLift = e * 0.9;
  const siteDrop = -e * 1.4;
  const ugDrop = -e * 3.8;

  const buildingWidth = config.conceptStyle === "COMPACT" ? 9.5 : 13.8;
  const buildingDepth = config.conceptStyle === "COMPACT" ? 5.4 : 6.8;
  const clippingPlanes = clipPlane ? [clipPlane] : [];

  return (
    <group ref={stationGroupRef} name="AnkeshPetrolStationConcept">
      {/* 1. SITE DEVELOPMENT & TRAFFIC FORECOURT */}
      {config.layers.site && (
        <group position={[0, siteDrop, 0]} name="SiteDevelopmentLayer">
          {/* Main Asphalt Forecourt & Highway Apron */}
          <mesh receiveShadow position={[0, -0.1, 1]}>
            <boxGeometry args={[40, 0.2, 34]} />
            <meshStandardMaterial
              color={config.pavingColor}
              roughness={0.88}
              wireframe={isWire}
              transparent={isTransparent || config.layers.underground}
              opacity={config.layers.underground ? 0.55 : isTransparent ? 0.45 : 1}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
          {/* Concrete Forecourt Apron under Canopy */}
          <mesh receiveShadow position={[0, 0.02, 3]}>
            <boxGeometry args={[canopyWidth + 3.6, 0.06, canopyDepth + 3.2]} />
            <meshStandardMaterial
              color="#64748b"
              roughness={0.78}
              wireframe={isWire}
              transparent={config.layers.underground}
              opacity={config.layers.underground ? 0.5 : 1}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
          {/* Storm Drainage Trench Grate */}
          <mesh position={[0, 0.04, 10.8]}>
            <boxGeometry args={[canopyWidth + 6, 0.04, 0.38]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} wireframe={isWire} />
          </mesh>
          {/* Highway Lane Markings & Zebra Crossing */}
          {[-9.5, -3.5, 3.5, 9.5].map((x) => (
            <mesh key={x} position={[x, 0.06, 13.5]}>
              <boxGeometry args={[0.28, 0.02, 3.6]} />
              <meshStandardMaterial color="#f8fafc" wireframe={isWire} />
            </mesh>
          ))}
          {[-2, -1, 0, 1, 2].map((zx) => (
            <mesh key={zx} position={[zx * 0.9, 0.06, -3.2]}>
              <boxGeometry args={[0.45, 0.02, 1.4]} />
              <meshStandardMaterial color="#f8fafc" wireframe={isWire} />
            </mesh>
          ))}
          {/* Rear & Side Compound Walls */}
          <mesh position={[0, 0.65, -15.6]} castShadow>
            <boxGeometry args={[40, 1.3, 0.32]} />
            <meshStandardMaterial color="#475569" wireframe={isWire} clippingPlanes={clippingPlanes} />
          </mesh>
          <mesh position={[-19.8, 0.65, 1]} castShadow>
            <boxGeometry args={[0.32, 1.3, 34]} />
            <meshStandardMaterial color="#475569" wireframe={isWire} clippingPlanes={clippingPlanes} />
          </mesh>
        </group>
      )}

      {/* 2. CONCEPTUAL UNDERGROUND TANK FARM & INTERNAL PIPING */}
      {config.layers.underground && (
        <group position={[0, ugDrop, 0]} name="UndergroundEngineeringLayer">
          {/* Concrete Tank Vault Pit */}
          <mesh position={[12.5, -2.2, 2.5]}>
            <boxGeometry args={[8.5, 2.8, 9.5]} />
            <meshStandardMaterial color="#334155" transparent opacity={0.45} wireframe={isWire} />
          </mesh>
          {/* 3 Double-Walled Underground Storage Tanks */}
          {[
            { z: -0.5, color: "#f59e0b", label: "MS" },
            { z: 2.5, color: "#38bdf8", label: "HSD" },
            { z: 5.5, color: "#22c55e", label: "XP95" },
          ].map((tank, idx) => (
            <group key={idx} position={[12.5, -2.0, tank.z]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[1.05, 1.05, 6.4, 20]} />
                <meshStandardMaterial color={tank.color} metalness={0.45} roughness={0.35} wireframe={isWire} />
              </mesh>
              {/* Tank Manhole Chamber */}
              <mesh position={[0, 1.35, 0]}>
                <cylinderGeometry args={[0.42, 0.48, 0.9, 12]} />
                <meshStandardMaterial color="#94a3b8" wireframe={isWire} />
              </mesh>
              {/* Product Line Routing towards Dispenser Islands */}
              <mesh position={[-6.8, 0.7, 0]}>
                <boxGeometry args={[8.5, 0.1, 0.1]} />
                <meshStandardMaterial color={tank.color} emissive={tank.color} emissiveIntensity={0.25} wireframe={isWire} />
              </mesh>
            </group>
          ))}
          {/* Vent Riser Pipes along Rear Boundary */}
          {[-0.6, 0, 0.6].map((vx, idx) => (
            <group key={idx} position={[16.2 + vx, 2.1, -14.8]}>
              <mesh>
                <cylinderGeometry args={[0.06, 0.06, 4.8, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.6} wireframe={isWire} />
              </mesh>
              <mesh position={[0, 2.45, 0]}>
                <coneGeometry args={[0.14, 0.25, 8]} />
                <meshStandardMaterial color="#ef4444" wireframe={isWire} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 3. DISPENSING ISLANDS, HOSES & SAFETY GEAR */}
      {config.layers.islands && (
        <group position={[0, 0, 3]} name="DispensersAndIslandsLayer">
          {islandPositions.map((xPos, idx) => (
            <group key={idx} position={[xPos, 0, 0]}>
              {/* Concrete Island Kerb */}
              <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.95, 0.3, 6.8]} />
                <meshStandardMaterial color="#cbd5e1" wireframe={isWire} />
              </mesh>
              {/* Hazard End Caps */}
              {[-3.32, 3.32].map((ez, eIdx) => (
                <mesh key={eIdx} position={[0, 0.16, ez]}>
                  <boxGeometry args={[1.98, 0.31, 0.2]} />
                  <meshStandardMaterial color="#eab308" wireframe={isWire} />
                </mesh>
              ))}
              {/* Two Detailed Fuel Dispensers */}
              {[-1.55, 1.55].map((zOff, dIdx) => (
                <group key={dIdx} position={[0, 0.3, zOff]}>
                  <DetailedDispenser accent={config.fasciaAccent} isNight={isNight} isWire={isWire} />
                </group>
              ))}
              {/* Crash Bollards */}
              {[-3.05, 3.05].map((zB, bIdx) => (
                <group key={bIdx} position={[0, 0.65, zB]}>
                  <mesh position={[-0.55, 0, 0]}>
                    <cylinderGeometry args={[0.08, 0.08, 0.95, 10]} />
                    <meshStandardMaterial color="#eab308" wireframe={isWire} />
                  </mesh>
                  <mesh position={[0.55, 0, 0]}>
                    <cylinderGeometry args={[0.08, 0.08, 0.95, 10]} />
                    <meshStandardMaterial color="#eab308" wireframe={isWire} />
                  </mesh>
                  <mesh position={[0, 0.45, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.06, 0.06, 1.15, 10]} />
                    <meshStandardMaterial color="#eab308" wireframe={isWire} />
                  </mesh>
                </group>
              ))}
              {/* Fire Extinguisher Stand in Middle */}
              <mesh position={[0, 0.65, 0]}>
                <cylinderGeometry args={[0.14, 0.14, 0.72, 10]} />
                <meshStandardMaterial color="#dc2626" wireframe={isWire} />
              </mesh>
            </group>
          ))}

          {/* Air & Water Tower */}
          <group position={[-canopyWidth / 2 - 2.2, 0, 2.5]}>
            <mesh position={[0, 0.9, 0]} castShadow>
              <boxGeometry args={[0.5, 1.8, 0.45]} />
              <meshStandardMaterial color="#0284c7" wireframe={isWire} />
            </mesh>
          </group>
        </group>
      )}

      {/* 4. EV FAST-CHARGING ZONE */}
      {config.layers.evZone && (
        <group position={[-13.8, 0, -5.5]} name="EvChargingZoneLayer">
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <boxGeometry args={[5.8, 0.06, 7.5]} />
            <meshStandardMaterial color="#065f46" wireframe={isWire} />
          </mesh>
          {[-1.6, 1.6].map((ez, idx) => (
            <group key={idx} position={[-2.2, 0, ez]}>
              <mesh position={[0, 1.05, 0]} castShadow>
                <boxGeometry args={[0.6, 2.1, 0.5]} />
                <meshStandardMaterial color="#0f172a" wireframe={isWire} />
              </mesh>
              <mesh position={[0.32, 1.45, 0]}>
                <boxGeometry args={[0.03, 0.45, 0.35]} />
                <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={isNight ? 1.8 : 0.6} wireframe={isWire} />
              </mesh>
            </group>
          ))}
          {/* EV Solar Shade Canopy */}
          <mesh position={[0, 3.4, 0]} castShadow>
            <boxGeometry args={[5.6, 0.2, 7.2]} />
            <meshStandardMaterial color="#1e293b" metalness={0.4} wireframe={isWire} />
          </mesh>
        </group>
      )}

      {/* 5. STRUCTURAL H-COLUMN & TRUSS FRAMEWORK */}
      {config.layers.structure && (
        <group position={[0, structLift, 3]} name="StructuralFrameworkLayer">
          {[-columnSpanX, columnSpanX].map((cx) =>
            [-2.5, 2.5].map((cz) => (
              <group key={`${cx}-${cz}`} position={[cx, 0, cz]}>
                {/* Concrete Pedestal */}
                <mesh position={[0, 0.4, 0]} castShadow>
                  <boxGeometry args={[0.95, 0.8, 0.95]} />
                  <meshStandardMaterial color="#94a3b8" wireframe={isWire} />
                </mesh>
                {/* H-Beam Steel Column (2 Flanges + Web) */}
                <mesh position={[0, 3.2, -0.22]} castShadow>
                  <boxGeometry args={[0.48, 5.2, 0.08]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.3} wireframe={isWire} />
                </mesh>
                <mesh position={[0, 3.2, 0.22]} castShadow>
                  <boxGeometry args={[0.48, 5.2, 0.08]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.3} wireframe={isWire} />
                </mesh>
                <mesh position={[0, 3.2, 0]} castShadow>
                  <boxGeometry args={[0.1, 5.2, 0.4]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.65} roughness={0.3} wireframe={isWire} />
                </mesh>
              </group>
            ))
          )}
          {/* Primary & Secondary Roof Steel Trusses */}
          {[-2.5, 0, 2.5].map((tz) => (
            <mesh key={tz} position={[0, 5.85, tz]}>
              <boxGeometry args={[canopyWidth - 0.8, 0.36, 0.28]} />
              <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} wireframe={isWire} />
            </mesh>
          ))}
        </group>
      )}

      {/* 6. CANOPY DECK, FASCIA & LED LUMINAIRES */}
      {config.layers.canopy && (
        <group position={[0, roofLift, 3]} name="CanopyAssemblyLayer">
          {/* Upper Roof Deck */}
          <mesh position={[0, 6.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[canopyWidth, 0.9, canopyDepth]} />
            <meshStandardMaterial
              color={config.canopyColor}
              metalness={0.35}
              roughness={0.4}
              wireframe={isWire}
              transparent={isTransparent}
              opacity={isTransparent ? 0.32 : 1}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
          {/* Architectural Upper Trim */}
          <mesh position={[0, 6.95, 0]}>
            <boxGeometry args={[canopyWidth + 0.25, 0.16, canopyDepth + 0.25]} />
            <meshStandardMaterial color={config.fasciaAccent} metalness={0.4} wireframe={isWire} clippingPlanes={clippingPlanes} />
          </mesh>
          {/* Glowing Front & Rear Fascia LED Bands */}
          <mesh position={[0, 6.45, canopyDepth / 2 + 0.04]}>
            <boxGeometry args={[canopyWidth + 0.08, 0.22, 0.06]} />
            <meshStandardMaterial
              color={config.fasciaAccent}
              emissive={config.fasciaAccent}
              emissiveIntensity={isNight ? 1.8 : 0.3}
              wireframe={isWire}
            />
          </mesh>
          <mesh position={[0, 6.45, -canopyDepth / 2 - 0.04]}>
            <boxGeometry args={[canopyWidth + 0.08, 0.22, 0.06]} />
            <meshStandardMaterial
              color={config.fasciaAccent}
              emissive={config.fasciaAccent}
              emissiveIntensity={isNight ? 1.8 : 0.3}
              wireframe={isWire}
            />
          </mesh>
          {/* Under-Canopy Soffit Lights */}
          {islandPositions.map((lx, i) => (
            <React.Fragment key={i}>
              {[-1.9, 1.9].map((lz, j) => (
                <mesh key={j} position={[lx, 5.98, lz]}>
                  <boxGeometry args={[1.6, 0.06, 1.6]} />
                  <meshStandardMaterial
                    color="#ffffff"
                    emissive="#fef9c3"
                    emissiveIntensity={isNight ? 2.5 : 0.45}
                    wireframe={isWire}
                  />
                </mesh>
              ))}
              {isNight && <pointLight position={[lx, 5.5, 0]} intensity={16} distance={15} color="#fef3c7" />}
            </React.Fragment>
          ))}
        </group>
      )}

      {/* 7. RETAIL CONVENIENCE STORE & OFFICE ENVELOPE */}
      {config.layers.envelope && (
        <group position={[0, envelopeLift, -8.2]} name="BuildingEnvelopeLayer">
          {!isCutaway && (
            <>
              <mesh position={[0, 4.05, 0]} castShadow>
                <boxGeometry args={[buildingWidth + 0.9, 0.42, buildingDepth + 1.1]} />
                <meshStandardMaterial
                  color={config.canopyColor}
                  wireframe={isWire}
                  transparent={isTransparent}
                  opacity={isTransparent ? 0.25 : 1}
                  clippingPlanes={clippingPlanes}
                />
              </mesh>
              {/* Rooftop HVAC Condenser Units */}
              {[-2.2, 2.2].map((hx, i) => (
                <mesh key={i} position={[hx, 4.55, -0.8]}>
                  <boxGeometry args={[1.2, 0.65, 0.9]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.4} wireframe={isWire} />
                </mesh>
              ))}
            </>
          )}
          {/* Solid Rear & Side Walls */}
          <mesh position={[0, 1.95, -buildingDepth / 2]} castShadow>
            <boxGeometry args={[buildingWidth, 3.9, 0.32]} />
            <meshStandardMaterial
              color={config.buildingFacade}
              wireframe={isWire}
              transparent={isTransparent}
              opacity={isTransparent ? 0.32 : 1}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
          <mesh position={[-buildingWidth / 2, 1.95, 0]} castShadow>
            <boxGeometry args={[0.32, 3.9, buildingDepth]} />
            <meshStandardMaterial
              color={config.buildingFacade}
              wireframe={isWire}
              transparent={isTransparent}
              opacity={isTransparent ? 0.32 : 1}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
          <mesh position={[buildingWidth / 2, 1.95, 0]} castShadow>
            <boxGeometry args={[0.32, 3.9, buildingDepth]} />
            <meshStandardMaterial
              color={config.buildingFacade}
              wireframe={isWire}
              transparent={isTransparent}
              opacity={isTransparent ? 0.32 : 1}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
          {/* Glazed Curtain Wall + Mullions + Sliding Entrance */}
          {!isCutaway && (
            <group position={[0, 1.9, buildingDepth / 2]}>
              <mesh>
                <boxGeometry args={[buildingWidth - 0.5, 3.6, 0.08]} />
                <meshStandardMaterial
                  color="#93c5fd"
                  transparent
                  opacity={isTransparent ? 0.18 : 0.42}
                  roughness={0.08}
                  metalness={0.2}
                  wireframe={isWire}
                  clippingPlanes={clippingPlanes}
                />
              </mesh>
              {[-4, -1.6, 1.6, 4].map((mx) => (
                <mesh key={mx} position={[mx, 0, 0.05]}>
                  <boxGeometry args={[0.1, 3.6, 0.1]} />
                  <meshStandardMaterial color="#1e293b" wireframe={isWire} />
                </mesh>
              ))}
              {/* Entrance Canopy Overhang */}
              <mesh position={[0, 1.3, 0.7]}>
                <boxGeometry args={[3.4, 0.14, 1.4]} />
                <meshStandardMaterial color={config.fasciaAccent} wireframe={isWire} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* 8. DETAILED INTERIOR SPACES (SHELVING, COOLERS, POS, OFFICE) */}
      {config.layers.interior && (
        <group position={[0, interiorLift, -8.2]} name="InteriorSpacesLayer">
          {/* Interior Terrazzo Floor */}
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[buildingWidth - 0.5, 0.12, buildingDepth - 0.4]} />
            <meshStandardMaterial color="#e2e8f0" wireframe={isWire} />
          </mesh>
          {/* POS Checkout Counter & Monitor */}
          <mesh position={[-buildingWidth * 0.25, 0.58, 0.6]}>
            <boxGeometry args={[3.1, 0.96, 0.85]} />
            <meshStandardMaterial color="#0f172a" wireframe={isWire} />
          </mesh>
          <mesh position={[-buildingWidth * 0.25, 1.28, 0.6]}>
            <boxGeometry args={[0.55, 0.36, 0.08]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.4} wireframe={isWire} />
          </mesh>
          {/* Retail Merchandise Gondola Racks */}
          {[-0.8, 0.9].map((rx, idx) => (
            <mesh key={idx} position={[rx, 0.95, 0.5]}>
              <boxGeometry args={[0.6, 1.65, 2.8]} />
              <meshStandardMaterial color="#475569" wireframe={isWire} />
            </mesh>
          ))}
          {/* Illuminated Rear Beverage Coolers */}
          <mesh position={[-2.2, 1.25, -buildingDepth / 2 + 0.65]}>
            <boxGeometry args={[4.4, 2.2, 0.75]} />
            <meshStandardMaterial
              color="#bae6fd"
              emissive="#e0f2fe"
              emissiveIntensity={isNight ? 0.9 : 0.25}
              wireframe={isWire}
            />
          </mesh>
          {/* Office Glass Partition & Desk */}
          <mesh position={[buildingWidth * 0.22, 1.35, -0.2]}>
            <boxGeometry args={[0.1, 2.5, buildingDepth - 1.4]} />
            <meshStandardMaterial color="#94a3b8" transparent opacity={0.55} wireframe={isWire} />
          </mesh>
          <mesh position={[buildingWidth * 0.35, 0.46, -0.9]}>
            <boxGeometry args={[1.8, 0.75, 0.85]} />
            <meshStandardMaterial color={config.fasciaAccent} wireframe={isWire} />
          </mesh>
          {isNight && <pointLight position={[0, 3.0, 0]} intensity={12} distance={12} color="#e0f2fe" />}
        </group>
      )}

      {/* 9. LANDSCAPING & BOLLARDS */}
      {config.layers.landscape && (
        <group position={[0, siteDrop * 0.5, 0]} name="LandscapingLayer">
          {[-17, -12, 17].map((x) => (
            <group key={x} position={[x, 0, -13.5]}>
              <mesh position={[0, 1.1, 0]} castShadow>
                <cylinderGeometry args={[0.18, 0.26, 2.2, 8]} />
                <meshStandardMaterial color="#5c4033" wireframe={isWire} />
              </mesh>
              <mesh position={[0, 2.7, 0]} castShadow>
                <sphereGeometry args={[1.3, 12, 12]} />
                <meshStandardMaterial color="#2d6a4f" roughness={0.85} wireframe={isWire} />
              </mesh>
            </group>
          ))}
          {[-15.5, 15.5].map((x) => (
            <mesh key={`bed-${x}`} position={[x, 0.26, 12.2]}>
              <boxGeometry args={[4.4, 0.52, 2.0]} />
              <meshStandardMaterial color="#3a5a40" wireframe={isWire} />
            </mesh>
          ))}
        </group>
      )}

      {/* 10. HIGHWAY MONUMENT TOTEM SIGNAGE */}
      {config.layers.signage && (
        <group position={[canopyWidth / 2 + 4.2, 0, 11]} name="MonumentSignageLayer">
          <mesh position={[0, 4.6, 0]} castShadow>
            <boxGeometry args={[1.9, 9.2, 0.6]} />
            <meshStandardMaterial color={config.canopyColor} wireframe={isWire} />
          </mesh>
          <mesh position={[0, 7.8, 0.32]}>
            <boxGeometry args={[1.45, 1.7, 0.06]} />
            <meshStandardMaterial
              color={config.fasciaAccent}
              emissive={config.fasciaAccent}
              emissiveIntensity={isNight ? 2.0 : 0.4}
              wireframe={isWire}
            />
          </mesh>
          {/* Digital Price Rows */}
          {[5.8, 4.8, 3.8].map((py, idx) => (
            <mesh key={idx} position={[0, py, 0.32]}>
              <boxGeometry args={[1.3, 0.65, 0.05]} />
              <meshStandardMaterial
                color="#020617"
                emissive={isNight ? (idx === 0 ? "#22c55e" : "#f59e0b") : "#0f172a"}
                emissiveIntensity={isNight ? 1.1 : 0.1}
                wireframe={isWire}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Architectural Callouts & Dimensions */}
      {config.showLabels && (
        <>
          <Html position={[0, roofLift + 7.6, 3]} center distanceFactor={28}>
            <div className="pointer-events-none whitespace-nowrap rounded bg-navy-950/90 px-2.5 py-1 text-[10px] font-semibold text-gold-400 border border-gold-500/40 shadow">
              Canopy Deck ({config.bayCount}-Bay Conceptual)
            </div>
          </Html>
          <Html position={[0, envelopeLift + 4.8, -8.2]} center distanceFactor={28}>
            <div className="pointer-events-none whitespace-nowrap rounded bg-navy-950/90 px-2.5 py-1 text-[10px] font-semibold text-white border border-slate-600 shadow">
              C-Store & Customer Service Office
            </div>
          </Html>
          {config.layers.underground && (
            <Html position={[12.5, ugDrop + 0.5, 2.5]} center distanceFactor={28}>
              <div className="pointer-events-none whitespace-nowrap rounded bg-red-950/90 px-2.5 py-1 text-[10px] font-semibold text-red-200 border border-red-500/50 shadow">
                UG Tank Farm (PESO Engineer Req.)
              </div>
            </Html>
          )}
        </>
      )}

      {config.showDimensions && (
        <>
          <Html position={[-canopyWidth / 2 - 1.2, 3, 3]} center distanceFactor={30}>
            <div className="pointer-events-none whitespace-nowrap rounded bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] text-sky-300 border border-sky-500/40">
              Clearance: 5.5m
            </div>
          </Html>
          <Html position={[0, roofLift + 7.2, 3 + canopyDepth / 2 + 1]} center distanceFactor={30}>
            <div className="pointer-events-none whitespace-nowrap rounded bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] text-sky-300 border border-sky-500/40">
              Span: {canopyWidth}m × {canopyDepth}m
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

function ImportedGlbAsset({ url }: { url: string }) {
  const [sceneObj, setSceneObj] = React.useState<THREE.Object3D | null>(null);

  useEffect(() => {
    const loader = new GLTFLoader();
    let cancelled = false;
    loader.load(
      url,
      (gltf) => {
        if (!cancelled) setSceneObj(gltf.scene);
      },
      undefined,
      (err) => console.error("GLB import error:", err)
    );
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (!sceneObj) return null;
  return <primitive object={sceneObj} position={[0, 0, 0]} />;
}

export interface StudioBridge {
  captureScreenshot: () => string | null;
  exportGlb: () => void;
}

export function PetrolStationCanvas({
  config,
  preset,
  presetTrigger,
  importedGlbUrl,
  onReady,
}: {
  config: StudioConfig;
  preset: CameraPreset;
  presetTrigger: number;
  importedGlbUrl?: string | null;
  onReady: (bridge: StudioBridge) => void;
}) {
  const stationGroupRef = useRef<THREE.Group>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const clipPlane = useMemo(() => {
    if (config.sectionCut <= 0) return null;
    const xOffset = 18 - config.sectionCut * 36;
    return new THREE.Plane(new THREE.Vector3(-1, 0, 0), xOffset);
  }, [config.sectionCut]);

  useEffect(() => {
    onReady({
      captureScreenshot: () => {
        if (!glCanvasRef.current) return null;
        return glCanvasRef.current.toDataURL("image/png");
      },
      exportGlb: () => {
        if (!stationGroupRef.current) return;
        const exporter = new GLTFExporter();
        exporter.parse(
          stationGroupRef.current,
          (result) => {
            const blob =
              result instanceof ArrayBuffer
                ? new Blob([result], { type: "model/gltf-binary" })
                : new Blob([JSON.stringify(result)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `ankesh-petrol-station-${config.conceptStyle.toLowerCase()}.glb`;
            a.click();
            URL.revokeObjectURL(url);
          },
          (err) => {
            console.error("GLB Export error:", err);
          },
          { binary: true }
        );
      },
    });
  }, [config.conceptStyle, onReady]);

  const isNight = config.lightingMode === "NIGHT";

  return (
    <Canvas
      frameloop={config.autoRotate || preset === "WALKTHROUGH" ? "always" : "demand"}
      dpr={[1, 1.5]}
      shadows
      gl={{ preserveDrawingBuffer: true, antialias: true, localClippingEnabled: true }}
      camera={{ position: [25, 16, 26], fov: 42 }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
        glCanvasRef.current = gl.domElement;
      }}
      className="h-full w-full"
    >
      <color attach="background" args={[isNight ? "#030712" : "#cbd5e1"]} />
      <fog attach="fog" args={[isNight ? "#030712" : "#cbd5e1", 55, 130]} />
      <ambientLight intensity={isNight ? 0.35 : 0.72} />
      <directionalLight
        position={isNight ? [-20, 26, -14] : [28, 38, 22]}
        intensity={isNight ? 0.5 : 1.65}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <Environment preset={isNight ? "night" : "city"} />
      <Grid
        args={[90, 90]}
        position={[0, -0.22, 0]}
        cellColor={isNight ? "#1e293b" : "#94a3b8"}
        sectionColor={isNight ? "#334155" : "#64748b"}
        fadeDistance={75}
      />
      <ContactShadows frames={1} position={[0, -0.19, 0]} opacity={0.35} scale={50} blur={2} />
      <SceneInvalidator config={config} importedGlbUrl={importedGlbUrl} />
      {importedGlbUrl ? (
        <ImportedGlbAsset url={importedGlbUrl} />
      ) : (
        <StationGeometry config={config} stationGroupRef={stationGroupRef} clipPlane={clipPlane} />
      )}
      <CameraRig preset={preset} presetTrigger={presetTrigger} autoRotate={config.autoRotate} />
    </Canvas>
  );
}
