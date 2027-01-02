import { trackEvent, trackEventOnce } from '../lib/analytics';
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import SEO from '../components/SEO';
import { useAuth } from '../contexts/AuthContext';
import { SUPPORT_EMAIL } from '../config/site';

type Plan = { name: string; monthlyCredits: number; dailyGenerationLimit: number; maxConcurrentJobs: number; priceUsd: number; purchasable: boolean; currency?: string };
type PlanId = 'free' | 'pro' | 'team';

export default function Pricing() {
  const { i18n } = useTranslation();
  const isZh = i18n.language?.startsWith('zh');
  const { user, profile } = useAuth();
  const [params] = useSearchParams();
  const [plans, setPlans] = useState<Record<string, Plan> | null>(null);
  const [contact, setContact] = useState(SUPPORT_EMAIL);
  const [billingEnabled, setBillingEnabled] = useState(false);
  const [legacyPaymentsEnabled, setLegacyPaymentsEnabled] = useState(false);
  const [paypal, setPaypal] = useState<{ enabled: boolean; environment: string } | null>(null);
  const [waffo, setWaffo] = useState<{ enabled: boolean; environment: string } | null>(null);
  const [dodo, setDodo] = useState<{ enabled: boolean; environment: string } | null>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const paypalCancelled = params.get('paypal') === 'cancelled';
  const cancelled = params.get('checkout') === 'cancelled' || paypalCancelled;

  useEffect(() => {
    fetch('/api/billing/plans?catalog=waffo-only-v5', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setPlans(d.plans);
        setContact(d.membershipContact || SUPPORT_EMAIL);
        setLegacyPaymentsEnabled(d.legacyPaymentsEnabled === true);
        setBillingEnabled(d.legacyPaymentsEnabled === true && Boolean(d.billingEnabled));
        setPaypal(d.paypal || null);
        setDodo(d.dodo || null);
        setWaffo(d.waffo || null);
      })
      .catch(() => setPlans(null));
  }, []);

  useEffect(() => {
    trackEventOnce('pricing:' + (user?.uid || 'anonymous'), 'pricing_view');
  }, [user?.uid]);

  useEffect(() => {
    if (cancelled) trackEventOnce('checkout-cancel', 'checkout_cancel', { provider: 'waffo' });
  }, [cancelled]);

  const paidWaffoExpired = Boolean(profile?.waffoSubscriptionId) && (profile?.currentPeriodEnd || 0) <= Date.now() / 1000;
  const current = (paidWaffoExpired ? 'free' : profile?.tier || 'free') as PlanId;
  const legacyBound = Boolean(profile?.stripeSubscriptionId || profile?.paypalSubscriptionId || profile?.dodoSubscriptionId);
  const subscribed = current !== 'free';
  const waffoBound = Boolean(profile?.waffoSubscriptionId) && !(profile?.waffoSubscriptionStatus === 'canceled' && (profile.currentPeriodEnd || 0) <= Date.now() / 1000);

  const post = async (path: string, body?: unknown) => {
    const token = await user!.getIdToken();
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { ok: response.ok, data: (await response.json().catch(() => ({}))) as { url?: string; code?: string; error?: string } };
  };

  const choose = async (id: PlanId) => {
    if (!user) return;
    setBusy(id);
    setError('');
    try {
      const change = subscribed ? await post('/api/billing/change', { plan: id }) : { ok: false, data: { code: 'no_subscription' } };
      if (change.ok) return window.location.assign('/dashboard?plan=changed');
      if (change.data.code !== 'no_subscription') throw new Error(change.data.error || 'Could not change your plan.');
      const checkout = await post('/api/billing/checkout', { plan: id });
      if (!checkout.ok || !checkout.data.url) throw new Error(checkout.data.error || 'Checkout is unavailable right now. Please try again.');
      window.location.assign(checkout.data.url);
    } catch (cause) {
      setError((cause as Error).message);
      setBusy('');
    }
  };

  const choosePaypal = async (id: PlanId) => {
    if (!user) return;
    setBusy(id);
    setError('');
    try {
      const checkout = await post('/api/billing/paypal-checkout', { plan: id });
      if (!checkout.ok || !checkout.data.url) throw new Error(checkout.data.error || 'PayPal is unavailable right now. Please try again.');
      window.location.assign(checkout.data.url);
    } catch (cause) {
      setError((cause as Error).message);
      setBusy('');
    }
  };

  const chooseDodo = async (id: PlanId) => {
    if (!user) return;
    setBusy(id);
    setError('');
    try {
      const checkout = await post('/api/billing/dodo-checkout', { plan: id });
      if (!checkout.ok || !checkout.data.url) throw new Error(checkout.data.error || 'Dodo checkout is unavailable right now.');
      window.location.assign(checkout.data.url);
    } catch (cause) {
      setError((cause as Error).message);
      setBusy('');
    }
  };

  const manageWaffo = async () => {
    if (!user) return;
    setBusy('manage');
    setError('');
    try {
      const portal = await post('/api/billing/portal');
      if (!portal.ok || !portal.data.url) throw new Error(portal.data.error || 'Billing portal is unavailable.');
      window.location.assign(portal.data.url);
    } catch (e) {
      setError((e as Error).message);
      setBusy('');
    }
  };

  const chooseWaffo = async (id: PlanId) => {
    trackEvent('plan_select', { plan: id, provider: 'waffo' });
    if (!user) return;
    setBusy(id);
    setError('');
    try {
      const checkout = await post('/api/billing/waffo-checkout', { plan: id });
      if (!checkout.ok || !checkout.data.url) throw new Error(checkout.data.error || 'Checkout is unavailable right now.');
      trackEvent('checkout_redirect', { plan: id, provider: 'waffo' });
      window.location.assign(checkout.data.url);
    } catch (cause) {
      trackEvent('checkout_failure', { plan: id, provider: 'waffo' });
      setError((cause as Error).message);
      setBusy('');
    }
  };

  const mailto = (id: string) =>
    `mailto:${contact}?subject=${encodeURIComponent(`Membership application: ${id}`)}&body=${encodeURIComponent(`Hello,\n\nI would like to apply for the ${id} plan.\n\nAccount email: \nCompany/use case: \n`)}`;

  const trustHighlights = isZh
    ? [
        '免费注册立刻送 10 点额度，免绑卡即可实测真实画质',
        '同一账号打通网页 Studio 与轻量 Windows 批量桌面客户端',
        '按月透明计费，支持随时一键取消；不改游戏目录、零反作弊风险',
      ]
    : [
        '10 free cloud credits instantly on signup — no credit card required',
        'One account works across Web Studio & our lightweight Windows batch desktop app',
        'Cancel anytime in 1 click · Zero game DLL injection · Transparent monthly limits',
      ];

  return (
    <main className="pt-32 pb-24 px-6 max-w-6xl mx-auto min-h-[80vh]">
      <SEO
        title="AI Image Upscaling Plans | DLSS 5 Credits"
        description="Choose a predictable AI image upscaling plan with monthly credits, daily limits, and batch desktop client access."
        keywords={['ai image upscaling pricing', 'image enhancement api pricing', 'dlss 5 credits', 'ai upscaler plans']}
        canonical="/pricing"
      />
      <div className="text-center mb-12">
        <span className="text-nvidia-green text-xs uppercase tracking-[0.2em]">
          {isZh ? '透明方案 · 随时可取消' : 'Plans · Cancel Anytime'}
        </span>
        <h1 className="text-4xl md:text-5xl font-bold text-white mt-4">
          {isZh ? '选择适合你的增强方案' : 'Choose your plan'}
        </h1>
        <p className="text-zinc-400 mt-4 max-w-2xl mx-auto">
          {isZh
            ? '先用免费 10 点额度测试真实出图质量，需要大批量处理或桌面队列再升级月度方案。'
            : 'Start with 10 free signup credits to verify quality on your own images, then upgrade when you need batch runs and higher monthly limits.'}
        </p>
      </div>

      {cancelled && (
        <p role="status" className="mb-8 text-center text-sm text-zinc-300 bg-surface-low border border-outline-variant/20 rounded-lg py-3 px-4">
          {paypalCancelled
            ? isZh ? '已取消 PayPal 结账，未产生任何扣费。' : 'PayPal checkout cancelled — nothing was charged.'
            : isZh ? '已取消结账，未产生任何扣费。' : 'Checkout cancelled — nothing was charged.'}
        </p>
      )}
      {error && (
        <p role="alert" className="mb-8 text-center text-sm text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg py-3 px-4">
          {error}
          {waffo?.enabled && user && (
            <button type="button" onClick={() => void manageWaffo()} className="ml-3 underline">
              {isZh ? '管理订阅账单' : 'Manage billing'}
            </button>
          )}
        </p>
      )}

      {!plans ? (
        <p className="text-center text-zinc-400">{isZh ? '暂时无法加载方案，请刷新重试。' : 'Unable to load plans. Please try again.'}</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {(Object.entries(plans) as [PlanId, Plan][]).map(([id, p]) => {
            const isPopular = id === 'pro';
            return (
              <article
                key={id}
                className={`bg-surface-low border rounded-xl p-7 flex flex-col justify-between ${
                  current === id
                    ? 'border-primary/70'
                    : isPopular
                      ? 'border-primary/45 shadow-[0_0_32px_-14px_rgba(75,226,119,0.3)]'
                      : 'border-outline-variant/20'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-white">{p.name}</h2>
                    {current === id ? (
                      <span className="text-xs text-primary border border-primary/40 rounded-full px-3 py-1">
                        {isZh ? '当前方案' : 'Current plan'}
                      </span>
                    ) : isPopular ? (
                      <span className="text-xs text-black bg-primary font-bold rounded-full px-3 py-0.5">
                        {isZh ? '最受欢迎' : 'Most popular'}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-3xl font-bold text-primary mt-5">
                    {p.priceUsd === 0 ? (isZh ? '免费 $0' : 'Free') : `$${p.priceUsd}`}
                    {p.priceUsd > 0 && <span className="text-sm text-zinc-500">{isZh ? ' / 月' : ' / month'}</span>}
                  </p>
                  <p className="text-sm text-zinc-400 mt-2">
                    {isZh ? `每月 ${p.monthlyCredits} 点云端额度` : `${p.monthlyCredits} credits per month`}
                  </p>
                  <ul className="text-zinc-300 text-sm space-y-3 mt-6">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                      {isZh ? `每日最多 ${p.dailyGenerationLimit} 次生成` : `${p.dailyGenerationLimit} generations per day`}
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                      {isZh
                        ? `支持 ${p.maxConcurrentJobs} 个任务并发处理`
                        : `${p.maxConcurrentJobs} concurrent job${p.maxConcurrentJobs === 1 ? '' : 's'}`}
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                      {id === 'free'
                        ? isZh ? '注册即领 10 点 · 含网页与桌面端登录' : '10 signup credits · Web + Desktop login'
                        : isZh ? '含网页全套工具 + 轻量 Windows 批量客户端' : 'Full Web Studio + Windows batch desktop app'}
                    </li>
                  </ul>
                </div>

                {id === 'free' ? (
                  <Link
                    to="/register"
                    onClick={() => trackEvent('plan_select', { plan: 'free' })}
                    className="block text-center mt-8 py-3 rounded-lg bg-primary-container text-white font-bold hover:bg-primary hover:text-black transition-colors"
                  >
                    {isZh ? '免费注册领 10 点额度' : 'Start free (10 credits)'}
                  </Link>
                ) : waffoBound ? (
                  <button
                    type="button"
                    onClick={() => void manageWaffo()}
                    disabled={busy === 'manage'}
                    className="block w-full text-center mt-8 py-3 rounded-lg border border-primary text-primary"
                  >
                    {isZh ? '管理当前订阅' : 'Manage subscription'}
                  </button>
                ) : current === id ? (
                  <span className="block text-center mt-8 py-3 rounded-lg border border-outline-variant/30 text-zinc-400">
                    {isZh ? '已生效' : 'Active'}
                  </span>
                ) : !user ? (
                  <div className="mt-8 space-y-2.5">
                    <Link
                      to="/register?next=%2Fpricing"
                      onClick={() => trackEvent('checkout_login_required', { plan: id })}
                      className="block text-center py-3 rounded-lg bg-primary text-black font-bold hover:opacity-90"
                    >
                      {isZh ? `免费注册并开通 ${p.name}` : `Create account to subscribe`}
                    </Link>
                    <Link
                      to="/login?next=%2Fpricing"
                      onClick={() => trackEvent('checkout_login_required', { plan: id })}
                      className="block text-center text-xs text-zinc-400 hover:text-primary underline"
                    >
                      {isZh ? '已有账号？直接登录' : 'Already have an account? Sign in'}
                    </Link>
                  </div>
                ) : (
                  <div className="mt-8 space-y-3">
                    {waffo?.enabled && (!legacyPaymentsEnabled || !legacyBound) ? (
                      <button
                        type="button"
                        onClick={() => void chooseWaffo(id)}
                        disabled={Boolean(busy)}
                        className="w-full py-3 rounded-lg bg-primary text-black font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {busy === id
                          ? isZh ? '正在打开安全结账页…' : 'Opening…'
                          : isZh
                            ? `立即订阅 ${p.name}${waffo.environment === 'test' ? ' (测试)' : ''}`
                            : `Subscribe to ${p.name}${waffo.environment === 'test' ? ' (test)' : ''}`}
                      </button>
                    ) : billingEnabled ? (
                      <button
                        type="button"
                        onClick={() => void choose(id)}
                        disabled={busy === id}
                        className="w-full py-3 rounded-lg bg-primary text-black font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {busy === id ? 'Opening…' : `${subscribed ? 'Switch to' : 'Subscribe to'} ${p.name}`}
                      </button>
                    ) : (
                      <a href={mailto(id)} className="block text-center py-3 rounded-lg border border-primary text-primary font-bold hover:bg-primary hover:text-black">
                        {isZh ? '邮件申请开通' : 'Apply by email'}
                      </a>
                    )}
                    {legacyPaymentsEnabled && paypal?.enabled && !waffo?.enabled && !subscribed && (
                      <button
                        type="button"
                        onClick={() => void choosePaypal(id)}
                        disabled={busy === id}
                        className="w-full py-3 rounded-lg border border-outline-variant/30 text-zinc-200 font-bold hover:border-primary/50 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {busy === id ? 'Opening…' : `Pay with PayPal${paypal.environment === 'sandbox' ? ' (sandbox)' : ''}`}
                      </button>
                    )}
                    {legacyPaymentsEnabled && dodo?.enabled && !waffo?.enabled && !subscribed && (
                      <button
                        type="button"
                        onClick={() => void chooseDodo(id)}
                        disabled={busy === id}
                        className="w-full py-3 rounded-lg border border-outline-variant/30 text-zinc-200 font-bold hover:border-primary/50 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {busy === id ? 'Opening…' : `Pay with Dodo${dodo.environment === 'test_mode' ? ' (test)' : ''}`}
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Trust & Transparency Strip */}
      <section className="mt-10 rounded-2xl border border-outline-variant/25 bg-surface-low p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary mb-3">
          <ShieldCheck className="w-4 h-4" />
          {isZh ? '透明计费与安全承诺' : 'Transparent Billing & Safety Promise'}
        </div>
        <div className="grid md:grid-cols-3 gap-4 text-xs text-zinc-300 leading-relaxed">
          {trustHighlights.map((item) => (
            <div key={item} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      <p className="text-center text-xs text-zinc-500 mt-8">
        {isZh
          ? '订阅按月自动续费，可随时取消；当月未用额度不滚存。有任何问题请联系 '
          : 'Subscriptions renew monthly and can be cancelled any time; unused credits do not roll over. Questions? '}
        <a href={`mailto:${contact}`} className="text-primary underline">{contact}</a>
      </p>
    </main>
  );
}
