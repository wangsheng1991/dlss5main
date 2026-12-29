import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { loadFirebase } from '../lib/firebase';
import { afterSignInPath } from '../lib/after-sign-in';
import { formatAuthError } from '../lib/auth-errors';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function Login() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language?.startsWith('zh');
  const navigate = useNavigate();
  // A page that needs a signed-in reader (the Studio download request) links here with `?next=`,
  // and landing back on `/dashboard` instead would drop that reader a click short of what they came
  // for. `afterSignInPath` accepts same-site paths only — see `src/lib/after-sign-in.ts`.
  const [searchParams] = useSearchParams();
  const nextParam = searchParams.get('next');
  const afterSignIn = afterSignInPath(nextParam);
  const { signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [networkBlocked, setNetworkBlocked] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setNetworkBlocked(false);
    setLoading(true);
    try {
      const { auth, signInWithEmailAndPassword } = await loadFirebase();
      await signInWithEmailAndPassword(auth, email.trim(), password);
      navigate(afterSignIn);
    } catch (err: unknown) {
      const formatted = formatAuthError(err, isZh ? 'zh' : 'en', t('login.errorLoginFailed'));
      setError(formatted.message);
      setNetworkBlocked(formatted.isNetworkBlocked);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setNotice('');
    setNetworkBlocked(false);
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate(afterSignIn);
    } catch (err: unknown) {
      const formatted = formatAuthError(err, isZh ? 'zh' : 'en', t('login.errorGoogleFailed'));
      setError(formatted.message);
      setNetworkBlocked(formatted.isNetworkBlocked);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError('');
    setNotice('');
    setNetworkBlocked(false);
    if (!email.trim()) {
      setError(isZh ? '请先在上方输入注册邮箱，再点击「忘记密码」。' : 'Enter your email above first, then click Forgot password.');
      return;
    }
    setLoading(true);
    try {
      const { auth, sendPasswordResetEmail } = await loadFirebase();
      await sendPasswordResetEmail(auth, email.trim());
      setNotice(isZh ? '重置密码邮件已发出，请查收收件箱或垃圾箱。' : 'Password reset email sent. Check your inbox and spam folder.');
    } catch (err: unknown) {
      const formatted = formatAuthError(err, isZh ? 'zh' : 'en', isZh ? '无法发送重置邮件，请核对邮箱后重试。' : 'Could not send reset email. Check your address and retry.');
      setError(formatted.message);
      setNetworkBlocked(formatted.isNetworkBlocked);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pt-32 pb-24 px-6 max-w-md mx-auto min-h-[80vh] flex flex-col justify-center">
      <div className="bg-surface-low p-8 rounded-xl border border-outline-variant/20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary-container"></div>
        
        <h1 className="text-3xl font-headline font-bold text-white mb-2">{t('login.title')}</h1>
        <p className="text-zinc-400 text-sm mb-8">{t('login.subtitle')}</p>
        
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
        {notice && (
          <div role="status" className="bg-nvidia-green/10 border border-nvidia-green/30 text-nvidia-green p-3 rounded-lg text-sm mb-6">
            {notice}
          </div>
        )}

        <GoogleSignInButton label={t('login.continueGoogle')} disabled={loading} onClick={handleGoogleLogin} className="mb-6" />

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-outline-variant/20"></div>
          <span className="text-xs text-zinc-500 uppercase tracking-widest">{t('login.orEmail')}</span>
          <div className="flex-1 h-px bg-outline-variant/20"></div>
        </div>
        
        <form onSubmit={handleEmailLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-label uppercase tracking-widest text-zinc-500 mb-2">{t('login.emailLabel')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-surface-lowest border-b-2 border-transparent focus:border-primary px-4 py-3 text-white outline-none transition-colors"
              placeholder={t('login.emailPlaceholder')}
              required
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-label uppercase tracking-widest text-zinc-500">{t('login.passwordLabel')}</label>
              <button type="button" onClick={handleResetPassword} disabled={loading} className="text-xs text-primary hover:underline disabled:opacity-50">{t('login.forgot')}</button>
            </div>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-surface-lowest border-b-2 border-transparent focus:border-primary px-4 py-3 text-white outline-none transition-colors"
              placeholder="••••••••"
              required
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary-container text-white font-bold py-3 rounded-lg mt-4 hover:bg-primary hover:text-black transition-colors duration-300 disabled:opacity-50"
          >
            {loading ? t('login.initializing') : t('login.initSession')}
          </button>
        </form>
        
        <div className="mt-8 text-center text-sm text-zinc-500">
          {t('login.noAccount')}{' '}
          <Link to={nextParam ? `/register?next=${encodeURIComponent(nextParam)}` : '/register'} className="text-primary hover:underline">
            {t('login.registerLink')}
          </Link>
        </div>
      </div>
    </main>
  );
}
