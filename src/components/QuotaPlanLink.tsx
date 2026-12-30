import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { trackEvent, trackEventOnce } from '../lib/analytics';

/** A quota hint, not an assertion that a payment solves a provider/network error. */
export default function QuotaPlanLink({ reason, tool }: { reason: 'insufficient_credits' | 'daily_limit'; tool: string }) {
  const { i18n } = useTranslation();
  const zh = i18n.language.startsWith('zh');
  useEffect(() => {
    trackEventOnce(`quota-notice:${tool}:${reason}`, 'quota_notice_view', { tool, error_reason: reason });
  }, [reason, tool]);
  const hint = reason === 'daily_limit'
    ? (zh ? '今日免费额度已用完（明天会自动重置），升级 Pro 可立即提升每日上限并获月度积分。' : 'Today’s free daily limit is reached (resets tomorrow). Upgrade to Pro for higher daily limits and monthly credits now.')
    : (zh ? '当前积分不足，查看 Pro 方案获取月度积分与更高每日上限。' : 'Not enough credits remaining. View Pro plans for monthly credits and higher daily limits.');
  return (
    <div className="mt-3 rounded-lg border border-primary/35 bg-primary/10 p-3 text-xs text-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <span className="leading-relaxed">{hint}</span>
      <Link
        to="/pricing"
        className="inline-flex shrink-0 items-center justify-center rounded-md bg-primary px-3 py-1.5 font-bold text-black hover:bg-white transition-colors"
        onClick={() => trackEvent('quota_plan_click', { tool, error_reason: reason })}
      >
        {zh ? '查看方案与额度 →' : 'View plans and limits →'}
      </Link>
    </div>
  );
}
