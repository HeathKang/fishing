import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  TARGET_PRESETS,
  normalizeTacklePreset,
  type AppModeId,
  type BaitId,
  type ComponentsTabId,
  type GearKitId,
  type TacklePresetId,
} from '../data/fishingGuideData';
import type {
  BaitChoiceId,
  RigSystemId,
  SeaBiteState,
  SeaFishingMode,
  SeaTerrainType,
  TargetSpeciesId,
} from '../physics/seaRigPhysics';
import type { TaiBiteMode } from '../physics/floatRigPhysics';
import type { KnotId } from '../physics/knotCurves';
import type { SonarFrequency, SonarScenario } from '../physics/sonarPhysics';

export interface CameraTargetPreset {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

export type CameraMode = 'ortho' | 'persp';

export const MODE_CAMERA_DEFAULTS: Record<
  AppModeId,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  workbench: { position: [5.4, 3.2, 8.6], target: [0.1, -0.05, 0] },
  components: { position: [2.8, 1.85, 6.8], target: [0.0, 0.0, 0] },
  reference: { position: [2.4, 5.2, 6.4], target: [0.0, 0.0, 0.1] },
};

export const COMPONENT_TAB_CAMERA_DEFAULTS: Record<
  ComponentsTabId,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  rigs: { position: [2.4, 1.7, 6.8], target: [0, 0.0, 0] },
  bait: { position: [1.9, 1.25, 5.2], target: [0.1, -0.05, 0] },
  knots: { position: [0.6, 1.05, 4.9], target: [0, 0, 0] },
};

const KIT_FIRST_PART: Record<GearKitId, string> = {
  boat: 'boat-rod',
  tenya: 'tenya-rod',
  shore: 'shore-rod',
  lure: 'lure-rod',
  iso: 'iso-rod',
  tai: 'hand-rod',
};

interface AppState {
  // Primary orthogonal navigation
  activeMode: AppModeId;
  componentsTab: ComponentsTabId;
  completedModes: string[];
  showLabels: boolean;
  camMode: CameraMode;
  cameraPreset: CameraTargetPreset;

  // Mode 1: Orthogonal Workbench State
  activeSpecies: TargetSpeciesId;
  seaMode: SeaFishingMode;
  rigType: RigSystemId;
  baitChoice: BaitChoiceId;
  currentSpeed: number;
  sinkerGrams: number;
  waterDepthMeters: number;
  terrain: SeaTerrainType;
  lineControl: number;
  timeOfDay: 'day' | 'night';
  seaBiteState: SeaBiteState;
  knockNonce: number;

  // Workbench Sonar Overlay + Live Readout
  sonarOverlay: boolean;
  sonarScenario: SonarScenario;
  sonarFreqKHz: SonarFrequency;
  sonarSensitivity: number;
  sonarPlaying: boolean;
  sonarShowBaitBall: boolean;
  sonarShowWeeds: boolean;

  // Still-water Tai contrast controls (active inside workbench when species === 'tai' / rigType === 'tai_float')
  taiLeadGrams: number;
  taiFloatDepthCm: number;
  taiBiteMode: TaiBiteMode;
  taiBiteNonce: number;

  // Mode 2: Components & Craft
  activeGearKit: GearKitId;
  explodeFactor: number;
  selectedGearPartId: string | null;

  activeBaitId: BaitId;
  baitHookProgress: number;

  activeKnotId: KnotId;
  knotProgress: number;
  knotPlaying: boolean;

  // Mode 3: Field Reference & Tackle Box
  tacklePreset: TacklePresetId;
  selectedTackleId: string | null;
  checkedTackleIds: string[];

  // Actions
  setActiveMode: (mode: AppModeId) => void;
  setComponentsTab: (tab: ComponentsTabId) => void;
  markModeComplete: (mode: string) => void;
  toggleShowLabels: () => void;
  setCamMode: (camMode: CameraMode) => void;
  setCameraPreset: (position: [number, number, number], target: [number, number, number]) => void;
  resetSceneCamera: () => void;

