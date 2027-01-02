import MediaRetired from './pages/MediaRetired';
import { VIDEO_TOOLS, videoToolPath } from './content/videoTools';
import { GAME_COVERAGE_PAGES } from './content/gameCoverage';
import { CHECKER_PAGES } from './content/dlssChecker';
import React, { Suspense, lazy, useEffect, useLayoutEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RelatedAdditions from './components/RelatedAdditions';
import Home from './pages/Home';
import ToolLanding from './pages/ToolLanding';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { profileHas, type SiteSection } from './config/profile';
import { trackRouteView, trackShareLinkAccess } from './lib/analytics';

function AnalyticsRouteTracker() {
  const { pathname, search } = useLocation();
  const { loading } = useAuth();
  useEffect(() => {
    if (loading) return;
    // Query values are intentionally excluded from page_path; UTM values are retained by the
    // analytics bridge and tool/sample names are supplied by the CTA events themselves.
    trackRouteView(pathname);
    const params = new URLSearchParams(search);
    if (params.has('share') || params.has('shared') || pathname.startsWith('/share/')) trackShareLinkAccess(pathname);
  }, [loading, pathname, search]);
  return null;
}

/**
 * Only the landing page ships in the entry bundle. Every other route is fetched when it is
 * opened, so a first visit downloads a small fraction of the site instead of all of it.
 */
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Models = lazy(() => import('./pages/Models'));
const Docs = lazy(() => import('./pages/Docs'));
const Enterprise = lazy(() => import('./pages/Enterprise'));
const Blog = lazy(() => import('./pages/Blog'));
const Podcast = lazy(() => import('./pages/Podcast'));
const About = lazy(() => import('./pages/About'));
const Download = lazy(() => import('./pages/Download'));
const StudioBeta = lazy(() => import('./pages/StudioBeta'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Comparisons = lazy(() => import('./pages/Comparisons'));
const BeforeAfter = lazy(() => import('./pages/BeforeAfter'));
const Terms = lazy(() => import('./pages/Terms'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Refund = lazy(() => import('./pages/Refund'));
const UseCaseLanding = lazy(() => import('./pages/UseCaseLanding'));
const PassportPhoto = lazy(() => import('./pages/PassportPhoto'));
const GameCharacterStyle = lazy(() => import('./pages/GameCharacterStyle'));
const VisualEnhancer = lazy(() => import('./pages/VisualEnhancer'));
const GameCharacterTogetherZh = lazy(() => import('./pages/GameCharacterTogetherZh'));
const TopazFree = lazy(() => import('./pages/TopazFree'));
const Gta6Duo = lazy(() => import('./pages/Gta6Duo'));
const TryOnReferences = lazy(() => import('./pages/TryOnReferences'));
const Gallery = lazy(() => import('./pages/Gallery'));
const VideoPapers = lazy(() => import('./pages/VideoPapers'));
const VideoUpscaler = lazy(() => import('./pages/VideoUpscaler'));
const VideoUpscaleLab = lazy(() => import('./pages/VideoUpscaleLab'));
const VideoTool = lazy(() => import('./pages/VideoTool'));
const VideoStudioPreview = lazy(() => import('./pages/VideoStudioPreview'));
const StyleConversionHelp = lazy(() => import('./pages/StyleConversionHelp'));
const LiveTryOn = lazy(() => import('./pages/LiveTryOn'));
const SeoExpansion = lazy(() => import('./pages/SeoExpansion'));
const Dlss5Dll = lazy(() => import('./pages/Dlss5Dll'));
const Dlss45 = lazy(() => import('./pages/Dlss45'));
const GpuUnlock = lazy(() => import('./pages/GpuUnlock'));
const GameCoverage = lazy(() => import('./pages/GameCoverage'));
const DlssChecker = lazy(() => import('./pages/DlssChecker'));
const GuestTry = lazy(() => import('./pages/GuestTry'));
const GuestShare = lazy(() => import('./pages/GuestShare'));
const AdminMetrics = lazy(() => import('./pages/AdminMetrics'));

/**
 * Renders a page, or sends the visitor home when this deployment does not publish that section. A
 * link written for the other deployment should land on the store, not on an empty shell — and the
 * prerender step skips those paths for the same reason.
 */
const orHome = (section: SiteSection, page: React.ReactNode): React.ReactNode =>
  profileHas(section) ? page : <Navigate to="/" replace />;

function InitialRouteReady({ release }: { release: React.Dispatch<React.SetStateAction<string | undefined>> }) {
  // Inside Suspense: this only commits after the real route has mounted.
  useLayoutEffect(() => release(undefined), [release]);
  return null;
}

export default function App({ prerenderedPage }: { prerenderedPage?: string } = {}) {
  const [initialPage, releaseInitialPage] = useState(prerenderedPage);
  return (
    <HelmetProvider>
      <AuthProvider>
        <Router>
          <AnalyticsRouteTracker />
          <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary selection:text-black flex flex-col">
            <Navbar />
            <div className="flex-1">
              <Suspense fallback={initialPage
                ? <div data-prerender-fallback dangerouslySetInnerHTML={{ __html: initialPage }} />
                : <div className="pt-40 pb-24 text-center text-zinc-500">Loading…</div>}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  {/* The Chinese edition of the home page at its own indexable URL. `/` stays the
                      English x-default; the two declare each other through hreflang. */}
                  <Route path="/zh" element={<Home locale="zh" />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/admin" element={<AdminMetrics />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/models" element={orHome('models', <Models />)} />
                  <Route path="/docs" element={orHome('docs', <Docs />)} />
                  <Route path="/blog" element={orHome('blog', <Blog />)} />
                  <Route path="/blog/:slug" element={orHome('blog', <Blog />)} />
                  <Route path="/podcast" element={orHome('podcast', <Podcast />)} />
                  <Route path="/podcast/:slug" element={orHome('podcast', <Podcast />)} />
                  {/* Only these two language prefixes have translated blog editions. Keeping the
                      routes explicit prevents /ja/blog and other UI locales from becoming duplicate
                      crawlable pages with a misleading self-canonical. */}
                  <Route path="/en/blog" element={orHome('blog', <Blog />)} />
                  <Route path="/en/blog/:slug" element={orHome('blog', <Blog />)} />
                  <Route path="/zh/blog" element={orHome('blog', <Blog />)} />
                  <Route path="/zh/blog/:slug" element={orHome('blog', <Blog />)} />
                  <Route path="/about" element={orHome('about', <About />)} />
                  <Route path="/download" element={orHome('download', <Download forceLocale="en-US" />)} />
                  <Route path="/zh/download" element={orHome('download', <Download forceLocale="zh-CN" />)} />
                  <Route path="/studio-beta" element={orHome('download', <StudioBeta forceLocale="en" />)} />
                  <Route path="/zh/studio-beta" element={orHome('download', <StudioBeta forceLocale="zh" />)} />
                  <Route path="/enterprise" element={orHome('enterprise', <Enterprise />)} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="/comparisons" element={orHome('comparisons', <Comparisons />)} />
                  <Route path="/before-after" element={orHome('comparisons', <BeforeAfter />)} />
                  <Route path="/zh/before-after" element={orHome('comparisons', <BeforeAfter locale="zh" />)} />
                  <Route path="/style-conversion-help" element={orHome('tools', <StyleConversionHelp />)} />
                  <Route path="/zh/style-conversion-help" element={orHome('tools', <StyleConversionHelp locale="zh" />)} />
                  <Route path="/guides" element={orHome('seoExpansion', <SeoExpansion kind="guides" />)} />
                  <Route path="/what-is-dlss-5" element={orHome('seoExpansion', <SeoExpansion kind="what-is" />)} />
                  <Route path="/vs/dlss-5-vs-dlss-4-5" element={orHome('seoExpansion', <SeoExpansion kind="vs-dlss-45" />)} />
                  <Route path="/vs/dlss-5-vs-fsr-4" element={orHome('seoExpansion', <SeoExpansion kind="vs-fsr-4" />)} />
                  <Route path="/system-requirements" element={orHome('seoExpansion', <SeoExpansion kind="system-requirements" />)} />
                  <Route path="/status" element={orHome('seoExpansion', <SeoExpansion kind="status" />)} />
                  <Route path="/dlss-5-apk" element={orHome('seoExpansion', <SeoExpansion kind="dlss-5-apk" />)} />
                  <Route path="/games" element={orHome('seoExpansion', <SeoExpansion kind="games" />)} />
                  <Route path="/games/nba-2k27" element={orHome('seoExpansion', <SeoExpansion kind="nba-2k27" />)} />
                  <Route path="/benchmark" element={orHome('seoExpansion', <SeoExpansion kind="benchmark" />)} />
                  <Route path="/zh/guides" element={orHome('seoExpansion', <SeoExpansion kind="guides" locale="zh" />)} />
                  <Route path="/zh/what-is-dlss-5" element={orHome('seoExpansion', <SeoExpansion kind="what-is" locale="zh" />)} />
                  <Route path="/zh/vs/dlss-5-vs-dlss-4-5" element={orHome('seoExpansion', <SeoExpansion kind="vs-dlss-45" locale="zh" />)} />
                  <Route path="/zh/vs/dlss-5-vs-fsr-4" element={orHome('seoExpansion', <SeoExpansion kind="vs-fsr-4" locale="zh" />)} />
                  <Route path="/zh/system-requirements" element={orHome('seoExpansion', <SeoExpansion kind="system-requirements" locale="zh" />)} />
                  <Route path="/zh/status" element={orHome('seoExpansion', <SeoExpansion kind="status" locale="zh" />)} />
                  <Route path="/zh/dlss-5-apk" element={orHome('seoExpansion', <SeoExpansion kind="dlss-5-apk" locale="zh" />)} />
                  <Route path="/zh/games" element={orHome('seoExpansion', <SeoExpansion kind="games" locale="zh" />)} />
                  <Route path="/zh/games/nba-2k27" element={orHome('seoExpansion', <SeoExpansion kind="nba-2k27" locale="zh" />)} />
                  <Route path="/zh/benchmark" element={orHome('seoExpansion', <SeoExpansion kind="benchmark" locale="zh" />)} />
                  <Route path="/image-upscaler" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/image-quality-enhancer" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/visual-enhancer" element={orHome('tools', <VisualEnhancer />)} />
                  <Route path="/zh/visual-enhancer" element={orHome('tools', <VisualEnhancer locale="zh" />)} />
                  <Route path="/unblur-image" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/old-photo-restoration" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/ai-headshot" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/image-to-svg" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/remove-background" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/erase-object" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/virtual-try-on" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/interior-design" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/portrait-retouch" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/virtual-makeup" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/video-downloader" element={<MediaRetired />} />
                  <Route path="/game-character-together" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/zh/game-character-together" element={orHome('tools', <GameCharacterTogetherZh />)} />
                  <Route path="/topaz-free" element={orHome('tools', <TopazFree locale="en" />)} />
                  <Route path="/zh/topaz-free" element={orHome('tools', <TopazFree locale="zh" />)} />
                  <Route path="/gta6-character-photo" element={orHome('tools', <Gta6Duo locale="en" />)} />
                  <Route path="/zh/gta6-character-photo" element={orHome('tools', <Gta6Duo locale="zh" />)} />
                  <Route path="/ai-try-on-reference-library" element={orHome('tools', <TryOnReferences locale="en" />)} />
                  <Route path="/zh/ai-try-on-reference-library" element={orHome('tools', <TryOnReferences locale="zh" />)} />
                  <Route path="/gallery" element={orHome('tools', <Gallery locale="en" />)} />
                  <Route path="/zh/gallery" element={orHome('tools', <Gallery locale="zh" />)} />
                  <Route path="/try" element={orHome('tools', <GuestTry />)} />
                  <Route path="/s/:code" element={orHome('tools', <GuestShare />)} />
                  <Route path="/ai-papers-with-video" element={orHome('tools', <VideoPapers locale="en" />)} />
                  <Route path="/zh/ai-papers-with-video" element={orHome('tools', <VideoPapers locale="zh" />)} />
                  <Route path="/game-character-style" element={orHome('tools', <GameCharacterStyle />)} />
                  <Route path="/video-upscaler" element={orHome('tools', <VideoUpscaler />)} />
                  <Route path="/vs/topaz-video-upscaling" element={orHome('tools', <VideoUpscaleLab locale="en" />)} />
                  <Route path="/zh/vs/topaz-video-upscaling" element={orHome('tools', <VideoUpscaleLab locale="zh" />)} />
                  <Route path="/video-studio" element={orHome('tools', <VideoStudioPreview page="/video-studio" locale="en" />)} />
                  <Route path="/live-virtual-try-on" element={orHome('tools', <LiveTryOn />)} />
                  <Route path="/zh/live-virtual-try-on" element={orHome('tools', <LiveTryOn zh />)} />
                  <Route path="/zh/video-studio" element={orHome('tools', <VideoStudioPreview page="/video-studio" locale="zh" />)} />
                  <Route path="/video-understanding" element={orHome('tools', <VideoStudioPreview page="/video-understanding" locale="en" />)} />
                  <Route path="/zh/video-understanding" element={orHome('tools', <VideoStudioPreview page="/video-understanding" locale="zh" />)} />
                  <Route path="/image-to-video" element={orHome('tools', <VideoStudioPreview page="/image-to-video" locale="en" />)} />
                  <Route path="/zh/image-to-video" element={orHome('tools', <VideoStudioPreview page="/image-to-video" locale="zh" />)} />
                  <Route path="/zh/video-upscaler" element={orHome('tools', <VideoStudioPreview page="/video-upscaler" locale="zh" />)} />
                  <Route path="/frame-interpolation" element={orHome('tools', <VideoStudioPreview page="/frame-interpolation" locale="en" />)} />
                  <Route path="/zh/frame-interpolation" element={orHome('tools', <VideoStudioPreview page="/frame-interpolation" locale="zh" />)} />
                  <Route path="/video-highlights" element={orHome('tools', <VideoStudioPreview page="/video-highlights" locale="en" />)} />
                  <Route path="/zh/video-highlights" element={orHome('tools', <VideoStudioPreview page="/video-highlights" locale="zh" />)} />
                  {VIDEO_TOOLS.flatMap(tool => (['en', 'zh'] as const).map(locale => {
                    const path = videoToolPath(tool, locale);
                    return <React.Fragment key={path}><Route path={path} element={orHome('tools', <VideoTool tool={tool} locale={locale} />)} /></React.Fragment>;
                  }))}
                  <Route path="/es/mejorar-calidad-imagen" element={orHome('tools', <ToolLanding />)} />
                  <Route path="/use-cases/product-photo-enhancer" element={orHome('useCases', <UseCaseLanding />)} />
                  <Route path="/use-cases/architecture-render-upscaler" element={orHome('useCases', <UseCaseLanding />)} />
                  <Route path="/use-cases/portrait-photo-enhancer" element={orHome('useCases', <UseCaseLanding />)} />
                  <Route path="/tools/passport-photo" element={orHome('microTools', <PassportPhoto />)} />
                  <Route path="/tools/passport-photo/:spec" element={orHome('microTools', <PassportPhoto />)} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/refund" element={<Refund />} />
                  {/* Scaffold only: a production build has no checker route and no checker chunk. */}
                  <Route path="/dlss-5-dll" element={<Dlss5Dll />} />
                  <Route path="/zh/dlss-5-dll" element={<Dlss5Dll locale="zh" />} />
                  <Route path="/dlss-4-5" element={<Dlss45 />} />
                  <Route path="/zh/dlss-4-5" element={<Dlss45 locale="zh" />} />
                  <Route path="/guides/gpu-unlock-rtx-30-4090" element={<GpuUnlock />} />
                  <Route path="/zh/guides/gpu-unlock-rtx-30-4090" element={<GpuUnlock locale="zh" />} />
                  {GAME_COVERAGE_PAGES.map(page => <React.Fragment key={page.path}><Route path={page.path} element={<GameCoverage slug={page.slug} />} /></React.Fragment>)}
                  {CHECKER_PAGES.map(page => <React.Fragment key={page.path}><Route path={page.path} element={<DlssChecker slug={page.slug} />} /></React.Fragment>)}
                </Routes>
                <RelatedAdditions />
                {initialPage && <InitialRouteReady release={releaseInitialPage} />}
              </Suspense>
            </div>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </HelmetProvider>
  );
}
