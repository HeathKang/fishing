import { useMemo } from 'react';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
  onClick?: () => void;
}

export function RodMesh({
  variant = 'boat',
  highlighted = false,
  onClick,
  length = 2.6,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: HighlightProps & {
  variant?: 'boat' | 'shore' | 'lure' | 'iso' | 'tai';
  length?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const emissive = highlighted ? '#0284c7' : '#000000';
  const emissiveIntensity = highlighted ? 0.35 : 0;
  const bodyColor =
    variant === 'boat'
      ? '#1e293b'
      : variant === 'shore'
      ? '#0f766e'
      : variant === 'lure'
      ? '#0369a1'
      : variant === 'iso'
      ? '#312e81'
      : '#7c2d12';
  const tipColor =
    variant === 'boat'
      ? '#f97316'
      : variant === 'shore' || variant === 'iso'
      ? '#facc15'
      : variant === 'lure'
      ? '#38bdf8'
      : '#ef4444';

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* EVA / Cork grip */}
      <mesh position={[-length * 0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.048, 0.052, length * 0.24, 14]} />
        <meshStandardMaterial
          color={variant === 'shore' ? '#b45309' : '#334155'}
          roughness={0.85}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Main tapered blank */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.015, 0.036, length * 0.72, 14]} />
        <meshStandardMaterial
          color={bodyColor}
          roughness={0.35}
          metalness={0.25}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Sensitive tip */}
      <mesh position={[length * 0.44, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.007, 0.015, length * 0.22, 12]} />
        <meshStandardMaterial
          color={tipColor}
          roughness={0.3}
          emissive={highlighted ? '#f97316' : tipColor}
          emissiveIntensity={highlighted ? 0.5 : 0.15}
        />
      </mesh>

      {/* Line guides for boat & shore rods */}
      {variant !== 'tai' &&
        [-0.1, 0.12, 0.3, 0.46, 0.54].map((frac, idx) => (
          <mesh
            key={idx}
            position={[length * frac, -0.025 + idx * 0.003, 0]}
            rotation={[0, Math.PI / 2, 0]}
          >
            <torusGeometry args={[0.026 - idx * 0.003, 0.004, 8, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
          </mesh>
        ))}
    </group>
  );
}

export function SpinningReelMesh({
  highlighted = false,
  onClick,
  position = [0, 0, 0],
  scale = 1,
}: HighlightProps & {
  position?: [number, number, number];
  scale?: number;
}) {
  const emissive = highlighted ? '#0284c7' : '#000000';
  const emissiveIntensity = highlighted ? 0.38 : 0;

  return (
    <group
      position={position}
      scale={scale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Stem connecting to rod */}
      <mesh position={[0, 0.11, 0]} castShadow>
        <boxGeometry args={[0.06, 0.16, 0.04]} />
        <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
      </mesh>
      {/* Main reel body */}
      <mesh position={[-0.04, 0, 0]} castShadow>
        <boxGeometry args={[0.18, 0.14, 0.12]} />
        <meshStandardMaterial
          color="#334155"
          metalness={0.45}
          roughness={0.35}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      {/* Metallic Spool */}
      <mesh position={[0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.095, 0.095, 0.14, 20]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.8}
          roughness={0.2}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      {/* Wound PE line inside spool */}
      <mesh position={[0.095, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.088, 0.088, 0.1, 20]} />
        <meshStandardMaterial color="#10b981" roughness={0.65} />
      </mesh>
      {/* Top Drag Knob */}
      <mesh position={[0.185, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.055, 0.035, 16]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Crank handle */}
      <mesh position={[-0.04, -0.06, 0.11]} rotation={[0.4, 0, 0]}>
        <boxGeometry args={[0.025, 0.16, 0.02]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[-0.04, -0.14, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.024, 0.024, 0.06, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} />
      </mesh>
    </group>
  );
}

export function CounterDrumReelMesh({
  highlighted = false,
  onClick,
  position = [0, 0, 0],
}: HighlightProps & { position?: [number, number, number] }) {
  const emissive = highlighted ? '#0284c7' : '#000000';
  const emissiveIntensity = highlighted ? 0.35 : 0;

  return (
    <group
      position={position}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Drum frame */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.11, 0.16, 20]} />
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.55}
          roughness={0.3}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      {/* Digital depth counter screen on top */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[0.13, 0.04, 0.1]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.4} />
      </mesh>
      {/* Star drag + handle */}
      <mesh position={[0.05, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.03, 8]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0.02, 0.05, 0.14]}>
        <boxGeometry args={[0.025, 0.14, 0.02]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
      </mesh>
    </group>
  );
}