  applyTargetPreset: (species: TargetSpeciesId) => void;
  setSeaParam: <
    K extends
      | 'seaMode'
      | 'rigType'
      | 'baitChoice'
      | 'currentSpeed'
      | 'sinkerGrams'
      | 'waterDepthMeters'
      | 'terrain'
      | 'lineControl'
      | 'timeOfDay'
      | 'seaBiteState'
  >(
    key: K,
    value: AppState[K]
  ) => void;
  triggerKnock: () => void;

  setSonarOverlay: (enabled: boolean) => void;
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

  setTaiParam: <K extends 'taiLeadGrams' | 'taiFloatDepthCm' | 'taiBiteMode'>(
    key: K,
    value: AppState[K]
  ) => void;
  triggerTaiBite: (mode: TaiBiteMode) => void;

  setActiveGearKit: (kit: GearKitId) => void;
  setExplodeFactor: (val: number) => void;
  setSelectedGearPartId: (id: string | null) => void;

  setActiveBaitId: (id: BaitId) => void;
  setBaitHookProgress: (val: number) => void;

  setActiveKnotId: (id: KnotId) => void;
  setKnotProgress: (val: number) => void;
  setKnotPlaying: (playing: boolean) => void;

  setTacklePreset: (preset: TacklePresetId) => void;
  setSelectedTackleId: (id: string | null) => void;
  toggleCheckedTackle: (id: string) => void;
  applyTacklePresetChecklist: (preset: TacklePresetId, itemIds: string[]) => void;
}

