/**
 * Maps Firebase Auth error codes to actionable user-facing copy instead of swallowing every failure
 * into one generic banner. Network failures are flagged separately so callers can surface a
 * no-login alternative for visitors whose network cannot reach Google/Firebase endpoints.
 */
export interface AuthErrorDisplay {
  message: string;
  isNetworkBlocked: boolean;
}

export function formatAuthError(
  err: unknown,
  locale: 'en' | 'zh',
  fallback: string,
): AuthErrorDisplay {
  const code = typeof (err as { code?: unknown })?.code === 'string'
    ? ((err as { code: string }).code)
    : '';
  const zh = locale === 'zh';

  switch (code) {
    case 'auth/weak-password':
      return {
        isNetworkBlocked: false,
        message: zh
          ? '密码强度不足：请至少输入 6 位字符。'
          : 'Password is too short — use at least 6 characters.',
      };
    case 'auth/email-already-in-use':
      return {
        isNetworkBlocked: false,
        message: zh
          ? '该邮箱已注册，请直接前往登录页，或点击「忘记密码」重置。'
          : 'This email is already registered. Sign in instead, or reset your password.',
      };
    case 'auth/invalid-email':
      return {
        isNetworkBlocked: false,
        message: zh
          ? '邮箱格式不正确，请检查是否多了空格或拼写错误。'
          : 'Enter a valid email address with no extra spaces.',
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        isNetworkBlocked: false,
        message: zh
          ? '邮箱或密码不匹配，请核对后重试，或点击「忘记密码」重置。'
          : 'Incorrect email or password. Check your details or reset your password.',
      };
    case 'auth/too-many-requests':
      return {
        isNetworkBlocked: false,
        message: zh
          ? '尝试次数过多，请等待 1 分钟后再试。'
          : 'Too many attempts. Wait a minute and try again.',
      };
    case 'auth/popup-blocked':
      return {
        isNetworkBlocked: false,
        message: zh
          ? '浏览器拦截了 Google 登录弹窗，请允许弹窗或改用下方邮箱注册/登录。'
          : 'Your browser blocked the Google sign-in popup. Allow popups or use email below.',
      };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return {
        isNetworkBlocked: false,
        message: zh
          ? '登录窗口已关闭，如需继续请重新点击。'
          : 'Sign-in window was closed before completing. Click again to retry.',
      };
    case 'auth/network-request-failed':
      return {
        isNetworkBlocked: true,
        message: zh
          ? '当前网络无法连接 Google / Firebase 登录服务（国内直连网络常见）。无需注册账号，也可直接免登录体验在线试用。'
          : 'Could not reach the Google / Firebase sign-in service on this network. You can try the browser tool without signing in.',
      };
    default:
      return {
        isNetworkBlocked: false,
        message: fallback,
      };
  }
}
