import { ShieldAlert } from 'lucide-react';

/**
 * Unified AI synthesis safety and consent notice shared across image and video try-on surfaces
 * (both React and prerendered HTML). Approved 2026-12-10.
 */
export default function SynthesisSafetyNotice({ zh = false }: { zh?: boolean }) {
  return (
    <section
      data-synthesis-safety-notice
      aria-labelledby="synthesis-safety-heading"
      className="mt-8 rounded-2xl border border-rose-500/35 bg-rose-500/[0.07] p-5 sm:p-6 text-zinc-200"
    >
      <h2 id="synthesis-safety-heading" className="flex items-center gap-2.5 text-lg sm:text-xl font-bold text-white">
        <ShieldAlert className="h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
        {zh ? '人物影像安全与真人授权边界（适用于图片与视频）' : 'Consent & safety rules (image and video workflows)'}
      </h2>
      {zh ? (
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-200">
          <p>
            <strong className="text-white">AI 合成影像可能具有高度逼真的视觉效果。</strong>
            将他人形象用于色情、裸露或虚假私密场景，可能造成隐私侵犯、羞辱、骚扰与名誉伤害；内容一旦传播，伤害可能长期持续。
          </p>
          <p>
            <strong className="text-white">
              仅限使用本人素材，或已取得当事人明确授权的素材。严禁脱衣、色情生成、未经同意的私密影像，以及任何涉及未成年人的性化内容。此限制同时适用于图片与视频。
            </strong>
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-200">
          <p>
            <strong className="text-white">AI-synthesized imagery can look highly realistic.</strong>{' '}
            Using another person’s likeness for sexually explicit, nude, or fabricated intimate scenes can cause
            privacy violations, humiliation, harassment, and lasting reputational harm once shared.
          </p>
          <p>
            <strong className="text-white">
              Use only your own media or media with the subject’s explicit consent. Undressing, sexual or pornographic
              generation, non-consensual intimate imagery, and any sexualized content involving minors are strictly
              prohibited across both image and video workflows.
            </strong>
          </p>
        </div>
      )}
    </section>
  );
}
