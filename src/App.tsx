import { lazy, Suspense } from 'react';
import { AppShell } from './components/layout/AppShell';
import { WorkbenchPanel } from './components/panels/WorkbenchPanel';
import { WorkbenchDock } from './components/panels/WorkbenchDock';
import { GearBuilderPanel } from './components/panels/GearBuilderPanel';
import { BaitGuidePanel } from './components/panels/BaitGuidePanel';
import { KnotStudioPanel } from './components/panels/KnotStudioPanel';
import { SeaTackleBoxPanel } from './components/panels/SeaTackleBoxPanel';
import { useAppStore } from './store/useAppStore';
import { ThreeStage } from './three/ThreeStage';

// Keep heavy 3D scenes lazy-loaded for fast initial paint (AGENTS.md Rule 3)
const WorkbenchScene = lazy(() =>
  import('./three/scenes/WorkbenchScene').then((m) => ({ default: m.WorkbenchScene }))
);
const GearExplodedScene = lazy(() =>
  import('./three/scenes/GearExplodedScene').then((m) => ({ default: m.GearExplodedScene }))
);
const BaitHookingScene = lazy(() =>
  import('./three/scenes/BaitHookingScene').then((m) => ({ default: m.BaitHookingScene }))
);
const KnotStudioScene = lazy(() =>
  import('./three/scenes/KnotStudioScene').then((m) => ({ default: m.KnotStudioScene }))
);
const SeaTackleBoxScene = lazy(() =>
  import('./three/scenes/SeaTackleBoxScene').then((m) => ({ default: m.SeaTackleBoxScene }))
);

function SceneRouter() {
  const activeMode = useAppStore((s) => s.activeMode);
  const componentsTab = useAppStore((s) => s.componentsTab);

  return (
    <Suspense fallback={null}>
      {activeMode === 'workbench' && <WorkbenchScene />}
      {activeMode === 'components' && componentsTab === 'rigs' && <GearExplodedScene />}
      {activeMode === 'components' && componentsTab === 'bait' && <BaitHookingScene />}
      {activeMode === 'components' && componentsTab === 'knots' && <KnotStudioScene />}
      {activeMode === 'reference' && <SeaTackleBoxScene />}
    </Suspense>
  );
}

function PanelRouter() {
  const activeMode = useAppStore((s) => s.activeMode);
  const componentsTab = useAppStore((s) => s.componentsTab);

  if (activeMode === 'workbench') return <WorkbenchPanel />;
  if (activeMode === 'reference') return <SeaTackleBoxPanel />;
  if (componentsTab === 'bait') return <BaitGuidePanel />;
  if (componentsTab === 'knots') return <KnotStudioPanel />;
  return <GearBuilderPanel />;
}

export function App() {
  const activeMode = useAppStore((s) => s.activeMode);

  return (
    <AppShell
      stage={
        <ThreeStage>
          <SceneRouter />
        </ThreeStage>
      }
      panel={<PanelRouter />}
      dock={activeMode === 'workbench' ? <WorkbenchDock /> : undefined}
    />
  );
}

export default App;
