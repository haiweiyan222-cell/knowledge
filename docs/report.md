# 企业知识库平台（支持 AI 智能问答 & RAG）· 交付验收报告

| 项目 | 内容 |
| --- | --- |
| 工单 | 10041 企业知识库平台搭建（支持AI智能问答&RAG） |
| SDLC 步骤 | 10163 交付汇报与人工验收（attempt 1） |
| 交付角色 | AI 产品经理（PM_PRODUCT） |
| 报告日期 | 2026-12-25 |
| 交付状态 | 四份交付物已产出并发布，自测全部通过；**工单保持「开发中 / IN_PROGRESS」不变，等待真人验收**（不自动发布、关闭或完成） |
| 正式交接对象 | 工单创建人 **yanhaiwei（userId 10035）**：工作空间「知识库项目」ADMIN 成员、工单参与者（需求决策人）——已通过工单参与者与工作空间成员接口核验身份与访问权限 |

---

## 1. 交付结论

面向工单「本工单执行范围与交付物（AI产品经理）」的四份交付物已全部完成并发布：产品方案（PRD）、可交互原型、权限矩阵、指标口径文档。原型为纯前端（HTML/CSS/JS + 模拟数据），浏览器直接打开即可演示；覆盖 14 个页面，每页配一份页面文档并由右侧固定面板随页面定位联动展示；检索、AI 多轮问答与引用展开、审批同意/驳回、权限配置、内部员工/经销商角色视角切换与数据隔离均可点击演示。

自测复用 `pm_prototype` 阶段的完整证据，未重做有效验证；本阶段仅补充两项核对（accepted 产物完整性、accepted 原型首屏打开复检），均通过。

**核对结果一句话**：四份交付物齐全；原型可打开、右侧页面文档联动正常、关键交互可演示、内部/经销商隔离正确（详见第 4 节与 `evidence/prototype-check.md`）。

---

## 2. 交付物清单（已发布，已核对）

产物路径为平台 `artifacts/accepted/`（阅读路径），平台产物链接见第 8 节。

| # | 交付物 | 路径 | 大小 | SHA-256（前 16 位） | 覆盖要点 |
| --- | --- | --- | ---: | --- | --- |
| 1 | 产品方案（PRD） | `deliverables/docs/product-prd.md` | 68,214 B / 734 行 | `de4d47cde5e2acab` | 信息架构与 14 页清单；角色与权限体系（身份域隔离、R1–R8）；核心流程（上传/编辑/审批/权限流转、全文检索 + RAG 问答与引用溯源、数据看板）；飞书与业务中台对接及 SSO 方案；存量文档迁移与清洗方案；敏感内容安全管控/分享管控/操作日志设计 |
| 2 | 权限矩阵 | `deliverables/docs/permission-matrix.md` | 25,331 B / 261 行 | `1913f1064c0383ab` | 7 类角色 × 页面/操作权限点 × 数据范围矩阵；内部域与经销商域硬隔离规则与对照；一人多角色、跨组织授权示例；权限流转；隔离验证用例（V1–V10） |
| 3 | 指标口径文档 | `deliverables/docs/metrics-spec.md` | 34,651 B / 312 行 | `54e1c4c28addb7b8` | 文档访问/检索/问答效果/治理安全四域指标定义、公式与统计口径；事件埋点规范；看板设计；报表目录与 CSV 导出规范（命名/编码/BOM/权限/审计）；数据质量与对账 |
| 4 | 可交互原型 | `deliverables/prototype/`（共 11 个文件，约 601 KB） | — | 见下表 | 纯前端、零外部依赖、`file://` 直接打开；14 个页面 + 14 份页面文档（右侧面板自动联动）；关键交互可点击演示；角色视角切换与内部/经销商隔离 |

**原型文件（11 个，须保持相对目录结构）**

