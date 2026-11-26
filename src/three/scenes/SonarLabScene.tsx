import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import {
  SONAR_MAX_DEPTH,
  SONAR_WORLD_SPAN,
  getBeamHalfAngleRad,
  getSonarTargets,
  sampleSeabed,
  shortestWrappedDx,
} from '../../physics/sonarPhysics';
import { sonarSimClock } from '../../physics/sonarClock';
import { LabelPin } from '../parts/LabelPin';

const TANK_WIDTH = 5.6;
const TANK_HEIGHT = 3.2;
const TANK_DEPTH = 2.0;
const SURFACE_Y = TANK_HEIGHT / 2;
const BOTTOM_Y = -TANK_HEIGHT / 2;
const VIEW_METERS_HALF = 8.5; // 17m horizontal window around boat

function depthToY(depthMeters: number): number {
  const frac = Math.max(0, Math.min(1, depthMeters / SONAR_MAX_DEPTH));
  return SURFACE_Y - frac * TANK_HEIGHT;
}

function dxToWorldX(dxMeters: number): number {
  return (dxMeters / VIEW_METERS_HALF) * (TANK_WIDTH / 2);
}

export function SonarLabScene() {
  const sonarScenario = useAppStore((s) => s.sonarScenario);
  const sonarFreqKHz = useAppStore((s) => s.sonarFreqKHz);
  const sonarShowBaitBall = useAppStore((s) => s.sonarShowBaitBall);
  const sonarShowWeeds = useAppStore((s) => s.sonarShowWeeds);

  const terrainGroupRef = useRef<THREE.Group>(null);
  const fishGroupRef = useRef<THREE.Group>(null);
  const weedGroupRef = useRef<THREE.Group>(null);
  const boatBobRef = useRef<THREE.Group>(null);

  // Pre-build 48 seabed columns across the 40m world so terrain scrolls smoothly
  const bedSamples = useMemo(() => {
    const count = 48;
    const step = SONAR_WORLD_SPAN / count;
    return Array.from({ length: count }, (_, i) => {
      const wx = i * step;
      const sample = sampleSeabed(wx, sonarScenario);
      return { wx, ...sample };
    });
  }, [sonarScenario]);

  const halfAngle = getBeamHalfAngleRad(sonarFreqKHz);
  const coneHeight = TANK_HEIGHT - 0.18;
  const coneRadius = Math.tan(halfAngle) * coneHeight * 0.92;

  useFrame(({ clock }) => {
    const boatX = sonarSimClock.boatX;
    const t = clock.getElapsedTime();

    if (boatBobRef.current) {
      boatBobRef.current.position.y = SURFACE_Y + 0.14 + Math.sin(t * 2.2) * 0.025;
      boatBobRef.current.rotation.z = Math.sin(t * 1.7) * 0.03;
    }

    // Reposition seabed strips relative to boatX
    if (terrainGroupRef.current) {
      const children = terrainGroupRef.current.children;
      for (let i = 0; i < bedSamples.length && i < children.length; i++) {
        const s = bedSamples[i];
        const dx = shortestWrappedDx(s.wx, boatX);
        const mesh = children[i];
        if (Math.abs(dx) <= VIEW_METERS_HALF + 0.6) {
          mesh.visible = true;
          mesh.position.x = dxToWorldX(dx);
        } else {
          mesh.visible = false;
        }
      }
    }

    // Reposition weeds
    if (weedGroupRef.current) {
      const children = weedGroupRef.current.children;
      let wi = 0;
      for (let i = 0; i < bedSamples.length && wi < children.length; i++) {
        const s = bedSamples[i];
        if (!s.hasWeed) continue;
        const dx = shortestWrappedDx(s.wx, boatX);
        const mesh = children[wi++];
        if (sonarShowWeeds && Math.abs(dx) <= VIEW_METERS_HALF) {
          mesh.visible = true;
          mesh.position.x = dxToWorldX(dx);
          mesh.position.y = depthToY(s.depthMeters) + 0.12;
        } else {
          mesh.visible = false;
        }
      }
      for (; wi < children.length; wi++) children[wi].visible = false;
    }

    // Reposition fish / baitball targets dynamically
    if (fishGroupRef.current) {
      const targets = getSonarTargets(sonarScenario, sonarSimClock.time, sonarShowBaitBall);
      const children = fishGroupRef.current.children;
      const tanHalf = Math.tan(halfAngle);
      for (let i = 0; i < children.length; i++) {
        const node = children[i] as THREE.Mesh;
        if (i >= targets.length) {
          node.visible = false;
          continue;
        }
        const tgt = targets[i];
        const dx = shortestWrappedDx(tgt.worldX, boatX);
        if (Math.abs(dx) <= VIEW_METERS_HALF) {
          node.visible = true;
          node.position.x = dxToWorldX(dx);
          node.position.y = depthToY(tgt.depthMeters);
          node.position.z = tgt.kind === 'baitball' ? ((i % 3) - 1) * 0.14 : ((i % 2) - 0.5) * 0.18;
          const insideCone = Math.abs(dx) <= tgt.depthMeters * tanHalf;
          const mat = node.material as THREE.MeshStandardMaterial;
          if (mat) {
            mat.emissiveIntensity = insideCone ? 0.65 : 0.1;
          }
        } else {
          node.visible = false;
        }
      }
    }
  });

  const maxTargetSlots = 16;

  return (
    <group>
      {/* Ocean Tank Frame */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[TANK_WIDTH, TANK_HEIGHT, TANK_DEPTH]} />
        <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.12} depthWrite={false} />
      </mesh>
      <mesh position={[0, SURFACE_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[TANK_WIDTH, TANK_DEPTH]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.32} side={THREE.DoubleSide} />
      </mesh>
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(TANK_WIDTH, TANK_HEIGHT, TANK_DEPTH)]} />
        <lineBasicMaterial color="#0284c7" transparent opacity={0.35} />
      </lineSegments>

      {/* Moving Boat Hull + Sonar Transducer + Acoustic Cone */}
      <group ref={boatBobRef} position={[0, SURFACE_Y + 0.14, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.25, 0.2, 0.72]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        <mesh position={[0.1, 0.18, 0]} castShadow>
          <boxGeometry args={[0.52, 0.18, 0.52]} />
          <meshStandardMaterial color="#0284c7" roughness={0.4} />
        </mesh>
        {/* Transducer pod under hull */}
        <mesh position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.08, 12]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {/* Translucent Acoustic Sonar Cone */}
        <mesh position={[0, -0.14 - coneHeight / 2, 0]}>
          <coneGeometry args={[coneRadius, coneHeight, 32, 1, true]} />
          <meshBasicMaterial
            color={sonarFreqKHz === 200 ? '#0ea5e9' : '#f59e0b'}
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <LabelPin
          position={[0, 0.45, 0]}
          text={sonarFreqKHz === 200 ? '200kHz 窄波精准探测' : '83kHz 宽波大范围扫鱼'}
          tone={sonarFreqKHz === 200 ? 'sky' : 'amber'}
        />
      </group>

      {/* Scrolling Seabed Columns */}
      <group ref={terrainGroupRef}>
        {bedSamples.map((s, idx) => {
          const topY = depthToY(s.depthMeters);
          const colHeight = Math.max(0.12, topY - BOTTOM_Y);
          const color =
            s.hardness > 0.8
              ? sonarScenario === 'wreck_drop'
                ? '#9a3412'
                : '#475569'
              : s.hardness > 0.45
              ? '#94a3b8'
              : '#dfc39d';
          return (
            <mesh key={idx} position={[0, BOTTOM_Y + colHeight / 2, 0]} receiveShadow>
              <boxGeometry args={[0.32, colHeight, TANK_DEPTH * 0.92]} />
              <meshStandardMaterial color={color} roughness={0.9} />
            </mesh>
          );
        })}
      </group>

      {/* Scrolling Seaweed Clusters */}
      <group ref={weedGroupRef}>
        {Array.from({ length: 12 }).map((_, idx) => (
          <mesh key={idx} visible={false}>
            <coneGeometry args={[0.07, 0.28, 6]} />
            <meshStandardMaterial color="#16a34a" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Scrolling Fish & Baitball Targets */}
      <group ref={fishGroupRef}>
        {Array.from({ length: maxTargetSlots }).map((_, idx) => {
          const isBait = idx >= 5;
          return (
            <mesh key={idx} visible={false} scale={isBait ? [1, 0.65, 0.55] : [1.8, 0.78, 0.5]}>
              <sphereGeometry args={[isBait ? 0.065 : 0.11, 12, 10]} />
              <meshStandardMaterial
                color={isBait ? '#38bdf8' : '#eab308'}
                emissive={isBait ? '#0284c7' : '#f59e0b'}
                emissiveIntensity={0.2}
                roughness={0.35}
              />
            </mesh>
          );
        })}
      </group>

      <LabelPin position={[-1.95, -1.25, 0]} text="软泥沙=细线 / 硬礁石=粗红底线" tone="rose" />
    </group>
  );
}
