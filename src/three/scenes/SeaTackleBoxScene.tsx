import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TACKLE_BOX_ITEMS, type TackleItem } from '../../data/fishingGuideData';
import { useAppStore } from '../../store/useAppStore';
import { LabelPin } from '../parts/LabelPin';

const SHORT_NAMES: Record<string, string> = {
  'backup-sinkers': '备用铅坠',
  'ready-rigs': '成品串钩',
  'wire-leader-pack': '钢丝前导/天亚',
  'fish-gripper': '控鱼器',
  dehooker: '路亚钳/摘钩',
  scissors: 'PE 剪刀',
  gloves: '防刺手套',
  cooler: '保温钓箱',
  'life-jacket': '救生衣',
  'non-slip-shoes': '防滑鞋',
  seasick: '晕船贴',
  polarized: '偏光镜',
  headlamp: '防水头灯',
  'bait-box': '活饵盒',
};

function TackleGlyph({
  item,
  selected,
  opacity,
}: {
  item: TackleItem;
  selected: boolean;
  opacity: number;
}) {
  switch (item.id) {
    case 'cooler':
      return (
        <group>
          <mesh castShadow>
            <boxGeometry args={[0.6, 0.34, 0.38]} />
            <meshStandardMaterial color="#2b6e9e" roughness={0.35} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, 0.19, 0]} castShadow>
            <boxGeometry args={[0.63, 0.06, 0.4]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.28} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, 0.23, 0]}>
            <boxGeometry args={[0.24, 0.028, 0.055]} />
            <meshStandardMaterial color="#149895" transparent opacity={opacity} />
          </mesh>
        </group>
      );
    case 'life-jacket':
      return (
        <group>
          <mesh position={[-0.11, 0, 0]} castShadow>
            <boxGeometry args={[0.17, 0.4, 0.27]} />
            <meshStandardMaterial color="#d96b38" roughness={0.58} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0.11, 0, 0]} castShadow>
            <boxGeometry args={[0.17, 0.4, 0.27]} />
            <meshStandardMaterial color="#d96b38" roughness={0.58} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, 0.14, -0.07]}>
            <boxGeometry args={[0.37, 0.14, 0.11]} />
            <meshStandardMaterial color="#ea8754" roughness={0.58} transparent opacity={opacity} />
          </mesh>
        </group>
      );
    case 'wire-leader-pack':
      return (
        <group>
          <mesh rotation={[0.45, 0, 0]} castShadow>
            <torusGeometry args={[0.14, 0.016, 10, 26]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0.04, 0.08, 0.06]} castShadow>
            <sphereGeometry args={[0.065, 14, 12]} />
            <meshStandardMaterial color="#bef264" emissive="#84cc16" emissiveIntensity={0.35} transparent opacity={opacity} />
          </mesh>
        </group>
      );
    case 'backup-sinkers':
      return (
        <group>
          {[-0.12, 0, 0.12].map((ox, i) => (
            <group key={i} position={[ox, 0, (i % 2) * 0.08]}>
              <mesh castShadow>
                <sphereGeometry args={[0.065 + i * 0.014, 14, 14]} />
                <meshStandardMaterial color="#556173" metalness={0.72} roughness={0.28} transparent opacity={opacity} />
              </mesh>
              <mesh position={[0, 0.07 + i * 0.01, 0]}>
                <coneGeometry args={[0.045, 0.09, 12]} />
                <meshStandardMaterial color="#556173" metalness={0.72} roughness={0.28} transparent opacity={opacity} />
              </mesh>
            </group>
          ))}
        </group>
      );
    case 'ready-rigs':
      return (
        <group>
          <mesh rotation={[-0.25, 0, 0]} castShadow>
            <boxGeometry args={[0.36, 0.04, 0.4]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.48} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, 0.03, -0.04]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
            <torusGeometry args={[0.11, 0.014, 8, 20]} />
            <meshStandardMaterial color="#149895" transparent opacity={opacity} />
          </mesh>
        </group>
      );
    case 'fish-gripper':
      return (
        <group rotation={[0, 0.3, 0]}>
          <mesh position={[0, 0.03, -0.05]} castShadow>
            <cylinderGeometry args={[0.032, 0.038, 0.34, 12]} />
            <meshStandardMaterial color="#149895" metalness={0.45} roughness={0.38} transparent opacity={opacity} />
          </mesh>
          <mesh position={[-0.04, 0.03, 0.14]} rotation={[Math.PI / 2, 0, -0.25]}>
            <boxGeometry args={[0.02, 0.14, 0.04]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0.04, 0.03, 0.14]} rotation={[Math.PI / 2, 0, 0.25]}>
            <boxGeometry args={[0.02, 0.14, 0.04]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} transparent opacity={opacity} />
          </mesh>
        </group>
      );
    case 'dehooker':
    case 'scissors':
      return (
        <group>
          <mesh position={[-0.05, 0.02, 0.08]} rotation={[Math.PI / 2, 0, -0.18]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.3, 10]} />
            <meshStandardMaterial color={item.color} roughness={0.4} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0.05, 0.02, 0.08]} rotation={[Math.PI / 2, 0, 0.18]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.3, 10]} />
            <meshStandardMaterial color={item.color} roughness={0.4} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, 0.02, -0.14]} rotation={[Math.PI / 2, 0, 0]}>
            <boxGeometry args={[0.05, 0.18, 0.02]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} transparent opacity={opacity} />
          </mesh>
        </group>
      );
    case 'polarized':
      return (
        <group>
          <mesh position={[-0.1, 0.05, 0.04]} castShadow>
            <boxGeometry args={[0.16, 0.1, 0.03]} />
            <meshStandardMaterial color="#24304a" metalness={0.45} roughness={0.18} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0.1, 0.05, 0.04]} castShadow>
            <boxGeometry args={[0.16, 0.1, 0.03]} />
            <meshStandardMaterial color="#24304a" metalness={0.45} roughness={0.18} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, 0.07, 0.04]}>
            <boxGeometry args={[0.38, 0.025, 0.03]} />
            <meshStandardMaterial color="#516395" transparent opacity={opacity} />
          </mesh>
        </group>
      );
    case 'headlamp':
      return (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.14, 0.025, 8, 24]} />
            <meshStandardMaterial color="#334155" transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, 0.02, 0.15]}>
            <boxGeometry args={[0.15, 0.09, 0.08]} />
            <meshStandardMaterial
              color="#eab308"
              emissive="#facc15"
              emissiveIntensity={selected ? 0.8 : 0.3}
              transparent
              opacity={opacity}
            />
          </mesh>
        </group>
      );
    case 'gloves':
      return (
        <group>
          <mesh position={[-0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.14, 0.06, 0.26]} />
            <meshStandardMaterial color="#3b517a" roughness={0.75} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0.09, 0.02, 0.02]} rotation={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[0.14, 0.06, 0.26]} />
            <meshStandardMaterial color="#24304a" roughness={0.75} transparent opacity={opacity} />
          </mesh>
        </group>
      );
    case 'non-slip-shoes':
      return (
        <group>
          <mesh position={[-0.1, 0.04, 0]} castShadow>
            <boxGeometry args={[0.14, 0.12, 0.3]} />
            <meshStandardMaterial color="#3b475c" roughness={0.85} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0.1, 0.04, 0]} castShadow>
            <boxGeometry args={[0.14, 0.12, 0.3]} />
            <meshStandardMaterial color="#3b475c" roughness={0.85} transparent opacity={opacity} />
          </mesh>
        </group>
      );
    case 'seasick':
      return (
        <group>
          <mesh castShadow>
            <boxGeometry args={[0.28, 0.08, 0.2]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, 0.045, 0]}>
            <boxGeometry args={[0.12, 0.015, 0.04]} />
            <meshStandardMaterial color="#10b981" transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, 0.045, 0]}>
            <boxGeometry args={[0.04, 0.015, 0.12]} />
            <meshStandardMaterial color="#10b981" transparent opacity={opacity} />
          </mesh>
        </group>
      );
    default:
      return (
        <group>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.16, 0.26]} />
            <meshStandardMaterial color="#149895" roughness={0.42} transparent opacity={opacity} />
          </mesh>
          <mesh position={[0, 0.09, 0]}>
            <boxGeometry args={[0.34, 0.03, 0.22]} />
            <meshStandardMaterial color="#e2f7f5" roughness={0.4} transparent opacity={opacity} />
          </mesh>
        </group>
      );
  }
}

