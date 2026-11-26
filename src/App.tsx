import { lazy, Suspense } from 'react';
import { AppShell } from './components/layout/AppShell';
import { ThreeStage } from './three/ThreeStage';
import { useAppStore } from './store/useAppStore';
import { UnderwaterWorldPanel } from './components/panels/UnderwaterWorldPanel';
import { GearBuilderPanel } from './components/panels/GearBuilderPanel';
import { BaitGuidePanel } from './components/panels/BaitGuidePanel';
import { CurrentLabPanel } from './components/panels/CurrentLabPanel';
import { KnotStudioPanel } from './components/panels/KnotStudioPanel';
import { SeaTackleBoxPanel } from './components/panels/SeaTackleBoxPanel';

const UnderwaterWorldScene = lazy(() =>
  import('./three/scenes/UnderwaterWorldScene').then((m) => ({
    default: m.UnderwaterWorldScene,
  }))
);
const GearExplodedScene = lazy(() =>
  import('./three/scenes/GearExplodedScene').then((m) => ({
    default: m.GearExplodedScene,
  }))
);
const BaitHookingScene = lazy(() =>
  import('./three/scenes/BaitHookingScene').then((m) => ({
    default: m.BaitHookingScene,
  }))
);
const CurrentLabScene = lazy(() =>
  import('./three/scenes/CurrentLabScene').then((m) => ({
    default: m.CurrentLabScene,
  }))
);
const KnotStudioScene = lazy(() =>
  import('./three/scenes/KnotStudioScene').then((m) => ({
    default: m.KnotStudioScene,
  }))
);
const SeaTackleBoxScene = lazy(() =>
  import('./three/scenes/SeaTackleBoxScene').then((m) => ({
    default: m.SeaTackleBoxScene,
  }))
);

export function App() {
  const activeLesson = useAppStore((s) => s.activeLesson);

  const renderScene = () => {
    switch (activeLesson) {
      case 'underwater':
        return <UnderwaterWorldScene />;
      case 'gear':
        return <GearExplodedScene />;
      case 'bait':
        return <BaitHookingScene />;
      case 'current-lab':
        return <CurrentLabScene />;
      case 'knots':
        return <KnotStudioScene />;
      case 'tackle-box':
        return <SeaTackleBoxScene />;
    }
  };

  const renderPanel = () => {
    switch (activeLesson) {
      case 'underwater':
        return <UnderwaterWorldPanel />;
      case 'gear':
        return <GearBuilderPanel />;
      case 'bait':
        return <BaitGuidePanel />;
      case 'current-lab':
        return <CurrentLabPanel />;
      case 'knots':
        return <KnotStudioPanel />;
      case 'tackle-box':
        return <SeaTackleBoxPanel />;
    }
  };

  return (
    <AppShell
      stage={
        <ThreeStage>
          <Suspense fallback={null}>{renderScene()}</Suspense>
        </ThreeStage>
      }
      panel={renderPanel()}
    />
  );
}

export default App;
