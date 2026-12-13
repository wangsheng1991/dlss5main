export const GAMES_CHECKED = '2026-10-31';
export const GAME_RELEASES_REVIEWED = '2026-11-21';
export const GAME_SOURCES = {
  december11: 'https://www.nvidia.com/en-gb/geforce/news/atomic-heart-the-cube-exodus-demo-geforce-rtx-geforce-now-rtx-spark-dlss/#atomic-heart-the-cube-launching-with-dlss-5',
  steamAtomicCube: 'https://store.steampowered.com/app/3230430/Atomic_Heart_The_CUBE/',
  november23: 'https://www.nvidia.com/en-in/geforce/news/warhammer-40000-dawn-of-war-4-geforce-rtx-spark-game-ready-driver/',
  november5: 'https://www.nvidia.com/en-us/geforce/news/hogwarts-legacy-war-thunder-dlss-5-3d-guided-neural-rendering/',
  november12: 'https://www.nvidia.com/en-us/geforce/news/war-thunder-dlss-5-3d-guided-neural-rendering-out-now/',
  october: 'https://www.nvidia.com/en-us/geforce/news/dlss-5-faster-ai-model-hogwarts-legacy-rtx-spark-laptops/',
  march: 'https://www.nvidia.com/en-gb/geforce/news/dlss5-breakthrough-in-visual-fidelity-for-games/',
  launch: 'https://www.nvidia.com/en-us/geforce/news/dlss-5-3d-guided-neural-rendering/',
  /** NVIDIA's own launch post for Phantom Blade Zero: DLSS 4.5, ray tracing and path tracing, not DLSS 5. */
  october28: 'https://www.nvidia.com/en-us/geforce/news/phantom-blade-zero-path-tracing-dlss-4-5-ray-reconstruction/',
  /** NVIDIA's Game Ready driver post published 2026-10-20 ahead of that launch. */
  driver1020: 'https://www.nvidia.com/en-us/geforce/news/phantom-blade-zero-nvidia-geforce-game-ready-driver/',
} as const;
type LocalText = { en: string; zh: string };
type EvidenceRow = { game: string; state: 'launched' | 'announced' | 'unconfirmed'; evidenceDate: string; detail: LocalText; sources: (keyof typeof GAME_SOURCES)[]; path?: string; checked?: string };
const announced: LocalText = {
  en: 'Named in the March announcement. The reviewed October article does not confirm a release for this title; title-specific GPU, driver and release conditions remain unconfirmed here.',
  zh: '出现在三月公告名单中。此次十月正文没有确认该游戏上线；本页不确认它的具体显卡、驱动与上线条件。',
};
export const GAME_EVIDENCE: EvidenceRow[] = [
  { game: 'NBA 2K27', state: 'launched', evidenceDate: '2026-10-13', path: '/games/nba-2k27', sources: ['october', 'launch'], detail: {
    en: 'The October article confirms the game feature launched in September. The launch source names RTX 50 Series desktops/laptops, GeForce NOW and driver 616.64 WHQL. October 16 is the announced new-model date, naming RTX 50 Series, RTX Spark laptops and GeForce NOW; this article alone does not confirm that later rollout completed. It specifies no new driver version.',
    zh: '十月正文确认游戏功能已于九月上线。首发来源点名 RTX 50 系列桌面显卡及笔记本、GeForce NOW 和驱动 616.64 WHQL。10 月 16 日是该文宣布的新模型日期，范围点名 RTX 50 系列、RTX Spark 笔记本与 GeForce NOW；仅凭这篇文章不能确认后续更新已完成，文中也未给出新驱动版本。',
  } },
  { game: 'Hogwarts Legacy', state: 'launched', evidenceDate: '2026-11-05', checked: GAME_RELEASES_REVIEWED, path: '/games/hogwarts-legacy', sources: ['november5'], detail: {
    en: 'NVIDIA’s November 5 article confirms the update is available on GeForce RTX 50 Series GPUs and laptops, RTX Spark PCs and GeForce NOW Ultimate. Update the game, then enable Neural Rendering in its in-game options. These are vendor statements, not our hardware test.',
    zh: 'NVIDIA 11 月 5 日正文确认更新已可用，点名 GeForce RTX 50 系列显卡及笔记本、RTX Spark PC 和 GeForce NOW Ultimate。更新游戏后在游戏选项中启用 Neural Rendering。这是厂商资料，不是本站硬件实测。',
  } },
  { game: 'War Thunder', state: 'launched', evidenceDate: '2026-11-12', checked: GAME_RELEASES_REVIEWED, sources: ['november12'], detail: {
    en: 'NVIDIA’s November 12 article states that the Eagle’s Shadow update has gone live with DLSS 5 for GeForce RTX 50 Series and RTX Spark systems. The game update is required; no universal installer or support on other local GPUs is implied.',
    zh: 'NVIDIA 11 月 12 日正文确认 Eagle’s Shadow 更新已上线，并为 GeForce RTX 50 系列与 RTX Spark 系统加入 DLSS 5。需要相应游戏更新，不代表存在通用安装器或支持其他本地显卡。',
  } },
  { game: 'Where Winds Meet', state: 'announced', evidenceDate: '2026-11-12', checked: GAME_RELEASES_REVIEWED, path: '/games/where-winds-meet', sources: ['november12', 'november5'], detail: {
    en: 'NVIDIA’s November 12 article schedules DLSS 5 for November 23. As of this November 21 review, this remains a future announced date, not a verified release. The shared article scope names GeForce RTX 50 Series and RTX Spark systems; game-specific settings must be checked after the update.',
    zh: 'NVIDIA 11 月 12 日正文将 DLSS 5 更新安排在 11 月 23 日。此次 11 月 21 日核对时仍是未来计划，不写成已上线。该文共同范围点名 GeForce RTX 50 系列与 RTX Spark 系统；游戏具体设置需在更新后再核对。',
  } },
  ...['AION 2', 'Assassin’s Creed Shadows', 'Black State', 'CINDER CITY', 'Delta Force', 'Justice', 'NARAKA: BLADEPOINT', 'NTE: Neverness to Everness', 'Phantom Blade Zero', 'Resident Evil Requiem', 'Sea of Remnants', 'Starfield', 'The Elder Scrolls IV: Oblivion Remastered'].map(game => ({game, state: 'announced' as const, evidenceDate: '2026-03-16', detail: announced, sources: ['march', 'october'] as (keyof typeof GAME_SOURCES)[]})),
  ...['Honkai: Star Rail', 'Marvel Rivals'].map(game => ({game, state: 'unconfirmed' as const, evidenceDate: '2026-10-13', sources: ['october'] as (keyof typeof GAME_SOURCES)[], detail: {
    en: 'The reviewed article body contains no DLSS 5 support confirmation for this title. A news-list excerpt is not release evidence; driver and hardware conditions remain unconfirmed.',
    zh: '此次核对的新闻正文没有确认该游戏支持 DLSS 5。新闻列表摘要不构成上线证据，驱动与硬件条件均不确认。',
  }})),
  ...['Fallout 4 RTX', 'Mirror’s Edge RTX'].map(game => ({game, state: 'unconfirmed' as const, evidenceDate: '2026-10-13', sources: ['october'] as (keyof typeof GAME_SOURCES)[], detail: {
    en: 'Shown as an in-development RTX Remix mod project using a preview. Mentioned demonstration, not a confirmed public game release; no title-specific driver or GPU requirement is established.',
    zh: '以使用预览版本、仍在开发的 RTX Remix 模组项目出现。属于演示提及，不是已确认公开发布的游戏支持；没有确立该项目的驱动或显卡要求。',
  }})),
];
export const RELEASE_TIMELINE = [
  { date: '2026-03-16', source: 'march' as const, event: {
    en: 'NVIDIA published the DLSS 5 announcement and its planned game list. This records an announcement, not those games becoming available.',
    zh: 'NVIDIA 发布 DLSS 5 公告与计划游戏名单。这里记录的是公告发布，不是这些游戏已经可用。',
  } },
  { date: '2026-10-13', source: 'october' as const, event: {
    en: 'NVIDIA published an update confirming NBA 2K27 had launched the feature in September and announcing subsequent model, Hogwarts Legacy, Where Winds Meet and RTX Remix updates. Those announcements are recorded here, not their later completion.',
    zh: 'NVIDIA 发布更新文章，确认 NBA 2K27 的功能已在九月上线，并宣布后续模型、Hogwarts Legacy、Where Winds Meet 与 RTX Remix 更新。本行记录文章发布，不把计划中的更新记为已完成。',
  } },
];

