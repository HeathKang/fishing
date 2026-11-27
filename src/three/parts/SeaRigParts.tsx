import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
  onClick?: () => void;
}

const PALETTE = {
  navy: '#24304a',
  teal: '#149895',
  coral: '#c0452f',
  titanium: '#8b95a5',
  brass: '#c4933f',
  cream: '#f2eadc',
  timber: '#b89267',
};

export function BoatHullMesh({
  position = [0, 0, 0],
  nightMode = false,
}: {
  position?: [number, number, number];
  nightMode?: boolean;
}) {
  const { hullGeo, deckGeo, sheerGeo } = useMemo(() => {
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-1.05, 0.24);
    hullShape.lineTo(0.62, 0.26);
    hullShape.quadraticCurveTo(1.08, 0.24, 1.18, 0.08);
    hullShape.quadraticCurveTo(0.92, -0.22, 0.45, -0.24);
    hullShape.lineTo(-0.96, -0.22);
    hullShape.lineTo(-1.05, 0.24);

    const hull = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.035,
      bevelThickness: 0.035,
    });
    hull.center();

    const deck = new THREE.BoxGeometry(1.88, 0.05, 0.64);
    const sheer = new THREE.BoxGeometry(2.05, 0.055, 0.8);

    return { hullGeo: hull, deckGeo: deck, sheerGeo: sheer };
  }, []);

  useEffect(() => {
    return () => {
      hullGeo.dispose();
      deckGeo.dispose();
      sheerGeo.dispose();
    };
  }, [deckGeo, hullGeo, sheerGeo]);

  return (
    <group position={position}>
      {/* Main white-cream marine hull */}
      <mesh geometry={hullGeo} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.cream} roughness={0.34} metalness={0.08} />
      </mesh>
      {/* Navy waterline sheer accent band */}
      <mesh geometry={sheerGeo} position={[0, 0.08, 0]} castShadow>
        <meshStandardMaterial color={PALETTE.navy} roughness={0.45} />
      </mesh>
      {/* Warm teak deck inlay */}
      <mesh geometry={deckGeo} position={[-0.04, 0.26, 0]} receiveShadow>
        <meshStandardMaterial color={PALETTE.timber} roughness={0.78} />
      </mesh>
      {/* Forward Cabin Console + Windshield */}
      <mesh position={[0.25, 0.42, 0]} castShadow>
        <boxGeometry args={[0.48, 0.26, 0.44]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <mesh position={[0.42, 0.52, 0]} rotation={[0, 0, -0.28]}>
        <boxGeometry args={[0.14, 0.16, 0.42]} />
        <meshPhysicalMaterial
          color="#1e3a5f"
          roughness={0.12}
          transparent
          opacity={0.78}
          emissive={nightMode ? '#f59e0b' : '#000000'}
          emissiveIntensity={nightMode ? 0.45 : 0}
        />
      </mesh>
      {/* Gunwale Rod Holder Sleeve at Stern */}
      <mesh position={[-0.82, 0.34, 0.14]} rotation={[0, 0, -0.25]}>
        <cylinderGeometry args={[0.04, 0.04, 0.22, 10]} />
        <meshStandardMaterial color={PALETTE.titanium} metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Submersible Emerald Night Fish-Attracting Lamp (only lit during Night Hairtail preset!) */}
      {nightMode && (
        <group position={[-0.45, -0.26, 0.28]}>
          <mesh>
            <cylinderGeometry args={[0.022, 0.022, 0.14, 10]} />
            <meshStandardMaterial
              color="#34d399"
              emissive="#10b981"
              emissiveIntensity={2.2}
              roughness={0.2}
            />
          </mesh>
          <pointLight position={[0, -0.25, 0]} color="#34d399" intensity={2.4} distance={4.5} />
        </group>
      )}
    </group>
  );
}

/**
 * 10-segment flexing carbon rod chain for live workbench simulation.
 * Animates via mesh transforms in useFrame without recreating geometry per frame!
 */
