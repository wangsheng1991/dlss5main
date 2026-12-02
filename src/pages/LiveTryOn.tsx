import SEO from '../components/SEO';
import LiveTryOnPreview, { liveTryOnAlternates, liveTryOnCopy, liveTryOnPath, liveTryOnSchema } from '../components/LiveTryOnPreview';
export default function LiveTryOn({ zh = false }: { zh?: boolean }) {
  const copy = liveTryOnCopy(zh);
  return <><SEO title={copy.title} description={copy.description} canonical={liveTryOnPath(zh)} language={zh ? 'zh-CN' : 'en'} alternates={liveTryOnAlternates} structuredData={liveTryOnSchema(zh)} /><LiveTryOnPreview zh={zh} /></>;
}
