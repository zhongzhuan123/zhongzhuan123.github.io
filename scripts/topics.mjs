// Each topic owns its matching rule, comparison material and decision guide.
const text = (provider) => (m) => m.provider === provider && m.type === 'text';
const media = (type) => (m) => m.type === type;
const client = (name) => (s) => s.mentions.includes(name);
export const coreTopics = ['gpt', 'claude', 'gemini', 'deepseek', 'codex', 'claude-code'];
export const topics = [
  {
    id: 'gpt',
    name: 'GPT',
    logo: 'openai',
    match: text('openai'),
    title: 'GPT 中转站推荐｜ChatGPT 中转站与 GPT API 价格对比',
    intro:
      '想找 ChatGPT 中转站接入聊天客户端？这里比较的是 GPT API 中转站的模型渠道和调用费用，不提供 ChatGPT 网页会员或账号。',
    question: '已有 ChatGPT 会员，怎么接入 GPT API 中转站？',
    answer:
      'ChatGPT 会员费不能抵扣中转站的 API 账单。先确认客户端使用 Responses 还是 Chat Completions，再向服务商核对接口地址、模型 ID 和密钥的适用范围。用两轮对话测试流式回复，检查第二轮账单是否计入历史消息。写代码可查看 Codex 专题，生成图片则单独比较 GPT Image 报价。',
    related: ['codex', 'gpt-image', 'claude', 'gemini'],
  },
  {
    id: 'claude',
    name: 'Claude',
    logo: 'anthropic',
    match: text('anthropic'),
    title: 'Claude 中转站推荐｜Opus、Sonnet API 渠道与价格对比',
    intro:
      '选择 Claude API 中转站，先核对 Opus 或 Sonnet 的具体版本和 Messages 接口支持。反复处理长文档时，还要比较缓存读写费用。',
    question: '长文档反复提问，哪条 Claude 渠道更省钱？',
    answer:
      '选同一版本的模型，用一份脱敏文档连续问两个问题，保持文档前缀不变。比较两次请求合计的普通输入、缓存写入、缓存读取和输出费用。若第二次仍按全文收费，就按未命中缓存做预算。上表只列基础单价，使用 Claude Code 时还需确认工具调用支持。',
    related: ['claude-code', 'coding', 'gpt', 'kimi'],
  },
  {
    id: 'gemini',
    name: 'Gemini',
    logo: 'gemini',
    match: text('google'),
    title: 'Gemini 中转站推荐｜Google Gemini API 渠道与价格对比',
    intro:
      '这里按型号比较 Gemini API 中转站的文本渠道。先确认客户端走 Google 原生接口还是兼容接口；要上传图片或文档，还需核对文件格式、大小限制和计费方式。',
    question: '能在客户端聊天，为什么上传文件却失败？',
    answer:
      '文本请求不涉及文件上传。先确认客户端发送的是文件地址、内嵌内容还是上传后的引用，再检查渠道是否支持该方式。对长文档可分两次测试不同长度，比较是否跨入另一价格档。需要输出图片时改查 Nano Banana。',
    related: ['nano-banana', 'image', 'video', 'gpt'],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    logo: 'deepseek',
    match: text('deepseek'),
    title: 'DeepSeek 中转站推荐｜API 价格、响应延迟与历史在线率对比',
    intro:
      '选择 DeepSeek API 中转站做批量推理，先按历史在线率和延迟筛选，再用相同的推理设置比较完整回答的耗时和费用。',
    question: '为什么界面上的回答不长，输出账单却很高？',
    answer:
      '核对返回的用量明细，确认推理部分是否计入输出，再检查客户端是否因超时重复发起请求。对批量任务，可以用一组固定难度的样本，将费用总和除以达到验收标准的答案数。',
    related: ['glm', 'kimi', 'qwen', 'coding'],
  },
  {
    id: 'codex',
    name: 'Codex',
    logo: 'openai',
    match: text('openai'),
    site: client('Codex'),
    title: 'Codex 中转站推荐｜Codex CLI 接入与 GPT API 费用',
    intro:
      '本站只列出简介提及 Codex 且有 GPT 文本渠道记录的站点。接入 Codex CLI 前，请核对认证方式、Responses 接口和工具调用。',
    question: '怎样判断 Codex 能不能完成多步任务？',
    answer:
      '在一个不含凭据的示例项目里，要求它读取文件、修改一行并运行测试。核对流式事件能否结束、工具结果能否回传，以及第二轮是否能继续。上方预算按关联 GPT 模型的输入输出量计算，不是 Codex 订阅月费。',
    related: ['gpt', 'coding', 'claude-code', 'stable'],
  },
  {
    id: 'claude-code',
    name: 'Claude Code',
    logo: 'anthropic',
    match: text('anthropic'),
    site: client('Claude Code'),
    title: 'Claude Code 中转站推荐｜编程 API 接入、缓存与费用对比',
    intro:
      '筛选简介提及 Claude Code、同时有 Anthropic 文本渠道记录的站点。代码库越大，越需要核实长会话、工具调用和缓存费用。',
    question: '第一次请求成功后，还需要验证什么？',
    answer:
      '让客户端在同一个小项目中连续完成检索、修改和检查三个步骤，记录每次工具返回后的请求耗时。再用相同上下文发起第二次修改，比较缓存读写量。基础模型检测通过并不意味着客户端的所有工具事件都能透传。',
    related: ['claude', 'coding', 'codex', 'invoice'],
  },
  {
    id: 'grok',
    name: 'Grok',
    logo: 'grok',
    match: text('xai'),
    title: 'Grok 中转站与 xAI 文本 API 价格查询',
    intro:
      '对比 Grok 文本接口时，先把普通问答和带检索的回答分开。两者可能使用不同的工具和计费项，不能只比较输出单价。',
    question: '接入 Grok 文本模型就等于能联网吗？',
    answer:
      '模型出现在列表里不代表渠道开放搜索工具。可以选一条已有可靠出处的近期信息，检查是否返回实际工具记录和可核对的来源，再确认搜索费用是否另计。Grok Imagine 的图片和视频报价分别归入创作专题。',
    related: ['image', 'video', 'gemini', 'gpt'],
  },
  {
    id: 'kimi',
    name: 'Kimi',
    logo: 'kimi',
    match: text('moonshot'),
    title: 'Kimi 中转站查询：长文档处理与 API 渠道对比',
    intro:
      '用 Kimi 做资料提取时，先按文档实际长度检查渠道上限。比较同一份材料的读取成本、回答完整性和长请求超时情况。',
    question: '如何确认一本长文档没有被截断？',
    answer:
      '用测试文本在开头、中段和末尾放入不同的编号，要求逐项引用对应段落。对照实际输入用量和原文长度；如果末尾始终无法找回，先检查客户端裁剪和渠道上下文限制，再考虑改用分段提取。',
    related: ['deepseek', 'claude', 'glm', 'qwen'],
  },
  {
    id: 'glm',
    name: 'GLM',
    logo: 'zhipu',
    match: text('zhipu'),
    title: 'GLM 中转站推荐：智谱模型版本、速度和费用',
    intro:
      '做分类、摘要或信息抽取时，把轻量版和标准版放在同一批样本上比较。关注结构化结果的可用率，而不只看一次调用的价格。',
    question: '批量抽取选择哪个 GLM 版本更省钱？',
    answer:
      '先固定输出字段和空值规则，检查每条返回内容能否解析、关键字段是否缺失。把修复格式和重试的消耗加回总费用。对简单分类与复杂推理分别测算，避免为所有任务使用同一个档位。',
    related: ['deepseek', 'qwen', 'kimi', 'coding'],
  },
  {
    id: 'qwen',
    name: 'Qwen',
    logo: 'qwen',
    site: (s) => s.families.includes('Qwen'),
    title: 'Qwen 中转站目录：通义千问渠道查询与选型',
    intro:
      '这里列出目录中带阿里云厂商标签的候选站。厂商标签不能确定可用的通义千问版本；请先向站点核实模型 ID、部署区域和计费档位。',
    question: '如何区分同名 Qwen 渠道的能力？',
    answer:
      '先明确任务需要文本、视觉还是向量接口。向量检索还要检查维数和归一化方式；迁移已有索引时，用少量已知问答核对召回结果，不要把不同向量模型的输出直接混用。本站不拿其他厂商报价推算 Qwen 费用。',
    related: ['glm', 'deepseek', 'kimi', 'invoice'],
  },
  {
    id: 'minimax',
    name: 'MiniMax',
    logo: 'minimax',
    match: (m) => m.provider === 'minimax',
    title: 'MiniMax 中转站：视频生成渠道与计费规格',
    intro:
      '查询 MiniMax 渠道时，请按型号和清晰度分别比较。视频任务可能按次、按秒或按用量结算，不能把它们排成同一张低价榜。',
    question: '同样是五秒视频，为什么费用会不同？',
    answer:
      '核实渠道标注的基础分辨率、可选画质、是否使用参考素材，以及失败重试是否扣款。只有实际规格一致且按秒结算时，才能用单价乘以五；按次报价则要先确认包含的时长。',
    related: ['video', 'seedance', 'image', 'refund'],
  },
  {
    id: 'seedance',
    name: 'Seedance',
    logo: 'doubao',
    match: (m) => m.type === 'video' && /seedance/i.test(m.name),
    title: 'Seedance 中转站报价：按秒、按次和分辨率查渠道',
    intro:
      '为 Seedance 选视频渠道时，先写下时长、画幅、分辨率和参考视频长度。核实是否包含音频生成，再比较相同规格的费用。',
    question: '十秒成片能按每秒单价直接估算吗？',
    answer:
      '如果只按生成时长收费，十秒的基础费用就是对应画质秒价乘以十。若还计入参考视频或有最低计费时长，需要分别加回。按次或按 token 计费的行不能套用这个公式；试单后再安排批量任务。',
    related: ['video', 'minimax', 'gpt-image', 'nano-banana'],
  },
  {
    id: 'gpt-image',
    name: 'GPT Image',
    logo: 'openai',
    match: (m) => m.provider === 'openai' && media('image')(m),
    title: 'GPT Image 中转站价格：图片生成与编辑费用',
    intro:
      '先区分纯文字生图和上传原图编辑。编辑任务可能同时产生输入图与输出图成本，按次报价也可能只适用于指定尺寸。',
    question: '怎么估算一百张可交付图片的费用？',
    answer:
      '选一组常用尺寸和画质做小批量试单，记录总扣费和最终选用的图片数。用总扣费除以选用数，再乘以一百。这样能把返工、失败重试和多图返回的影响算进去，比直接拿最低单价乘一百更接近项目预算。',
    related: ['image', 'gpt', 'nano-banana', 'video'],
  },
  {
    id: 'nano-banana',
    name: 'Nano Banana',
    logo: 'gemini',
    match: (m) => media('image')(m) && /nano\s*banana/i.test(m.name),
    title: 'Nano Banana 中转站：生图版本、单次报价和渠道',
    intro:
      '对照 Nano Banana 的不同版本、预览版和输出规格。做商品图时尤其要核实参考图数量、多轮编辑和高分辨率输出是否另收费。',
    question: '为什么同一个系列会列出多组图片报价？',
    answer:
      '不同版本的接口名称和默认输出尺寸可能相近。选定目标型号后，用同一张授权素材做换背景与局部修改，比较主体细节、文字保留和每次扣费。没有标明分辨率的报价，不当作高分辨率成图价格。',
    related: ['image', 'gemini', 'gpt-image', 'seedance'],
  },
  {
    id: 'coding',
    name: 'AI 编程',
    scene: true,
    site: (s) => s.mentions.length > 0,
    title: 'AI 编程中转站导航：Codex 和 Claude Code 怎么选',
    intro:
      '按站点简介中提到的编程客户端分组。需要跨工具切换时，先查看同时提到两者的站点，再分别核对接口和账户额度。',
    question: '代码补全和仓库级任务应使用同一条线路吗？',
    answer:
      '补全时关注短请求的等待时间；批量改动时，更重要的是多轮工具调用能否完成和长上下文的成本。先用一个小项目跑一次完整修改，记录轮次、总扣费和超时重试，之后再决定是否共用一条线路。',
    related: ['codex', 'claude-code', 'stable', 'invoice'],
  },
  {
    id: 'image',
    name: 'AI 生图',
    scene: true,
    match: media('image'),
    title: 'AI 生图中转站推荐：图片模型与绘图 API 比价',
    intro:
      '按出图方式选渠道：文生图先看单张尺寸，图像编辑还要看原图计费。下方按具体图片型号、计价单位和已知规格分组。',
    question: '按次出图和按 token 出图怎样比较？',
    answer:
      '固定提示词、输入素材和输出大小，分别生成相同数量的候选图。按次组记录每个任务实际返回的张数，按用量组记录输入和输出账单。最后用相同质量标准挑图，比较每张合格成图的平均费用。',
    related: ['gpt-image', 'nano-banana', 'gemini', 'video'],
  },
  {
    id: 'video',
    name: 'AI 视频',
    scene: true,
    match: media('video'),
    title: 'AI 视频中转站导航：视频模型按秒和按次报价',
    intro:
      '比较视频生成渠道时，先找目标模型，再核对画质、成片时长和任务完成条件。提交成功只是进入队列，不能替代成片验证。',
    question: '排队很久时，是否应该重新提交任务？',
    answer:
      '先保存任务编号，查询最终状态和扣费记录。重复提交可能产生两笔费用。比较供应商时分开记录排队、生成和下载用时，核对结果链接有效期；站点普通 API 的响应延迟不能代表视频交付速度。',
    related: ['seedance', 'minimax', 'image', 'refund'],
  },
  {
    id: 'stable',
    name: '高可用',
    scene: true,
    site: (s) => s.uptime >= 99,
    title: '稳定的 API 中转站有哪些？历史在线率与延迟对比',
    intro:
      '仅列出有站点级检测数据、历史在线率不低于 99% 的中转站。对照响应延迟与目标型号的检测记录，挑选主线路和备用线路。',
    question: '在线率显示 100%，还需要备用站吗？',
    answer:
      '历史样本无法保证未来可用，也不能代表每个型号。备用线路应单独测试相同的上下文长度与工具能力。若业务不能中断，还要确认两条线路是否依赖同一个上游，并定期进行小流量切换。',
    related: ['coding', 'gpt', 'claude', 'refund'],
  },
  {
    id: 'invoice',
    name: '可开发票',
    scene: true,
    site: (s) => s.invoice === true,
    title: '可开发票的 API 中转站名单与对公支付方式',
    intro:
      '只收录开票字段明确为支持的站点，分别展示对公转账、支付渠道与退款标记。企业付款前应确认合同主体、发票类型和最低开票金额。',
    question: '开票和对公付款是同一件事吗？',
    answer:
      '不是。开票字段表示站点声明能提供发票，不保证接受公司账户转账。采购前请核实收款方与开票方是否一致、是否按实际消耗开票，以及预充值跨月时如何结算。先用小额订单走完一次报销流程。',
    related: ['refund', 'stable', 'coding', 'qwen'],
  },
  {
    id: 'refund',
    name: '支持退款的 API',
    scene: true,
    site: (s) => s.refund === true,
    title: '支持退款的 API 中转站：余额退回与支付政策核对',
    intro:
      '目录按明确的退款支持标记筛选。未使用本金、赠送额度和已消耗费用通常需要分开核对；支持退款不等于无条件原路退回。',
    question: '充值前应该保留哪些退款依据？',
    answer:
      '核对申请期限、最低退款额、手续费和到账方式，保存订单编号与付款时的条款。若购买的是限时套餐，还需确认开通后是否仍可退。付款渠道不明确时，不要默认可以原路退回。',
    related: ['invoice', 'stable', 'video', 'coding'],
  },
];