export function SwivelSnapMesh({
  highlighted = false,
  onClick,
  position = [0, 0, 0],
  scale = 1,
}: HighlightProps & { position?: [number, number, number]; scale?: number }) {
  return (
    <group
      position={position}
      scale={scale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      <mesh position={[0, 0.06, 0]}>
        <torusGeometry args={[0.025, 0.007, 8, 16]} />
        <meshStandardMaterial
          color="#94a3b8"
          metalness={0.85}
          roughness={0.2}
          emissive={highlighted ? '#0284c7' : '#000000'}
          emissiveIntensity={highlighted ? 0.5 : 0}
        />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.075, 12]} />
        <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.065, 0]}>
        <torusGeometry args={[0.025, 0.007, 8, 16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function TeardropSinkerMesh({
  grams = 100,
  highlighted = false,
  onClick,
  position = [0, 0, 0],
}: HighlightProps & { grams?: number; position?: [number, number, number] }) {
  const s = 0.72 + (grams / 250) * 0.75;
  const emissive = highlighted ? '#0284c7' : '#000000';
  return (
    <group
      position={position}
      scale={s}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Top loop */}
      <mesh position={[0, 0.13, 0]}>
        <torusGeometry args={[0.02, 0.006, 8, 14]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Tapered neck */}
      <mesh position={[0, 0.05, 0]} castShadow>
        <coneGeometry args={[0.065, 0.16, 16]} />
        <meshStandardMaterial
          color="#475569"
          metalness={0.65}
          roughness={0.35}
          emissive={emissive}
          emissiveIntensity={highlighted ? 0.45 : 0}
        />
      </mesh>
      {/* Rounded teardrop base */}
      <mesh position={[0, -0.03, 0]} castShadow>
        <sphereGeometry args={[0.066, 16, 14]} />
        <meshStandardMaterial
          color="#475569"
          metalness={0.65}
          roughness={0.35}
          emissive={emissive}
          emissiveIntensity={highlighted ? 0.45 : 0}
        />
      </mesh>
    </group>
  );
}

export function HookMesh({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#64748b',
  highlighted = false,
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
  highlighted?: boolean;
}) {
  const geo = useMemo(() => {
    const pts = [
      new THREE.Vector3(0, 0.25, 0),
      new THREE.Vector3(0, 0.04, 0),
      new THREE.Vector3(0.03, -0.05, 0),
      new THREE.Vector3(0.1, -0.07, 0),
      new THREE.Vector3(0.16, -0.02, 0),
      new THREE.Vector3(0.15, 0.06, 0),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 32, 0.012, 8, false);
  }, []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Hook eye */}
      <mesh position={[0, 0.27, 0]}>
        <torusGeometry args={[0.022, 0.009, 8, 16]} />
        <meshStandardMaterial
          color={color}
          metalness={0.88}
          roughness={0.2}
          emissive={highlighted ? '#0284c7' : '#000000'}
          emissiveIntensity={highlighted ? 0.5 : 0}
        />
      </mesh>
      {/* Hook shank & bend */}
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial
          color={color}
          metalness={0.88}
          roughness={0.2}
          emissive={highlighted ? '#0284c7' : '#000000'}
          emissiveIntensity={highlighted ? 0.5 : 0}
        />
      </mesh>
    </group>
  );
}