export function FlexRodChain({
  origin,
  baseAngle = 0.32,
  length = 1.65,
  bend = 0.18,
  biteState = 'idle',
  variant = 'boat',
  onTipUpdate,
}: {
  origin: [number, number, number];
  baseAngle?: number;
  length?: number;
  bend?: number;
  biteState?: 'idle' | 'nibble' | 'hooked';
  variant?: 'boat' | 'shore' | 'tai';
  onTipUpdate?: (tipWorld: THREE.Vector3) => void;
}) {
  const segRefs = useRef<(THREE.Group | null)[]>([]);
  const SEGMENTS = 10;
  const segLen = length / SEGMENTS;
  const tipScratch = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const osc =
      biteState === 'nibble'
        ? Math.sin(t * 14) * 0.09 + Math.sin(t * 21) * 0.04
        : biteState === 'hooked'
        ? Math.sin(t * 9.5) * 0.18
        : Math.sin(t * 1.9) * 0.015;

    const totalBend = Math.max(0.04, bend + osc + (biteState === 'hooked' ? 0.38 : 0));

    let px = origin[0];
    let py = origin[1];
    const pz = origin[2];

    for (let i = 0; i < SEGMENTS; i++) {
      const grp = segRefs.current[i];
      const frac = (i + 0.5) / SEGMENTS;
      // Tip-sensitive quadratic curvature (Taiwan/boat rods flex stronger toward tip)
      const angle = baseAngle - totalBend * Math.pow(frac, 1.65) * 1.55;
      if (grp) {
        grp.position.set(px, py, pz);
        grp.rotation.set(0, 0, angle);
      }
      px += Math.cos(angle) * segLen;
      py += Math.sin(angle) * segLen;
    }

    if (onTipUpdate) {
      tipScratch.set(px, py, pz);
      onTipUpdate(tipScratch);
    }
  });

  const blankCol =
    variant === 'tai' ? '#6d3124' : variant === 'shore' ? '#1c5c63' : PALETTE.navy;
  const tipCol = variant === 'tai' ? '#ef4444' : '#f97316';

  return (
    <group>
      {Array.from({ length: SEGMENTS }).map((_, idx) => {
        const isHandle = idx < 2;
        const isTip = idx >= SEGMENTS - 2;
        const t = idx / SEGMENTS;
        const rBot = 0.032 * (1 - t * 0.68);
        const rTop = 0.032 * (1 - ((idx + 1) / SEGMENTS) * 0.68);
        return (
          <group
            key={idx}
            ref={(el) => {
              segRefs.current[idx] = el;
            }}
          >
            <mesh position={[segLen * 0.5, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
              <cylinderGeometry
                args={[
                  isHandle ? rTop * 1.38 : rTop,
                  isHandle ? rBot * 1.42 : rBot,
                  segLen * 1.04,
                  10,
                ]}
              />
              <meshStandardMaterial
                color={isHandle ? '#364154' : isTip ? tipCol : blankCol}
                roughness={isHandle ? 0.82 : 0.28}
                metalness={isHandle ? 0.05 : 0.25}
                emissive={isTip ? tipCol : '#000000'}
                emissiveIntensity={isTip ? 0.35 : 0}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function RodMesh({
  variant = 'boat',
  highlighted = false,
  onClick,
  length = 2.6,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: HighlightProps & {
  variant?: 'boat' | 'tenya' | 'shore' | 'lure' | 'iso' | 'tai';
  length?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const emissive = highlighted ? PALETTE.teal : '#000000';
  const emissiveIntensity = highlighted ? 0.36 : 0;
  const bodyColor =
    variant === 'boat'
      ? PALETTE.navy
      : variant === 'tenya'
      ? '#1f2937'
      : variant === 'shore'
      ? '#1b6d67'
      : variant === 'lure'
      ? '#1d567e'
      : variant === 'iso'
      ? '#2d325a'
      : '#6e3222';
  const tipColor =
    variant === 'boat' || variant === 'shore'
      ? '#f97316'
      : variant === 'tenya'
      ? '#a3e635'
      : variant === 'iso'
      ? '#eab308'
      : variant === 'lure'
      ? '#38bdf8'
      : PALETTE.coral;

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
      {/* Machined EVA / Cork Grip */}
      <mesh position={[-length * 0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.046, 0.052, length * 0.24, 16]} />
        <meshStandardMaterial
          color={variant === 'shore' ? '#9c6638' : '#2f394c'}
          roughness={0.85}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Anodized Brass Trim Collar */}
      <mesh position={[-length * 0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.048, 0.048, 0.025, 16]} />
        <meshStandardMaterial color={PALETTE.brass} metalness={0.82} roughness={0.22} />
      </mesh>

      {/* Main Tapered Blank */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.014, 0.036, length * 0.72, 16]} />
        <meshStandardMaterial
          color={bodyColor}
          roughness={0.32}
          metalness={0.26}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Sensitive Solid Tip */}
      <mesh position={[length * 0.44, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.007, 0.015, length * 0.22, 12]} />
        <meshStandardMaterial
          color={tipColor}
          roughness={0.28}
          emissive={highlighted ? tipColor : tipColor}
          emissiveIntensity={highlighted ? 0.55 : 0.2}
        />
      </mesh>

      {/* Brushed Titanium SiC Line Guides */}
      {variant !== 'tai' &&
        [-0.1, 0.12, 0.3, 0.46, 0.54].map((frac, idx) => (
          <mesh
            key={idx}
            position={[length * frac, -0.024 + idx * 0.003, 0]}
            rotation={[0, Math.PI / 2, 0]}
          >
            <torusGeometry args={[0.024 - idx * 0.0028, 0.004, 8, 16]} />
            <meshStandardMaterial color={PALETTE.titanium} metalness={0.88} roughness={0.18} />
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
  const emissive = highlighted ? PALETTE.teal : '#000000';
  const emissiveIntensity = highlighted ? 0.36 : 0;

  const spoolGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.058, -0.068),
      new THREE.Vector2(0.095, -0.068),
      new THREE.Vector2(0.095, -0.055),
      new THREE.Vector2(0.068, -0.052),
      new THREE.Vector2(0.068, 0.052),
      new THREE.Vector2(0.095, 0.055),
      new THREE.Vector2(0.095, 0.068),
      new THREE.Vector2(0.058, 0.068),
    ];
    const g = new THREE.LatheGeometry(pts, 24);
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => () => spoolGeo.dispose(), [spoolGeo]);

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
      {/* Reel Foot Stem */}
      <mesh position={[0, 0.11, 0]} castShadow>
        <boxGeometry args={[0.052, 0.15, 0.038]} />
        <meshStandardMaterial color={PALETTE.navy} metalness={0.45} roughness={0.38} />
      </mesh>
      {/* Gearbox Body */}
      <mesh position={[-0.04, 0, 0]} castShadow>
        <boxGeometry args={[0.17, 0.135, 0.11]} />
        <meshStandardMaterial
          color="#354259"
          metalness={0.5}
          roughness={0.32}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      {/* Lathe Machined Spool (zero z-fighting vs wound PE) */}
      <mesh position={[0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]} geometry={spoolGeo} castShadow>
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.86}
          roughness={0.18}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      {/* Wound Multicolor PE Line Cylinder inside flanges */}
      <mesh position={[0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.086, 0.086, 0.096, 22]} />
        <meshStandardMaterial color={PALETTE.teal} roughness={0.62} />
      </mesh>
      {/* Brass Front Drag Dial */}
      <mesh position={[0.182, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.044, 0.054, 0.032, 16]} />
        <meshStandardMaterial color={PALETTE.brass} metalness={0.68} roughness={0.25} />
      </mesh>
      {/* Machined Bail Arm */}
      <mesh position={[0.06, 0, 0]} rotation={[0, 0, 0.22]}>
        <torusGeometry args={[0.098, 0.006, 6, 18, Math.PI * 1.1]} />
        <meshStandardMaterial color={PALETTE.titanium} metalness={0.9} roughness={0.18} />
      </mesh>
      {/* Crank Handle + EVA Knob */}
      <mesh position={[-0.04, -0.06, 0.105]} rotation={[0.38, 0, 0]}>
        <boxGeometry args={[0.024, 0.15, 0.018]} />
        <meshStandardMaterial color={PALETTE.titanium} metalness={0.78} roughness={0.24} />
      </mesh>
      <mesh position={[-0.04, -0.135, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.024, 0.024, 0.058, 12]} />
        <meshStandardMaterial color="#1f2937" roughness={0.78} />
      </mesh>
    </group>
  );
}

export function CounterDrumReelMesh({
  highlighted = false,
  onClick,
  position = [0, 0, 0],
}: HighlightProps & { position?: [number, number, number] }) {
  const emissive = highlighted ? PALETTE.teal : '#000000';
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
      {/* Compact CNC Drum Frame */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.11, 0.15, 22]} />
        <meshStandardMaterial
          color={PALETTE.navy}
          metalness={0.62}
          roughness={0.28}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      {/* Backlit Digital Line Counter Window */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[0.13, 0.036, 0.095]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.65} />
      </mesh>
      {/* Star Drag + Handle */}
      <mesh position={[0.05, 0, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 0.028, 6]} />
        <meshStandardMaterial color={PALETTE.brass} metalness={0.72} roughness={0.24} />
      </mesh>
      <mesh position={[0.02, 0.05, 0.135]}>
        <boxGeometry args={[0.024, 0.14, 0.018]} />
        <meshStandardMaterial color={PALETTE.titanium} metalness={0.82} roughness={0.22} />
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
        <torusGeometry args={[0.024, 0.007, 8, 16]} />
        <meshStandardMaterial
          color={PALETTE.titanium}
          metalness={0.9}
          roughness={0.18}
          emissive={highlighted ? PALETTE.teal : '#000000'}
          emissiveIntensity={highlighted ? 0.5 : 0}
        />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.075, 14]} />
        <meshStandardMaterial color="#586477" metalness={0.85} roughness={0.24} />
      </mesh>
      <mesh position={[0, -0.065, 0]}>
        <torusGeometry args={[0.024, 0.007, 8, 16]} />
        <meshStandardMaterial color={PALETTE.titanium} metalness={0.9} roughness={0.18} />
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
  const emissive = highlighted ? PALETTE.teal : '#000000';

  const bodyGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const y = -0.095 + t * 0.21;
      const r =
        t < 0.35
          ? Math.sin((t / 0.35) * (Math.PI * 0.5)) * 0.066
          : 0.066 * Math.pow(1 - (t - 0.35) / 0.65, 0.75);
      pts.push(new THREE.Vector2(Math.max(0.006, r), y));
    }
    const g = new THREE.LatheGeometry(pts, 20);
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => () => bodyGeo.dispose(), [bodyGeo]);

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
      <mesh position={[0, 0.13, 0]}>
        <torusGeometry args={[0.02, 0.006, 8, 14]} />
        <meshStandardMaterial color={PALETTE.titanium} metalness={0.86} roughness={0.2} />
      </mesh>
      <mesh geometry={bodyGeo} castShadow>
        <meshStandardMaterial
          color="#556173"
          metalness={0.68}
          roughness={0.32}
          emissive={emissive}
          emissiveIntensity={highlighted ? 0.45 : 0}
        />
      </mesh>
    </group>
  );
}