| 文件 | 大小 | 作用 | SHA-256（前 16 位） |
| --- | ---: | --- | --- |
| `index.html` | 1,429 B | 单页骨架：顶栏、左侧导航、主内容区、右侧页面文档面板、toast/modal 容器 | `2ec25660fbc87ec4` |
| `styles.css` | 50,176 B | 布局、组件（卡片/表格/树/聊天/图表/弹窗/响应式）样式 | `656a8d76aad0071d` |
| `js/data.js` | 125,393 B | 模拟数据：组织/用户/角色、4 空间/16 分类/15 标签/4 模板、28 篇文档（正文/版本/授权）、审批 7 条、流程模板 3 套、分享链接 6 条、敏感规则 7 条与词库 10 个、审计日志 30+、QA 知识库、看板 7/30/90 天数据、报表、集成/SSO/API 配置 | `f6207828006da870` |
| `js/page-docs.js` | 54,233 B | 14 份页面文档（`window.PAGE_DOCS`，与路由一一对应，含页面定位/功能说明/字段与交互规则/权限点/异常与空态） | `a98ac640eeca8e20` |
| `js/core.js` | 66,751 B | 状态、权限判定与数据过滤（`visibleDoc`/`explainAccess`/`can`/`canSeePage`）、路由、页面文档面板渲染、检索与问答引擎、敏感扫描、弹窗/toast、SVG 图表、CSV 导出 | `92b9a7ed80d88a88` |
| `js/pages-entry.js` | 17,008 B | 登录页、工作台 | `7fd840be2300c3b7` |
| `js/pages-knowledge.js` | 107,401 B | 知识空间、目录分类与模板、文档详情、文档上传与编辑、文档审批 | `7ea247ca33ea2cac` |
| `js/pages-admin.js` | 72,066 B | 权限管理、安全与分享管控、系统管理 | `9eec9869f7eafb29` |
| `js/pages-intel.js` | 19,711 B | 全文检索、AI 智能问答 | `a36e3a8ef9908c87` |
| `js/pages-analytics.js` | 28,310 B | 知识数据看板、报表中心 | `8bd0aee03705dd31` |
| `js/boot.js` | 3,235 B | 全局事件委托（click / change / Enter）、hashchange、启动 | `c1da3a87a9f8573b` |

**支撑证据（accepted，供核查）**

- `evidence/product-outline.md`（步骤 10161 需求分析与方案框架）
- `evidence/prototype-check.md`（原型自测记录：环境、方法、逐页联动、96 项交互、CSV 下载、未验证项）
- `evidence/smoke-results.json`（19 项）、`evidence/interaction-results.json`（96 项）、`evidence/download-results.json`（10 项）、`evidence/static-check.json`
- `evidence/screenshots/`（28 张关键页面与交互截图，选列 12 张已随步骤 10162 发布）
- `publish-manifest.json`（步骤 10162 发布清单：32 个文件、5,512,799 字节）

**本阶段完整性核对（2026-12-25）**

| 检查项 | 结果 |
| --- | --- |
| accepted 清单 32 个文件存在且 SHA-256 与 `publish-manifest.json` 一致 | PASS（32/32，`bad=[]`） |
| 4 份交付物与原型 11 个文件齐全 | PASS（见上表） |
| accepted 副本原型以 `file://` 无头 Chrome 打开首屏复检：默认登录页、右侧面板 `data-doc-for=login` 标题「登录页」、4 个演示身份、14 份页面文档、14 个导航项、控制台异常 0 | PASS |
| 自测结果摘要复核：冒烟 19/19、交互与隔离 96/96、CSV 下载 10/10、静态检查 ok | PASS |

---

## 3. 页面覆盖（14 / 14）

