import { Anchor, Compass, Waves } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

const FOCUS_OPTIONS: {
  id: 'compare' | 'boat' | 'shore' | 'tai';
  label: string;
  desc: string;
}[] = [
  { id: 'compare', label: '🌐 全景对比', desc: '一次看清海钓船钓、岸钓与台钓水下差异' },
  { id: 'boat', label: '⛵ 船钓黄鱼', desc: '垂直落入 15~30m 深水，3枚串钩贴底扫荡' },
  { id: 'shore', label: '🪨 岸钓远投', desc: '从防波堤斜抛过乱石区，小心近岸挂底' },
  { id: 'tai', label: '🎋 台钓对照', desc: '静水池塘无大流，靠细浮漂看几毫米动作' },
];

export function UnderwaterWorldPanel() {
  const worldFocus = useAppStore((s) => s.worldFocus);
  const setWorldFocus = useAppStore((s) => s.setWorldFocus);

  return (
    <div className="space-y-4 text-xs leading-relaxed text-slate-600">
      <div>
        <div className="mb-2 font-bold text-slate-800">切换 3D 镜头视角（也可直接点画面标签）</div>
        <div className="grid grid-cols-2 gap-2">
          {FOCUS_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setWorldFocus(opt.id)}
              className={`rounded-xl border p-2.5 text-left transition ${
                worldFocus === opt.id
                  ? 'border-sky-400 bg-sky-50 text-sky-950 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-sky-200 hover:bg-slate-50'
              }`}
            >
              <div className="font-bold">{opt.label}</div>
              <div className="mt-0.5 text-[11px] text-slate-500">{opt.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
        <div className="flex items-center gap-1.5 font-bold text-slate-800">
          <Waves className="h-4 w-4 text-sky-600" />
          为什么海钓水下和台钓完全不同？
        </div>
        <ul className="space-y-2">
          <li>
            <strong className="text-slate-800">1. 海水是横着流的：</strong>
            涨潮退潮都有明显水流（图中蓝色小箭头）。水流太急时，轻铅坠会被水横着冲飘离开海底，所以船钓常用
            <strong className="text-sky-700"> 60~200g 水滴铅坠</strong>硬扛水流。
          </li>
          <li>
            <strong className="text-slate-800">2. 黄鱼在海底“贴地巡逻”：</strong>
            大/小黄鱼、黄姑鱼都偏底层，最常出现在
            <strong className="text-amber-700"> 海底往上 0.5~2 米</strong>
            的区域（橙色高亮带）。用 3 枚钩子的<strong>串钩</strong>正好上下覆盖整条黄金觅食带！
          </li>
          <li>
            <strong className="text-slate-800">3. 看竿尖，不看浮漂：</strong>
            海浪起伏大、水深十几米，浮漂在海面根本看不清，船钓直接靠<strong>零弹性的 PE 线</strong>把鱼咬钩的颤抖传到
            <strong className="text-orange-600"> 橙色软竿稍</strong>上。
          </li>
        </ul>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-sky-200/80 bg-sky-50/70 p-3">
          <div className="flex items-center gap-1 font-bold text-sky-900">
            <Anchor className="h-3.5 w-3.5" />
            船钓黄鱼特点
          </div>
          <p className="mt-1 text-[11.5px] text-sky-900/80">
            站在船舷垂直放线直达鱼窝，不用练远投，鱼群密度大，新手最容易实现“一竿双飞”。
          </p>
        </div>
        <div className="rounded-xl border border-teal-200/80 bg-teal-50/70 p-3">
          <div className="flex items-center gap-1 font-bold text-teal-900">
            <Compass className="h-3.5 w-3.5" />
            岸钓随缘特点
          </div>
          <p className="mt-1 text-[11.5px] text-teal-900/80">
            近岸暗礁多，重点是用长竿甩出浅滩、控制少挂底；早晚涨潮前鱼才会靠岸觅食。
          </p>
        </div>
      </div>
    </div>
  );
}
