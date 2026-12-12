import SEO from '../components/SEO';
import VideoPapersBody from '../components/VideoPapersBody';
import { SITE_URL } from '../config/site';
import { VIDEO_PAPERS_PAGE, videoPapersPath, videoPapersSchema, type VideoPapersLocale } from '../content/videoPapersPage';

/**
 * The daily video-paper index, one component for both locales. The body lives in
 * `components/VideoPapersBody` so the prerender script can write the same list — abstracts, video
 * elements and all — as a document.
 */
export default function VideoPapers({ locale }: { locale: VideoPapersLocale }) {
  const copy = VIDEO_PAPERS_PAGE[locale];
  return (
    <>
      <SEO
        title={copy.title}
        description={copy.description}
        keywords={[...copy.keywords]}
        canonical={videoPapersPath(locale)}
        robots="noindex,nofollow"
        language={copy.language}
        alternates={[
          { hrefLang: 'en', href: `${SITE_URL}${VIDEO_PAPERS_PAGE.path}` },
          { hrefLang: 'zh-CN', href: `${SITE_URL}${VIDEO_PAPERS_PAGE.zhPath}` },
          { hrefLang: 'x-default', href: `${SITE_URL}${VIDEO_PAPERS_PAGE.path}` },
        ]}
        structuredData={videoPapersSchema(locale, SITE_URL)}
      />
      <VideoPapersBody locale={locale} />
    </>
  );
}
