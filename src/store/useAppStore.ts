import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LessonId, GearKitId, TacklePresetId, BaitId } from '../data/fishingGuideData';
import type { SeaFishingMode, SeaTerrainType, SeaBiteState } from '../physics/seaRigPhysics';
import type { TaiBiteMode } from '../physics/floatRigPhysics';
import type { KnotId } from '../physics/knotCurves';
import type { SonarScenario, SonarFrequency } from '../physics/sonarPhysics';

export interface CameraTargetPreset {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

interface AppState {
  activeLesson: LessonId;
  completedLessons: LessonId[];
  showLabels: boolean;
  cameraPreset: CameraTargetPreset;

  // Lesson 1: Underwater World
  worldFocus: 'compare' | 'boat' | 'shore' | 'tai';

  // Lesson 2: Gear Exploded (5 rigs)
  activeGearKit: GearKitId;
  explodeFactor: number;
  selectedGearPartId: string | null;

  // Lesson 3: Bait Guide
  activeBaitId: BaitId;
  baitHookProgress: number;

  // Lesson 4: Underwater Lab
  labTab: 'sea' | 'tai';
  seaMode: SeaFishingMode;
  currentSpeed: number;
  sinkerGrams: number;
  waterDepthMeters: number;
  terrain: SeaTerrainType;
  lineControl: number;
  seaBiteState: SeaBiteState;
  knockNonce: number;

  taiLeadGrams: number;
  taiFloatDepthCm: number;
  taiBiteMode: TaiBiteMode;
  taiBiteNonce: number;

  // Lesson 5: Knots
  activeKnotId: KnotId;
  knotProgress: number;
  knotPlaying: boolean;

  // Lesson 6: Tackle Box
  tacklePreset: TacklePresetId;
  selectedTackleId: string | null;
  checkedTackleIds: string[];

  // Lesson 7: Fish Finder Sonar Simulator
  sonarScenario: SonarScenario;
  sonarFreqKHz: SonarFrequency;
  sonarSensitivity: number;
  sonarPlaying: boolean;
  sonarShowBaitBall: boolean;
  sonarShowWeeds: boolean;

  // Actions
  setActiveLesson: (id: LessonId) => void;
  markLessonComplete: (id: LessonId) => void;
  toggleShowLabels: () => void;
  setCameraPreset: (position: [number, number, number], target: [number, number, number]) => void;
  resetLessonCamera: () => void;

  setWorldFocus: (focus: 'compare' | 'boat' | 'shore' | 'tai') => void;
  setActiveGearKit: (kit: GearKitId) => void;
  setExplodeFactor: (val: number) => void;
  setSelectedGearPartId: (id: string | null) => void;

  setActiveBaitId: (id: BaitId) => void;
  setBaitHookProgress: (val: number) => void;

  setLabTab: (tab: 'sea' | 'tai') => void;
  setSeaParam: <
    K extends
      | 'seaMode'
      | 'currentSpeed'
      | 'sinkerGrams'
      | 'waterDepthMeters'
      | 'terrain'
      | 'lineControl'
      | 'seaBiteState'
  >(
    key: K,
    value: AppState[K]
  ) => void;
  triggerKnock: () => void;
  setTaiParam: <K extends 'taiLeadGrams' | 'taiFloatDepthCm' | 'taiBiteMode'>(
    key: K,
    value: AppState[K]
  ) => void;
  triggerTaiBite: (mode: TaiBiteMode) => void;

  setActiveKnotId: (id: KnotId) => void;
  setKnotProgress: (val: number) => void;
  setKnotPlaying: (playing: boolean) => void;

  setTacklePreset: (preset: TacklePresetId) => void;
  setSelectedTackleId: (id: string | null) => void;
  toggleCheckedTackle: (id: string) => void;
  applyTacklePresetChecklist: (preset: TacklePresetId, itemIds: string[]) => void;

  setSonarParam: <
    K extends
      | 'sonarScenario'
      | 'sonarFreqKHz'
      | 'sonarSensitivity'
      | 'sonarPlaying'
      | 'sonarShowBaitBall'
      | 'sonarShowWeeds'
  >(
    key: K,
    value: AppState[K]
  ) => void;
}

export const LESSON_CAMERA_DEFAULTS: Record<
  LessonId,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  underwater: { position: [0.0, 1.85, 9.4], target: [0, 0.15, 0] },
  gear: { position: [0.35, 1.25, 5.8], target: [0, 0.05, 0] },
  bait: { position: [0.35, 0.85, 4.3], target: [0.1, -0.05, 0] },
  'current-lab': { position: [0.45, 1.45, 7.8], target: [0.0, 0.35, 0] },
  knots: { position: [0.0, 0.8, 4.5], target: [0, 0, 0] },
  'tackle-box': { position: [0.0, 4.2, 5.5], target: [0, 0.1, 0.1] },
  sonar: { position: [0.0, 1.4, 7.2], target: [0, -0.1, 0] },
};

