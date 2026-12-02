import SEO from '../components/SEO';
import TryOnReferencesBody from '../components/TryOnReferencesBody';
import { SITE_URL } from '../config/site';
import {
  TRY_ON_REFERENCES,
  tryOnReferencesPath,
  tryOnReferencesSchema,
  type TryOnReferencesLocale,
} from '../content/tryOnReferences';

/**
 * The try-on reference page, one component for both locales. The body lives in
 * `components/TryOnReferencesBody` so the prerender script can write the same markup as a document.
 */
export default function TryOnReferences({ locale }: { locale: TryOnReferencesLocale }) {
  const copy = TRY_ON_REFERENCES[locale];
  return (
    <>
      <SEO
        title={copy.title}
        description={copy.description}
        keywords={[...copy.keywords]}
        canonical={tryOnReferencesPath(locale)}
        language={copy.language}
        image={TRY_ON_REFERENCES.og}
        alternates={[
          { hrefLang: 'en', href: `${SITE_URL}${TRY_ON_REFERENCES.path}` },
          { hrefLang: 'zh-CN', href: `${SITE_URL}${TRY_ON_REFERENCES.zhPath}` },
          { hrefLang: 'x-default', href: `${SITE_URL}${TRY_ON_REFERENCES.path}` },
        ]}
        structuredData={tryOnReferencesSchema(locale, SITE_URL)}
      />
      <TryOnReferencesBody locale={locale} />
    </>
  );
}
