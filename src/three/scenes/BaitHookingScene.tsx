import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { BaitAndHookModel } from '../parts/BaitAndHookModels';
import { LabelPin } from '../parts/LabelPin';

export function BaitHookingScene() {
  const activeBaitId = useAppStore((s) => s.activeBaitId);
  const baitHookProgress = useAppStore((s) => s.baitHookProgress);
  const currentSpeed = useAppStore((s) => s.currentSpeed);
  const [hoverFlow] = useState(true);

  const flowActive = activeBaitId === 'dough' && (currentSpeed > 0.2 || hoverFlow);

  return (
    <group>
      {/* Museum Inspection Pedestal Disc */}
      <mesh position={[0, -1.24, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.65, 48]} />
        <meshStandardMaterial color="#e8decb" roughness={0.85} />
      </mesh>
      <mesh position={[0, -1.23, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.57, 1.65, 48]} />
        <meshBasicMaterial color="#149895" transparent opacity={0.45} />
      </mesh>

      <BaitAndHookModel
        baitId={activeBaitId}
        hookProgress={baitHookProgress}
        flowTest={flowActive}
      />

      {activeBaitId === 'dough' && (
        <LabelPin
          position={[0.85, -0.38, 0]}
          text="海流冲击下 5 秒雾化散光"
          tone="rose"
        />
      )}
      {activeBaitId === 'saury_squid' && (
        <LabelPin
          position={[0.75, 0.32, 0]}
          text="银光外皮 + 高韧性防小鱼偷啃"
          tone="teal"
        />
      )}
    </group>
  );
}
