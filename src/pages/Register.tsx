import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2 } from 'lucide-react';
import SEO from '../components/SEO';
import { useAuth } from '../contexts/AuthContext';
import { loadFirebase } from '../lib/firebase';
import { afterSignInPath } from '../lib/after-sign-in';
import { formatAuthError } from '../lib/auth-errors';
import { trackEvent, trackEventOnce } from '../lib/analytics';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function Register() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language?.startsWith('zh');
  const navigate = useNavigate();
  // See `Login.tsx`: `?next=` lets the Studio download request send the reader back to itself after
  // registering. `afterSignInPath` accepts same-site paths only.
  const [searchParams] = useSearchParams();
  const nextParam = searchParams.get('next');
  const afterSignIn = afterSignInPath(nextParam);
  const { signInWithGoogle } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [networkBlocked, setNetworkBlocked] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    trackEventOnce('register_view', 'register_view');
  }, []);

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNetworkBlocked(false);
    if (password.length < 6) {
      setError(isZh ? '密码至少需要 6 位字符。' : 'Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    trackEvent('register_submit', { method: 'email' });
    try {
      const { auth, createUserWithEmailAndPassword, updateProfile } = await loadFirebase();
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name) {
        await updateProfile(userCredential.user, { displayName: name });
      }
      navigate(afterSignIn);
    } catch (err: unknown) {
      const formatted = formatAuthError(err, isZh ? 'zh' : 'en', t('register.errorRegisterFailed'));
      trackEvent('register_error', { method: 'email', reason: formatted.isNetworkBlocked ? 'network' : 'auth' });
      setError(formatted.message);
      setNetworkBlocked(formatted.isNetworkBlocked);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setNetworkBlocked(false);
    setLoading(true);
    trackEvent('register_submit', { method: 'google' });
    try {
      await signInWithGoogle();
      navigate(afterSignIn);
    } catch (err: unknown) {
      const formatted = formatAuthError(err, isZh ? 'zh' : 'en', t('register.errorGoogleFailed'));
      trackEvent('register_error', { method: 'google', reason: formatted.isNetworkBlocked ? 'network' : 'auth' });
      setError(formatted.message);
      setNetworkBlocked(formatted.isNetworkBlocked);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pt-32 pb-24 px-6 max-w-md mx-auto min-h-[80vh] flex flex-col justify-center">
      <SEO
        title={isZh ? '免费注册领 10 点额度 | DLSS5NVIDIA' : 'Create Free Account (10 Credits) | DLSS5NVIDIA'}
        description={isZh ? '免费注册 DLSS5NVIDIA 账号即领 10 点云端额度，免绑卡体验图像增强与轻量桌面批量工具。' : 'Create a free DLSS5NVIDIA account for 10 instant cloud credits across Web Studio and our lightweight Windows desktop client.'}
        canonical="/register"
        robots="noindex,nofollow"
      />
      <div className="bg-surface-low p-8 rounded-xl border border-outline-variant/20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary-container"></div>
        
        <h1 className="text-3xl font-headline font-bold text-white mb-2">{t('register.title')}</h1>
        <p className="text-zinc-400 text-sm mb-5">{t('register.subtitle')}</p>

        <ul className="mb-6 space-y-2 rounded-lg border border-primary/25 bg-primary/5 p-3.5 text-xs text-zinc-200">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>{isZh ? '注册即领 10 点云端免费额度（免绑卡）' : '10 free cloud credits immediately (no card required)'}</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>{isZh ? '同账号支持网页 Studio 与 Windows 轻量批量桌面端' : 'Works in Web Studio & our lightweight Windows batch app'}</span>
          </li>
        </ul>
        
        {error && (
          <div role="alert" className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-6 space-y-2">
            <p>{error}</p>
            {networkBlocked && (
              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                <Link to="/try" className="text-nvidia-green underline font-semibold">
                  {isZh ? '免登录直接体验在线试用 →' : 'Try online without signing in →'}
                </Link>
                <Link to="/dashboard?tool=game-character-style&sample=characterStyle" className="text-primary underline">
                  {isZh ? '免费运行预设示例 →' : 'Run free preset sample →'}
                </Link>
              </div>
            )}
          </div>
        )}

        <GoogleSignInButton label={t('register.continueGoogle')} disabled={loading} onClick={handleGoogleLogin} className="mb-6" />

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-outline-variant/20"></div>
          <span className="text-xs text-zinc-500 uppercase tracking-widest">{t('register.orEmail')}</span>
          <div className="flex-1 h-px bg-outline-variant/20"></div>
        </div>

        <form onSubmit={handleEmailRegister} className="space-y-5">
          <div>
            <label className="block text-xs font-label uppercase tracking-widest text-zinc-500 mb-2">{t('register.nameLabel')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-surface-lowest border-b-2 border-transparent focus:border-primary px-4 py-3 text-white outline-none transition-colors"
              placeholder={t('register.namePlaceholder')}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-label uppercase tracking-widest text-zinc-500 mb-2">{t('register.emailLabel')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-surface-lowest border-b-2 border-transparent focus:border-primary px-4 py-3 text-white outline-none transition-colors"
              placeholder={t('register.emailPlaceholder')}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-label uppercase tracking-widest text-zinc-500 mb-2">{t('register.passwordLabel')}</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              className="w-full bg-surface-lowest border-b-2 border-transparent focus:border-primary px-4 py-3 text-white outline-none transition-colors"
              placeholder="••••••••"
              required
            />
            <p className="mt-1.5 text-xs text-zinc-500">
              {isZh ? '至少 6 位字符；若只想先看效果，可' : 'At least 6 characters. Want to test first? '}
              <Link to="/try" className="text-primary hover:underline">
                {isZh ? '免登录直接试用 →' : 'Try without an account →'}
              </Link>
            </p>
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary-container text-white font-bold py-3 rounded-lg mt-4 hover:bg-primary hover:text-black transition-colors duration-300 disabled:opacity-50"
          >
            {loading ? t('register.provisioning') : t('register.provisionAccess')}
          </button>
        </form>
        
        <div className="mt-8 text-center text-sm text-zinc-500">
          {t('register.hasAccount')}{' '}
          <Link to={nextParam ? `/login?next=${encodeURIComponent(nextParam)}` : '/login'} className="text-primary hover:underline">
            {t('register.loginLink')}
          </Link>
        </div>
      </div>
    </main>
  );
}