| # | 页面 | route | 覆盖内容 | 页面文档（右侧联动） | 可见角色摘要 |
| --- | --- | --- | --- | :-: | --- |
| 1 | 登录页 | `#/login` | 4 个演示身份卡片、飞书一键登录 / 中台账号登录入口、SSO 说明 | 5 段完整 | 全部角色 |
| 2 | 工作台 | `#/workbench` | 角色化欢迎区、指标条、快捷入口、待办（审批/治理/我的提交）、最近更新、热门资料、收藏订阅 | 5 段完整 | 全部角色（经销商版裁剪） |
| 3 | 知识空间 | `#/spaces` | 空间卡片、目录树、空间内搜索/状态/标签筛选、文档列表、新建空间、上传入口 | 5 段完整 | 内部 + 经销商（仅对外空间/文档） |
| 4 | 目录分类与模板 | `#/catalog` | 目录分类树（新增/重命名/删除、含文档禁删）、标签库（新增/启停）、文档模板（预览/新建/使用） | 5 段完整 | 知识管理员、审批人（只读）、管理员 |
| 5 | 文档详情 | `#/doc-detail?id=` | 正文、元信息、过期/临期横幅、版本历史（对比/回滚）、标签编辑、权限摘要、下载/分享/收藏/订阅/编辑 | 5 段完整 + 当前文档上下文 | 全部角色（按可见范围；无权显示「不存在或无权访问」） |
| 6 | 文档上传与编辑 | `#/doc-upload` | 模板/类型、标题/空间/目录/摘要/正文、标签、密级与对外发布版本、文档级授权、有效期与提醒、敏感扫描、保存草稿/提交审批 | 5 段完整 + 当前编辑上下文 | 内部角色（经销商 403） |
| 7 | 文档审批 | `#/approval` | 待我审批（计数）/我已处理/我发起的、审批详情（变更说明/对比/风险扫描/流程时间线）、同意/驳回、流程模板配置（节点编辑/启停） | 5 段完整 + 当前 Tab 上下文 | 知识管理员、审批人、管理员 |
| 8 | 权限管理 | `#/permission` | 组织与用户（组织树、一人多角色配置与有效权限实时预览）、角色管理（7 类）、权限配置（文档级授权/有效期/移除）、可见性校验工具、隔离规则 R1–R8 | 5 段完整 + 当前配置资源上下文 | 系统管理员、安全管理员 |
| 9 | 安全与分享管控 | `#/security` | 敏感规则（7 条启停）、敏感词库（增删）、扫描记录、分享策略（7 项开关）、分享链接（撤销）、安全事件 | 5 段完整 + 当前 Tab 上下文 | 系统管理员、安全管理员 |
| 10 | 全文检索 | `#/search` | 检索框、热门/最近搜索、筛选（空间/类型/标签/时间/排序）、分面、结果高亮、空态与「向 AI 提问」、检索隔离 | 5 段完整 + 当前检索词上下文 | 全部角色（按权限过滤） |
| 11 | AI 智能问答 | `#/qa` | 会话侧栏、推荐问题、流式模拟回答、`[n]` 引用角标与依据来源卡片（展开原文/查看原文）、多轮追问、点赞/点踩、无依据/无权限拒答 | 5 段完整 + 当前会话上下文 | 全部角色（先鉴权后检索） |
| 12 | 知识数据看板 | `#/dashboard` | 时间范围/角色域筛选、8 个 KPI 卡、6 项二级指标、访问与检索趋势、问答效果趋势、空间分布、热门文档、检索热词、治理待办、导出 CSV | 5 段完整 + 当前筛选上下文 | 知识管理员、审批人、管理员 |
| 13 | 报表中心 | `#/reports` | 5 类报表目录、筛选、预览表格、导出 CSV、订阅弹窗、最近导出记录 | 5 段完整 + 当前报表上下文 | 知识管理员、审批人、管理员 |
| 14 | 系统管理 | `#/system` | 飞书与中台连接器 4 个 + 同步日志、SSO 配置（3 提供方/映射/策略/测试）、开放 API（密钥/接口/新建密钥）、操作日志（筛选/详情/导出） | 5 段完整 + 当前 Tab 上下文 | 系统管理员、安全管理员 |