/** Detail-only evidence: keep the existing tracker and timeline unchanged. */
export const GAME_DETAIL_EVIDENCE: Record<string, EvidenceRow> = {
  'hogwarts-legacy': GAME_EVIDENCE.find(row => row.game === 'Hogwarts Legacy')!,
  'war-thunder': {
    game: 'War Thunder', state: 'launched', evidenceDate: '2026-11-12', checked: '2026-12-12', path: '/games/war-thunder', sources: ['november12', 'november5'],
    detail: {
      en: 'NVIDIA’s November 12 article confirms that War Thunder’s Eagle’s Shadow update has gone live with DLSS 5 (3D-Guided Neural Rendering) for GeForce RTX 50 Series and RTX Spark systems. The game update is required; no universal installer or local support on older RTX GPUs is implied.',
      zh: 'NVIDIA 11 月 12 日正文确认《战争雷霆》Eagle’s Shadow 更新已上线，并为 GeForce RTX 50 系列与 RTX Spark 系统加入 DLSS 5（3D 引导神经渲染）。需要相应游戏更新，不代表存在通用安装器或支持更早的本地显卡。',
    },
  },
  'where-winds-meet': {
    game: 'Where Winds Meet', state: 'launched', evidenceDate: '2026-11-23', checked: '2026-12-12', path: '/games/where-winds-meet', sources: ['november23', 'november12'],
    detail: {
      en: 'NVIDIA’s November 23 driver article states that DLSS 5 with 3D-Guided Neural Rendering has been introduced in Where Winds Meet for GeForce RTX 50 Series and RTX Spark systems. This supersedes the earlier scheduled date; it is vendor release evidence, not our hardware test.',
      zh: 'NVIDIA 11 月 23 日驱动文章确认 Where Winds Meet 已加入带 3D 引导神经渲染的 DLSS 5，点名 GeForce RTX 50 系列与 RTX Spark 系统。这取代此前的计划日期；属于厂商发布证据，不是本站硬件实测。',
    },
  },
  'phantom-blade-zero': {
    game: 'Phantom Blade Zero', state: 'announced', evidenceDate: '2026-11-02', sources: ['march', 'october28', 'driver1020'],
    detail: {
      en: 'The game shipped on 2026-10-28 at 7pm PT with a documented DLSS 4.5 suite — Super Resolution, Ray Reconstruction and Dynamic Multi Frame Generation — plus ray tracing and PC path tracing (NVIDIA launch post, 2026-10-28; driver post, 2026-10-20). That launch post never presents the title as a DLSS 5 game, and VideoCardz reported on 2026-10-31 that the game does not include DLSS 5 Neural Rendering. The March 16 planned list still names it, so the state recorded here is "announced" for DLSS 5 specifically, not for DLSS 4.5, which is live. No DLSS 5 release date, driver requirement or in-game setting exists for this title.',
      zh: '本作已于 2026-10-28 19:00 PT 上线，官方文档写明它带 DLSS 4.5 全套（超分、光线重建、动态多帧生成）与光追、PC 路径追踪（NVIDIA 2026-10-28 发布文与 2026-10-20 驱动文）。该发布文从未把本作称作 DLSS 5 游戏；VideoCardz 在 2026-10-31 报道本作不含 DLSS 5 神经渲染。3 月 16 日的计划名单仍点名本作，因此这里记录的状态是「DLSS 5 已宣布、未上线」——已上线的是 DLSS 4.5。本作不存在 DLSS 5 的发布时间、驱动要求或游戏内设置。',
    },
  },
  'the-witcher-3': {
    game: 'The Witcher 3', state: 'unconfirmed', evidenceDate: GAMES_CHECKED, sources: ['march', 'october'],
    detail: {
      en: 'Neither reviewed NVIDIA article names The Witcher 3 for DLSS 5: the game is absent from the March 16 game list and from the October update. This is a bounded check of those two sources on the date shown, not a claim that no future announcement can exist. No release date, driver version, GPU scope or in-game setting is established for this title here.',
      zh: '本次核对的两篇 NVIDIA 文章都没有点名 The Witcher 3：既不在 3 月 16 日的游戏名单里，也不在 10 月更新中出现。这是对这两份来源的限定核对，不代表未来不会有公告；此处不确认该游戏的发布时间、驱动版本、显卡范围或游戏内设置。',
    },
  },
  'cyberpunk-2077': {
    game: 'Cyberpunk 2077', state: 'unconfirmed', evidenceDate: GAMES_CHECKED, sources: ['march', 'october'],
    detail: {
      en: 'No DLSS 5 support confirmation for Cyberpunk 2077 was found in the reviewed March announcement or October article. This is a bounded source check, not a claim that no future announcement can exist. No DLSS 5 release date, driver or GPU scope is established for this game here.',
      zh: '核对的三月公告与十月正文均未确认 Cyberpunk 2077 支持 DLSS 5。这是限定来源范围的核对结果，不代表未来不会公告；此处不确认该游戏的 DLSS 5 上线日期、驱动或显卡范围。',
    },
  },
  'rtx-remix-dlss-5': {
    game: 'RTX Remix', state: 'announced', evidenceDate: '2026-10-13', sources: ['october'],
    detail: {
      en: 'NVIDIA announced an October 23 update adding DLSS 5 with the new 3D-Guided Neural Rendering model and Frame Generation Performance Mode to RTX Remix. The article publishes an enablement path. It is an announcement dated October 13; an elapsed date alone does not independently confirm rollout completion or support for every mod.',
      zh: 'NVIDIA 于 10 月 13 日宣布 RTX Remix 将在 10 月 23 日加入带新版 3D-Guided Neural Rendering 模型的 DLSS 5，以及帧生成 Performance Mode，并公布启用路径。计划日期已过不能单独证明更新交付完成，更不代表所有模组都已支持。',
    },
  },
};

