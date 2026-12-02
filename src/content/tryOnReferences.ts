import { SITE_URL } from '../config/site';

/**
 * The try-on reference page (`/ai-try-on-reference-library`, `/zh/ai-try-on-reference-library`).
 *
 * Why it exists: a virtual try-on is decided before the model runs. A person photo with the wrong
 * light, a garment shot cropped at the hem, or a pose the body cannot hold all come back as a
 * plausible picture of the wrong thing. The page is organised around those three inputs, and it
 * names the free reference library that covers the first two — 衣姿 PoseWear, MIT, checked
 * 2026-12-01 — because a reader searching for that tool is exactly the reader who needs the third
 * input explained.
 *
 * Copy rules kept here: every number about PoseWear comes from its own README and is linked in
 * `sources`; the privacy claim is quoted as the project's statement, not as something we verified
 * on their code; and the page says twice that we are not affiliated with it.
 */

export const TRY_ON_REFERENCES = {
  path: '/ai-try-on-reference-library',
  zhPath: '/zh/ai-try-on-reference-library',
  checkedDate: '2026-12-01',
  /** The three references of one recorded run, side by side, for social cards. */
  og: '/examples/tryon-20261202/social.jpg',
  sources: [
    { label: 'atuizz/posewear — README and library table (MIT, checked 1 December 2026)', url: 'https://github.com/atuizz/posewear' },
    { label: '衣姿 PoseWear — official site', url: 'https://posewear.pages.dev/' },
  ],
  en: {
    language: 'en-US' as const,
    title: 'AI Try-On References: Pose, Outfit and the Person Photo',
    description:
      'A virtual try-on is decided by its three references, not by the prompt: a person photo, a pose, and the garment. Here is what each one controls, and the free MIT library — PoseWear — that supplies the first two.',
    keywords: [
      'ai try on references',
      'posewear',
      'virtual try on pose reference',
      'outfit reference library ai',
      'ai try on with your own api key',
      'pose and outfit reference for ai images',
    ],
    eyebrow: 'Reference-led try-on',
    heading: 'Three References Decide the Try-On',
    lead: 'The model is the last step, not the first. Before anything is generated you choose a person photo, a pose and a garment, and those three choices fix most of the outcome: the face you keep, the body the clothes are drawn onto, and the cut, colour and fold of the item. This page is about choosing them, and about a free library that supplies the pose and the outfit.',
    attributionNote: 'PoseWear (衣姿) is an independent open-source project under the MIT licence. This page is a guide to using it; we are not affiliated with it, we do not host it, and no asset from it is published here.',
    inputsHeading: 'What each reference controls',
    inputsIntro: 'Three inputs, three different failure modes. Getting one wrong is what "the try-on looks off" usually means.',
    inputs: [
      {
        name: 'The person photo',
        text: 'Fixes identity, body and background. Front-facing, evenly lit, arms clear of the torso, and the clothing you want replaced should be visible and unoccluded. A photo cropped at the hem cannot show a hem.',
      },
      {
        name: 'The pose',
        text: 'Fixes how the body is held: weight on one leg, shoulder rotation, hands. A garment reads completely differently across a shoulder turn — this is the input most people skip, and it is the one that decides whether the picture looks like a fitting or like a cut-out.',
      },
      {
        name: 'The garment reference',
        text: 'Fixes cut, colour, fabric and detail. One item, laid flat or worn, filling the frame, hem and neckline inside it. A grid of mixed items gives the model an average of all of them.',
      },
    ],
    libraryHeading: 'Where the pose and the outfit come from',
    libraryLead: 'Building a reference board by hand is where most of the time goes. 衣姿 PoseWear is a free, MIT-licensed reference library that already holds one, and it runs entirely in the browser: no account, no subscription, and the project states that an API key you paste in stays in your own browser storage. Its own README is the source for every number below; checked 1 December 2026.',
    libraryFactsHeading: 'What is in it',
    libraryFacts: [
      '12 libraries, 5,700+ references in total.',
      'Poses: 288, each paired with a depth pose of the same action and camera, so a reference and its skeleton line up.',
      'Outfits: 1,407 garments with colour-card filtering, plus 1,760 animation outfits and 57 historical costumes.',
      'People: 1,499 CC0 fictional portraits, 95 expressions and 122 hairstyle variants.',
      'Scenes, lighting, props and furniture: 64, 50, 32 and 41 items, for building the frame around the subject.',
    ],
    libraryPointsHeading: 'Two things worth knowing before you use it',
    libraryPoints: [
      'It is a reference library and a canvas, not an image model. It hands your references and a prompt to an image API you bring — Doubao, OpenAI and others — which is why it needs a key and why the key never has to leave the browser.',
      'Because it is MIT and self-hosted-able, "PoseWear" on a different domain with an installer, an account or a payment is not the project. The README itself warns about impersonating sites; use the official address linked in the sources above.',
    ],
    stepsHeading: 'From three references to a try-on',
    steps: [
      {
        name: 'Pick the pose first',
        text: 'Choose the stance the final picture should have, then keep it. Changing pose after the garment is chosen means re-reading every fold against a new body position.',
      },
      {
        name: 'Choose the garment and read it back',
        text: 'Name what matters: cut, sleeve length, colour, the one detail you would complain about if it moved. That list is what you will check in the result.',
      },
      {
        name: 'Take or choose the person photo',
        text: 'Match the light direction to the pose reference where you can. A front-lit portrait against a side-lit pose is the most common reason a good try-on still looks pasted.',
      },
      {
        name: 'Run it in the studio and inspect at full size',
        text: 'Person first, garment second, then compare the face, hands, hem, logos and repeated patterns against both references before you use the picture anywhere.',
      },
    ],
    limitsHeading: 'What a try-on is not',
    limits: [
      'It is a visual preview, not a measurement: it cannot tell you whether a garment fits, drapes or stretches on a body.',
      'It does not guarantee the product colour, and it can move seams, hands, logos and small patterns.',
      'It is not an identity tool and not a safety decision. Use the result as a picture, not as evidence about the person in it.',
      'Neither this page nor the library grants rights to the references you use. A likeness, a garment photo and a stock pose each carry their own terms.',
    ],
    faqHeading: 'Frequently asked questions',
    faqs: [
      ['What are the three references in an AI try-on?', 'A person photo, a pose, and the garment. The person fixes identity and body, the pose fixes how the body is held, and the garment fixes cut, colour and detail. Most failures trace back to one of the three being unclear rather than to the model.'],
      ['Is PoseWear (衣姿) free?', 'Yes. It is MIT-licensed on GitHub and runs in the browser with no account. You supply the image API key it uses, so your own API usage is the only cost.'],
      ['Does PoseWear send my API key to its server?', 'The project states that keys and preferences are stored only in your browser. That is the project\'s claim, not something we audited; if it matters to you, self-host it from the repository and read the code.'],
      ['Can I use these references commercially?', 'The library is MIT, but the material inside it carries its own provenance — portraits, garment photos and historical costumes are credited to their sources. Check the asset before using it in a listing or an ad, and never assume a permissive licence covers a photograph of a real garment.'],
      ['Why is the pose a separate input instead of a prompt?', 'Because a pose is a spatial constraint, not a style word. Naming a stance in a prompt gives you an average of every picture of that stance; supplying a pose reference gives the model one body position to hold, which is what keeps folds and hems consistent.'],
    ],
    relatedHeading: 'Related pages',
    related: [
      { path: '/virtual-try-on', label: 'Virtual Try-On' },
      { path: '/portrait-retouch', label: 'Portrait Retouch' },
      { path: '/virtual-makeup', label: 'Virtual Makeup' },
    ],
    cta: 'Open virtual try-on',
    ctaNote: 'Two images required · person first, garment second · about a minute · 1 credit',
    sampleHeading: 'Try the two-reference workflow',
    sampleLead: 'The studio takes the person photo and the garment reference and keeps the face, pose and background as stable as the edit allows. Run one sample before you upload anything you care about.',
    caseHeading: 'One run, three pictures',
    caseLead: 'A recorded run from 25 September 2026: the same person photo and the same pose, one garment photo, 58 seconds, a 768 × 1024 result. Read the face, the background and the trousers against the first picture — that is the whole check.',
    caseInputs: [
      {
        src: '/examples/tryon-person.jpg', width: 675, height: 900,
        label: 'Reference 01 — person photo',
        alt: 'A standing studio portrait of a woman in a white T-shirt and grey trousers, front-lit against a plain wall',
      },
      {
        src: '/examples/tryon-garment.jpg', width: 525, height: 700,
        label: 'Reference 02 — garment photo',
        alt: 'A rust-coloured bomber jacket on a hanger, held up in front of a grey wall',
      },
    ],
    caseOutput: {
      src: '/examples/tryon-after.jpg', width: 675, height: 900,
      label: 'The run — 768 × 1024',
      alt: 'The same portrait wearing the rust bomber jacket instead of the white T-shirt, with the face, pose and background unchanged',
    },
    caseLookHeading: 'What moved, and what did not',
    caseLook: [
      'The rust colour, the ribbed cuffs and the zip come from the garment photo.',
      'Face, hair, pose and the plain background are the ones in the person photo.',
      'The trousers the person already wore are untouched — one run replaces one garment, so a top and a bottom need two runs.',
    ],
    detailsHeading: 'Three places to look at 100%',
    detailsLead: 'Crops of the result above, taken from the delivered picture rather than rendered again. These are the parts a try-on gets right — and the parts a rushed one loses first.',
    details: [
      { src: '/examples/tryon-20261202/detail-collar.jpg', width: 640, height: 480, label: 'Collar and zip', alt: 'Close crop of the jacket collar and zip in the try-on result', text: 'Stand collar height and where the zip pull sits — both come from the garment photo, not from the prompt.' },
      { src: '/examples/tryon-20261202/detail-cuff.jpg', width: 640, height: 480, label: 'Ribbed cuff', alt: 'Close crop of the ribbed jacket cuff and hem in the try-on result', text: 'The rib direction and how tightly the cuff closes. Fine ribbing is the first thing to smear.' },
      { src: '/examples/tryon-20261202/detail-hem.jpg', width: 640, height: 478, label: 'Hem over the trousers', alt: 'Close crop of the jacket hem sitting over the grey trousers in the try-on result', text: 'Where the hem ends and whether the waistband underneath got stretched or eaten.' },
    ],
  },
  zh: {
    language: 'zh-CN' as const,
    title: 'AI 试衣的三种参考：姿势、服装与人像照片',
    description:
      '试衣图好不好，八成取决于三张参考而不是提示词：人像照、姿势、服装。这篇讲清三者各决定什么，以及那个免费的 MIT 参考库「衣姿 PoseWear」——它正好补上前两项。',
    keywords: ['ai 试衣 参考', '衣姿 posewear', 'posewear', '虚拟试衣 姿势参考', '服装参考 素材库', '自带 api key 的 ai 试衣'],
    eyebrow: '从参考开始',
    heading: '试衣图是由三张参考决定的',
    lead: '模型是最后一步，不是第一步。出图之前你先定了三样东西：人像照、姿势、服装；这三样基本决定了结果——保住的是谁的脸、衣服画在什么体态上、以及单品的剪裁、颜色与褶子。这篇就讲这三样怎么选，以及一个免费参考库怎么补上前两项。',
    attributionNote: '「衣姿 PoseWear」是一个独立的开源项目（MIT 许可）。本文是使用说明：我们与它没有隶属关系，不托管它，也没有在本文中使用它的任何素材。',
    inputsHeading: '三种参考各决定什么',
    inputsIntro: '三张输入，三种不同的失败方式。多数「试衣看着不对劲」，都能落回其中一张。',
    inputs: [
      {
        name: '人像照',
        text: '决定身份、体型和环境。正面、光均匀、手臂不压住躯干，要换掉的那件衣服要露得出来、没被挡住。下摆被裁掉的照片，给不出下摆。',
      },
      {
        name: '姿势',
        text: '决定身体怎么站：重心在哪条腿、肩转了多少、手放在哪。同一件衣服换一个肩转读起来完全不一样——这是最常被跳过的一张，也是决定「像试衣」还是「像贴纸」的那一张。',
      },
      {
        name: '服装参考',
        text: '决定剪裁、颜色、面料与细节。一件单品、平铺或上身都行、占满画面、领口与下摆都在框内。一张拼了十件的图，模型只会给你它们的平均值。',
      },
    ],
    libraryHeading: '姿势和服装从哪来',
    libraryLead: '从零拼参考板，时间基本都耗在这。衣姿 PoseWear 是一个免费的 MIT 参考库，已经把这块整理好了，而且完全跑在浏览器里：不需要账号、没有订阅，项目声明你填进去的 API Key 只留在本机浏览器存储里。下面每个数字都来自它自己的 README，核对日期 2026 年 12 月 1 日。',
    libraryFactsHeading: '里面有什么',
    libraryFacts: [
      '12 个素材库，合计 5,700+ 条参考。',
      '姿势 288 组，每组都配同动作、同机位的深度姿势，参考图与骨架线对得上。',
      '服装 1,407 套，支持色卡筛选；另有动画服装 1,760 套、历代服饰 57 套。',
      '人像 1,499 张（CC0 虚构脸模）、表情 95 组、发型 122 组。',
      '场景、光影、道具、家具：64 / 50 / 32 / 41，用来补上主体之外的画面。',
    ],
    libraryPointsHeading: '用它之前该知道的两件事',
    libraryPoints: [
      '它是参考库加一块创作画布，本身不是图像模型：把参考和提示词交给你自己带来的图像 API（豆包、OpenAI 等），所以它需要 Key，也所以 Key 不必离开浏览器。',
      '它是 MIT、可以自建，所以「PoseWear」出现在别的域名上、要你装客户端、注册登录或付费的，都不是这个项目。它的 README 自己就写了防冒充提醒：请用上面来源里那个官方地址。',
    ],
    stepsHeading: '从三张参考到一张试衣图',
    steps: [
      {
        name: '先定姿势',
        text: '先定下最终画面里的体态，然后别动它。衣服选完再换姿势，等于让每一道褶子对着一个新的身体重新读一遍。',
      },
      {
        name: '选服装，并把它读回来',
        text: '写下你在意的点：版型、袖长、颜色、哪一个细节挪了你会不满。这张清单就是你待会儿验图的标准。',
      },
      {
        name: '拍或挑人像照',
        text: '能对上就让人像的光向和姿势参考一致。正面光的人像配侧光的姿势，是「试衣图为什么像贴上去的」最常见的原因。',
      },
      {
        name: '在 Studio 里出图，并按原尺寸核对',
        text: '人像先、服装后，然后对着两张参考检查脸、手、下摆、logo 和重复图案，确认之后再拿去用。',
      },
    ],
    limitsHeading: '试衣不是这些',
    limits: [
      '它是视觉预览不是量体：衣服穿在身上合不合、垂不垂、绷不绷，它答不了。',
      '它不保证商品真实颜色，也可能动到缝线、手、logo 与细碎图案。',
      '它不是身份工具，也不该用于安全判断。把它当一张图，不要当关于这个人的证据。',
      '本文和那个素材库都不授予你用参考图的权利。肖像、服装照片、素材图各有各的条款。',
    ],
    faqHeading: '常见问题',
    faqs: [
      ['AI 试衣的三张参考分别是什么？', '人像照、姿势、服装。人像定身份与体型，姿势定体态，服装定剪裁颜色细节。多数失败是其中一张不清楚，而不是模型不行。'],
      ['衣姿 PoseWear 是免费的吗？', '是。GitHub 上 MIT 许可，浏览器里直接用，不需要账号。它调用的是你自己带来的图像 API Key，唯一的成本是你自己的 API 用量。'],
      ['PoseWear 会把我的 API Key 传到它服务器吗？', '项目声明 Key 与偏好只存在你自己的浏览器里。这是项目的说法，我们没有审计过它的代码；如果你在意，就从仓库自建并自己读一遍。'],
      ['里面的素材能商用吗？', '库本身是 MIT，但素材各有出处：人像、服装照、历代服饰都标了来源。用在商品页或广告前先核对那一条素材，别假定一个宽松许可覆盖了一张真实服装照片。'],
      ['为什么姿势要单独给参考，不能写在提示词里？', '因为姿势是空间约束，不是风格词。在提示词里写「叉腰站立」，你得到的是所有叉腰照片的平均值；给一张姿势参考，模型才有一个具体体态可以保持，褶子和下摆才连得上。'],
    ],
    relatedHeading: '相关页面',
    related: [
      { path: '/virtual-try-on', label: '虚拟试穿工具（英文页）' },
      { path: '/portrait-retouch', label: '人像精修（英文页）' },
      { path: '/zh/before-after', label: '带运行记录的前后对照' },
    ],
    cta: '打开虚拟试穿',
    ctaNote: '需要两张图 · 人像先、服装后 · 约一分钟 · 1 积分',
    sampleHeading: '先跑一次两图流程',
    sampleLead: 'Studio 收人像照和服装参考，在生成能保住的范围里维持脸、姿势与背景。先跑一次示例，再传你在意的图。',
    caseHeading: '一次运行，三张图',
    caseLead: '2026 年 9 月 25 日的实测：同一张人像照、同一个姿势，加一张服装图，58 秒，产出 768 × 1024。拿第一张图对脸、对背景、对裤子——核对就是这三件事。',
    caseInputs: [
      {
        src: '/examples/tryon-person.jpg', width: 675, height: 900,
        label: '参考 01 · 人像照',
        alt: '一张正面站姿的摄影棚人像：白 T 恤配灰裤子的女性，平光，纯色背景',
      },
      {
        src: '/examples/tryon-garment.jpg', width: 525, height: 700,
        label: '参考 02 · 服装图',
        alt: '一件铁锈色的飞行员夹克挂在衣架上，被举在灰色墙面前',
      },
    ],
    caseOutput: {
      src: '/examples/tryon-after.jpg', width: 675, height: 900,
      label: '运行结果 · 768 × 1024',
      alt: '同一张人像换穿了那件铁锈色夹克、不再是白 T 恤，脸、姿势与背景都没有变',
    },
    caseLookHeading: '哪里变了，哪里没变',
    caseLook: [
      '铁锈色、罗纹袖口和拉链来自服装图。',
      '脸、头发、姿势与纯色背景分别来自人像照。',
      '人像原本穿的灰裤子没动——一次运行只换一件，上衣加下装要跑两次。',
    ],
    detailsHeading: '按 100% 该看的三个地方',
    detailsLead: '上面那张结果的局部裁切，取自交付图本身，没有重新生成。这几处是试衣图做得对的地方，也是赶工时最先崩的地方。',
    details: [
      { src: '/examples/tryon-20261202/detail-collar.jpg', width: 640, height: 480, label: '领口与拉链', alt: '试衣结果里领口与拉链的局部特写', text: '立领的高度、拉链头落在哪，这两样都来自服装图，不来自提示词。' },
      { src: '/examples/tryon-20261202/detail-cuff.jpg', width: 640, height: 480, label: '袖口罗纹', alt: '试衣结果里袖口罗纹与下摆的局部特写', text: '罗纹的方向和收口的松紧。细密的罗纹是第一个糊掉的地方。' },
      { src: '/examples/tryon-20261202/detail-hem.jpg', width: 640, height: 478, label: '下摆与裤腰', alt: '试衣结果里下摆压在灰裤子上的局部特写', text: '下摆停在哪，底下的裤腰有没有被拉长或吃掉。' },
    ],
  },
};

export type TryOnReferencesLocale = 'en' | 'zh';

export const tryOnReferencesPath = (locale: TryOnReferencesLocale) =>
  locale === 'zh' ? TRY_ON_REFERENCES.zhPath : TRY_ON_REFERENCES.path;

/** WebPage + BreadcrumbList + FAQPage, the shape the page gate reads. */
export function tryOnReferencesSchema(locale: TryOnReferencesLocale, baseUrl = SITE_URL) {
  const copy = TRY_ON_REFERENCES[locale];
  const url = `${baseUrl}${tryOnReferencesPath(locale)}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: copy.title,
        description: copy.description,
        inLanguage: copy.language,
        dateModified: TRY_ON_REFERENCES.checkedDate,
        image: `${baseUrl}${TRY_ON_REFERENCES.og}`,
        isPartOf: { '@type': 'WebSite', name: 'DLSS5NVIDIA', url: baseUrl },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'zh' ? '首页' : 'Home', item: `${baseUrl}${locale === 'zh' ? '/zh' : '/'}` },
          { '@type': 'ListItem', position: 2, name: copy.heading, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: copy.faqs.map(([question, answer]) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  };
}