export function TenyaHookMesh({
  position = [0, 0, 0],
  highlighted = false,
  scale = 1,
  onClick,
}: HighlightProps & { position?: [number, number, number]; scale?: number }) {
  const emissive = highlighted ? PALETTE.teal : '#a3e635';
  const emissiveIntensity = highlighted ? 0.5 : 0.22;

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
      {/* Glow-in-the-dark Tenya Lead Head */}
      <mesh position={[0, 0.14, 0]} scale={[1.15, 1.35, 0.85]} castShadow>
        <sphereGeometry args={[0.072, 16, 14]} />
        <meshStandardMaterial
          color="#d9f99d"
          roughness={0.26}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      {/* Big Red Predator Eye on Tenya Head */}
      <mesh position={[0.032, 0.16, 0.056]}>
        <sphereGeometry args={[0.015, 8, 8]} />
        <meshStandardMaterial color={PALETTE.coral} roughness={0.2} />
      </mesh>
      {/* Heavy Vertical Hairtail Shank + J-Hook Bend */}
      <HookMesh position={[0, -0.08, 0]} scale={1.15} color="#cbd5e1" highlighted={highlighted} />
      {/* Spiral Bait-Securing Fine Steel Wire */}
      {[-0.02, 0.04, 0.1].map((yOff, idx) => (
        <mesh key={idx} position={[0.01, yOff, 0]} rotation={[0.95, 0, 0.2]}>
          <torusGeometry args={[0.048, 0.005, 6, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

export function AntiTangleBoomMesh({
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
      {/* Horizontal anti-tangle arm */}
      <mesh position={[0.16, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.34, 10]} />
        <meshStandardMaterial
          color={PALETTE.titanium}
          metalness={0.88}
          roughness={0.2}
          emissive={highlighted ? PALETTE.teal : '#000000'}
          emissiveIntensity={highlighted ? 0.5 : 0}
        />
      </mesh>
      {/* Vertical sinker drop arm */}
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.28, 10]} />
        <meshStandardMaterial color={PALETTE.titanium} metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Corner Swivel Collar */}
      <mesh>
        <sphereGeometry args={[0.032, 12, 12]} />
        <meshStandardMaterial color={PALETTE.brass} metalness={0.75} roughness={0.25} />
      </mesh>
    </group>
  );
}

export function HookMesh({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#8b95a5',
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

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.27, 0]}>
        <torusGeometry args={[0.022, 0.009, 8, 16]} />
        <meshStandardMaterial
          color={color}
          metalness={0.9}
          roughness={0.18}
          emissive={highlighted ? PALETTE.teal : '#000000'}
          emissiveIntensity={highlighted ? 0.5 : 0}
        />
      </mesh>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial
          color={color}
          metalness={0.9}
          roughness={0.18}
          emissive={highlighted ? PALETTE.teal : '#000000'}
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
  const segments = [PALETTE.coral, '#eab308', PALETTE.teal, PALETTE.coral, '#eab308', PALETTE.coral];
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
      {segments.map((c, idx) => (
        <mesh key={idx} position={[0, 0.14 + idx * 0.065, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.062, 10]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.22} />
        </mesh>
      ))}
      <mesh position={[0, -0.02, 0]} scale={[1, 2.25, 1]} castShadow>
        <sphereGeometry args={[0.044, 16, 14]} />
        <meshStandardMaterial
          color="#f6e79c"
          roughness={0.28}
          emissive={highlighted ? '#f59e0b' : '#000000'}
          emissiveIntensity={highlighted ? 0.4 : 0}
        />
      </mesh>
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.008, 0.006, 0.24, 8]} />
        <meshStandardMaterial color={PALETTE.navy} />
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
  const emissive = highlighted ? PALETTE.teal : '#000000';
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
      <mesh position={[0, 0.03, 0]} scale={[1, 1.18, 1]} castShadow>
        <sphereGeometry args={[0.085, 18, 14]} />
        <meshStandardMaterial
          color="#d96b38"
          roughness={0.28}
          emissive={emissive}
          emissiveIntensity={highlighted ? 0.4 : 0}
        />
      </mesh>
      <mesh position={[0, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.068, 0.014, 8, 20]} />
        <meshStandardMaterial color="#facc15" roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.075, 0]}>
        <cylinderGeometry args={[0.04, 0.025, 0.06, 14]} />
        <meshStandardMaterial color={PALETTE.navy} />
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
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.022, 0.016, 0.065, 10]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.032, 0.15, 14]} />
        <meshStandardMaterial
          color="#374151"
          roughness={0.38}
          emissive={highlighted ? PALETTE.teal : '#000000'}
          emissiveIntensity={highlighted ? 0.45 : 0}
        />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.064, 0.064, 0.022, 14]} />
        <meshStandardMaterial color={PALETTE.coral} />
      </mesh>
    </group>
  );
}

