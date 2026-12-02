import SEO from '../components/SEO';
import GalleryBody from '../components/GalleryBody';
import { SITE_URL } from '../config/site';
import { GALLERY_PAGE, galleryPath, gallerySchema, type GalleryLocale } from '../content/galleryPage';

/**
 * The gallery page, one component for both locales. The body lives in `components/GalleryBody` so the
 * prerender script can write the same markup — pictures and alt text — as a document.
 */
export default function Gallery({ locale }: { locale: GalleryLocale }) {
  const copy = GALLERY_PAGE[locale];
  return (
    <>
      <SEO
        title={copy.title}
        description={copy.description}
        keywords={[...copy.keywords]}
        canonical={galleryPath(locale)}
        language={copy.language}
        alternates={[
          { hrefLang: 'en', href: `${SITE_URL}${GALLERY_PAGE.path}` },
          { hrefLang: 'zh-CN', href: `${SITE_URL}${GALLERY_PAGE.zhPath}` },
          { hrefLang: 'x-default', href: `${SITE_URL}${GALLERY_PAGE.path}` },
        ]}
        structuredData={gallerySchema(locale, SITE_URL)}
      />
      <GalleryBody locale={locale} />
    </>
  );
}