export function BobberMesh({
  position = [0, 0, 0],
  scale = 1,
  highlighted = false,
  onClick,
}: HighlightProps & { position?: [number, number, number]; scale?: number }) {
  const segments = ['#ef4444', '#facc15', '#22c55e', '#ef4444', '#facc15', '#ef4444'];
  return (
    <group
      position={position}
      scale={scale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Painted visual tail segments */}
      {segments.map((c, idx) => (
        <mesh key={idx} position={[0, 0.14 + idx * 0.065, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.062, 10]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.2} />
        </mesh>
      ))}
      {/* Float body */}
      <mesh position={[0, -0.02, 0]} scale={[1, 2.2, 1]} castShadow>
        <sphereGeometry args={[0.045, 16, 14]} />
        <meshStandardMaterial
          color="#fef08a"
          roughness={0.3}
          emissive={highlighted ? '#f59e0b' : '#000000'}
          emissiveIntensity={highlighted ? 0.4 : 0}
        />
      </mesh>
      {/* Carbon foot */}
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.008, 0.006, 0.24, 8]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

export function AboFloatMesh({
  position = [0, 0, 0],
  scale = 1,
  highlighted = false,
  onClick,
}: HighlightProps & { position?: [number, number, number]; scale?: number }) {
  const emissive = highlighted ? '#0284c7' : '#000000';
  return (
    <group
      position={position}
      scale={scale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Bright orange upper dome */}
      <mesh position={[0, 0.03, 0]} scale={[1, 1.18, 1]} castShadow>
        <sphereGeometry args={[0.085, 18, 14]} />
        <meshStandardMaterial
          color="#f97316"
          roughness={0.28}
          emissive={emissive}
          emissiveIntensity={highlighted ? 0.4 : 0}
        />
      </mesh>
      {/* Yellow high-vis waist ring */}
      <mesh position={[0, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.068, 0.014, 8, 20]} />
        <meshStandardMaterial color="#facc15" roughness={0.3} />
      </mesh>
      {/* Dark lower collar */}
      <mesh position={[0, -0.075, 0]}>
        <cylinderGeometry args={[0.04, 0.025, 0.06, 14]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

export function SubFloatMesh({
  position = [0, 0, 0],
  scale = 1,
  highlighted = false,
  onClick,
}: HighlightProps & { position?: [number, number, number]; scale?: number }) {
  return (
    <group
      position={position}
      scale={scale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Orange rubber cushion (Karabou) */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.022, 0.016, 0.065, 10]} />
        <meshStandardMaterial color="#fb923c" />
      </mesh>
      {/* Inverted-cone current-catching sub-float */}
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.032, 0.15, 14]} />
        <meshStandardMaterial
          color="#334155"
          roughness={0.4}
          emissive={highlighted ? '#0284c7' : '#000000'}
          emissiveIntensity={highlighted ? 0.45 : 0}
        />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.064, 0.064, 0.022, 14]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
    </group>
  );
}

export function LureBaitClusterMesh({
  position = [0, 0, 0],
  highlighted = false,
  onClick,
}: HighlightProps & { position?: [number, number, number] }) {
  const emissive = highlighted ? '#0284c7' : '#000000';
  const emissiveIntensity = highlighted ? 0.35 : 0;

  return (
    <group
      position={position}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* 1. Minnow Hardbait with Diving Lip */}
      <group position={[-0.25, 0.18, 0]}>
        <mesh scale={[2.2, 0.72, 0.52]} castShadow>
          <sphereGeometry args={[0.085, 16, 12]} />
          <meshStandardMaterial
            color="#0ea5e9"
            metalness={0.45}
            roughness={0.22}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
        {/* Translucent diving lip */}
        <mesh position={[-0.22, -0.04, 0]} rotation={[0, 0, 0.55]}>
          <boxGeometry args={[0.11, 0.016, 0.07]} />
          <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.75} roughness={0.1} />
        </mesh>
        {/* Treble hook hints */}
        <mesh position={[0.02, -0.09, 0]}>
          <torusGeometry args={[0.03, 0.007, 6, 12]} />
          <meshStandardMaterial color="#64748b" metalness={0.85} />
        </mesh>
      </group>

      {/* 2. Metal Jig / Spoon */}
      <group position={[0.25, 0.12, 0.12]} rotation={[0, 0, 0.25]}>
        <mesh scale={[1.8, 0.55, 0.22]} castShadow>
          <sphereGeometry args={[0.08, 14, 10]} />
          <meshStandardMaterial
            color="#cbd5e1"
            metalness={0.92}
            roughness={0.15}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
      </group>

      {/* 3. Jighead + White T-Tail Soft Worm */}
      <group position={[0.02, -0.22, -0.06]}>
        <mesh position={[-0.14, 0, 0]} castShadow>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.4} roughness={0.35} />
        </mesh>
        <mesh position={[0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.022, 0.042, 0.28, 12]} />
          <meshStandardMaterial
            color="#f8fafc"
            roughness={0.4}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
        <mesh position={[0.21, -0.02, 0]} rotation={[0, 0, -0.4]}>
          <boxGeometry args={[0.07, 0.09, 0.02]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}
