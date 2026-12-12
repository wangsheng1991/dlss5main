/**
 * Our own desktop window — the published downloadable previews on this page.
 * Same copy on the client and at build time; plan figures come from `config/plans.ts`,
 * release metadata from `content/desktopRelease.ts`, and the recorded run is one machine check.
 */
import DownloadReleaseFacts from './DownloadReleaseFacts';
import { DESKTOP_RELEASE, WINDOWS_RELEASE } from '../content/desktopRelease';
import { CHARACTER_STYLE_CATALOG_PATH, CHARACTER_STYLE_SPEC_URL } from '../config/characterStyle';
import { PLANS } from '../config/plans';
import { SITE_URL } from '../config/site';

const RELEASE = DESKTOP_RELEASE.url;
const REPO = DESKTOP_RELEASE.repository;

export default function DownloadClientEntry({ chinese = false }: { chinese?: boolean }) {
  const t = (en: string, zh: string) => (chinese ? zh : en);
  const pageUrl = `${SITE_URL}${chinese ? '/zh/download' : '/download'}`;
  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${DESKTOP_RELEASE.name} (Desktop Preview)`,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Windows x64, macOS Intel (x64)',
    softwareVersion: WINDOWS_RELEASE.version,
    datePublished: WINDOWS_RELEASE.publishedAt,
    downloadUrl: WINDOWS_RELEASE.url,
    fileSize: `${WINDOWS_RELEASE.bytes} bytes`,
    url: `${pageUrl}#client-entry-heading`,
    codeRepository: REPO,
    isAccessibleForFree: true,
    description: t(
      'Independent desktop batch image-enhancement preview for Windows x64 and macOS Intel. Requires an internet connection, site account and credits to process images; not NVIDIA DLSS 5.',
      '适用于 Windows x64 与 macOS Intel 的独立桌面批量图片增强预览客户端。处理图片需联网、本站账号与积分；不是 NVIDIA DLSS 5。',
    ),
  };

  const optionRows = [
    {
      name: t('DLSS5 Enhance (Published desktop preview)', 'DLSS5 Enhance（已发布桌面预览版）'),
      what: t(
        'Direct Windows x64 v0.1.1 (.exe) and macOS Intel v0.1.0 (.dmg) installers for cloud batch image enhancement. Unsigned pre-release; no local RTX needed.',
        '可直接获取 Windows x64 v0.1.1（.exe）和 macOS Intel v0.1.0（.dmg）安装包，用于云端批量图片增强。未签名预览版；不要求本地 RTX。',
      ),
      requirements: t(
        'Free to download without an account. Running tasks needs internet, an email + password account and credits (1 credit per image).',
        '下载安装包无需账号；运行任务需联网、邮箱+密码账号与可用积分（每张图 1 积分）。',
      ),
      actionHref: '#install-steps',
      actionLabel: t('Install steps & checksums ↓', '安装步骤与校验 ↓'),
    },
    {
      name: t('Game-character style conversion (Core online workflow)', '游戏人物风格转换（核心在线工作流）'),
      what: t(
        'Our core DLSS 5-style neural-render redraw for game frames and characters in the browser — no installer and no Android APK.',
        '本站核心的 DLSS 5 风格转换与神经渲染重绘（围绕游戏画面与人物），在浏览器直接运行，无需安装，也不是安卓 APK。',
      ),
      requirements: t(
        'Try the supplied character example with no sign-in. Uploading your own image uses a signed-in account and credits.',
        '内置人物示例可免登录试用；上传自己的图片需登录账号并使用积分。',
      ),
      actionHref: '/dashboard?tool=game-character-style&sample=characterStyle',
      actionLabel: t('Open online style converter →', '打开在线风格转换 →'),
    },
    {
      name: t('DLSS5 Studio (Local Windows RTX beta)', 'DLSS5 Studio（本地 Windows RTX 内测）'),
      what: t(
        'Separate local desktop GUI for batch image and video work on a Windows RTX PC. No public installer is posted here.',
        '另一套面向 Windows RTX 本地批处理图片与视频的桌面界面；本页不提供公开安装包。',
      ),
      requirements: t(
        'Sign in and submit the request form below; invitations are reviewed manually and sent by email. Requires Windows 10/11 and an RTX GPU.',
        '需登录后在下方申请，人工核对后按批回信；需要 Windows 10/11 与 NVIDIA RTX 显卡。',
      ),
      actionHref: '#request',
      actionLabel: t('Go to beta request ↓', '前往内测申请 ↓'),
    },
    {
      name: t('NVIDIA DLSS 5 (In-game neural rendering)', 'NVIDIA DLSS 5（游戏内神经渲染）'),
      what: t(
        'NVIDIA’s own game technology (e.g. NBA 2K27 on GeForce RTX 50 Series). Not a standalone .exe or universal DLL from this site.',
        'NVIDIA 自家的游戏技术（例如 GeForce RTX 50 系列上的 NBA 2K27），不是本站提供的独立安装程序或通用 DLL。',
      ),
      requirements: t(
        'Obtained through supported games and NVIDIA Game Ready Drivers via the NVIDIA App or nvidia.com.',
        '需通过支持的游戏补丁以及 NVIDIA App / NVIDIA 官网驱动获取。',
      ),
      actionHref: '#download-intent-heading',
      actionLabel: t('Read NVIDIA driver path ↓', '查看 NVIDIA 驱动途径 ↓'),
    },
  ];

  const windowsSteps = chinese
    ? [
        `下载 Windows x64 安装包（${WINDOWS_RELEASE.fileName}，${WINDOWS_RELEASE.bytes.toLocaleString('en-US')} 字节，v${WINDOWS_RELEASE.version}）。下载文件不需要注册或登录本站账号。`,
        '先在 PowerShell 运行下方 Release 卡片里的 Get-FileHash 命令，逐字核对完整 SHA-256；如果哈希不一致，请停止安装。',
        '在 Windows x64 系统运行安装程序（不支持 ARM 与 Windows 7/8）。因为 v0.1.1 是未签名预览版，Windows SmartScreen 可能会提示未知发布者；仅在 SHA-256 完全匹配发布记录时再继续。',
        '打开程序后，使用本站「邮箱 + 密码」账号登录。仅用 Google 快捷登录注册过的账号没有密码，需先在网站设置密码后才能在客户端登录。',
        '拖入单张图片或文件夹（JPEG/PNG/WebP），先在列表确认输出尺寸（长边上限 1536 px）和待处理数量，再开始任务；完成后可直接打开前后对比。',
      ]
    : [
        `Download the Windows x64 installer (${WINDOWS_RELEASE.fileName}, ${WINDOWS_RELEASE.bytes.toLocaleString('en-US')} bytes, v${WINDOWS_RELEASE.version}). No site account is needed to download the file.`,
        'Verify the full SHA-256 checksum in PowerShell using the Get-FileHash command in the release card below. If the hash differs, stop and do not run the installer.',
        'Run the installer on Windows x64 (ARM and Windows 7/8 are not supported). Because v0.1.1 is an unsigned preview, Windows SmartScreen may warn about an unknown publisher; continue only after verifying the full SHA-256 against the release record.',
        'Sign in inside the app with an email + password account from dlss5nvidia.com. A Google-only account has no password until you create or set one on the website.',
        'Drop images or a folder (JPEG, PNG or WebP), check the planned output dimensions (capped at 1536 px on the long edge) before starting, and open side-by-side Compare when finished.',
      ];

  const macSteps = chinese
    ? [
        `下载 macOS Intel 镜像（${DESKTOP_RELEASE.fileName}，${DESKTOP_RELEASE.bytes.toLocaleString('en-US')} 字节，v${DESKTOP_RELEASE.version}），并用下方 shasum -a 256 命令核对完整 SHA-256。`,
        '双击挂载 .dmg，将 DLSS5 Enhance.app 拖入「应用程序」。该构建仅面向 macOS Intel（x64），不含原生 Apple Silicon 构建。',
        '首次启动：因 v0.1.0 未签名，请右键应用选择「打开」，或在「系统设置 → 隐私与安全性」中允许打开。',
        '使用本站「邮箱 + 密码」账号登录，选定目录或图片开始云端批处理，结果默认保存在原图旁（<原名>-enhanced.<扩展名>）。',
      ]
    : [
        `Download the macOS Intel image (${DESKTOP_RELEASE.fileName}, ${DESKTOP_RELEASE.bytes.toLocaleString('en-US')} bytes, v${DESKTOP_RELEASE.version}) and verify the full SHA-256 in Terminal with the shasum -a 256 command below.`,
        'Mount the .dmg and drag DLSS5 Enhance.app to Applications. This build targets macOS Intel (x64) and contains no native Apple Silicon build.',
        'First launch: because v0.1.0 is unsigned, right-click the app and choose Open, or allow it under System Settings → Privacy & Security.',
        'Sign in with an email + password account from dlss5nvidia.com, choose a folder or files to process, and review each output written beside its source (<name>-enhanced.<ext>).',
      ];

  return (
    <section
      data-download-client-entry
      className="mb-16 rounded-xl border border-primary/30 bg-primary/[0.05] p-6 text-zinc-300"
      aria-labelledby="client-entry-heading"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema).replace(/</g, '\\u003c') }}
      />
      <h2 id="client-entry-heading" className="text-2xl font-bold text-white">
        {t('One of the downloads here is ours', '能下载的东西里，有一个是我们自己做的')}
      </h2>
      <p className="mt-4 leading-relaxed">
        {t(
          'DLSS5 Enhance is our own desktop window: drop a folder of images on it, run the batch through the same account and the same model, watch each row, and open the before/after compare when it finishes. It is not NVIDIA DLSS 5, installs and replaces no NVIDIA file, and is neither an APK nor a game runtime.',
          'DLSS5 Enhance 是我们的桌面窗口：把一批图片丢进去，用同一个账号、同一个模型跑完，逐行看状态，跑完弹出前后对比。它不是 NVIDIA 的 DLSS 5，不安装也不替换任何 NVIDIA 文件，不是 APK，也不是游戏运行时。',
        )}
      </p>
      <p data-character-style-status className="mt-4 leading-relaxed">
        {t(
          'Windows v0.1.1 currently provides batch cloud image enhancement (an entry-point utility alongside our core DLSS 5 style-conversion workflow). Game-character style conversion for Windows is planned and has not shipped; try it online today. The planned flow is to choose a character image and one of five styles, confirm the credit cost, generate, compare and save.',
          '当前 Windows v0.1.1 提供批量云端图片增强（属于核心 DLSS 5 风格转换主线之外的附带工具入口）。Windows 游戏人物风格转换正在规划，尚未发布；现在可以在线体验。计划流程是选人物图、选五种风格之一、确认额度、生成、对比并保存。',
        )}{' '}
        <a className="text-primary underline" href="/dashboard?tool=game-character-style&sample=characterStyle">
          {t('Try character styling online', '在线试用人物风格转换')}
        </a>
        {' · '}
        <a className="text-primary underline" href={CHARACTER_STYLE_SPEC_URL}>
          {t('Windows development specification', 'Windows 开发需求')}
        </a>
        {' · '}
        <a className="text-primary underline" href={CHARACTER_STYLE_CATALOG_PATH}>
          {t('Style and API catalog (JSON)', '风格与接口清单（JSON）')}
        </a>
      </p>

      {/* ── Clear comparison of the 4 paths vs NVIDIA official DLSS 5 ── */}
      <div className="mt-6 rounded-xl border border-outline-variant/25 bg-black/20 p-4 sm:p-5">
        <h3 className="text-lg font-bold text-white">
          {t('Which package or workflow matches what you want to download?', '先对号入座：你要下的是哪一种？')}
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-outline-variant/30 text-zinc-400">
                <th scope="col" className="py-2.5 pr-4 font-semibold text-white">{t('Option', '选项')}</th>
                <th scope="col" className="py-2.5 pr-4 font-semibold text-white">{t('What you get', '实际内容')}</th>
                <th scope="col" className="py-2.5 pr-4 font-semibold text-white">{t('Account & hardware', '账号与硬件要求')}</th>
                <th scope="col" className="py-2.5 font-semibold text-white">{t('Next step', '入口')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/15">
              {optionRows.map((row) => (
                <tr key={row.name}>
                  <th scope="row" className="py-3.5 pr-4 align-top font-semibold text-white">{row.name}</th>
                  <td className="py-3.5 pr-4 align-top leading-relaxed text-zinc-300">{row.what}</td>
                  <td className="py-3.5 pr-4 align-top leading-relaxed text-zinc-300">{row.requirements}</td>
                  <td className="py-3.5 align-top whitespace-nowrap">
                    <a className="text-primary underline underline-offset-4 hover:text-white" href={row.actionHref}>
                      {row.actionLabel}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Direct links ── */}
      <p className="mt-6 leading-relaxed">
        {t(
          'Unsigned previews are available for Windows x64 (v0.1.1) and macOS Intel (v0.1.0). This cloud client needs no local RTX or WSL and is separate from the local RTX Studio beta below. macOS may require approval under System Settings → Privacy & Security on first launch.',
          '提供 Windows x64 v0.1.1 和 macOS Intel v0.1.0 未签名预览版。客户端不要求本地 RTX 或 WSL，与下方的本地 RTX Studio 内测分开。macOS 首次打开可能需要在「系统设置 → 隐私与安全性」中允许。',
        )}
      </p>
      <ul className="mt-4 space-y-2">
        <li>
          <a className="text-primary underline" href={WINDOWS_RELEASE.url}>
            {t('Download Windows x64 v0.1.1 (.exe, unsigned)', '下载 Windows x64 v0.1.1（.exe，未签名）')}
          </a>
          {t(
            ` — ${WINDOWS_RELEASE.bytes.toLocaleString('en-US')} bytes · published ${WINDOWS_RELEASE.publishedAt}.`,
            ` —— 文件大小 ${WINDOWS_RELEASE.bytes.toLocaleString('en-US')} 字节 · 发布于 ${WINDOWS_RELEASE.publishedAt}。`,
          )}
        </li>
        <li>
          <a className="text-primary underline" href={RELEASE}>
            {t('Download DLSS5 Enhance 0.1.0 (.dmg, unsigned)', '下载 DLSS5 Enhance 0.1.0（.dmg，未签名）')}
          </a>
          {t(
            ` — ${DESKTOP_RELEASE.bytes.toLocaleString('en-US')} bytes · published ${DESKTOP_RELEASE.publishedAt}.`,
            ` —— 文件大小 ${DESKTOP_RELEASE.bytes.toLocaleString('en-US')} 字节 · 发布于 ${DESKTOP_RELEASE.publishedAt}。`,
          )}
        </li>
        <li>
          <a className="text-primary underline" href={REPO}>
            {t('Source, CLI and release notes (MIT)', '源码、CLI 与发行说明（MIT）')}
          </a>
          {t(
            ' — includes the zero-dependency Node.js 18+ CLI (`dlss5-enhance`) that shares the same account and credits.',
            ' —— 含零依赖 Node.js 18+ 命令行工具（`dlss5-enhance`），与桌面版共用账号与积分。',
          )}
        </li>
        <li>
          <a className="text-primary underline" href={`${chinese ? '/zh' : ''}/visual-enhancer`}>
            {t('No install needed: try the free browser example first', '不想装东西：先用浏览器里的免费示例')}
          </a>
        </li>
        <li>
          <a className="text-primary underline" href="https://github.com/wangsheng1991/dlss5-visual-enhancer">
            {t('See a real pair first: run the documented example locally', '先看一组真产物：在本地跑一遍公开示例')}
          </a>
          {t(
            ' — no sign-in, no credits, with both SHA-256 hashes and a compare page.',
            ' —— 不登录、不花额度，附两个 SHA-256 和一个对比页。',
          )}
        </li>
      </ul>

      {/* ── Step-by-step installation guide ── */}
      <section
        id="install-steps"
        data-download-install-steps
        className="mt-8 scroll-mt-28 rounded-xl border border-outline-variant/25 bg-black/20 p-4 sm:p-6"
        aria-labelledby="install-steps-heading"
      >
        <h3 id="install-steps-heading" className="text-xl font-bold text-white">
          {t('How to install and run DLSS5 Enhance (Windows & macOS)', '如何安装并运行 DLSS5 Enhance（Windows 与 macOS）')}
        </h3>
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div>
            <h4 className="text-base font-semibold text-white">
              {t('Windows x64 (v0.1.1 .exe)', 'Windows x64（v0.1.1 .exe）')}
            </h4>
            <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-zinc-300">
              {windowsSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div>
            <h4 className="text-base font-semibold text-white">
              {t('macOS Intel (v0.1.0 .dmg)', 'macOS Intel（v0.1.0 .dmg）')}
            </h4>
            <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-zinc-300">
              {macSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        {/* ── Verified account, credit & file-limit specs ── */}
        <div className="mt-6 rounded-lg border border-outline-variant/20 bg-surface-low/60 p-4">
          <h4 className="text-base font-semibold text-white">
            {t('Account, credits and file limits (before you run a batch)', '账号、积分与文件限制（批量运行前先核对）')}
          </h4>
          <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-white">{t('Account type', '账号要求')}</dt>
              <dd className="mt-1 leading-relaxed text-zinc-300">
                {t(
                  'Email + password account on dlss5nvidia.com. Downloading the installer requires no account; Google-only accounts need a password set on the site before signing in to the desktop app or CLI.',
                  '需使用 dlss5nvidia.com 的邮箱 + 密码账号。下载安装包免账号；仅通过 Google 登录注册的账号需先在网站设置密码，才能在桌面版或 CLI 登录。',
                )}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-white">{t('Credit rules & published plans', '积分规则与公开套餐')}</dt>
              <dd className="mt-1 leading-relaxed text-zinc-300">
                {t(
                  `1 credit per image task; already-generated outputs are skipped on re-run without paying twice. Published site plans: Free (${PLANS.free.monthlyCredits} credits/mo, ${PLANS.free.dailyGenerationLimit}/day), Pro (${PLANS.pro.monthlyCredits}/mo, $${PLANS.pro.priceUsd}/mo), Team (${PLANS.team.monthlyCredits}/mo, $${PLANS.team.priceUsd}/mo). `,
                  `每处理 1 张图片消耗 1 积分；已生成的结果重跑时默认跳过、不重复扣费。站点公开方案：免费档（每月 ${PLANS.free.monthlyCredits} 积分、每日上限 ${PLANS.free.dailyGenerationLimit} 次）、Pro（每月 ${PLANS.pro.monthlyCredits} 积分、$${PLANS.pro.priceUsd}/月）、Team（每月 ${PLANS.team.monthlyCredits} 积分、$${PLANS.team.priceUsd}/月）。`,
                )}
                <a className="text-primary underline" href="/pricing">
                  {t('See pricing', '查看定价页')}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-white">{t('Input & output limits', '输入与输出限制')}</dt>
              <dd className="mt-1 leading-relaxed text-zinc-300">
                {t(
                  'Accepted formats: JPEG, PNG and WebP (others are refused, not silently converted). Max 10 MiB and 16 MP per input file; output long edge is capped at 1536 px.',
                  '支持格式：JPEG、PNG、WebP（其他格式直接拒绝，不静默转码）。单文件上限 10 MiB、1600 万像素（16 MP）；输出长边上限 1536 px。',
                )}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-white">{t('Processing location & privacy', '处理位置与隐私说明')}</dt>
              <dd className="mt-1 leading-relaxed text-zinc-300">
                {t(
                  'DLSS5 Enhance uploads images through a signed URL to the same cloud pipeline as the website; it is not offline local GPU inference. For offline local RTX work, apply for the separate Studio beta below.',
                  'DLSS5 Enhance 会通过签名上传地址将图片发往与网页版相同的云端管线，不是本机离线显卡推理。如需本机 RTX 离线处理，请在下方申请独立的 Studio 内测。',
                )}
              </dd>
            </div>
          </dl>
        </div>

        {/* ── Real browser workflow recording (core style conversion) ── */}
        <figure className="mt-6 rounded-lg border border-outline-variant/20 bg-surface-low/60 p-4">
          <p className="text-sm font-semibold text-white">
            {t(
              'Real workflow recording: online game-character style conversion (no install)',
              '实录视频：在线游戏人物风格转换流程（无需安装）',
            )}
          </p>
          <video
            className="mt-3 w-full max-w-2xl rounded-lg bg-black"
            controls
            muted
            playsInline
            preload="metadata"
            poster="/videos/game-character-style-example-19s-1280x900-475f-first-frame.jpg"
          >
            <source src="/videos/game-character-style-example-19s-1280x900-475f.mp4" type="video/mp4" />
          </video>
          <figcaption className="mt-2.5 text-xs leading-relaxed text-zinc-400">
            {t(
              'Original-speed 19-second Chrome recording (1280×900, recorded 2026-10-23 on stored site example assets) of the core game-character style workflow. This shows the browser workflow before you install anything — it is not a Windows installer capture and not a speed benchmark.',
              '原速 19 秒 Chrome 浏览器实录（1280×900，2026-10-23 基于站内示例录制），展示核心游戏人物风格转换流程。供安装前核对实际体验——并非 Windows 安装包运行录屏，也不是速度基准测试。',
            )}
          </figcaption>
        </figure>
      </section>

      <DownloadReleaseFacts chinese={chinese} />

      <p className="mt-4 leading-relaxed">
        {t(
          'It needs a signed-in account and spends credits per task (one credit per task); the window shows the balance. On one run on our own machine: 1440×778 in → 1536×832 WebP out, 207,666 bytes, 14 seconds, credits 10 → 9. That is a single recorded run, not a benchmark, and not a prediction for your machine or your images.',
          '要登录，按任务计额度（一次任务 1 额度），额度显示在窗口里。我们自己在本机记录过一次：输入 1440×778 → 输出 1536×832 WebP，207,666 字节，用时 14 秒，额度 10 → 9。这是一次实测记录，不是性能基准，也不代表你的机器和你手上的图。',
        )}
      </p>
      <p className="mt-4 text-sm">{t('Checked 2026-12-12.', '核对日期：2026-12-12。')}</p>
    </section>
  );
}
