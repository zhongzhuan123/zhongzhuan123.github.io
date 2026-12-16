# 中转123 · 导航与专题设计

这是独立的 AI 中转站导航，视觉参考 Together.ai，不使用其品牌或标志。首页优先让人找到服务商、比较历史数据、打开禾维档案。桌面四列、平板双列、手机单列。

- 标志：`assets/brand/mark.svg`，原创双向折线 Z。云层背景 `assets/brand/sky.webp` 与纸飞机 `assets/brand/flight.svg` 为本项目原创装饰。
- 文字：`assets/fonts/inter.woff2`、`assets/fonts/jetbrainsmono.woff2`（各自 OFL 随附），中文使用系统字体。正文 16px、标题最大 64px，字重 400–500。
- 色彩与图形：午夜蓝 #010120、白色、柔紫 #bdbbff，高彩度只用于素材。8px 间距基准，4px 按钮、8px 卡片，180ms 状态过渡。
- 站点标志：`assets/sites/*.webp`。首批 24 家取自禾维公开站点目录，按 detailSlug 映射并在本地缩放。未提供本地图标的条目仍显示文字名称。`assets/providers/*.svg` 来自禾维项目 public/logos 的厂商与模型图标。标志归各自所有者，仅用于识别。
- 快照：`directory.json` 只包含目录展示、查询及报价所需字段；数据来自禾维 AI 同日快照。默认沿用来源顺序，首页静态输出前 12 家。模型族标签不表示每个型号均可用；没有数据的站点不推算在线率或延迟。
- 专题与目录沿用云层、面包屑和可横向滚动的比价表。分享图 `assets/brand/share.png` 为 1200×630 的固定品牌封面，不包含易失效的日期、价格或排名。
- 本地构建、同步校验与 Pages 发布方式见 `README.md`。
