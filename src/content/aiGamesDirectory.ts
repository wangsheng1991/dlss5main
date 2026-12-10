export const AI_GAMES_REVIEWED = '2026-12-10';
export const AI_GAMES = [
  {
    "id": "project-genie",
    "group": "world",
    "name": "Project Genie · Genie 4",
    "href": "https://labs.google/projectgenie",
    "source": "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/",
    "status": {
      "en": "Eligible subscription / waitlist",
      "zh": "符合条件的订阅用户 / 候补"
    },
    "body": {
      "en": "Create an explorable world, then steer it and change the scene with prompts. Google’s November update also adds a community gallery.",
      "zh": "生成可探索的世界，进入后操控视角并用提示词改变场景；Google 的十一月更新还加入了社区作品库。"
    },
    "limit": {
      "en": "Google says access is rolling out to eligible AI Ultra subscribers; AI Pro members can join a waitlist. This is an experimental world model, not a finished game or a DLSS installer.",
      "zh": "Google 表示正向符合条件的 AI Ultra 用户开放，AI Pro 用户可加入候补。它是实验性世界模型，不是完整成品游戏，也不是 DLSS 安装器。"
    }
  },
  {
    "id": "oasis",
    "group": "world",
    "name": "Oasis · Decart / Etched",
    "href": "https://oasis.decart.ai/welcome",
    "source": "https://oasis-model.github.io/",
    "status": {
      "en": "Demo link + code / weights",
      "zh": "演示入口 + 代码 / 权重"
    },
    "body": {
      "en": "A keyboard-controlled, block-world research demo that predicts the next images in response to player actions.",
      "zh": "通过键盘控制的方块世界研究演示：模型根据玩家动作预测后续画面。"
    },
    "limit": {
      "en": "The project links to a hosted demo and local code/weights. That does not guarantee an available cloud session; scene drift and inconsistent game logic remain important limits.",
      "zh": "项目提供托管演示入口及本地代码、权重；不代表云端会话随时可用。场景漂移与游戏逻辑不稳定仍需留意。"
    }
  },
  {
    "id": "waypoint",
    "group": "world",
    "name": "Overworld · Waypoint 2",
    "href": "https://over.world/waypoint-2.0",
    "source": "https://over.world/",
    "status": {
      "en": "Beta invitations in waves",
      "zh": "分批邀请 beta"
    },
    "body": {
      "en": "Overworld describes explorable worlds seeded by text or images, with local-PC and streaming paths.",
      "zh": "Overworld 介绍了文字或图片作为起点的可探索世界，提供本地 PC 与串流两种方向。"
    },
    "limit": {
      "en": "The current site invites builders in waves. Join the beta rather than assuming immediate access; consult the provider for local hardware requirements.",
      "zh": "当前网站写明分批邀请创作者。应先申请 beta，不应当作立即开放；本地硬件要求以项目说明为准。"
    }
  },
  {
    "id": "odyssey",
    "group": "world",
    "name": "Odyssey-3",
    "href": "https://experience.odyssey.systems/",
    "source": "https://odyssey.systems/",
    "status": {
      "en": "Provider experience entry",
      "zh": "项目体验入口"
    },
    "body": {
      "en": "The current Odyssey site links to an Odyssey-3 experience and developer access for interactive world simulation.",
      "zh": "Odyssey 当前网站提供 Odyssey-3 体验与开发者访问入口，方向是可交互的世界模拟。"
    },
    "limit": {
      "en": "The experience is hosted by Odyssey. Account, capacity and device restrictions must be checked there; a world simulation is not automatically a game with objectives or reliable rules.",
      "zh": "体验由 Odyssey 托管；账号、容量与设备限制需在其站内核实。世界模拟不自动等于具备目标与可靠规则的完整游戏。"
    }
  },
  {
    "id": "terraformer",
    "group": "tool",
    "name": "Overworld · Terraformer",
    "href": "https://over.world/",
    "source": "https://over.world/",
    "status": {
      "en": "Announced creation tool / beta context",
      "zh": "创作工具介绍 / beta 阶段"
    },
    "body": {
      "en": "Overworld presents Terraformer as a game-creation toolset built on Waypoint 2 for authoring first-person experiences.",
      "zh": "Overworld 将 Terraformer 介绍为基于 Waypoint 2 的游戏创作工具，用于制作第一人称体验。"
    },
    "limit": {
      "en": "The homepage describes the tool alongside the Waypoint beta; it does not establish unrestricted public release of an editor. Follow the provider’s access process.",
      "zh": "首页在 Waypoint beta 介绍中提到该工具，不能据此认定编辑器已无门槛公开发布；请按项目方流程申请。"
    }
  },
  {
    "id": "atlas",
    "group": "tool",
    "name": "World Labs · Atlas",
    "href": "https://atlas.worldlabs.ai/",
    "source": "https://worldlabs.ai/",
    "status": {
      "en": "Account required / world-building tool",
      "zh": "需登录 / 世界构建工具"
    },
    "body": {
      "en": "World Labs now highlights Atlas for turning images into explorable, editable worlds and bringing scenes into creative workflows.",
      "zh": "World Labs 目前主推 Atlas：将图片转成可探索、可编辑的世界，并接入创作工作流。"
    },
    "limit": {
      "en": "This is a scene-building path. Navigating a generated scene does not prove continuous action-conditioned video generation, combat logic or a complete playable game.",
      "zh": "这是场景构建路线。能在生成场景中漫游，不代表持续按动作生成视频、具备战斗逻辑或已经是完整游戏。"
    }
  },
  {
    "id": "spark",
    "group": "tool",
    "name": "Spark · World Labs",
    "href": "https://sparkjs.dev/",
    "source": "https://sparkjs.dev/",
    "status": {
      "en": "Documentation / examples",
      "zh": "文档 / 示例"
    },
    "body": {
      "en": "A Gaussian-splat renderer for THREE.js, with examples and documentation for placing generated scenes into browser projects.",
      "zh": "面向 THREE.js 的高斯泼溅渲染器，提供示例和文档，用于把生成场景接入浏览器项目。"
    },
    "limit": {
      "en": "A rendering library, not an AI world generator. Developers still need controls, collision, game rules and their own asset-rights checks.",
      "zh": "它是渲染库，不是 AI 世界生成器；开发者仍需补控制、碰撞、游戏规则并核对素材权利。"
    }
  },
  {
    "id": "dream-cubed",
    "group": "research",
    "name": "Dream-Cubed",
    "href": "https://arxiv.org/abs/2604.22847",
    "source": "https://arxiv.org/abs/2604.22847",
    "status": {
      "en": "Research / block-world generation",
      "zh": "研究 / 方块世界生成"
    },
    "body": {
      "en": "The authors study controllable generation of Minecraft blocks and describe inpainting and outpainting workflows, with code, models and dataset release statements.",
      "zh": "作者研究 Minecraft 方块的可控生成，介绍局部补全与向外扩展，并在论文中说明代码、模型与数据集发布。"
    },
    "limit": {
      "en": "The paper is research evidence, not a one-click browser game. Generating editable blocks differs from synthesizing each visible frame as you play.",
      "zh": "论文是研究依据，不是一键即玩的网页游戏。生成可编辑方块与游玩时逐帧合成画面是不同路线。"
    }
  }
] as const;

export function aiGamesSchema(locale: 'en' | 'zh') {
  const base = `https://www.dlss5nvidia.com${locale === 'zh' ? '/zh' : ''}/games`;
  return [{ '@type': 'ItemList', '@id': `${base}#ai-games-list`, name: locale === 'zh' ? 'AI 可交互世界、游戏创作工具与研究' : 'Interactive AI worlds, game tools and research', itemListElement: AI_GAMES.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, url: item.href })) }];
}