> 页面文档与页面一一对应：`#pageDocPanel` 的 `data-doc-for` 与 `body[data-active-page]` 一致；文档详情、问答、检索、权限、看板、报表、审批、系统、目录、安全等页面还会在面板顶部显示随页面状态更新的上下文提示；无权页面不展示内部上下文（已在自测中修复验证）。

---

## 4. 自测结果（复用 `pm_prototype` 证据，未重做）

| 类别 | 用例 / 检查 | 结果 | 证据（accepted） |
| --- | --- | :-: | --- |
| 静态检查 | 本地引用齐全；无外部资源加载；14 份页面文档五段完整；无缺失/多余页面文档 | PASS | `evidence/static-check.json` |
| 逐页导航与右侧页面文档联动 | 登录 + 14 页逐页断言（`data-active-page`、`data-doc-for`、面板标题、五段文字、非 403）+ 4 个身份卡 + 面板折叠/展开 | **19 / 19** | `evidence/smoke-results.json` |
| 交互与角色隔离 | 检索 5、AI 问答 8、审批与权限流转 10、上传与敏感阻断 6、权限管理 13、安全与系统 14、看板与报表 8、目录与模板 7、经销商隔离 20、内部员工 5 | **96 / 96** | `evidence/interaction-results.json` |
| 真实 CSV 下载 | 报表中心导出（BOM / 表头 / 9 行）；看板导出（BOM / 表头 / 30 行）；操作日志导出（表头 / 34 行） | **10 / 10** | `evidence/download-results.json` |
| 运行时异常 | console.error / pageerror / 未捕获异常 | **0** | 上述结果 JSON `exceptions`、`consoleErrors` 均为空 |
| 本阶段补检 | accepted 32 文件哈希核对 32/32；accepted 原型首屏打开复检 PASS | PASS | 见第 2 节核对表 |

**按工单验收点的自测结论**

| # | 工单验收标准 | 自测结论 | 代表证据（截图位于 `evidence/screenshots/`） |
| --- | --- | --- | --- |
| A1 | 文档上传、编辑、审批、权限流转正常 | 通过：上传（含敏感阻断→修正→对外可见/对外版/标签）→提交→对外发布 3 节点审批→发布可检索；审批同意流转/末节点通过/驳回必填校验；权限变更审批通过后授权生效；一人多角色与文档级授权可配置 | `14-upload-blocked.png`、`13-approval-modal.png`、`15-role-modal.png`、`16-permission-resources.png` |
| A2 | 检索和 AI 问答可基于库内资料回答，支持来源引用，幻觉可控 | 通过：检索命中/高亮/筛选/零结果空态；AI 多轮问答带 `[1][2]` 引用并可展开原文、查看原文；库外问题 `no_basis` 拒答；越权问题 `permission` 拒答且不泄露内部信息 | `10-search-results.png`、`11-qa-answer-citation.png`、`12-qa-refusal.png`、`23-dealer-qa.png` |
| A3 | 数据统计口径准确，报表可导出 | 通过：看板 7/30/90 天与角色域联动（如 PV 4,860 → 18,420 → 9,414）；5 类报表预览；导出真实 CSV（UTF-8 BOM、表头与行数校验通过、命名符合口径文档） | `20-dashboard-dealer.png`、`21-reports.png`；`evidence/download-results.json` |
| A4 | 权限隔离满足内部、经销商不同访问要求 | 通过：经销商导航仅 6 项；8 个管理页直链 403 并记录越权拦截；内部文档直链显示「不存在或无权访问」且不泄露标题；检索/问答仅对外版；受限/机密文档按授权与点名隔离；可见性校验工具输出原因 | `22-dealer-forbidden.png`、`17-permission-check.png`、`24-dealer-403.png` |
| A5 | 原型补充：关键交互可点击；每页有页面文档、右侧联动；角色切换数据隔离正确 | 通过：14 页联动 14/14；关键交互 96/96 断言；4 个视角切换后导航、页面、数据与权限点高亮同步变化 | 第 3 节、`page-*.png`、`01-login.png` |