export function LureBaitClusterMesh({
  position = [0, 0, 0],
  highlighted = false,
  onClick,
}: HighlightProps & { position?: [number, number, number] }) {
  const emissive = highlighted ? PALETTE.teal : '#000000';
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
      {/* 1. Sardine Minnow Hardbait with Lip */}
      <group position={[-0.25, 0.18, 0]}>
        <mesh scale={[2.2, 0.72, 0.52]} castShadow>
          <sphereGeometry args={[0.085, 16, 12]} />
          <meshStandardMaterial
            color="#2b8ea8"
            metalness={0.55}
            roughness={0.2}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
        <mesh position={[-0.22, -0.04, 0]} rotation={[0, 0, 0.55]}>
          <boxGeometry args={[0.11, 0.016, 0.07]} />
          <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.75} roughness={0.1} />
        </mesh>
        <mesh position={[0.02, -0.09, 0]}>
          <torusGeometry args={[0.03, 0.007, 6, 12]} />
          <meshStandardMaterial color={PALETTE.titanium} metalness={0.88} />
        </mesh>
      </group>

      {/* 2. Brushed Steel Metal Jig */}
      <group position={[0.25, 0.12, 0.12]} rotation={[0, 0, 0.25]}>
        <mesh scale={[1.8, 0.55, 0.22]} castShadow>
          <sphereGeometry args={[0.08, 14, 10]} />
          <meshStandardMaterial
            color="#d1d8e0"
            metalness={0.92}
            roughness={0.14}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
      </group>

      {/* 3. Brass Jighead + Pearl T-Tail Soft Shad */}
      <group position={[0.02, -0.22, -0.06]}>
        <mesh position={[-0.14, 0, 0]} castShadow>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color={PALETTE.brass} metalness={0.55} roughness={0.32} />
        </mesh>
        <mesh position={[0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.022, 0.042, 0.28, 12]} />
          <meshStandardMaterial
            color="#f8fafc"
            roughness={0.38}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
        <mesh position={[0.21, -0.02, 0]} rotation={[0, 0, -0.4]}>
          <boxGeometry args={[0.07, 0.09, 0.02]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.38} />
        </mesh>
      </group>
    </group>
  );
}