/** Games-directory refresh only: other pages keep their dated historical release-note snapshot. */
const ATOMIC_HEART_CUBE_TRACKER_ROW: EvidenceRow = {
  game: 'Atomic Heart: The CUBE',
  state: 'announced',
  evidenceDate: '2026-12-11',
  checked: '2026-12-13',
  sources: ['december11', 'steamAtomicCube'],
  detail: {
    en: 'NVIDIA’s December 11, 2026 announcement confirms Atomic Heart: The CUBE will launch with DLSS 5 neural rendering across GeForce RTX 50 Series, GeForce NOW and RTX Spark. Steam lists the release date as to be announced, so status remains announced and unreleased. The EXODUS Demo in the same post uses DLSS Super Resolution, not DLSS 5.',
    zh: 'NVIDIA 2026 年 12 月 11 日公告确认《原子之心：The CUBE》发售时将采用 DLSS 5 神经渲染，覆盖 GeForce RTX 50 系列、GeForce NOW 与 RTX Spark；Steam 商店页显示发售日期未定，当前仍为已宣布、尚未上线。同篇公告中的 EXODUS Demo 使用的是 DLSS 超分，不计入 DLSS 5。',
  },
};
const BASE_TRACKER_EVIDENCE: EvidenceRow[] = GAME_EVIDENCE.map((row): EvidenceRow => {
  if (row.game === 'War Thunder') return { ...row, path: '/games/war-thunder', checked: '2026-12-12' };
  if (row.game === 'Where Winds Meet') return { game: 'Where Winds Meet', state: 'launched', evidenceDate: '2026-11-23', checked: '2026-12-10', path: '/games/where-winds-meet', sources: ['november23', 'november12'], detail: {
    en: 'NVIDIA’s November 23 driver article states that DLSS 5 with 3D-Guided Neural Rendering has been introduced in Where Winds Meet for GeForce RTX 50 Series and RTX Spark systems. This supersedes the earlier scheduled date; it is vendor release evidence, not our hardware test.',
    zh: 'NVIDIA 11 月 23 日驱动文章确认 Where Winds Meet 已加入带 3D 引导神经渲染的 DLSS 5，点名 GeForce RTX 50 系列与 RTX Spark 系统。这取代此前的计划日期；属于厂商发布证据，不是本站硬件实测。',
  } };
  return row;
});
export const GAME_TRACKER_EVIDENCE: EvidenceRow[] = [
  ...BASE_TRACKER_EVIDENCE.slice(0, 4),
  ATOMIC_HEART_CUBE_TRACKER_ROW,
  ...BASE_TRACKER_EVIDENCE.slice(4),
];
