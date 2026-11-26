import { useAppStore } from '../../store/useAppStore';
import { BaitAndHookModels } from '../parts/BaitAndHookModels';

export function BaitHookingScene() {
  const activeBaitId = useAppStore((s) => s.activeBaitId);
  const baitHookProgress = useAppStore((s) => s.baitHookProgress);

  return (
    <group>
      {/* Subtle inspection platform ring */}
      <mesh position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.65, 48]} />
        <meshStandardMaterial color="#e2edf7" roughness={0.9} />
      </mesh>
      <mesh position={[0, -1.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.58, 1.64, 48]} />
        <meshBasicMaterial color="#0284c7" transparent opacity={0.35} />
      </mesh>

      <BaitAndHookModels baitId={activeBaitId} progress={baitHookProgress} />
    </group>
  );
}
