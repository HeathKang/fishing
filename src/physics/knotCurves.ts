import type { Vec3 } from './seaRigPhysics';

export type KnotId = 'clinch' | 'alberto' | 'dropper' | 'snell' | 'palomar';

export interface KnotStepInfo {
  progressAt: number;
  title: string;
  tip: string;
  cameraPos?: [number, number, number];
}

export interface KnotCurveOutput {
  primaryCurve: Vec3[];
  secondaryCurve?: Vec3[];
  highlightPoint: Vec3;
  guidePath: Vec3[];
  activeStepIndex: number;
}

export const KNOT_METADATA: Record<
  KnotId,
  {
    name: string;
    subtitle: string;
    usage: string;
    steps: KnotStepInfo[];
  }
> = {
  clinch: {
    name: '改良克林奇结（转环/别针结）',
    subtitle: '绑八字环、快拆别针、水滴铅坠最稳',
    usage: '船钓/岸钓把碳前导线或主线绑到八字环、别针、串钩转环上必用，打5圈最防滑脱。',
    steps: [
      { progressAt: 0.0, title: '1. 穿环折返', tip: '把蓝色主线头从金属环孔穿过，留出约 15cm 橙色线头。', cameraPos: [1.1, 0.7, 3.6] },
      { progressAt: 0.35, title: '2. 绕线 5 圈', tip: '用橙色线头紧贴主线螺旋缠绕 4~5 圈（图中放大展示绕法）。', cameraPos: [0.1, 0.9, 3.4] },
      { progressAt: 0.65, title: '3. 穿底部小洞再回穿', tip: '先穿过靠近金属环的三角小孔，再从刚形成的大圈穿出来！', cameraPos: [0.85, 0.4, 3.2] },
      { progressAt: 1.0, title: '4. 沾水拉紧不伤线', tip: '捏住两端沾点海水/口水润滑，慢慢收紧成紧密线结，剪掉多余线头。', cameraPos: [0.2, 0.7, 3.8] },
    ],
  },
  alberto: {
    name: '简易电车结（PE 主线接碳前导）',
    subtitle: '海钓船钓必学：彩色编织线接耐磨透明碳线',
    usage: 'PE 主线耐磨差但没延展；碳素前导线耐磨隐蔽。用此结连起来，防礁石磨断、也能保护导线环。',
    steps: [
      { progressAt: 0.0, title: '1. 两线并排叠放', tip: '绿线（PE主线）与蓝线（碳前导）重叠约 20cm，一左一右对齐。', cameraPos: [0, 0.9, 4.4] },
      { progressAt: 0.35, title: '2. 绿线绕圈打结', tip: '先用绿色 PE 线头绕着两根线缠 5 圈后从自己线头圈穿出，拉半紧。', cameraPos: [0.6, 0.7, 3.5] },
      { progressAt: 0.7, title: '3. 蓝线反向打结', tip: '再用蓝色碳线头以同样方法绕 4~5 圈穿出。', cameraPos: [-0.6, 0.7, 3.5] },
      { progressAt: 1.0, title: '4. 双向对拉合拢', tip: '同时拉紧两条主干线，两个小结会在中间紧密“撞”在一起锁定！', cameraPos: [0, 0.8, 3.8] },
    ],
  },
  dropper: {
    name: '串钩 T 字分支结（Dropper Loop）',
    subtitle: '自己绑 3 钩船钓散尾/串钩，防钩缠绕主线',
    usage: '让子线横向垂直于主线支出来，流水中钩饵会顺流飘展，不会贴着主线拧成麻花。',
    steps: [
      { progressAt: 0.0, title: '1. 中段弯成圆环', tip: '在主线需要挂钩的位置弯出一个小圆环，交叉捏住底部。', cameraPos: [0, 0.8, 4.0] },
      { progressAt: 0.38, title: '2. 绕圈扭麻花', tip: '把上方线环绕着交叉点向内旋转缠绕 4 圈，中间会留出开口。', cameraPos: [0, 0.5, 3.4] },
      { progressAt: 0.72, title: '3. 顶部线环翻穿中孔', tip: '把原来上方的分支环从中间缠绕的洞口塞穿过去并固定。', cameraPos: [0.4, 1.0, 3.4] },
      { progressAt: 1.0, title: '4. 拉紧成垂直 T 字支环', tip: '拉紧主线两端，分支环就会垂直挺立出来，把鱼钩套上去即可！', cameraPos: [0, 0.8, 4.2] },
    ],
  },
  snell: {
    name: '通用绑鱼钩结（外挂绑法）',
    subtitle: '手绑单钩 / 台钓双钩 / 替换串钩单枚鱼钩',
    usage: '无论是海钓丸世钩/千又钩还是台钓袖钩，线头绕钩柄 5~6 圈，拉紧后主线永远朝钩尖内侧，中鱼更牢。',
    steps: [
      { progressAt: 0.0, title: '1. 线头贴合钩柄成圈', tip: '主线从钩门内侧贴向钩柄，向下绕出一个明显的小线环。', cameraPos: [0.3, 0.6, 3.6] },
      { progressAt: 0.4, title: '2. 由上往下绕 5 圈', tip: '捏住钩柄，用线头一圈挨一圈紧贴钩柄缠绕 5 圈（不要叠压）。', cameraPos: [-0.2, 0.8, 3.2] },
      { progressAt: 0.72, title: '3. 线头穿过线环收口', tip: '将绕完的线头塞进下方留出的小圆环中固定。', cameraPos: [0.4, 0.4, 3.3] },
      { progressAt: 1.0, title: '4. 紧贴钩柄拉紧', tip: '拉住上方主线把线圈慢慢推进收紧，确保主线贴在钩柄内侧！', cameraPos: [0, 0.7, 3.8] },
    ],
  },
  palomar: {
    name: '帕洛玛结（PE线超牢别针结）',
    subtitle: '路亚别针 / 船钓转环最抗拉：结力保持近 95%',
    usage: 'PE 线非常顺滑，普通结容易在拉大鱼时滑开。帕洛玛结是双折穿环，极其简单且几乎不会滑脱！',
    steps: [
      { progressAt: 0.0, title: '1. 对折成双线穿环', tip: '把主线对折出 15cm 双股线头，让弯头从转环或别针孔穿过去。', cameraPos: [0.8, 0.7, 3.6] },
      { progressAt: 0.35, title: '2. 打一个松散单结', tip: '拿穿出来的双股线头和主线打一个松松的普通单结（留出大圆圈）。', cameraPos: [0.2, 0.9, 3.5] },
      { progressAt: 0.68, title: '3. 把整个别针/转环套进大圈', tip: '把下方金属别针或鱼钩整体从那个大线环里穿套过去！', cameraPos: [0.7, 0.3, 3.4] },
      { progressAt: 1.0, title: '4. 沾水双线拉紧', tip: '捏住主线与线头同时拉紧，把线圈推到转环根部锁定，剪掉多余线头。', cameraPos: [0.3, 0.7, 3.8] },
    ],
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function stepFactor(progress: number, start: number, end: number): number {
  return clamp01((progress - start) / Math.max(0.0001, end - start));
}

/**
 * Samples a smooth point along a polyline for animated directional traveler arrows.
 */
export function sampleGuidePoint(path: Vec3[], t01: number): { pos: Vec3; tangent: Vec3 } {
  if (path.length === 0) return { pos: [0, 0, 0], tangent: [1, 0, 0] };
  if (path.length === 1) return { pos: path[0], tangent: [1, 0, 0] };
  const t = Math.max(0, Math.min(1, t01)) * (path.length - 1);
  const idx = Math.min(path.length - 2, Math.floor(t));
  const f = t - idx;
  const a = path[idx];
  const b = path[idx + 1];
  const pos: Vec3 = [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  return { pos, tangent: [dx / len, dy / len, dz / len] };
}

/**
 * Generates deterministic, smooth 3D control curves for each knot stage [0..1].
 */
export function sampleKnotCurves(knotId: KnotId, progress: number): KnotCurveOutput {
  const p = clamp01(progress);
  const steps = KNOT_METADATA[knotId].steps;
  let activeStepIndex = 0;
  for (let i = 0; i < steps.length; i++) {
    if (p >= steps[i].progressAt - 0.02) activeStepIndex = i;
  }

  if (knotId === 'clinch') {
    const tight = stepFactor(p, 0.7, 1.0);
    const wrapProg = stepFactor(p, 0.18, 0.6);
    const tuckProg = stepFactor(p, 0.58, 0.85);
    const coilRadius = lerp(0.28, 0.09, tight);
    const coilSpan = lerp(1.05, 0.34, tight);
    const startX = -1.65;
    const ringX = 0.85;

    const pts: Vec3[] = [
      [startX, 0.14, 0],
      [-0.85, 0.14, 0],
      [-0.1, 0.14, 0],
      [ringX - 0.12, 0.12, 0.04],
      [ringX + 0.18, 0.0, 0.09],
      [ringX - 0.08, -0.14, 0.03],
    ];

    // Add spiral wrap points progressing from right to left along standing line
    const coilTurns = 4.5 * wrapProg;
    const numSamples = Math.max(6, Math.round(coilTurns * 10));
    const coilStart = ringX - 0.25;
    for (let i = 0; i <= numSamples; i++) {
      const f = i / numSamples;
      const angle = f * coilTurns * Math.PI * 2;
      const x = coilStart - f * coilSpan * wrapProg;
      const y = Math.sin(angle) * coilRadius - lerp(0.08, 0, f);
      const z = Math.cos(angle) * coilRadius;
      pts.push([x, y, z]);
    }

    // Tag end either hangs loose or tucks back through the bottom & top loop
    const coilEnd = coilStart - coilSpan * wrapProg;
    if (tuckProg > 0.02) {
      pts.push([lerp(coilEnd - 0.2, ringX - 0.2, tuckProg), lerp(-0.35, -0.02, tuckProg), lerp(0.22, -0.15, tuckProg)]);
      pts.push([lerp(coilEnd - 0.3, coilEnd + 0.12, tuckProg), lerp(-0.5, 0.34, tuckProg), lerp(0.26, 0.22, tuckProg)]);
    } else {
      pts.push([coilEnd - 0.25, -0.35, 0.22]);
      pts.push([coilEnd - 0.55, -0.58, 0.25]);
    }

    const highlightPoint: Vec3 =
      activeStepIndex === 0
        ? [ringX + 0.1, 0, 0.1]
        : activeStepIndex === 1
        ? [coilStart - coilSpan * 0.5, 0.25, 0.2]
        : activeStepIndex === 2
        ? [ringX - 0.22, -0.06, -0.12]
        : [ringX - 0.35, 0.08, 0.12];

    return {
      primaryCurve: pts,
      highlightPoint,
      guidePath: pts.slice(Math.max(0, pts.length - 5)),
      activeStepIndex,
    };
  }

  if (knotId === 'alberto') {
    const knot1Wrap = stepFactor(p, 0.18, 0.45);
    const knot2Wrap = stepFactor(p, 0.5, 0.78);
    const cinch = stepFactor(p, 0.8, 1.0);
    const gap = lerp(0.75, 0.09, cinch);
    const radius = lerp(0.22, 0.09, cinch);

    // Line 1 (PE green): comes from left, ties knot on right side (-gap .. +gap)
    const primaryCurve: Vec3[] = [
      [-1.75, 0.14, 0],
      [-gap - 0.3, 0.14, 0],
      [gap - 0.1, 0.14, 0],
    ];
    const turns1 = 4 * knot1Wrap;
    const s1 = Math.max(4, Math.round(turns1 * 8));
    for (let i = 0; i <= s1; i++) {
      const f = i / s1;
      const a = f * turns1 * Math.PI * 2;
      primaryCurve.push([gap + f * 0.45 * knot1Wrap, Math.sin(a) * radius, Math.cos(a) * radius]);
    }
    primaryCurve.push([gap + 0.55, -0.22 * (1 - cinch * 0.5), 0.18]);

    // Line 2 (Carbon leader): comes from right, ties knot on left side
    const secondaryCurve: Vec3[] = [
      [1.75, -0.14, 0],
      [gap + 0.3, -0.14, 0],
      [-gap + 0.1, -0.14, 0],
    ];
    const turns2 = 4 * knot2Wrap;
    const s2 = Math.max(4, Math.round(turns2 * 8));
    for (let i = 0; i <= s2; i++) {
      const f = i / s2;
      const a = f * turns2 * Math.PI * 2;
      secondaryCurve.push([-gap - f * 0.45 * knot2Wrap, Math.sin(a) * radius, Math.cos(a) * radius]);
    }
    secondaryCurve.push([-gap - 0.55, 0.22 * (1 - cinch * 0.5), -0.18]);

    const highlightPoint: Vec3 =
      activeStepIndex === 0
        ? [0, 0, 0.1]
        : activeStepIndex === 1
        ? [gap + 0.2, 0.2, 0.15]
        : activeStepIndex === 2
        ? [-gap - 0.2, -0.2, 0.15]
        : [0, 0.12, 0.12];

    return {
      primaryCurve,
      secondaryCurve,
      highlightPoint,
      guidePath: activeStepIndex >= 2 ? secondaryCurve.slice(-5) : primaryCurve.slice(-5),
      activeStepIndex,
    };
  }

  if (knotId === 'dropper') {
    const twistProg = stepFactor(p, 0.2, 0.55);
    const passProg = stepFactor(p, 0.55, 0.82);
    const cinch = stepFactor(p, 0.82, 1.0);
    const loopHeight = lerp(0.95, 0.65, cinch);
    const baseSpan = lerp(0.55, 0.16, cinch);

    const pts: Vec3[] = [
      [-1.7, 0, 0],
      [-baseSpan - 0.3, 0, 0],
    ];

    // Twist center
    const twists = 3.5 * twistProg;
    const nTwist = Math.max(4, Math.round(twists * 8));
    for (let i = 0; i <= nTwist; i++) {
      const f = i / nTwist;
      const a = f * twists * Math.PI * 2;
      pts.push([
        lerp(-baseSpan, 0, f * 0.5),
        Math.sin(a) * lerp(0.16, 0.06, cinch),
        Math.cos(a) * lerp(0.16, 0.06, cinch),
      ]);
    }

    // Perpendicular T-loop sticking upward (+Y)
    const loopPullZ = Math.sin(passProg * Math.PI) * 0.25;
    pts.push([-0.14 * (1 - cinch * 0.5), loopHeight * 0.5, loopPullZ]);
    pts.push([0, loopHeight, loopPullZ * 0.5]);
    pts.push([0.14 * (1 - cinch * 0.5), loopHeight * 0.5, -loopPullZ]);

    // Exit twist to right standing line
    for (let i = 0; i <= nTwist; i++) {
      const f = i / nTwist;
      const a = f * twists * Math.PI * 2;
      pts.push([
        lerp(0, baseSpan, f),
        Math.sin(a) * lerp(0.14, 0.06, cinch),
        -Math.cos(a) * lerp(0.14, 0.06, cinch),
      ]);
    }

    pts.push([baseSpan + 0.3, 0, 0]);
    pts.push([1.7, 0, 0]);

    const highlightPoint: Vec3 =
      activeStepIndex === 0
        ? [0, 0.6, 0.1]
        : activeStepIndex === 1
        ? [0, 0.05, 0.2]
        : activeStepIndex === 2
        ? [0, loopHeight * 0.7, 0.2]
        : [0, loopHeight * 0.5, 0.1];

    return {
      primaryCurve: pts,
      highlightPoint,
      guidePath: pts.slice(Math.max(0, pts.length - 6)),
      activeStepIndex,
    };
  }

  if (knotId === 'snell') {
    // snell (generic hook tying)
    const wrapProg = stepFactor(p, 0.18, 0.65);
    const pullProg = stepFactor(p, 0.68, 1.0);
    const shankX = -0.35;
    const wrapCount = 5 * wrapProg;
    const radius = lerp(0.16, 0.085, pullProg);

    const pts: Vec3[] = [
      [-1.65, 0.09, 0],
      [shankX - 0.5, 0.09, 0],
      [shankX + 0.55, 0.09, 0],
      [shankX + 0.72, -0.18 * (1 - pullProg * 0.6), 0.14], // loop pocket
      [shankX + 0.45, -0.26 * (1 - pullProg * 0.6), 0.18],
    ];

    const nWrap = Math.max(5, Math.round(wrapCount * 10));
    for (let i = 0; i <= nWrap; i++) {
      const f = i / nWrap;
      const a = f * wrapCount * Math.PI * 2;
      const wx = lerp(shankX + 0.42, shankX - 0.12 * wrapProg, f);
      pts.push([wx, Math.sin(a) * radius, Math.cos(a) * radius]);
    }

    // Tag end passes through loop pocket and exits rightward
    pts.push([shankX - 0.12, -0.2 * (1 - pullProg * 0.7), 0.14]);
    pts.push([lerp(shankX + 0.3, shankX + 0.65, pullProg), -0.22 * (1 - pullProg * 0.4), 0.1]);

    const highlightPoint: Vec3 =
      activeStepIndex === 0
        ? [shankX + 0.6, -0.18, 0.15]
        : activeStepIndex === 1
        ? [shankX + 0.15, 0.16, 0.15]
        : activeStepIndex === 2
        ? [shankX + 0.65, -0.15, 0.12]
        : [shankX - 0.25, 0.09, 0.1];

    return {
      primaryCurve: pts,
      highlightPoint,
      guidePath: pts.slice(Math.max(0, pts.length - 5)),
      activeStepIndex,
    };
  }

  // palomar knot: doubled bight passes ring -> loose overhand knot -> loop passes over ring -> pull tight
  const passRing = stepFactor(p, 0.05, 0.32);
  const overhand = stepFactor(p, 0.32, 0.64);
  const loopOver = stepFactor(p, 0.64, 0.86);
  const cinch = stepFactor(p, 0.86, 1.0);

  const ringX = 0.85;
  const loopRadius = lerp(0.36, 0.11, cinch);
  const bightTipX = lerp(ringX - 0.1, ringX + 0.55 - loopOver * 0.4, passRing);

  // Standing + tag doubled bight curve
  const primaryCurve: Vec3[] = [
    [-1.65, 0.12, 0],
    [-0.4, 0.12, 0],
    [0.25, 0.12 + overhand * 0.22 * (1 - cinch * 0.7), 0.18 * overhand],
    [0.52, -0.12 * overhand * (1 - cinch * 0.6), -0.18 * overhand],
    [ringX - 0.12, 0.08, 0.06],
    [bightTipX, lerp(0.18, -0.35, loopOver * (1 - cinch)), lerp(0.05, 0.22, loopOver)],
    [ringX - 0.14, -0.08, -0.06],
    [0.45, -0.15 * overhand * (1 - cinch * 0.6), 0.16 * overhand],
    [0.15, loopRadius * (1 - cinch * 0.65), -0.15 * overhand],
    [-0.35, -0.12, 0.04],
    [-1.35, -0.16, 0.06],
  ];

  const highlightPoint: Vec3 =
    activeStepIndex === 0
      ? [ringX + 0.15, 0.06, 0.12]
      : activeStepIndex === 1
      ? [0.3, 0.22, 0.18]
      : activeStepIndex === 2
      ? [ringX + 0.1, -0.26, 0.2]
      : [ringX - 0.3, 0.05, 0.1];

  return {
    primaryCurve,
    highlightPoint,
    guidePath: [
      [0.25, 0.2, 0.15],
      [ringX - 0.1, 0.08, 0.08],
      [bightTipX, -0.15, 0.16],
      [ringX - 0.12, -0.1, -0.08],
    ],
    activeStepIndex,
  };
}
