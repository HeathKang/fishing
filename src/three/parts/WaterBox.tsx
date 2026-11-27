import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  SEABED_Y,
  TANK_HALF_W,
  TANK_WATER_HEIGHT,
  WATER_SURFACE_Y,
  type SeaTerrainType,
} from '../../physics/seaRigPhysics';

interface WaterBoxProps {
  currentSpeed: number;
  terrain: SeaTerrainType;
  waterPreset?: 'sea' | 'tai';
  timeOfDay?: 'day' | 'night';
  lineEntryX?: number;
}

const TANK_W = TANK_HALF_W * 2;
const TANK_D = 2.55;
const TANK_MID_Y = (WATER_SURFACE_Y + SEABED_Y) * 0.5;

const SURFACE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uWaveAmp;
  uniform float uCurrentSpeed;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vWaveH;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float drift = uTime * (0.85 + uCurrentSpeed * 0.22);
    float w1 = sin(pos.x * 2.6 - drift) * cos(pos.y * 1.9 + uTime * 0.7);
    float w2 = sin((pos.x + pos.y) * 4.2 - drift * 1.4) * 0.45;
    float h = (w1 + w2) * uWaveAmp;
    pos.z += h;
    vWaveH = h;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SURFACE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uLineEntryX;
  uniform float uNight;
  uniform float uCalm;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vWaveH;

  void main() {
    vec3 dayShallow = vec3(0.24, 0.67, 0.78);
    vec3 dayDeep = vec3(0.11, 0.48, 0.63);
    vec3 nightCol = vec3(0.05, 0.22, 0.36);

    vec3 baseCol = mix(mix(dayDeep, dayShallow, clamp(vWaveH * 9.0 + 0.5, 0.0, 1.0)), nightCol, uNight);

    // Concentric ripple rings around fishing line entry point
    float distEntry = length(vec2(vWorldPos.x - uLineEntryX, vWorldPos.z));
    float ripplePhase = distEntry * 18.0 - uTime * 4.4;
    float rippleEnv = exp(-distEntry * 2.15) * step(0.02, distEntry);
    float ripple = smoothstep(0.55, 0.98, sin(ripplePhase)) * rippleEnv * 0.42;

    // Gentle Fresnel & edge highlight
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - max(dot(V, vec3(0.0, 1.0, 0.0)), 0.0), 2.4);
    float crestFoam = smoothstep(0.028, 0.06, vWaveH) * (1.0 - uCalm) * 0.35;

    vec3 col = baseCol + vec3(0.75, 0.94, 1.0) * (fres * 0.28 + crestFoam + ripple);
    float alpha = mix(0.42, 0.56, clamp(fres + ripple * 0.5, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha);
  }
