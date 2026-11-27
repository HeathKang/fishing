import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  SEABED_Y,
  TANK_WATER_HEIGHT,
  getSpeciesBandMeters,
  type SeaBiteState,
  type TargetSpeciesId,
} from '../../physics/seaRigPhysics';

function applySwimShader(
  material: THREE.MeshStandardMaterial,
  uniforms: { uTime: { value: number }; uSpeed: { value: number }; uAmp: { value: number }; uPhase: { value: number } },
  axis: 'x' | 'y' = 'y'
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uSpeed = uniforms.uSpeed;
    shader.uniforms.uAmp = uniforms.uAmp;
    shader.uniforms.uPhase = uniforms.uPhase;

    shader.vertexShader =
      `uniform float uTime;\nuniform float uSpeed;\nuniform float uAmp;\nuniform float uPhase;\n` +
      shader.vertexShader;

    const tailFactor =
      axis === 'y'
        ? `float tailW = smoothstep(0.18, -0.32, transformed.y);\nfloat sway = sin(uTime * uSpeed + transformed.y * 12.0 + uPhase) * uAmp * tailW;\ntransformed.z += sway;`
        : `float tailW = smoothstep(0.18, -0.35, transformed.x);\nfloat sway = sin(uTime * uSpeed + transformed.x * 11.0 + uPhase) * uAmp * tailW;\ntransformed.z += sway;`;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>\n${tailFactor}`
    );
  };
  material.customProgramCacheKey = () => `swim-${axis}`;
}

export function CroakerFishMesh({
  scale = 1,
  speed = 4.2,
  phase = 0,
  goldTone = '#d9a441',
  bellyTone = '#f1e7cc',
}: {
  scale?: number;
  speed?: number;
  phase?: number;
  goldTone?: string;
  bellyTone?: string;
}) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uAmp: { value: 0.05 },
      uPhase: { value: phase },
    }),
    [phase, speed]
  );

  const { bodyGeo, bodyMat, finGeo, tailGeo } = useMemo(() => {
    const profile: THREE.Vector2[] = [];
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0=tail peduncle (-0.28), 1=snout (+0.24)
      const y = -0.26 + t * 0.5;
      const r =
        t < 0.14
          ? 0.015 + t * 0.16
          : Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.072;
      profile.push(new THREE.Vector2(Math.max(0.004, r), y));
    }
    const geo = new THREE.LatheGeometry(profile, 18);
    // Compress slightly side-to-side (Z axis) for realistic croaker profile
    geo.scale(1.08, 1.0, 0.58);
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: goldTone,
      roughness: 0.28,
      metalness: 0.22,
    });
    applySwimShader(mat, uniforms, 'y');

    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0.14);
    finShape.quadraticCurveTo(0.09, 0.05, 0.04, -0.09);
    finShape.lineTo(0, -0.13);
    const fGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.008, bevelEnabled: false });

    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0.02);
    tailShape.lineTo(-0.07, -0.11);
    tailShape.lineTo(0, -0.075);
    tailShape.lineTo(0.07, -0.11);
    tailShape.closePath();
    const tGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.008, bevelEnabled: false });
    tGeo.rotateY(Math.PI / 2);

    return { bodyGeo: geo, bodyMat: mat, finGeo: fGeo, tailGeo: tGeo };
  }, [goldTone, uniforms]);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      bodyMat.dispose();
      finGeo.dispose();
      tailGeo.dispose();
    };
  }, [bodyGeo, bodyMat, finGeo, tailGeo]);

  useFrame((_, delta) => {
    uniforms.uTime.value += delta;
    uniforms.uSpeed.value = speed;
  });

  // Built pointing +Y in lathe, rotated -PI/2 around Z so snout faces +X
  return (
    <group scale={scale} rotation={[0, 0, -Math.PI / 2]}>
      <mesh geometry={bodyGeo} material={bodyMat} castShadow />
      {/* Pale silver belly stripe */}
      <mesh position={[-0.025, 0.02, 0]} scale={[0.52, 0.72, 0.42]}>
        <sphereGeometry args={[0.078, 12, 10]} />
        <meshStandardMaterial color={bellyTone} roughness={0.35} />
      </mesh>
      {/* Dorsal & forked tail fins */}
      <mesh geometry={finGeo} position={[0.04, 0.01, -0.004]} rotation={[0, Math.PI / 2, 0]}>
        <meshStandardMaterial color="#b98026" roughness={0.45} transparent opacity={0.88} />
      </mesh>
      <mesh geometry={tailGeo} position={[-0.004, -0.25, 0]}>
        <meshStandardMaterial color="#b98026" roughness={0.45} transparent opacity={0.9} />
      </mesh>
      {/* Eyes */}
      <mesh position={[0.032, 0.165, 0.026]}>
        <sphereGeometry args={[0.014, 10, 10]} />
        <meshStandardMaterial color="#111827" roughness={0.12} />
      </mesh>
      <mesh position={[0.032, 0.165, -0.026]}>
        <sphereGeometry args={[0.014, 10, 10]} />
        <meshStandardMaterial color="#111827" roughness={0.12} />
      </mesh>
    </group>
  );
}

export function HairtailFishMesh({
  scale = 1,
  speed = 3.2,
  phase = 0,
}: {
  scale?: number;
  speed?: number;
  phase?: number;
}) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uAmp: { value: 0.068 },
      uPhase: { value: phase },
    }),
    [phase, speed]
  );

  const { bladeGeo, bladeMat, dorsalGeo } = useMemo(() => {
    const profile: THREE.Vector2[] = [];
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 = whip tail (-0.52), 1 = pointed snout (+0.38)
      const y = -0.52 + t * 0.9;
      let r = 0.04;
      if (t < 0.25) {
        r = 0.004 + (t / 0.25) * 0.024;
      } else if (t < 0.85) {
        r = 0.028 + Math.sin(((t - 0.25) / 0.6) * Math.PI * 0.72) * 0.024;
      } else {
        r = (1 - (t - 0.85) / 0.15) * 0.044;
      }
      profile.push(new THREE.Vector2(Math.max(0.003, r), y));
    }
    const geo = new THREE.LatheGeometry(profile, 14);
    // Razor-thin silver ribbon body
    geo.scale(1.15, 1.0, 0.22);
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: '#dce7f2',
      metalness: 0.86,
      roughness: 0.14,
      emissive: '#38bdf8',
      emissiveIntensity: 0.08,
    });
    applySwimShader(mat, uniforms, 'y');

    const dShape = new THREE.Shape();
    dShape.moveTo(0, 0.28);
    dShape.lineTo(0.026, 0.22);
    dShape.lineTo(0.024, -0.35);
    dShape.lineTo(0, -0.45);
    const dGeo = new THREE.ExtrudeGeometry(dShape, { depth: 0.005, bevelEnabled: false });

    return { bladeGeo: geo, bladeMat: mat, dorsalGeo: dGeo };
  }, [uniforms]);

  useEffect(() => {
    return () => {
      bladeGeo.dispose();
      bladeMat.dispose();
      dorsalGeo.dispose();
    };
  }, [bladeGeo, bladeMat, dorsalGeo]);

  useFrame((_, delta) => {
    uniforms.uTime.value += delta;
    uniforms.uSpeed.value = speed;
  });

  // Real night hairtail hover almost vertically head-up waiting to ambush above!
  return (
    <group scale={scale} rotation={[0, 0, -0.18]}>
      <mesh geometry={bladeGeo} material={bladeMat} castShadow />
      <mesh geometry={dorsalGeo} position={[-0.038, 0, -0.002]} rotation={[0, Math.PI, 0]}>
        <meshStandardMaterial color="#a8c3de" metalness={0.65} roughness={0.25} transparent opacity={0.85} />
      </mesh>
      {/* Predator eyes */}
      <mesh position={[0.015, 0.31, 0.011]}>
        <sphereGeometry args={[0.013, 8, 8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.1} />
      </mesh>
      <mesh position={[0.015, 0.31, -0.011]}>
        <sphereGeometry args={[0.013, 8, 8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.1} />
      </mesh>
    </group>
  );
}

interface FishSchoolProps {
  species: TargetSpeciesId;
  waterDepthMeters: number;
  hookWorldPos: [number, number, number];
  seaBiteState: SeaBiteState;
}

interface PatrolSeed {
  xBase: number;
  zBase: number;
  fracY: number;
  radius: number;
  speed: number;
  phase: number;
  scale: number;
}

const SCHOOL_SEEDS: PatrolSeed[] = [
  { xBase: -0.35, zBase: 0.16, fracY: 0.32, radius: 0.42, speed: 0.65, phase: 0.0, scale: 1.04 },
  { xBase: 0.88, zBase: -0.22, fracY: 0.55, radius: 0.55, speed: 0.52, phase: 1.8, scale: 0.96 },
  { xBase: -1.15, zBase: -0.3, fracY: 0.72, radius: 0.48, speed: 0.6, phase: 3.1, scale: 0.88 },
  { xBase: 0.28, zBase: 0.38, fracY: 0.25, radius: 0.52, speed: 0.48, phase: 4.5, scale: 0.92 },
  { xBase: 1.45, zBase: 0.12, fracY: 0.82, radius: 0.36, speed: 0.58, phase: 5.2, scale: 0.85 },
];

export function FishSchool({
  species,
  waterDepthMeters,
  hookWorldPos,
  seaBiteState,
}: FishSchoolProps) {
  const heroRef = useRef<THREE.Group>(null);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const heroPos = useRef(new THREE.Vector3(-0.35, SEABED_Y + 0.45, 0.18));

  const [bandBotMeters, bandTopMeters] = getSpeciesBandMeters(species, waterDepthMeters);
  const depthSafe = Math.max(2, waterDepthMeters);
  const yBandLow = SEABED_Y + (bandBotMeters / depthSafe) * TANK_WATER_HEIGHT;
  const yBandHigh = SEABED_Y + (bandTopMeters / depthSafe) * TANK_WATER_HEIGHT;
  const clampedLow = Math.max(SEABED_Y + 0.22, Math.min(yBandLow, yBandHigh));
  const clampedHigh = Math.max(clampedLow + 0.14, Math.min(SEABED_Y + TANK_WATER_HEIGHT - 0.24, yBandHigh));

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    // 1. Hero fish choreography reacting directly to seaBiteState
    const hero = heroRef.current;
    if (hero) {
      const target = new THREE.Vector3();
      const idleTargetY = THREE.MathUtils.lerp(clampedLow, clampedHigh, 0.55) + Math.sin(t * 1.4) * 0.08;
      if (seaBiteState === 'idle') {
        target.set(
          -0.2 + Math.cos(t * 0.58) * 0.56,
          idleTargetY,
          0.16 + Math.sin(t * 0.72) * 0.26
        );
      } else if (seaBiteState === 'nibble') {
        // Nosy approach pecking right beside the baited hook
        const peckX = hookWorldPos[0] + (species === 'hairtail' ? -0.14 : -0.22 + Math.sin(t * 7.5) * 0.045);
        const peckY = hookWorldPos[1] + (species === 'hairtail' ? -0.22 + Math.sin(t * 7.5) * 0.04 : 0.03);
        target.set(peckX, peckY, hookWorldPos[2] + 0.04);
      } else {
        // Hooked thrashing!
        const thrash = Math.sin(t * 18) * 0.055;
        target.set(
          hookWorldPos[0] + thrash,
          hookWorldPos[1] + (species === 'hairtail' ? -0.26 : -0.06) + Math.cos(t * 14) * 0.035,
          hookWorldPos[2] + Math.sin(t * 12) * 0.04
        );
      }

      heroPos.current.lerp(target, Math.min(1, delta * (seaBiteState === 'hooked' ? 14 : 4.2)));
      hero.position.copy(heroPos.current);

      if (species === 'hairtail') {
        hero.rotation.z = seaBiteState === 'hooked' ? Math.sin(t * 18) * 0.28 : 0.14 * Math.sin(t * 1.1);
        hero.rotation.y = seaBiteState === 'nibble' ? 0.2 : Math.sin(t * 0.7) * 0.35;
      } else {
        const dx = target.x - hero.position.x;
        if (Math.abs(dx) > 0.01) {
          hero.rotation.y = dx >= 0 ? 0 : Math.PI;
        } else if (seaBiteState !== 'idle') {
          hero.rotation.y = 0; // face right toward hook
        }
        hero.rotation.z = seaBiteState === 'hooked' ? Math.sin(t * 17) * 0.24 : 0;
      }
    }

    // 2. Supporting school patrols gently within target species water layer
    for (let i = 1; i < SCHOOL_SEEDS.length; i++) {
      const grp = refs.current[i];
      if (!grp) continue;
      const seed = SCHOOL_SEEDS[i];
      const ang = t * seed.speed + seed.phase;
      const x = THREE.MathUtils.clamp(seed.xBase + Math.cos(ang) * seed.radius, -2.05, 2.05);
      const z = THREE.MathUtils.clamp(seed.zBase + Math.sin(ang * 0.85) * 0.28, -0.78, 0.78);
      const baseY = THREE.MathUtils.lerp(clampedLow, clampedHigh, seed.fracY);
      const y = baseY + Math.sin(t * 1.25 + seed.phase) * 0.09;
      grp.position.set(x, y, z);

      if (species === 'hairtail') {
        grp.rotation.y = Math.sin(ang * 0.4) * 0.4;
      } else {
        const vx = -Math.sin(ang);
        const vz = Math.cos(ang * 0.85);
        grp.rotation.y = Math.atan2(-vz, vx);
      }
    }
  });

  const isHooked = seaBiteState === 'hooked';

  const renderFishModel = (seed: PatrolSeed, isHero: boolean) => {
    const swimSpeed = isHero && isHooked ? 12.5 : isHero && seaBiteState === 'nibble' ? 7.4 : 4.2;
    if (species === 'hairtail') {
      return <HairtailFishMesh scale={seed.scale} speed={swimSpeed} phase={seed.phase} />;
    }
    if (species === 'bream') {
      return (
        <CroakerFishMesh
          scale={seed.scale * 0.96}
          speed={swimSpeed}
          phase={seed.phase}
          goldTone="#5f6f85"
          bellyTone="#cfd8e3"
        />
      );
    }
    if (species === 'tai') {
      return (
        <CroakerFishMesh
          scale={seed.scale * 0.82}
          speed={swimSpeed * 0.85}
          phase={seed.phase}
          goldTone="#7e8f61"
          bellyTone="#d7dec6"
        />
      );
    }
    return <CroakerFishMesh scale={seed.scale} speed={swimSpeed} phase={seed.phase} />;
  };

  return (
    <group>
      {/* Hero Interactive Fish */}
      <group ref={heroRef}>{renderFishModel(SCHOOL_SEEDS[0], true)}</group>

      {/* Companion School in Target Layer */}
      {SCHOOL_SEEDS.slice(1).map((seed, idx) => (
        <group
          key={`${species}-${idx + 1}`}
          ref={(el) => {
            refs.current[idx + 1] = el;
          }}
        >
          {renderFishModel(seed, false)}
        </group>
      ))}
    </group>
  );
}