---

## 5. 未验证项与边界说明

| 项 | 说明 / 归属 |
| --- | --- |
| 真实后端、数据库、文件存储、检索引擎 | 原型为纯前端模拟数据，不连接后端；文档上传为模拟文件选择；由后续研发工单实现 |
| RAG 真实模型效果（召回率、忠实度、引用准确率、延迟、幻觉率） | 原型以 `QA_KB` 规则模拟「先鉴权后检索 → 强制引用 → 无依据拒答 → 越权拒答」交互与隔离逻辑；真实效果评测（黄金问答集、人工抽检）在研发阶段执行（PRD 4.7） |
| 飞书、业务中台、SSO 实际联调 | 本工单仅交付对接方案设计（PRD 第 5 章）与原型配置界面/模拟连接测试；不做实际联调与凭证配置 |
| 存量文档迁移、清洗与初始化上架 | 仅交付迁移方案（PRD 第 6 章：七步法、清洗规则、权限映射、验收指标），不执行实际迁移 |
| 敏感内容分类模型 | 原型仅实现正则 + 词库模拟；分类模型为方案预留 |
| 浏览器兼容性 | 仅在 Chrome 159 headless（`file://`，1440×900）完成自动化验证；Safari / Firefox / 飞书内置浏览器 / 移动端未实测（CSS 含基础响应式规则） |
| 真实下载文件的数据内容 | 已校验实际落盘文件的存在、UTF-8 BOM、表头与行数；数据为模拟数据集（与页面预览一致） |
| 登录态持久化 | 原型为内存状态，刷新回到登录页；「重置演示数据」可恢复种子数据 |
| 真实组织架构/角色清单/迁移规模 | 采用大纲 1.5 默认假设（Q1–Q10），PRD 已标注，验收时可调整，不影响权限模型与页面结构 |

---

## 6. 人工验收方式（建议 15 分钟）

### 6.1 打开原型

1. 从第 8 节链接或平台产物区获取原型 **11 个文件**，保持相对目录：
   `index.html`、`styles.css`、`js/boot.js`、`js/core.js`、`js/data.js`、`js/page-docs.js`、`js/pages-admin.js`、`js/pages-analytics.js`、`js/pages-entry.js`、`js/pages-intel.js`、`js/pages-knowledge.js`。
2. 双击 `index.html`（Chrome / Edge / Safari 均可；纯前端、无需网络、无需安装依赖）。
3. 默认进入登录页，右侧即显示「登录页」页面文档；点击任一演示身份进入工作台，右上角可随时切换视角。

> 说明：平台分享链接按文件提供；请将 11 个文件按 `index.html`、`styles.css`、`js/*.js` 的目录结构保存到同一文件夹后打开 `index.html`。

