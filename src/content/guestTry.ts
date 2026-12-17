export type GuestPresetId = 'cinematic' | 'neon' | 'concept';

export type GuestPreset = {
  id: GuestPresetId;
  label: string;
  summary: string;
  prompt: string;
};

export const GUEST_TRY_PRESETS: readonly GuestPreset[] = [
  {
    id: 'cinematic',
    label: 'Cinematic frame',
    summary: 'Film-like lighting, material depth and contrast while keeping the original framing.',
    prompt:
      'Redraw as a cinematic DLSS 5-inspired game-frame visual reference with richer lighting and material depth. Preserve the original aspect ratio, framing, camera angle, composition and object placement. Avoid text.',
  },
  {
    id: 'neon',
    label: 'Neon character',
    summary: 'High-contrast neon rim lighting and reflective surface detail for game characters.',
    prompt:
      'Redraw as a neon-lit game-character visual reference with crisp reflective surfaces and atmospheric rim light. Preserve the original aspect ratio, framing, camera angle, composition and object placement. Avoid text.',
  },
  {
    id: 'concept',
    label: 'Concept art',
    summary: 'Painterly studio concept-art finish suited for look-dev mood boards and references.',
    prompt:
      'Redraw as a polished game concept-art visual reference with cohesive studio lighting and material styling. Preserve the original aspect ratio, framing, camera angle, composition and object placement. Avoid text.',
  },
] as const;

export const GUEST_TRY_PRESET_MAP: Record<GuestPresetId, GuestPreset> = {
  cinematic: GUEST_TRY_PRESETS[0],
  neon: GUEST_TRY_PRESETS[1],
  concept: GUEST_TRY_PRESETS[2],
};

export const isGuestPresetId = (value: unknown): value is GuestPresetId =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(GUEST_TRY_PRESET_MAP, value);

export const GUEST_TRY_PAGE = {
  path: '/try',
  dateModified: '2026-12-17',
  title: 'Try a Game-Frame Style Conversion Online — No Login | DLSS5NVIDIA',
  description:
    'Upload one game frame or character image and create a free style-conversion visual reference before signing in. Independent redraw workflow; not NVIDIA DLSS.',
  keywords: [
    'DLSS 5 style converter',
    'game frame style conversion',
    'neural render redraw online',
    'try DLSS 5 style without login',
    'DLSS5NVIDIA guest try',
  ],
  eyebrow: 'DLSS 5 Studio · Guest try',
  heading: 'Turn one game frame into a style-conversion reference',
  lead:
    'Upload one JPEG, PNG, or WebP frame, choose a visual direction, and run one free style conversion without creating an account. This independent browser workflow creates a visual reference—it is not NVIDIA DLSS 5 and does not modify game files or drivers.',
  boundaries: [
    'One completed guest conversion per visitor per day (up to three submission attempts and a daily sitewide guest cap).',
    'Supports JPEG, PNG, and WebP files up to 10 MiB; output keeps the source aspect ratio up to 1536 px on the longest edge.',
    'Completed guest outputs get a private-feeling 22-character share link under /s/ that is marked noindex and can be deleted by its creator.',
    'Need batch runs, history, or desktop processing? Sign in to the Studio workspace or check the desktop download guide.',
  ],
  faqs: [
    {
      q: 'Do I need an account or an NVIDIA RTX GPU to try this page?',
      a: 'No. Guest try runs in the browser on our independent image pipeline, so you can upload one frame from a desktop or phone without signing in or owning an RTX 50 GPU.',
    },
    {
      q: 'Is this tool official NVIDIA DLSS 5 in-game rendering?',
      a: 'No. This page is an independent style-conversion and neural-render redraw workflow operated by DLSS5NVIDIA. It does not install NVIDIA drivers, modify games, or run in real time inside a game engine.',
    },
    {
      q: 'Are guest share pages indexed by search engines, and can I delete mine?',
      a: 'No—every /s/ share page sends X-Robots-Tag: noindex, nofollow, includes a noindex meta tag, and is excluded from the sitemap. You can delete your share from this page or from the share page using the same connection (or account if signed in).',
    },
    {
      q: 'What happens after I use my daily guest conversion?',
      a: 'Each visitor fingerprint gets one completed guest conversion per day to keep the service free and abuse-resistant. Sign in to the Studio workspace for additional runs, history, and higher limits.',
    },
  ],
  related: [
    { path: '/gallery', label: 'Browse the example gallery' },
    { path: '/visual-enhancer', label: 'Run the free visual enhancer sample' },
    { path: '/before-after', label: 'Inspect 24 before-and-after cases' },
    { path: '/download', label: 'DLSS 5 downloads & Studio desktop guide' },
  ],
} as const;

export function guestTrySchema(baseUrl: string) {
  const url = `${baseUrl}${GUEST_TRY_PAGE.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: GUEST_TRY_PAGE.title,
        description: GUEST_TRY_PAGE.description,
        inLanguage: 'en',
        dateModified: GUEST_TRY_PAGE.dateModified,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DLSS5NVIDIA', item: `${baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Guest style conversion', item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: GUEST_TRY_PAGE.faqs.map(item => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };
}
