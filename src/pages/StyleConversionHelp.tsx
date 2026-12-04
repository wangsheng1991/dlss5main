import SEO from '../components/SEO';
import StyleConversionHelpBody from '../components/StyleConversionHelpBody';
import { STYLE_HELP_COPY, STYLE_HELP_ALTERNATES, styleHelpPath, styleConversionHelpSchema, type StyleHelpLocale } from '../content/styleConversionHelp';

export default function StyleConversionHelp({ locale = 'en' }: { locale?: StyleHelpLocale }) {
  const copy = STYLE_HELP_COPY[locale];
  return <><SEO title={copy.title} description={copy.description} keywords={[...copy.keywords]} canonical={styleHelpPath(locale)} language={locale === 'zh' ? 'zh-CN' : 'en-US'} alternates={STYLE_HELP_ALTERNATES} structuredData={styleConversionHelpSchema(locale)} /><StyleConversionHelpBody locale={locale} /></>;
}