const initialPreset = TARGET_PRESETS[0];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      activeMode: 'workbench',
      componentsTab: 'rigs',
      completedModes: [],
      showLabels: true,
      camMode: 'ortho',
      cameraPreset: { ...MODE_CAMERA_DEFAULTS.workbench, nonce: 1 },

      activeSpecies: initialPreset.id,
      seaMode: initialPreset.defaults.seaMode,
      rigType: initialPreset.defaults.rigType,
      baitChoice: initialPreset.defaults.baitChoice,
      currentSpeed: initialPreset.defaults.currentSpeed,
      sinkerGrams: initialPreset.defaults.sinkerGrams,
      waterDepthMeters: initialPreset.defaults.waterDepthMeters,
      terrain: initialPreset.defaults.terrain,
      lineControl: initialPreset.defaults.lineControl,
      timeOfDay: initialPreset.defaults.timeOfDay,
      seaBiteState: 'idle',
      knockNonce: 0,

      sonarOverlay: false,
      sonarScenario: initialPreset.defaults.sonarScenario,
      sonarFreqKHz: 200,
      sonarSensitivity: 0.84,
      sonarPlaying: true,
      sonarShowBaitBall: true,
      sonarShowWeeds: true,

      taiLeadGrams: 2.1,
      taiFloatDepthCm: 175,
      taiBiteMode: 'idle',
      taiBiteNonce: 0,

      activeGearKit: 'boat',
      explodeFactor: 0.42,
      selectedGearPartId: 'boat-rod',

      activeBaitId: 'sandworm',
      baitHookProgress: 0.85,

      activeKnotId: 'alberto',
      knotProgress: 0.68,
      knotPlaying: true,

      tacklePreset: 'croaker',
      selectedTackleId: 'backup-sinkers',
      checkedTackleIds: ['backup-sinkers', 'ready-rigs', 'life-jacket', 'cooler'],

      setActiveMode: (activeMode) => {
        const state = get();
        const def =
          activeMode === 'components'
            ? COMPONENT_TAB_CAMERA_DEFAULTS[state.componentsTab]
            : MODE_CAMERA_DEFAULTS[activeMode];
        set((s) => ({
          activeMode,
          cameraPreset: { ...def, nonce: s.cameraPreset.nonce + 1 },
        }));
      },

      setComponentsTab: (componentsTab) => {
        const def = COMPONENT_TAB_CAMERA_DEFAULTS[componentsTab];
        set((s) => ({
          componentsTab,
          cameraPreset: { ...def, nonce: s.cameraPreset.nonce + 1 },
        }));
      },

      markModeComplete: (id) =>
        set((s) => ({
          completedModes: s.completedModes.includes(id)
            ? s.completedModes
            : [...s.completedModes, id],
        })),

      toggleShowLabels: () => set((s) => ({ showLabels: !s.showLabels })),
      setCamMode: (camMode) => set({ camMode }),

      setCameraPreset: (position, target) =>
        set((s) => ({
          cameraPreset: { position, target, nonce: s.cameraPreset.nonce + 1 },
        })),

      resetSceneCamera: () => {
        const s = get();
        const def =
          s.activeMode === 'components'
            ? COMPONENT_TAB_CAMERA_DEFAULTS[s.componentsTab]
            : MODE_CAMERA_DEFAULTS[s.activeMode];
        set((prev) => ({
          cameraPreset: { ...def, nonce: prev.cameraPreset.nonce + 1 },
        }));
      },

      applyTargetPreset: (speciesId) => {
        const found = TARGET_PRESETS.find((p) => p.id === speciesId) ?? TARGET_PRESETS[0];
        const d = found.defaults;
        const kitForSpecies: Record<TargetSpeciesId, GearKitId> = {
          croaker: 'boat',
          hairtail: 'tenya',
          bream: 'shore',
          tai: 'tai',
        };
        const gearKit = kitForSpecies[found.id];
        set((s) => ({
          activeSpecies: found.id,
          seaMode: d.seaMode,
          rigType: d.rigType,
          baitChoice: d.baitChoice,
          waterDepthMeters: d.waterDepthMeters,
          currentSpeed: d.currentSpeed,
          sinkerGrams: d.sinkerGrams,
          terrain: d.terrain,
          lineControl: d.lineControl,
          timeOfDay: d.timeOfDay,
          seaBiteState: 'idle',
          taiBiteMode: 'idle',
          sonarScenario: d.sonarScenario,
          tacklePreset: d.tacklePreset,
          activeGearKit: gearKit,
          selectedGearPartId: KIT_FIRST_PART[gearKit],
          activeBaitId: d.baitChoice,
          cameraPreset: {
            ...MODE_CAMERA_DEFAULTS.workbench,
            nonce: s.cameraPreset.nonce + 1,
          },
        }));
      },

      setSeaParam: (key, value) => set({ [key]: value } as Partial<AppState>),
      triggerKnock: () => set((s) => ({ knockNonce: s.knockNonce + 1 })),

      setSonarOverlay: (sonarOverlay) => set({ sonarOverlay }),
      setSonarParam: (key, value) => set({ [key]: value } as Partial<AppState>),

      setTaiParam: (key, value) => set({ [key]: value } as Partial<AppState>),
      triggerTaiBite: (taiBiteMode) =>
        set((s) => ({ taiBiteMode, taiBiteNonce: s.taiBiteNonce + 1 })),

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
    }),
    {
      name: 'fishing-3d-guide-storage-v1',
      partialize: (s) => ({
        completedModes: s.completedModes,
        checkedTackleIds: s.checkedTackleIds,
        tacklePreset: s.tacklePreset,
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Record<string, unknown>;
        const legacyCompleted = Array.isArray(persisted.completedLessons)
          ? (persisted.completedLessons as string[])
          : [];
        const completedModes = Array.isArray(persisted.completedModes)
          ? (persisted.completedModes as string[])
          : legacyCompleted;
        const checkedTackleIds = Array.isArray(persisted.checkedTackleIds)
          ? (persisted.checkedTackleIds as string[])
          : currentState.checkedTackleIds;
        return {
          ...currentState,
          completedModes,
          checkedTackleIds,
          tacklePreset: normalizeTacklePreset(persisted.tacklePreset),
        };
      },
    }
  )
);
