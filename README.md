# 中转123 · AI 中转站导航

`https://zhongzhuan123.github.io/` 的静态站。首页、专题和目录正文都在 HTML 内，不依赖 JavaScript 抓取或渲染。首页搜索、收藏和排序只在浏览器本地运行。不要手改生成的 HTML。

## 本地使用

Node.js 22 和 Python 3.10+，无第三方依赖。首次构建先设置 `EXPORT_DATA_API_KEY` 并运行 `node scripts/snapshot.mjs`。`directory.json` 是本地临时输入，不提交或发布。从仓库根目录运行：

```sh
node scripts/build.mjs            # 从当前快照离线重建根目录页面
node --test scripts/*.test.mjs
python3 -I scripts/verify.py
node scripts/build.mjs --dist     # 需要空的 dist/
python3 -I -m http.server 8080 --bind 127.0.0.1 --directory dist
```

浏览 `http://127.0.0.1:8080/`；也可直接打开 `index.html`（本地脚本会为目录链接补 index.html）。本地刷新前设置环境变量 `EXPORT_DATA_API_KEY`，再运行 `node scripts/snapshot.mjs` 从禾维读取同一批目录、模型榜单和站点详情，更新 `directory.json`。之后运行离线构建。也可直接传入同一批目录、模型榜单和站点详情三个 JSON 文件路径，无需设置环境变量。若记录数减少造成根目录残留过期分页，校验会报出多余路径；检查后再移除，不会自动删除手工文件。

## GitHub Pages

1. 仓库 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**，允许本仓库运行 Actions。
2. 发布工作流在推送 main、手动触发或每天北京时间 09:09、13:09、17:09、21:09启动。`deploy` 仅允许 main，构建任务只读仓库。不会提交或轮换排名，不会写入其他站点的验证或统计 ID。
3. 每次新 runner 在空的 `dist/` 中生成 HTML、静态资源、robots.txt 和 sitemap.xml，执行 `python3 -I scripts/verify.py --dist` 后才上传 Pages。手工复现发布构建用 `node scripts/build.mjs --dist`，目标必须为空。首次推送前，在 Settings → Secrets and variables → Actions 添加仓库密钥 `EXPORT_DATA_API_KEY`（只填密钥，不含 `Bearer ` 前缀）。只有本仓库 main 分支的同步步骤接收密钥。缺少密钥或同步失败将停止发布，不回退到仓库预览。定时任务不会回写仓库预览。
4. 首次发布后核对 `/`、`/gpt/`、`/sites/`、`/sitemap.xml`。在对应搜索站长平台验证**新域名**并提交 `https://zhongzhuan123.github.io/sitemap.xml`。内链和 sitemap 允许发现页面，不保证收录或搜索排名。

## 内容与数据

- 数据来源：[禾维 AI](https://www.hvoyai.com/)。站点档案链接带 `utm_source=zhongzhuan123` 和不同的 `utm_content`；不是支付或订单统计。
- `scripts/topics.mjs` 定义 14 个模型/工具专题、6 个场景专题。`scripts/pages.mjs` 生成站点表、报价、任务预算和分页，每页 50 站。`/sites/` 即第 1 页，后续为 `/sites/page/2/` 等。每页自指 canonical，筛选状态不生成 URL。
- 首页和每页目录都直链 GPT、Claude、Gemini、DeepSeek、Codex 和 Claude Code。目录按本页符合各专题条件的站点数补充最多两个相关入口，同数时沿用专题定义顺序。核心专题首屏和描述按站点去重统计：可比报价沿用报价表口径，通过数要求**同一条**可比渠道有模型检测通过记录，不表示客户端已验证。
- 站点简介提及不等于已验证。Codex、Claude Code 专题还要求对应厂商文本渠道；Qwen 仅列目录中的厂商标签。站点在线率不是单条线路的可用性，未提供的检测状态与失败分开。首屏标志使用本地素材，新站点没有标志时显示名称。
- 报价按型号、基础计价单位与已知规格分组，不把按次、按秒或按百万 tokens 混排。只使用公开基础价，不推断未标注的分辨率、特殊折扣和缓存成本。相同渠道的输入和输出费用一起展示。预算示例按页面标明的用量计算，不是实扣金额。
- 更新前检查三份数据的一致性、日期、字段、站点/型号关联及数量异常。快照超过 48 小时、早于本地基线或相对上一批已校验数据的条数基线下降超过 20% 会中止同步。发布前检查所有静态内部链接、资源、JSON-LD、唯一标题、目录覆盖与分页链、OG 图尺寸和 sitemap；正文用中文十字符片段做页面重叠预警。失败不触发部署，检查 Actions 日志后再手动重跑。