### 6.2 验收步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| ① 页面文档联动 | 依次点击左侧 14 个导航项（可先以「王强 · 系统/安全管理员」进入） | 右侧面板标题、路由、页面定位/功能说明/字段与交互规则/权限点/异常与空态随页切换，带淡入刷新；文档详情/问答/检索等页面顶部显示当前上下文；面板可折叠/展开 |
| ② 检索 | 全文检索 → 输入「返利」回车 → 类型筛选 PDF → 输入「不存在词汇XYZ」→ 点击「向 AI 提问」 | 结果含返利政策/华东促销/历史政策/经销商 FAQ 且关键词高亮；PDF 筛选后仅 2 条；不存在词显示空态；「向 AI 提问」跳转问答并自动发送 |
| ③ AI 问答与引用 | AI 智能问答 → 点推荐问题「经销商返利怎么计算？」→ 点 `[1]` 展开引用 → 点追问「华东地区的促销返点是多少？」→ 点「查看原文」；再新建对话问「明天天气怎么样？」 | 回答含 `[1][2]` 引用与依据来源卡片；`[1]` 展开原文摘录；追问承接上文并引用《华东区域 2026 冬季促销政策》；「查看原文」跳转对应文档详情；库外问题明确拒答（无依据），不编造 |
| ④ 审批与权限流转 | 切到「周敏」→ 文档审批：ap-1001 同意两次（节点 3→通过）；ap-1002 直接点驳回（被拦截）→ 填原因后驳回；ap-1003 同意两次；再切到「王强」→ 权限管理 → 可见性校验 | ap-1001 通过后 d26 变为已发布并移出待办；ap-1002 驳回成功、d27 回写已驳回；ap-1003 通过后 d04 新增「渠道运营部 查看」授权（30 天、审批单 ap-1003）；可见性校验：陈晓+内部白皮书 → 不可见（身份域隔离）、陈晓+返利政策 → 可见、林晓+提成方案 → 不可见（机密未点名） |
| ⑤ 上传、阻断与发布 | 切到「周敏」→ 文档上传与编辑 → 填标题/空间/目录/摘要；正文输入「星火计划」→ 立即扫描/提交审批被阻断 → 改为正常正文 → 密级选「对外可见」（对外发布版本默认开启）→ 提交审批 → 审批页 3 节点依次同意 → 全文检索「门店培训」 | 命中「内部机密代号」规则阻断且未生成文档；修正后提交生成待审批文档并进入审批页；3 节点通过后文档已发布；检索可命中新文档 |
| ⑥ 角色隔离 | 切到「陈晓 · 经销商（华东）」：浏览导航、工作台；地址栏访问 `#/permission`、`#/doc-detail?id=d04`；检索「销售提成」；AI 问「销售提成怎么算？」「华南区域专项激励方案是什么？」；再问「经销商返利怎么计算？」 | 导航仅 6 项；工作台显示经销商视角提示且无上传入口；管理页 403 并记录越权拦截；内部文档显示「文档不存在或你无权访问」（不泄露标题）；检索无结果并提示仅检索对外版；内部/受限问题返回 `permission` 拒答；对外返利问题正常回答且引用仅 d07/d08 |
| ⑦ 看板与导出 | 切到「王强」→ 数据看板切换近 7 / 30 / 90 天、角色域切「经销商」→ 导出报表；报表中心切换报表与时间范围 → 导出 CSV；打开下载文件；系统管理 → 操作日志筛选/导出 | KPI 与图表随筛选联动（7 天 PV 4,860 → 30 天 18,420 → 90 天经销商 9,414）；CSV 文件名为 `…_{起}_{止}_{角色域}.csv`，UTF-8 BOM 可用 Excel 打开；操作日志含演示中产生的审批/授权/拦截记录 |
| ⑧ 重置 | 左侧底部「重置演示数据」 | 恢复种子数据并回到登录页 |

### 6.3 视角与数据范围速查

| 演示身份 | 角色 | 可见导航 | 数据范围 |
| --- | --- | --- | --- |
| 林晓（总部·销售部） | 内部员工 | 7 项（含登录页） | 对外 + 内部 + 被授权受限（产品路线图）；不可见机密提成方案 |
| 周敏（总部·渠道运营部） | 内部员工 + 知识管理员 + 审批人 | 11 项 | 内部文档（机密仅被点名）+ 目录/审批/看板/报表 |
| 王强（总部·信息部） | 内部员工 + 系统管理员 + 安全管理员 | 14 项全部 | 全部文档 + 权限/安全/系统配置 |
| 陈晓（华东经销商） | 经销商 | 6 项 | 仅对外版已发布/已过期资料 |

---

## 7. 交接与剩余事项