`;

const CAUSTIC_SEABED_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vElev;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vElev = position.z;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CAUSTIC_SEABED_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uNight;
  uniform float uIsRock;
  uniform float uIsTai;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vElev;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float voronoiCaustic(vec2 uv, float t) {
    vec2 i = floor(uv);
    vec2 f = fract(uv);
    float minD = 1.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 g = vec2(float(x), float(y));
        float h = hash21(i + g);
        vec2 o = 0.5 + 0.42 * sin(t + 6.2831 * vec2(h, fract(h * 17.3)));
        vec2 r = g + o - f;
        minD = min(minD, dot(r, r));
      }
    }
    return pow(clamp(minD, 0.0, 1.0), 1.6);
  }

  void main() {
    vec3 sandDay = vec3(0.76, 0.69, 0.56);
    vec3 rockDay = vec3(0.36, 0.39, 0.44);
    vec3 taiBed = vec3(0.58, 0.53, 0.42);
    vec3 nightBed = vec3(0.11, 0.17, 0.25);

    vec3 base = mix(sandDay, rockDay, uIsRock);
    base = mix(base, taiBed, uIsTai);
    base = mix(base, nightBed, uNight * 0.86);

    // Subtle elevation AO shading in troughs
    base *= clamp(0.86 + vElev * 0.75, 0.68, 1.12);

    // Dual-layer Voronoi water caustics
    vec2 cUv = vWorldPos.xz * 2.15;
    float c1 = voronoiCaustic(cUv + vec2(uTime * 0.14, uTime * 0.08), uTime * 1.15);
    float c2 = voronoiCaustic(cUv * 1.35 - vec2(uTime * 0.11, -uTime * 0.09), uTime * 0.9);
    float caustic = clamp((c1 + c2) * 0.58, 0.0, 1.0);
    float causticStrength = mix(0.34, 0.08, uIsTai) * mix(1.0, 0.22, uNight);

    // Night boat emerald lure glow pool near stern/center
    float lampDist = length(vWorldPos.xz - vec2(-0.45, 0.0));
    float lampPool = exp(-lampDist * 0.95) * uNight * 0.42;

    vec3 col = base + vec3(0.45, 0.88, 0.96) * caustic * causticStrength + vec3(0.14, 0.88, 0.54) * lampPool;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function WaterBox({
  currentSpeed,
  terrain,
  waterPreset = 'sea',
  timeOfDay = 'day',
  lineEntryX = -0.55,
}: WaterBoxProps) {
  const isNight = waterPreset === 'sea' && timeOfDay === 'night';
  const isCalm = waterPreset === 'tai';

  const glassEdgesGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(TANK_W, TANK_WATER_HEIGHT, TANK_D);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, []);

  const seabedGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(TANK_W - 0.06, TANK_D - 0.06, 48, 24);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      let z = 0;
      if (waterPreset === 'tai') {
        z = Math.sin(x * 1.2) * 0.03 + Math.cos(y * 1.6) * 0.02;
      } else if (terrain === 'rock') {
        z = Math.sin(x * 2.5) * 0.07 + Math.cos(y * 3.1 + x) * 0.05;
      } else if (terrain === 'wreck') {
        // Gentle mud channel dipping toward the wreck on +X side
        z = Math.sin(x * 1.8) * 0.04 - Math.exp(-Math.pow(x - 0.65, 2) * 1.2) * 0.06;
      } else {
        // Rolling yellow croaker sand dunes
        z = Math.sin(x * 3.2 + y * 0.8) * 0.045 + Math.cos(y * 2.4) * 0.025;
      }
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  }, [terrain, waterPreset]);

  useEffect(() => {
    return () => {
      glassEdgesGeo.dispose();
    };
  }, [glassEdgesGeo]);

  useEffect(() => {
    return () => {
      seabedGeo.dispose();
    };
  }, [seabedGeo]);

  const surfaceUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWaveAmp: { value: 0.032 },
      uCurrentSpeed: { value: 3 },
      uLineEntryX: { value: -0.55 },
      uNight: { value: 0 },
      uCalm: { value: 0 },
    }),
    []
  );

  const seabedUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uNight: { value: 0 },
      uIsRock: { value: 0 },
      uIsTai: { value: 0 },
    }),
    []
  );

  const particlesRef = useRef<THREE.Points>(null);

  const particlePositions = useMemo(() => {
    const count = 110;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * (TANK_W - 0.35);
      arr[i * 3 + 1] = SEABED_Y + 0.14 + Math.random() * (TANK_WATER_HEIGHT - 0.28);
      arr[i * 3 + 2] = (Math.random() - 0.5) * (TANK_D - 0.35);
    }
    return arr;
  }, []);

  const surfaceMatRef = useRef<THREE.ShaderMaterial>(null);
  const seabedMatRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((_, delta) => {
    const sMat = surfaceMatRef.current;
    const bMat = seabedMatRef.current;
    if (sMat) {
      sMat.uniforms.uTime.value += delta;
      sMat.uniforms.uWaveAmp.value = isCalm ? 0.004 : 0.022 + (currentSpeed / 10) * 0.035;
      sMat.uniforms.uCurrentSpeed.value = currentSpeed;
      sMat.uniforms.uLineEntryX.value = lineEntryX;
      sMat.uniforms.uNight.value = isNight ? 1 : 0;
      sMat.uniforms.uCalm.value = isCalm ? 1 : 0;
    }
    if (bMat) {
      bMat.uniforms.uTime.value += delta;
      bMat.uniforms.uNight.value = isNight ? 1 : 0;
      bMat.uniforms.uIsRock.value = terrain === 'rock' ? 1 : 0;
      bMat.uniforms.uIsTai.value = isCalm ? 1 : 0;
    }
    const pts = particlesRef.current;
    if (pts && currentSpeed > 0.05 && !isCalm) {
      const posAttr = pts.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const vx = currentSpeed * 0.24 * delta;
      const half = TANK_HALF_W - 0.15;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] += vx;
        if (arr[i] > half) arr[i] = -half;
      }
      posAttr.needsUpdate = true;
    }
  });

  const wallColor = isCalm ? '#3b9fa8' : isNight ? '#113a5e' : '#1b7a9e';
  const glassEdgeColor = isNight ? '#38bdf8' : '#244763';

  return (
    <group>
      {/* Aquarium Museum Water Volume */}
      <mesh position={[0, TANK_MID_Y, 0]}>
        <boxGeometry args={[TANK_W, TANK_WATER_HEIGHT, TANK_D]} />
        <meshPhysicalMaterial
          color={wallColor}
          transparent
          opacity={isCalm ? 0.14 : isNight ? 0.24 : 0.18}
          roughness={0.08}
          metalness={0.0}
          depthWrite={false}
        />
      </mesh>

      {/* Crisp Blueprint Corner Frame */}
      <lineSegments geometry={glassEdgesGeo} position={[0, TANK_MID_Y, 0]}>
        <lineBasicMaterial color={glassEdgeColor} transparent opacity={isNight ? 0.48 : 0.28} />
      </lineSegments>

      {/* Animated Wave Water Surface with Line-Entry Ripples */}
      <mesh position={[0, WATER_SURFACE_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[TANK_W - 0.03, TANK_D - 0.03, 56, 28]} />
        <shaderMaterial
          ref={surfaceMatRef}
          vertexShader={SURFACE_VERT}
          fragmentShader={SURFACE_FRAG}
          uniforms={surfaceUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Voronoi Caustics Sculpted Seabed (elevated above plinth inner plate so troughs never poke through) */}
      <mesh position={[0, SEABED_Y + 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow geometry={seabedGeo}>
        <shaderMaterial
          ref={seabedMatRef}
          vertexShader={CAUSTIC_SEABED_VERT}
          fragmentShader={CAUSTIC_SEABED_FRAG}
          uniforms={seabedUniforms}
        />
      </mesh>

      {/* Beveled Architectural Tank Plinth (strictly below SEABED_Y to prevent z-fighting) */}
      <mesh position={[0, -1.61, 0]} castShadow receiveShadow>
        <boxGeometry args={[TANK_W + 0.22, 0.14, TANK_D + 0.22]} />
        <meshStandardMaterial color="#24304a" roughness={0.62} metalness={0.18} />
      </mesh>
      <mesh position={[0, -1.525, 0]}>
        <boxGeometry args={[TANK_W + 0.16, 0.03, TANK_D + 0.16]} />
        <meshStandardMaterial color={isNight ? '#1d4d6b' : '#c9beaa'} roughness={0.5} />
      </mesh>

      {/* Depth tick marks on front-right acrylic pillar */}
      {waterPreset === 'sea' &&
        [-0.85, -0.25, 0.35, 0.95].map((y, idx) => (
          <mesh key={idx} position={[TANK_HALF_W + 0.01, y, TANK_D * 0.5 + 0.008]}>
            <boxGeometry args={[0.1, 0.018, 0.012]} />
            <meshBasicMaterial color={isNight ? '#60a5fa' : '#475569'} />
          </mesh>
        ))}

      {/* Reef Boulders (Rocky Terrain) */}
      {terrain === 'rock' && waterPreset === 'sea' && (
        <group>
          {[
            { pos: [0.45, SEABED_Y + 0.22, -0.1] as [number, number, number], s: [0.58, 0.46, 0.54] as [number, number, number], r: 0.3 },
            { pos: [1.18, SEABED_Y + 0.32, 0.18] as [number, number, number], s: [0.74, 0.64, 0.6] as [number, number, number], r: -0.45 },
            { pos: [-0.45, SEABED_Y + 0.16, 0.32] as [number, number, number], s: [0.46, 0.32, 0.42] as [number, number, number], r: 0.9 },
            { pos: [1.65, SEABED_Y + 0.24, -0.26] as [number, number, number], s: [0.48, 0.42, 0.48] as [number, number, number], r: 1.2 },
          ].map((rock, idx) => (
            <mesh key={idx} position={rock.pos} scale={rock.s} rotation={[0.15, rock.r, 0.1]} castShadow receiveShadow>
              <dodecahedronGeometry args={[0.56, 0]} />
              <meshStandardMaterial color={isNight ? '#263447' : '#535e6b'} roughness={0.92} flatShading />
            </mesh>
          ))}
        </group>
      )}

      {/* Sunken Hull Ribcage / Wreck Terrain */}
      {terrain === 'wreck' && waterPreset === 'sea' && (
        <group position={[0.72, SEABED_Y + 0.22, 0.04]} rotation={[0.04, -0.32, -0.14]}>
          {/* Keel spine */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.38, 0.16, 0.46]} />
            <meshStandardMaterial color={isNight ? '#2c2927' : '#5e493b'} roughness={0.88} />
          </mesh>
          {/* Tilted wooden/rusted ribs */}
          {[-0.48, -0.22, 0.05, 0.32, 0.54].map((xOff, idx) => (
            <group key={idx} position={[xOff, 0.16, 0]}>
              <mesh position={[0, 0.08, 0.2]} rotation={[0.25, 0, 0.06]} castShadow>
                <boxGeometry args={[0.075, 0.44, 0.06]} />
                <meshStandardMaterial color={isNight ? '#332f2c' : '#6c5343'} roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.06, -0.2]} rotation={[-0.28, 0, -0.05]} castShadow>
                <boxGeometry args={[0.075, 0.38, 0.06]} />
                <meshStandardMaterial color={isNight ? '#332f2c' : '#6c5343'} roughness={0.9} />
              </mesh>
            </group>
          ))}
          {/* Broken bow plate */}
          <mesh position={[-0.68, 0.14, 0]} rotation={[0, 0, 0.48]} castShadow>
            <boxGeometry args={[0.28, 0.34, 0.44]} />
            <meshStandardMaterial color={isNight ? '#2c3542' : '#4a5568'} roughness={0.85} metalness={0.25} />
          </mesh>
        </group>
      )}

      {/* Pond Vegetation for Stillwater Tai Contrast */}
      {isCalm && (
        <group>
          {[
            [-1.35, -0.5],
            [-1.2, 0.45],
            [1.42, -0.35],
            [1.6, 0.3],
          ].map(([x, z], idx) => (
            <mesh key={idx} position={[x, SEABED_Y + 0.35, z]} rotation={[0, 0, idx % 2 === 0 ? 0.12 : -0.14]}>
              <cylinderGeometry args={[0.015, 0.025, 0.72, 6]} />
              <meshStandardMaterial color="#3d8c66" roughness={0.85} />
            </mesh>
          ))}
        </group>
      )}

      {/* Suspended Marine Current Plankton / Flow Tracer Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={isCalm ? '#9dd8c8' : isNight ? '#5ce1e6' : '#e0f4fa'}
          size={isCalm ? 0.032 : 0.044}
          transparent
          opacity={isCalm ? 0.45 : isNight ? 0.65 : 0.72}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