function TackleItemMesh({
  item,
  selected,
  checked,
  relevant,
  onSelect,
}: {
  item: TackleItem;
  selected: boolean;
  checked: boolean;
  relevant: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const spreadZ = item.position[2] * 1.32;
  const spreadX = item.position[0] * 1.12;

  useFrame(({ clock }) => {
    if (!ref.current) return;
    if (selected) {
      ref.current.position.y = item.position[1] + 0.14 + Math.sin(clock.getElapsedTime() * 3) * 0.025;
      ref.current.rotation.y += 0.014;
    } else {
      ref.current.position.y = item.position[1];
      ref.current.rotation.y = 0;
    }
  });

  const opacity = relevant ? 1 : 0.35;

  return (
    <group
      ref={ref}
      position={[spreadX, item.position[1], spreadZ]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <TackleGlyph item={item} selected={selected} opacity={opacity} />

      {selected && (
        <mesh position={[0, -0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.26, 0.32, 32]} />
          <meshBasicMaterial color="#149895" />
        </mesh>
      )}

      {checked && (
        <mesh position={[0.18, 0.26, 0.12]}>
          <sphereGeometry args={[0.048, 12, 12]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.45} />
        </mesh>
      )}

      <LabelPin
        position={[0, 0.36, 0]}
        compact
        text={`${checked ? '✓ ' : ''}${SHORT_NAMES[item.id] || item.name}`}
        active={selected}
        tone={checked ? 'teal' : 'sky'}
        onClick={onSelect}
      />
    </group>
  );
}

export function SeaTackleBoxScene() {
  const tacklePreset = useAppStore((s) => s.tacklePreset);
  const selectedTackleId = useAppStore((s) => s.selectedTackleId);
  const checkedTackleIds = useAppStore((s) => s.checkedTackleIds);
  const setSelectedTackleId = useAppStore((s) => s.setSelectedTackleId);
  const setCameraPreset = useAppStore((s) => s.setCameraPreset);

  return (
    <group>
      {/* Brushed Timber & Slate Tackle Organizer Tray */}
      <mesh position={[0, -0.02, 0.16]} receiveShadow>
        <boxGeometry args={[5.5, 0.14, 3.65]} />
        <meshStandardMaterial color="#e5d7c1" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.1, 0.16]} castShadow receiveShadow>
        <boxGeometry args={[5.68, 0.08, 3.82]} />
        <meshStandardMaterial color="#24304a" roughness={0.48} metalness={0.18} />
      </mesh>
      {/* Tray Divider Strips */}
      {[-0.4, 0.72].map((zDiv, idx) => (
        <mesh key={idx} position={[0, 0.06, zDiv]}>
          <boxGeometry args={[5.35, 0.04, 0.03]} />
          <meshStandardMaterial color="#cbb89c" roughness={0.6} />
        </mesh>
      ))}

      {TACKLE_BOX_ITEMS.map((item) => {
        const isSelected = selectedTackleId === item.id;
        const isChecked = checkedTackleIds.includes(item.id);
        const isRelevant = item.presets.includes(tacklePreset);

        return (
          <TackleItemMesh
            key={item.id}
            item={item}
            selected={isSelected}
            checked={isChecked}
            relevant={isRelevant}
            onSelect={() => {
              setSelectedTackleId(item.id);
              setCameraPreset(
                [item.position[0] * 1.12 + 0.65, 2.5, item.position[2] * 1.32 + 2.8],
                [item.position[0] * 1.12, 0.2, item.position[2] * 1.32]
              );
            }}
          />
        );
      })}
    </group>
  );
}
