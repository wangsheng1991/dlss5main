import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Database, LogOut, User as UserIcon, Menu, X, Globe, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import { useAuth } from '../contexts/AuthContext';
import { SITE_PROFILE, profileHas } from '../config/profile';
import { TOOL_LANDINGS } from '../content/toolLandings';
import { USE_CASES } from '../content/useCases';
import { MICRO_TOOLS } from '../content/microTools';
import { VIDEO_PREVIEW_PATHS, videoPreviewPath } from '../content/videoStudio';
import { VIDEO_TOOLS, videoToolPath } from '../content/videoTools';
import { VIDEO_UPSCALE_LAB, videoUpscaleLabPath } from '../content/videoUpscaleLab';

const LANGUAGES = [
  { code: 'en-US', label: 'English' },
  { code: 'zh-CN', label: '中文' },
  { code: 'es-ES', label: 'Español' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
  { code: 'ru', label: 'Русский' },
  { code: 'uk', label: 'Українська' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'et', label: 'Eesti' },
];

export default function Navbar() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, logout } = useAuth();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const blogPath = i18n.language.startsWith('zh') ? '/zh/blog' : '/blog';
  // The home page has an English and a Chinese edition; a visitor reading the Chinese one stays
  // there when they click the brand instead of being dropped into the English home.
  const homePath = location.pathname === '/zh' || location.pathname.startsWith('/zh/') ? '/zh' : '/';
  const videoPath = location.pathname.replace(/^\/zh(?=\/)/, '');
  const videoPage = VIDEO_PREVIEW_PATHS.find(path => path === videoPath);
  const videoTool = VIDEO_TOOLS.find(tool => videoToolPath(tool, 'en') === videoPath);
  const isUpscaleLab = videoPath === VIDEO_UPSCALE_LAB;
  const videoLanguage = (videoPage || videoTool || isUpscaleLab) ? (homePath === '/zh' ? 'zh-CN' : 'en-US') : undefined;
  const styleHelpLanguage = /^\/(?:zh\/)?style-conversion-help\/?$/.test(location.pathname) ? (homePath === '/zh' ? 'zh-CN' : 'en-US') : undefined;
  const routeLanguage = videoLanguage || styleHelpLanguage;
  const zh = videoLanguage ? videoLanguage === 'zh-CN' : homePath === '/zh' || i18n.language.startsWith('zh');
  const videoPreviewLink = videoPreviewPath('/video-studio', zh ? 'zh' : 'en');
  const wideMenu = videoLanguage ? '2xl:flex' : 'md:flex';
  const narrowMenu = videoLanguage ? '2xl:hidden' : 'md:hidden';
  const videoPreviewLabel = zh ? '视频工作台' : 'Video Studio';
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const currentLang = LANGUAGES.find(l => l.code === i18n.language) || LANGUAGES[0];

  const handleLanguageChange = (code: string) => {
    // The home page is the other pair of stable SEO URLs: `/` is the English x-default edition and
    // `/zh` the Chinese one. Picking a language here moves between them instead of changing the
    // copy behind an unchanged URL.
    if (location.pathname === '/' || location.pathname === '/zh') {
      if (code === 'zh-CN') {
        void i18n.changeLanguage('zh-CN');
        navigate('/zh');
      } else {
        void i18n.changeLanguage(code);
        navigate('/');
      }
      setIsLangOpen(false);
      return;
    }
    // Blog editions have stable SEO URLs. Preserve the article slug while moving between the
    // English x-default route and the Chinese edition; the other UI locales use the English
    // source edition until translated article URLs exist.
    if (videoPage || videoTool || isUpscaleLab) {
      const locale = code === 'zh-CN' ? 'zh' : 'en';
      const path = videoTool ? videoToolPath(videoTool, locale) : videoPage ? videoPreviewPath(videoPage, locale) : videoUpscaleLabPath(locale);
      void i18n.changeLanguage(code);
      navigate(path + location.search + location.hash);
      setIsLangOpen(false);
      return;
    }
    if (styleHelpLanguage) {
      void i18n.changeLanguage(code);
      navigate(`${code === 'zh-CN' ? '/zh' : ''}/style-conversion-help${location.search}${location.hash}`);
      setIsLangOpen(false);
      return;
    }
    const blogMatch = location.pathname.match(/^\/(en|zh)?\/?blog(?:\/([^/?#]+))?\/?$/);
    if (blogMatch) {
      const slug = blogMatch[2] ? `/${blogMatch[2]}` : '';
      if (code === 'zh-CN') {
        void i18n.changeLanguage('zh-CN');
        navigate(`/zh/blog${slug}`);
      } else {
        // English is the x-default edition. Other interface languages currently read that
        // source edition, so they also leave the translated URL space rather than creating a
        // route whose metadata claims a translation we do not publish yet.
        void i18n.changeLanguage(code);
        navigate(`/blog${slug}`);
      }
    } else {
      void i18n.changeLanguage(code);
    }
    setIsLangOpen(false);
  };

  useEffect(() => {
    if (routeLanguage && i18n.language !== routeLanguage) void i18n.changeLanguage(routeLanguage);
  }, [routeLanguage]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsLangOpen(false);
    setIsToolsOpen(false);
  }, [location.pathname]);

  return (
    <nav className="fixed top-0 w-full z-50 bg-[#0e0e0e]/90 backdrop-blur-xl border-b border-outline-variant/10">
      <div className="flex justify-between items-center px-4 md:px-8 h-16 max-w-[1440px] mx-auto">
        <div className="flex items-center gap-8">
          <Link className="text-2xl font-bold tracking-tighter text-nvidia-green font-headline whitespace-nowrap" to={homePath}>{SITE_PROFILE.brand}</Link>
          {!isAuthPage && (
            <div className={`hidden ${wideMenu} gap-4 xl:gap-6 items-center`}>
              {profileHas('models') && <Link className="text-zinc-400 font-medium hover:text-zinc-100 transition-colors duration-300 whitespace-nowrap" to="/models">{t('navbar.models')}</Link>}
              {profileHas('tools') && (
                // The tool pages are the site's own links: without an entry here they are reachable
                // only from a search result. Each one is a single-purpose page, so the menu lists
                // them by name rather than hiding them behind a hub page.
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsToolsOpen(!isToolsOpen)}
                    aria-expanded={isToolsOpen}
                    className="flex items-center gap-1 text-zinc-400 font-medium hover:text-zinc-100 transition-colors duration-300 whitespace-nowrap"
                  >
                    {t('navbar.tools')}
                    <ChevronDown className={`w-3 h-3 transition-transform ${isToolsOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isToolsOpen && (
                    <div className="absolute left-0 top-full z-50 mt-3 max-h-[calc(100dvh-5rem)] w-60 overflow-y-auto rounded-xl border border-outline-variant/20 bg-surface-low shadow-2xl">
                      {TOOL_LANDINGS.map(tool => (
                        <Link key={tool.path} to={tool.path} className="block px-4 py-2.5 text-sm text-zinc-300 hover:bg-surface hover:text-primary transition-colors">
                          {tool.heading}
                        </Link>
                      ))}
                      <Link to={videoPreviewLink} className="block border-t border-outline-variant/20 px-4 py-2.5 text-sm text-primary hover:bg-surface">{videoPreviewLabel}</Link>
                    </div>
                  )}
                </div>
              )}
              {profileHas('useCases') && <Link className="text-zinc-400 font-medium hover:text-zinc-100 transition-colors duration-300 whitespace-nowrap" to={USE_CASES[0].path}>{t('navbar.useCases')}</Link>}
              {profileHas('microTools') && <Link className="text-zinc-400 font-medium hover:text-zinc-100 transition-colors duration-300 whitespace-nowrap" to={MICRO_TOOLS[0].path}>{t('navbar.smallTools')}</Link>}
              {profileHas('about') && <Link className="text-zinc-400 font-medium hover:text-zinc-100 transition-colors duration-300 whitespace-nowrap" to="/about">{t('navbar.about')}</Link>}
              {profileHas('blog') && <Link className="text-zinc-400 font-medium hover:text-zinc-100 transition-colors duration-300 whitespace-nowrap" to={blogPath}>{t('navbar.blog')}</Link>}
              {profileHas('podcast') && <Link className="text-zinc-400 font-medium hover:text-zinc-100 transition-colors duration-300 whitespace-nowrap" to="/podcast">{t('navbar.podcast')}</Link>}
              {profileHas('docs') && <Link className="text-zinc-400 font-medium hover:text-zinc-100 transition-colors duration-300 whitespace-nowrap" to="/docs">{t('navbar.docs')}</Link>}
              {profileHas('download') && <Link className="text-zinc-400 font-medium hover:text-zinc-100 transition-colors duration-300 whitespace-nowrap" to="/download">{t('navbar.download')}</Link>}
              {profileHas('enterprise') && <Link className="text-zinc-400 font-medium hover:text-zinc-100 transition-colors duration-300 whitespace-nowrap" to="/enterprise">{t('navbar.enterprise')}</Link>}
              <Link className="text-zinc-400 font-medium hover:text-zinc-100 transition-colors duration-300 whitespace-nowrap" to="/pricing">Pricing</Link>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          {!isAuthPage && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-surface rounded-lg">
              <Database className="w-4 h-4 text-nvidia-green" />
              {user ? (
                <span className="text-xs font-label text-on-surface-variant">
                  {t('navbar.credits', { count: profile?.credits || 0 })}
                </span>
              ) : (
                <Link to="/login" className="text-xs font-label text-on-surface-variant hover:text-primary transition-colors whitespace-nowrap">
                  {t('navbar.login')}
                </Link>
              )}
            </div>
          )}
          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-2 px-3 py-1.5 bg-surface rounded-lg text-zinc-400 hover:text-white transition-colors text-sm whitespace-nowrap"
            >
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline">{currentLang.label}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${isLangOpen ? 'rotate-180' : ''}`} />
            </button>
            {isLangOpen && (
              <div className="absolute right-0 top-full mt-2 w-36 bg-surface-low border border-outline-variant/20 rounded-xl shadow-2xl overflow-hidden z-50">
                {LANGUAGES.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 hover:bg-surface transition-colors ${lang.code === currentLang.code ? 'text-primary' : 'text-zinc-300'}`}
                  >
                    <span>{lang.label}</span>
                    {lang.code === currentLang.code && <span className="ml-auto">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className={`hidden ${wideMenu} items-center gap-4`}>
            {user ? (
              <>
                <Link to="/dashboard" className="text-zinc-400 font-medium hover:text-zinc-100 hover:bg-zinc-800/50 transition-colors duration-300 px-4 py-2 rounded-lg text-sm whitespace-nowrap">{t('navbar.dashboard')}</Link>
                <div className="flex items-center gap-3 pl-4 border-l border-outline-variant/20">
                  {profile?.image ? (
                    <img src={profile.image} alt="Avatar" className="w-8 h-8 rounded-full border border-outline-variant/20" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-surface flex items-center justify-center border border-outline-variant/20">
                      <UserIcon className="w-4 h-4 text-zinc-400" />
                    </div>
                  )}
                  <button onClick={logout} className="text-zinc-400 hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-red-500/10">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-zinc-400 font-medium hover:text-zinc-100 hover:bg-zinc-800/50 transition-colors duration-300 px-4 py-2 rounded-lg text-sm whitespace-nowrap">{t('navbar.login')}</Link>
                <Link to="/register" className="bg-primary-container text-white font-bold px-5 py-2 rounded-lg text-sm active:scale-95 transition-transform hover:bg-primary hover:text-black whitespace-nowrap">{t('navbar.register')}</Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            aria-label={zh ? '菜单' : 'Menu'}
            aria-expanded={isMobileMenuOpen}
            className={`${narrowMenu} p-2 text-zinc-400 hover:text-white`}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className={`${narrowMenu} absolute top-16 left-0 max-h-[calc(100dvh-4rem)] w-full overflow-y-auto bg-[#0e0e0e] border-b border-outline-variant/10 flex flex-col p-4 gap-4 shadow-2xl`}>
          {!isAuthPage && (
            <div className="flex flex-col gap-4 pb-4 border-b border-outline-variant/10">
              {profileHas('models') && <Link className="text-zinc-400 font-medium hover:text-zinc-100" to="/models">{t('navbar.models')}</Link>}
              {profileHas('about') && <Link className="text-zinc-400 font-medium hover:text-zinc-100" to="/about">{t('navbar.about')}</Link>}
              {profileHas('blog') && <Link className="text-zinc-400 font-medium hover:text-zinc-100" to={blogPath}>{t('navbar.blog')}</Link>}
              {profileHas('podcast') && <Link className="text-zinc-400 font-medium hover:text-zinc-100" to="/podcast">{t('navbar.podcast')}</Link>}
              {profileHas('docs') && <Link className="text-zinc-400 font-medium hover:text-zinc-100" to="/docs">{t('navbar.docs')}</Link>}
              {profileHas('download') && <Link className="text-zinc-400 font-medium hover:text-zinc-100" to="/download">{t('navbar.download')}</Link>}
              {profileHas('enterprise') && <Link className="text-zinc-400 font-medium hover:text-zinc-100" to="/enterprise">{t('navbar.enterprise')}</Link>}
              {profileHas('tools') && (
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-label text-on-surface-variant">{t('navbar.tools')}</span>
                  <div className="flex flex-wrap gap-2">
                    {TOOL_LANDINGS.map(tool => (
                      <Link key={tool.path} to={tool.path} className="px-3 py-2 rounded-lg bg-surface border border-outline-variant/20 text-zinc-300 text-sm">{tool.heading}</Link>
                    ))}
                    <Link to={videoPreviewLink} className="rounded-lg border border-outline-variant/20 bg-surface px-3 py-2 text-sm text-primary">{videoPreviewLabel}</Link>
                  </div>
                </div>
              )}
              {profileHas('useCases') && (
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-label text-on-surface-variant">{t('navbar.useCases')}</span>
                  <div className="flex flex-wrap gap-2">
                    {USE_CASES.map(item => <Link key={item.path} to={item.path} className="px-3 py-2 rounded-lg bg-surface border border-outline-variant/20 text-zinc-300 text-sm">{item.heading}</Link>)}
                  </div>
                </div>
              )}
              {profileHas('microTools') && (
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-label text-on-surface-variant">{t('navbar.smallTools')}</span>
                  <div className="flex flex-wrap gap-2">
                    {MICRO_TOOLS.map(item => <Link key={item.path} to={item.path} className="px-3 py-2 rounded-lg bg-surface border border-outline-variant/20 text-zinc-300 text-sm">{item.heading}</Link>)}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-4 pt-2">
            {!isAuthPage && (
              <div className="flex items-center gap-2 px-3 py-2 bg-surface rounded-lg w-fit">
                <Database className="w-4 h-4 text-nvidia-green" />
                {user ? (
                  <span className="text-xs font-label text-on-surface-variant">
                    {t('navbar.credits', { count: profile?.credits || 0 })}
                  </span>
                ) : (
                  <Link to="/login" className="text-xs font-label text-on-surface-variant hover:text-primary transition-colors whitespace-nowrap">
                    {t('navbar.login')}
                  </Link>
                )}
              </div>
            )}

            {/* Language Switcher Mobile */}
            <div className="flex items-center gap-2 px-3 py-2 bg-surface rounded-lg">
              <Globe className="w-4 h-4 text-zinc-400" />
              <span className="text-xs font-label text-on-surface-variant">{t('language.switch')}</span>
            </div>
            <div className="flex gap-2 pl-2">
              {LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${lang.code === currentLang.code ? 'bg-primary/20 text-primary border border-primary' : 'bg-surface text-zinc-400 border border-outline-variant/20 hover:border-primary/50'}`}
                >
                  <span>{lang.label}</span>
                </button>
              ))}
            </div>

            {user ? (
              <>
                <Link to="/dashboard" className="text-zinc-400 font-medium hover:text-zinc-100">{t('navbar.dashboard')}</Link>
                <div className="flex items-center justify-between pt-4 border-t border-outline-variant/10">
                  <div className="flex items-center gap-3">
                    {profile?.image ? (
                      <img src={profile.image} alt="Avatar" className="w-8 h-8 rounded-full border border-outline-variant/20" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-surface flex items-center justify-center border border-outline-variant/20">
                        <UserIcon className="w-4 h-4 text-zinc-400" />
                      </div>
                    )}
                    <span className="text-sm text-zinc-400">{profile?.name || user.email}</span>
                  </div>
                  <button onClick={logout} className="text-zinc-400 hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-red-500/10">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-3">
                <Link to="/login" className="text-center text-zinc-400 font-medium hover:text-zinc-100 hover:bg-zinc-800/50 transition-colors duration-300 px-4 py-3 rounded-lg text-sm border border-outline-variant/20">{t('navbar.login')}</Link>
                <Link to="/register" className="text-center bg-primary-container text-white font-bold px-5 py-3 rounded-lg text-sm active:scale-95 transition-transform hover:bg-primary hover:text-black">{t('navbar.register')}</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