- **正式交接**：通过运行时结构化交接（`POST /dispatches/10079/handoff`，`nextRole: 指派操作人`）交给工单创建人 **yanhaiwei（userId 10035）** 进行人工验收；同时在本步骤完成评论中附本报告与全部平台产物链接。
- **工单状态**：保持「开发中 / IN_PROGRESS」，**未** 自动发布、关闭或完成工单；由验收人确认后按平台流程流转。
- **验收后剩余事项**：
  1. 验收反馈与方案微调（如品牌名、组织/角色清单、敏感规则清单、看板指标目标值等）；
  2. 验收通过后由后续研发工单承接：技术设计、前后端开发、测试、UAT/上线、存量文档迁移与清洗执行、飞书/业务中台/SSO 实际联调、RAG 效果评测与调优（PRD 第 11 章）；
  3. 待确认事项 Q1–Q10 见 `evidence/product-outline.md` 1.5 节（均按默认假设推进，不阻塞本轮验收）。
- **依赖提示**：飞书应用凭证与权限、中台 OIDC 与主数据接口文档/测试账号、真实组织/角色/经销商清单、存量文档来源与导出权限、黄金问答集业务专家支持，需在研发启动前准备。

---

## 8. 平台产物链接

> 以下链接为平台产物分享地址（`expose_workitem_artifact` 返回，PENDING 状态表示生成中，完成后同一地址提供冻结快照内容）；请与评论中的清单一并查看。

| 序号 | 文件（输出相对路径） | 平台产物链接 |
| --- | --- | --- |
| 1 | `deliverables/docs/product-prd.md` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10001 |
| 2 | `deliverables/docs/permission-matrix.md` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10002 |
| 3 | `deliverables/docs/metrics-spec.md` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10003 |
| 4 | `deliverables/prototype/index.html`（原型入口） | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10004 |
| 5 | `deliverables/prototype/styles.css` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10005 |
| 6 | `deliverables/prototype/js/boot.js` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10006 |
| 7 | `deliverables/prototype/js/core.js` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10007 |
| 8 | `deliverables/prototype/js/data.js` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10008 |
| 9 | `deliverables/prototype/js/page-docs.js` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10009 |
| 10 | `deliverables/prototype/js/pages-admin.js` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10010 |
| 11 | `deliverables/prototype/js/pages-analytics.js` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10011 |
| 12 | `deliverables/prototype/js/pages-entry.js` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10012 |
| 13 | `deliverables/prototype/js/pages-intel.js` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10013 |
| 14 | `deliverables/prototype/js/pages-knowledge.js` | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10014 |
| 15 | `evidence/prototype-check.md`（原型自测记录） | https://autowonder.seakoi.net/api/share/workitems/awshare_FugP0NZRAMPhyXwCO51IkEXWCR25DC-1m3qVqOkSHDw/requests/10015 |

> 本报告 `evidence/report.md` 的平台产物链接见本步骤工单评论（报告定稿后再行暴露，故不写入本表）。原型为多文件纯前端，请按 6.1 节保持目录结构后打开 `index.html`。

---

## 9. 证据索引（accepted 路径）

| 证据 | 路径 | 用途 |
| --- | --- | --- |
| 需求分析大纲 | `accepted/evidence/product-outline.md` | 需求理解、页面清单、角色权限框架、指标框架、原型技术方案、默认假设 |
| 原型自测记录 | `accepted/evidence/prototype-check.md` | 自测环境/方法、逐页联动、96 项断言、CSV 下载、修复记录、未验证项、复现指引 |
| 自测结果 | `accepted/evidence/smoke-results.json`、`interaction-results.json`、`download-results.json`、`static-check.json` | 逐项断言结果（19 / 96 / 10 / 静态） |
| 截图 | `accepted/evidence/screenshots/*.png` | 登录页、逐页页面、检索/问答/审批/上传阻断/权限/安全/看板/报表/经销商 403 等 28 张 |
| 发布清单 | `accepted/publish-manifest.json` | 32 个发布文件、大小与 SHA-256 |
| 交付物 | `accepted/deliverables/docs/*.md`、`accepted/deliverables/prototype/**` | PRD、权限矩阵、指标口径、可交互原型 11 个文件 |

---

*报告完 · 由 AI 产品经理（PM_PRODUCT）于 2026-12-25 生成，供真人验收使用。*