const KIT_FIRST_PART: Record<GearKitId, string> = {
  boat: 'boat-rod',
  shore: 'shore-rod',
  lure: 'lure-rod',
  iso: 'iso-rod',
  tai: 'hand-rod',
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      activeLesson: 'underwater',
      completedLessons: [],
      showLabels: true,
      cameraPreset: { ...LESSON_CAMERA_DEFAULTS.underwater, nonce: 1 },

      worldFocus: 'compare',

      activeGearKit: 'boat',
      explodeFactor: 0.35,
      selectedGearPartId: 'boat-rod',

      activeBaitId: 'sandworm',
      baitHookProgress: 0.85,

      labTab: 'sea',
      seaMode: 'boat',
      currentSpeed: 4,
      sinkerGrams: 100,
      waterDepthMeters: 20,
      terrain: 'sand',
      lineControl: 0,
      seaBiteState: 'idle',
      knockNonce: 0,

      taiLeadGrams: 2.1,
      taiFloatDepthCm: 175,
      taiBiteMode: 'idle',
      taiBiteNonce: 0,

      activeKnotId: 'alberto',
      knotProgress: 0.68,
      knotPlaying: true,

      tacklePreset: 'boat',
      selectedTackleId: 'backup-sinkers',
      checkedTackleIds: ['backup-sinkers', 'ready-rigs', 'life-jacket', 'cooler'],

      sonarScenario: 'croaker_channel',
      sonarFreqKHz: 200,
      sonarSensitivity: 0.82,
      sonarPlaying: true,
      sonarShowBaitBall: true,
      sonarShowWeeds: true,

      setActiveLesson: (id) => {
        const def = LESSON_CAMERA_DEFAULTS[id];
        set((s) => ({
          activeLesson: id,
          cameraPreset: { ...def, nonce: s.cameraPreset.nonce + 1 },
        }));
      },
      markLessonComplete: (id) =>
        set((s) => ({
          completedLessons: s.completedLessons.includes(id)
            ? s.completedLessons
            : [...s.completedLessons, id],
        })),
      toggleShowLabels: () => set((s) => ({ showLabels: !s.showLabels })),
      setCameraPreset: (position, target) =>
        set((s) => ({
          cameraPreset: { position, target, nonce: s.cameraPreset.nonce + 1 },
        })),
      resetLessonCamera: () => {
        const def = LESSON_CAMERA_DEFAULTS[get().activeLesson];
        set((s) => ({
          cameraPreset: { ...def, nonce: s.cameraPreset.nonce + 1 },
        }));
      },

      setWorldFocus: (worldFocus) => {
        const presetMap: Record<
          typeof worldFocus,
          { position: [number, number, number]; target: [number, number, number] }
        > = {
          compare: LESSON_CAMERA_DEFAULTS.underwater,
          boat: { position: [-2.1, 1.5, 4.8], target: [-2.0, -0.1, 0] },
          shore: { position: [0.0, 1.5, 4.8], target: [0.0, -0.1, 0] },
          tai: { position: [2.1, 1.5, 4.8], target: [2.0, -0.1, 0] },
        };
        const p = presetMap[worldFocus];
        set((s) => ({
          worldFocus,
          cameraPreset: { ...p, nonce: s.cameraPreset.nonce + 1 },
        }));
      },

      setActiveGearKit: (activeGearKit) => {
        set({
          activeGearKit,
          selectedGearPartId: KIT_FIRST_PART[activeGearKit],
        });
      },
      setExplodeFactor: (explodeFactor) => set({ explodeFactor }),
      setSelectedGearPartId: (selectedGearPartId) => set({ selectedGearPartId }),

      setActiveBaitId: (activeBaitId) => set({ activeBaitId, baitHookProgress: 0.9 }),
      setBaitHookProgress: (baitHookProgress) => set({ baitHookProgress }),

      setLabTab: (labTab) => set({ labTab }),
      setSeaParam: (key, value) => set({ [key]: value } as Partial<AppState>),
      triggerKnock: () => set((s) => ({ knockNonce: s.knockNonce + 1 })),
      setTaiParam: (key, value) => set({ [key]: value } as Partial<AppState>),
      triggerTaiBite: (taiBiteMode) =>
        set((s) => ({ taiBiteMode, taiBiteNonce: s.taiBiteNonce + 1 })),

      setActiveKnotId: (activeKnotId) =>
        set({ activeKnotId, knotProgress: 0.15, knotPlaying: true }),
      setKnotProgress: (knotProgress) => set({ knotProgress }),
      setKnotPlaying: (knotPlaying) => set({ knotPlaying }),

      setTacklePreset: (tacklePreset) => set({ tacklePreset }),
      setSelectedTackleId: (selectedTackleId) => set({ selectedTackleId }),
      toggleCheckedTackle: (id) =>
        set((s) => ({
          checkedTackleIds: s.checkedTackleIds.includes(id)
            ? s.checkedTackleIds.filter((x) => x !== id)
            : [...s.checkedTackleIds, id],
        })),
      applyTacklePresetChecklist: (tacklePreset, itemIds) =>
        set({ tacklePreset, checkedTackleIds: itemIds }),

      setSonarParam: (key, value) => set({ [key]: value } as Partial<AppState>),
    }),
    {
      name: 'fishing-3d-guide-storage-v1',
      partialize: (s) => ({
        completedLessons: s.completedLessons,
        checkedTackleIds: s.checkedTackleIds,
        tacklePreset: s.tacklePreset,
      }),
    }
  )
);
