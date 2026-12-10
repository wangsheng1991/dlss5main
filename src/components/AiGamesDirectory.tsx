import React from 'react';
import { AI_GAMES, AI_GAMES_REVIEWED } from '../content/aiGamesDirectory';

export default function AiGamesDirectory({ locale }: { locale: 'en' | 'zh' }) {
  const zh = locale === 'zh';
  const groups = [
    { id: 'world', title: zh ? '可交互世界：去哪里体验？' : 'Interactive worlds: where can you try them?' },
    { id: 'tool', title: zh ? '游戏与世界创作工具' : 'Game and world creation tools' },
    { id: 'research', title: zh ? '研究项目：不要当成即玩游戏' : 'Research: not a ready-to-play game' },
  ];
  return <section id="ai-games" className="mt-12 scroll-mt-28" aria-labelledby="ai-games-heading" data-ai-games-directory>
    <p className="text-primary text-sm">{zh ? '新增目录 · 来源核对于 ' : 'New directory · sources checked '}<time dateTime={AI_GAMES_REVIEWED}>{AI_GAMES_REVIEWED}</time></p>
    <h2 id="ai-games-heading" className="mt-3 text-3xl font-bold text-white">{zh ? 'AI 实时生成游戏、可交互世界与工具' : 'Real-time AI games, interactive worlds and tools'}</h2>
    <p className="mt-4 text-zinc-300 leading-relaxed">{zh ? '想体验“边玩边生成”，先区分三条路线：按动作生成后续画面的世界模型、先生成再漫游的三维场景、辅助创作与渲染工具。它们不是 DLSS 5 支持游戏名单，也不是本站 Studio 的实时游戏能力。本站的游戏帧风格转换只生成独立视觉参考。' : 'For “generate as you play”, distinguish action-conditioned world models, generated 3D scenes you explore afterwards, and creation/rendering tools. These are separate from the DLSS 5 supported-game list and are not real-time game features of our Studio. Our game-frame style conversion produces independent visual references.'}</p>
    <p className="mt-3 text-sm text-zinc-400">{zh ? '核验范围：项目方页面、入口与公开说明；未逐项登录、付费或完成游玩测试。体验链接不等于保证会话可用；资格、地区、排队与收费以项目方当前界面为准。下列外链不代表合作或背书。' : 'Review scope: provider pages, links and public descriptions. We have not signed in, paid or play-tested every entry. A listed link does not guarantee a session; eligibility, region, queues and charges follow the provider’s current interface. These external links imply no partnership or endorsement.'}</p>
    <nav className="mt-5 flex flex-wrap gap-4 text-primary" aria-label={zh ? 'AI 目录分类' : 'AI directory categories'}>{groups.map(g => <a key={g.id} className="underline" href={`#ai-${g.id}`}>{g.title}</a>)}</nav>
    {groups.map(group => <section key={group.id} id={`ai-${group.id}`} className="mt-8 scroll-mt-28" aria-labelledby={`ai-${group.id}-heading`}>
      <h3 id={`ai-${group.id}-heading`} className="text-xl text-white font-bold">{group.title}</h3>
      <div className="grid gap-4 md:grid-cols-2 mt-4">{AI_GAMES.filter(item => item.group === group.id).map(item => <article key={item.id} data-ai-project={item.id} className="rounded-xl border border-outline-variant/30 bg-surface-low p-5">
        <p className="text-xs text-primary">{item.status[locale]}</p>
        <h4 className="text-xl font-semibold text-white mt-2">{item.name}</h4>
        <p className="mt-3 text-zinc-300 leading-relaxed">{item.body[locale]}</p>
        <p className="mt-3 text-sm text-zinc-400 leading-relaxed"><strong>{zh ? '边界：' : 'Limits: '}</strong>{item.limit[locale]}</p>
        <div className="mt-4 flex flex-wrap gap-4"><a className="text-primary underline" href={item.href} rel="noreferrer">{zh ? '查看项目入口 ↗' : 'Open project ↗'}</a><a className="text-zinc-300 underline" href={item.source} rel="noreferrer">{zh ? '查来源与访问条件 ↗' : 'Source and access details ↗'}</a></div>
        <p className="mt-3 text-xs text-zinc-500">{zh ? '来源核对：' : 'Source reviewed: '}<time dateTime={AI_GAMES_REVIEWED}>{AI_GAMES_REVIEWED}</time></p>
      </article>)}</div>
    </section>)}
    <div className="mt-6 p-5 border border-primary/25 rounded-xl">
      <h3 className="text-xl font-bold text-white">{zh ? '该怎么选？' : 'Which route should you choose?'}</h3>
      <ul className="mt-3 space-y-2 text-zinc-300 list-disc pl-5">
        <li>{zh ? '想直接探索：先看提供体验入口的世界模型，遇候补就按项目条件申请；不要把介绍视频当作已开放游玩。' : 'To explore, start with a world-model experience link and check access. A trailer alone is not proof that play is open.'}</li>
        <li>{zh ? '想做自己的游戏：先决定需要连续生成画面，还是可编辑、可复用的场景与素材；再核对引擎接入、资产导出和许可。' : 'To build a game, decide between continuously generated frames and editable, reusable scenes/assets; then check engine integration, export and licensing.'}</li>
        <li>{zh ? '只想比较角色光照与材质风格：可用本站独立图像工作流；它不替你生成可运行的游戏。' : 'To compare character lighting and material styles, use our separate image workflow; it does not generate an executable game.'} <a className="text-primary underline" href="/game-character-style">{zh ? '查看角色风格转换 →' : 'Character style conversion →'}</a></li>
      </ul>
    </div>
  </section>;
}
