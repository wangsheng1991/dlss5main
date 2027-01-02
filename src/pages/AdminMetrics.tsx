import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, ShieldCheck, TrendingUp, Users, CreditCard, Activity } from 'lucide-react';
import SEO from '../components/SEO';
import { useAuth } from '../contexts/AuthContext';
import type { OwnerMetricsReport } from '../../server/owner-metrics';

interface AdminOverviewResponse {
  metrics: OwnerMetricsReport;
  services: { alphaNet: boolean; firebase: boolean; billing: boolean };
  generatedAt: string;
}

const WINDOWS = [
  { label: '24 小时', hours: 24 },
  { label: '72 小时', hours: 72 },
  { label: '7 天', hours: 168 },
  { label: '30 天', hours: 720 },
] as const;

function verdictStyle(verdict: string) {
  if (verdict === 'PASS' || verdict === 'SUFFICIENT_SAMPLE') {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40';
  }
  if (verdict === 'WATCH') return 'bg-amber-500/15 text-amber-300 border-amber-500/40';
  if (verdict === 'FAIL') return 'bg-rose-500/15 text-rose-300 border-rose-500/40';
  return 'bg-zinc-700/40 text-zinc-300 border-zinc-600/40';
}

export default function AdminMetrics() {
  const { user, loading: authLoading } = useAuth();
  const [hours, setHours] = useState<number>(72);
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    setBusy(true);
    setError('');
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/admin/overview?hours=${hours}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }
      setData(json as AdminOverviewResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load owner metrics.');
      setData(null);
    } finally {
      setBusy(false);
    }
  }, [user, hours]);

  useEffect(() => {
    if (!authLoading && user) {
      void load();
    }
  }, [authLoading, user, load]);

  const metrics = data?.metrics;
  const maxDaily = Math.max(1, ...(metrics?.usersSummary.dailySignups7d.map((d) => d.signups) || [1]));

  return (
    <main className="pt-28 pb-24 px-6 max-w-6xl mx-auto min-h-[85vh]">
      <SEO
        title="Owner Growth Scorecard | DLSS5NVIDIA"
        description="Private owner metrics scorecard for registrations, per-page attribution, upload reliability, and paid conversion."
        canonical="/admin"
        robots="noindex,nofollow"
      />

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline-variant/20 pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            OWNER BACKEND SCORECARD · ZERO PII
          </p>
          <h1 className="text-3xl md:text-4xl font-headline font-bold text-white mt-2">
            增长与转化验收看板
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            直连 Firestore 真实非测试数据：注册趋势、每页归因漏斗、上传成功率红线与付费转化。
          </p>
        </div>

        {user && (
          <div className="flex flex-wrap items-center gap-2">
            {WINDOWS.map((w) => (
              <button
                key={w.hours}
                type="button"
                onClick={() => setHours(w.hours)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  hours === w.hours
                    ? 'bg-primary text-black border-primary'
                    : 'bg-surface-low text-zinc-300 border-outline-variant/30 hover:border-primary/50'
                }`}
              >
                {w.label}
              </button>
            ))}
            <button
              type="button"
              disabled={busy}
              onClick={() => void load()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-surface-low text-white border border-outline-variant/30 hover:border-primary/60 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
              刷新
            </button>
          </div>
        )}
      </header>

      {authLoading ? (
        <p className="mt-12 text-zinc-400 text-sm">正在验证管理员身份…</p>
      ) : !user ? (
        <div className="mt-12 rounded-2xl border border-outline-variant/25 bg-surface-low p-8 max-w-lg space-y-4">
          <h2 className="text-xl font-bold text-white">请先登录管理员账号</h2>
          <p className="text-sm text-zinc-400">
            此页面仅对配置的管理员账号开放，未登录或普通用户无法读取后台汇总数据。
          </p>
          <Link
            to="/login?next=%2Fadmin"
            className="inline-flex items-center px-5 py-2.5 rounded-lg bg-primary text-black font-bold text-sm"
          >
            登录管理员账号 →
          </Link>
        </div>
      ) : error ? (
        <div role="alert" className="mt-10 rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200">
          {error}
        </div>
      ) : !metrics ? (
        <p className="mt-12 text-zinc-400 text-sm">正在加载 Firestore 实时指标…</p>
      ) : (
        <div className="mt-8 space-y-8">
          {/* Top 4 Executive KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <article className="rounded-xl border border-outline-variant/25 bg-surface-low p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-primary" /> 真实新注册</span>
                <span className="font-mono text-zinc-500">累计 {metrics.usersSummary.totalRealUsers}</span>
              </div>
              <p className="text-3xl font-headline font-bold text-white tabular-nums">
                {metrics.usersSummary.signupsWindow}
                <span className="text-xs font-normal text-zinc-400 ml-2">({hours}h)</span>
              </p>
              <p className="text-xs text-zinc-400">
                近 24h：<strong className="text-white">{metrics.usersSummary.signups24h}</strong> · 近 7 天：<strong className="text-white">{metrics.usersSummary.signups7d}</strong>
              </p>
            </article>

            <article className="rounded-xl border border-outline-variant/25 bg-surface-low p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5 text-primary" /> 付费与结账</span>
                <span className="font-mono text-zinc-500">在期付费 {metrics.usersSummary.activePaidSubscribers}</span>
              </div>
              <p className="text-3xl font-headline font-bold text-white tabular-nums">
                ${metrics.revenueSummary.grossUsdWindow}
                <span className="text-xs font-normal text-zinc-400 ml-2">({metrics.revenueSummary.paidOrdersWindow} 单)</span>
              </p>
              <p className="text-xs text-zinc-400">
                看定价：<strong className="text-white">{metrics.monetizationSummary.pricingView}</strong> · 选套餐：<strong className="text-white">{metrics.monetizationSummary.planSelect}</strong> · 跳支付：<strong className="text-primary">{metrics.monetizationSummary.checkoutRedirect}</strong>
              </p>
            </article>

            <article className="rounded-xl border border-outline-variant/25 bg-surface-low p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-primary" /> 上传稳定性门禁</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${verdictStyle(metrics.uploadGate.verdict)}`}>
                  {metrics.uploadGate.verdict}
                </span>
              </div>
              <p className="text-3xl font-headline font-bold text-white tabular-nums">
                {metrics.uploadGate.failureRatePct !== null ? `${metrics.uploadGate.failureRatePct}%` : '—'}
                <span className="text-xs font-normal text-zinc-400 ml-2">失败率 (红线 ≤10%)</span>
              </p>
              <p className="text-xs text-zinc-400">
                样本：{metrics.uploadGate.uploadStart} / {metrics.sampleFloor.minUploadStart} · 成功 {metrics.uploadGate.uploadSuccess} / 失败 {metrics.uploadGate.uploadFailure}
              </p>
            </article>

            <article className="rounded-xl border border-outline-variant/25 bg-surface-low p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-primary" /> 归因样本状态</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${verdictStyle(metrics.monetizationSummary.signupSampleVerdict)}`}>
                  {metrics.monetizationSummary.signupSampleVerdict}
                </span>
              </div>
              <p className="text-3xl font-headline font-bold text-white tabular-nums">
                {metrics.monetizationSummary.signupsAttributed}
                <span className="text-xs font-normal text-zinc-400 ml-2">归因注册 (样本≥{metrics.sampleFloor.minSignupSample})</span>
              </p>
              <p className="text-xs text-zinc-400">
                免登录试用：{metrics.guestTrySummary.runsWindow} 次（成功 {metrics.guestTrySummary.succeededWindow}）· 正式生图成功：{metrics.generationSummary.generationSuccess}
              </p>
            </article>
          </section>

          {/* 7-day Daily Real Signups Sparkline */}
          <section className="rounded-2xl border border-outline-variant/25 bg-surface-low p-6">
            <h2 className="text-base font-bold text-white">近 7 天真实日注册趋势（排除测试与站长账号）</h2>
            <div className="mt-5 grid grid-cols-7 gap-3 items-end h-36">
              {metrics.usersSummary.dailySignups7d.map((point) => (
                <div key={point.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-mono text-white font-bold">{point.signups}</span>
                  <div className="w-full max-w-[44px] bg-zinc-800 rounded-t-md overflow-hidden flex items-end h-20">
                    <div
                      className="w-full bg-primary rounded-t-md transition-all"
                      style={{ height: `${Math.max(6, Math.round((point.signups / maxDaily) * 100))}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono text-zinc-500">{point.day.slice(5)}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Per-Page Attribution Funnel Table */}
          <section className="rounded-2xl border border-outline-variant/25 bg-surface-low p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">分来源 / 分页面转化漏斗（哪个页面真带来注册和付费）</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  自动聚合带 30 天首次触达归因的事件（<code>dlss5_app|gpu_detail</code>、<code>dlss5_app|open_source</code> 等）。
                </p>
              </div>
              <span className="text-xs font-mono text-zinc-500">更新时间：{new Date(data.generatedAt).toLocaleString()}</span>
            </div>

            {metrics.acquisitionFunnel.length === 0 ? (
              <p className="text-sm text-zinc-400 py-6 text-center border border-dashed border-outline-variant/25 rounded-xl">
                当前时间窗内暂无带新归因字段的事件（新埋点刚上线，用户开始从 dlss5.app 跳转注册或生图后会自动汇总于此）。
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs md:text-sm border-collapse">
                  <thead className="bg-black/30 text-zinc-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-4 py-3">来源 (acq_source)</th>
                      <th className="px-4 py-3">入口页 (acq_page)</th>
                      <th className="px-4 py-3 text-right">注册数</th>
                      <th className="px-4 py-3 text-right">生图激活人数</th>
                      <th className="px-4 py-3 text-right">成功生图次</th>
                      <th className="px-4 py-3 text-right">看定价页</th>
                      <th className="px-4 py-3 text-right">发起结账</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/15">
                    {metrics.acquisitionFunnel.map((row) => (
                      <tr key={row.key} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3 font-mono text-primary font-semibold">{row.acqSource}</td>
                        <td className="px-4 py-3 font-mono text-white">{row.acqPage}</td>
                        <td className="px-4 py-3 text-right font-bold text-white tabular-nums">{row.signups}</td>
                        <td className="px-4 py-3 text-right text-zinc-200 tabular-nums">{row.uniqueActivatedUsers}</td>
                        <td className="px-4 py-3 text-right text-zinc-300 tabular-nums">{row.genSuccess}</td>
                        <td className="px-4 py-3 text-right text-zinc-300 tabular-nums">{row.pricingViews}</td>
                        <td className="px-4 py-3 text-right font-bold text-emerald-300 tabular-nums">{row.checkoutRedirects}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Error Breakdown */}
          <section className="rounded-2xl border border-outline-variant/25 bg-surface-low p-6 space-y-3">
            <h2 className="text-base font-bold text-white">核心报错分布（用于定位卡点）</h2>
            <p className="text-xs text-zinc-400">
              提交网络错误：<strong className="text-white">{metrics.generationSummary.networkSubmitErrors}</strong> · 触发每日额度限制：<strong className="text-white">{metrics.generationSummary.dailyLimitHits}</strong> · 支付需先登录拦截：<strong className="text-white">{metrics.monetizationSummary.checkoutLoginRequired}</strong>
            </p>
            <div className="grid sm:grid-cols-2 gap-2 pt-2">
              {Object.entries(metrics.errorBreakdown).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded-lg bg-black/30 px-3 py-2 text-xs border border-outline-variant/20">
                  <code className="text-zinc-300 break-all">{k}</code>
                  <span className="font-mono font-bold text-amber-300 ml-3">{v}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
