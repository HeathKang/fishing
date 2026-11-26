import { lazy, Suspense } from 'react';
import { AppShell } from './components/layout/AppShell';
import { ThreeStage } from './three/ThreeStage';
import { useAppStore } from './store/useAppStore';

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
const SonarLabScene = lazy(() =>
  import('./three/scenes/SonarLabScene').then((m) => ({
    default: m.SonarLabScene,
  }))
);

const UnderwaterWorldPanel = lazy(() =>
  import('./components/panels/UnderwaterWorldPanel').then((m) => ({
    default: m.UnderwaterWorldPanel,
  }))
);
const GearBuilderPanel = lazy(() =>
  import('./components/panels/GearBuilderPanel').then((m) => ({
    default: m.GearBuilderPanel,
  }))
);
const BaitGuidePanel = lazy(() =>
  import('./components/panels/BaitGuidePanel').then((m) => ({
    default: m.BaitGuidePanel,
  }))
);
const CurrentLabPanel = lazy(() =>
  import('./components/panels/CurrentLabPanel').then((m) => ({
    default: m.CurrentLabPanel,
  }))
);
const KnotStudioPanel = lazy(() =>
  import('./components/panels/KnotStudioPanel').then((m) => ({
    default: m.KnotStudioPanel,
  }))
);
const SeaTackleBoxPanel = lazy(() =>
  import('./components/panels/SeaTackleBoxPanel').then((m) => ({
    default: m.SeaTackleBoxPanel,
  }))
);
const SonarLabPanel = lazy(() =>
  import('./components/panels/SonarLabPanel').then((m) => ({
    default: m.SonarLabPanel,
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
      case 'sonar':
        return <SonarLabScene />;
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
      case 'sonar':
        return <SonarLabPanel />;
    }
  };

  return (
    <AppShell
      stage={
        <ThreeStage>
          <Suspense fallback={null}>{renderScene()}</Suspense>
        </ThreeStage>
      }
      panel={
        <Suspense
          fallback={
            <div className="py-10 text-center text-xs font-medium text-slate-400">
              正在加载本课讲义与实验控件...
            </div>
          }
        >
          {renderPanel()}
        </Suspense>
      }
    />
  );
}

export default App;
