/* 知源 · 企业知识库平台 演示原型 —— 页面文档（与路由 pageId 一一对应，右侧面板实时渲染） */
window.PAGE_DOCS = {
  login: {
    id: 'login', name: '登录页', route: '#/login', group: '入口', version: 'v1.0',
    positioning: '统一身份入口。内部员工通过飞书 OAuth2 或业务中台 OIDC 登录进入内部工作台；经销商通过业务中台账号登录进入经销商工作台。原型提供 4 个演示身份卡片，便于快速切换视角验证权限隔离。',
    features: [
      '品牌与能力简介：统一知识底座、精细权限隔离、AI 引用可溯源三项核心能力说明',
      '演示身份入口：林晓（内部员工）、周敏（知识管理员 + 审批人）、王强（系统/安全管理员）、陈晓（华东经销商）',
      'SSO 登录方式说明：飞书一键登录（内部员工）、业务中台账号登录（经销商）、本地应急账号',
      '登录后按身份域进入对应工作台；未选择身份时导航与页面预览全部可见'
    ],
    fields: [
      { name: '演示身份卡片', control: '卡片按钮', rule: '点击即设置当前视角并跳转工作台；身份卡展示姓名、岗位、组织、角色标签与数据范围说明' },
      { name: '飞书一键登录', control: '按钮', rule: '模拟飞书 OAuth2 登录，以内部员工「林晓」进入（正式环境为扫码/免登）' },
      { name: '业务中台账号登录', control: '按钮', rule: '模拟中台 OIDC 登录，以经销商「陈晓」进入经销商工作台' },
      { name: '当前视角提示', control: '只读', rule: '顶栏角色切换器与登录页保持同步；切换后更新导航、页面与页面文档权限点高亮' }
    ],
    interactions: [
      '选择任一演示身份 → 写入会话视角 → 跳转 #/workbench，顶栏显示姓名/角色徽标',
      '经销商身份进入后，导航仅保留对外页面，页面顶部展示「经销商视角 · 仅对外资料」提示条',
      '所有登录动作记录一条「登录」审计日志（原型写入操作日志内存数据）'
    ],
    permissions: {
      dataScope: '未登录仅可访问登录页；登录后数据范围由身份域与角色决定（内部域 / 经销商域）。',
      points: [
        { code: 'auth:login', name: '登录入口', desc: '所有角色均可使用登录页', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] },
        { code: 'auth:sso', name: 'SSO 登录', desc: '飞书 OAuth2 / 中台 OIDC（方案设计，不做真实联调）', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] },
        { code: 'sso:config', name: 'SSO 配置', desc: '登录方式与策略在「系统管理」中配置，仅系统管理员可操作', roles: ['system_admin'] }
      ]
    },
    exceptions: [
      { title: 'SSO 服务不可用', desc: '提示「SSO 服务暂不可用，请稍后重试或使用飞书扫码」；系统管理员可使用应急本地账号；不放开匿名访问。' },
      { title: '账号已停用 / 不在组织内', desc: '拒绝登录并提示联系知识平台管理员；离职员工由飞书/中台同步停用账号并回收会话。' },
      { title: '经销商账号未同步', desc: '提示「未找到经销商账号，请联系渠道运营经理完成中台账号开通」。' }
    ]
  },

  workbench: {
    id: 'workbench', name: '工作台', route: '#/workbench', group: '入口', version: 'v1.0',
    positioning: '登录后的角色化首页。按当前身份汇聚待办、快捷操作、推荐与最近更新、我的收藏/订阅与我的提交，是员工与经销商进入各功能页面的第一入口。',
    features: [
      '欢迎区：问候语、姓名、岗位/组织、角色标签；经销商视角提示条',
      '数据概览条：可访问文档数、我的收藏/订阅、待我审批（审批人）、待办；管理员额外展示文档总数/过期/待审批',
      '快捷操作：上传文档、全文检索、AI 智能问答、待我审批、权限管理、数据看板、系统管理（按角色显示）',
      '待办卡片：待我审批（审批人）、治理提醒（过期/临期/待审批，知识管理员）',
      '最近更新：当前视角可见的最近更新文档（按 updatedAt 倒序）',
      '推荐阅读 / 热门资料：按访问量推荐（经销商为对外版热门）',
      '我的收藏、我的订阅、我的提交（员工显示本人提交文档及状态）'
    ],
    fields: [
      { name: '快捷操作按钮', control: '按钮组', rule: '按角色权限过滤渲染；点击跳转对应页面' },
      { name: '待办项', control: '列表', rule: '审批待办显示当前节点与提交人，点击打开审批详情；过期提醒显示剩余天数' },
      { name: '文档列表', control: '列表项', rule: '仅展示 visibleDocs(当前用户)；点击进入文档详情；已过期文档显示过期徽标' }
    ],
    interactions: [
      '点击待办「去审批」→ 跳转文档审批页并自动定位到该条目（原型为跳转列表）',
      '点击「上传文档」→ 进入文档上传与编辑页；经销商无此入口',
      '收藏/取消收藏即时刷新「我的收藏」卡片与数字'
    ],
    permissions: {
      dataScope: '全部内容按 visibleDocs(当前用户) 过滤：经销商仅对外版资料；内部员工见其有权文档；管理员见治理数据。',
      points: [
        { code: 'workbench:view', name: '访问工作台', desc: '所有登录角色可见，内容按角色裁剪', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] },
        { code: 'doc:create', name: '上传文档入口', desc: '员工、知识管理员、审批人、管理员可见', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'approval:view', name: '待我审批', desc: '知识管理员、审批人、管理员可见', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'analytics:view', name: '数据看板入口', desc: '知识管理员、审批人、管理员可见', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] }
      ]
    },
    exceptions: [
      { title: '无待办', desc: '显示「全部处理完成，暂无待办」空态与插画图标。' },
      { title: '无收藏 / 无订阅', desc: '显示引导文案「还没有收藏，去知识空间看看吧」并提供跳转按钮。' },
      { title: '经销商无个人提交', desc: '经销商工作台不展示「我的提交」与审批/治理卡片。' }
    ]
  },

  spaces: {
    id: 'spaces', name: '知识空间', route: '#/spaces', group: '知识内容', version: 'v1.0',
    positioning: '知识内容的浏览与组织入口。以空间卡片展示各知识空间，选择空间后在空间内按目录树筛选文档并进入详情；知识管理员可在此上传文档、新建空间。经销商仅可见对外空间与对外版文档。',
    features: [
      '空间卡片：名称、描述、文档数量（按当前视角可见数）、负责人、可见属性、更新时间、进入空间/管理入口',
      '新建空间（知识管理员/系统管理员）：名称、描述、可见属性、负责人',
      '空间导航：目录树（全部 + 各级分类及文档数）、关键词筛选、状态筛选、标签筛选、上传文档按钮',
      '文档列表：标题、类型、版本、状态、可见范围、负责人、更新时间、操作（查看）',
      '经销商视角：空间描述切换为对外版描述，仅显示对外版已发布/已过期文档'
    ],
    fields: [
      { name: '空间名称', control: '文本（新建空间弹窗）', rule: '必填，2–30 字，唯一；重名提示' },
      { name: '空间可见属性', control: '单选：内部 + 对外版 / 仅内部', rule: '仅内部的空间不可包含对外版文档；经销商不可见' },
      { name: '目录树节点', control: '树形选择', rule: '点击按分类过滤文档列表；显示各节点文档数（按可见范围计数）' },
      { name: '空间内搜索', control: '输入框', rule: '按标题/摘要/标签模糊匹配；与状态、标签筛选叠加生效' },
      { name: '文档状态', control: '下拉：全部 / 已发布 / 已过期 / 待审批 / 草稿 / 已驳回', rule: '非管理角色仅能看到已发布/已过期及本人文档；经销商仅已发布/已过期' },
      { name: '文档列表行', control: '表格', rule: '点击标题或「查看」进入文档详情；空目录显示空态' }
    ],
    interactions: [
      '点击空间卡片 → 选中该空间，下方加载该空间目录树与文档列表',
      '点击目录树节点 → 文档列表按分类过滤，节点高亮',
      '筛选条件变化即时刷新列表与计数；无匹配时显示空态',
      '「上传文档」→ 跳转文档上传与编辑页并预选当前空间'
    ],
    permissions: {
      dataScope: '经销商：仅 visibility=dealer ∧ externalPublished ∧ 状态为已发布/已过期；内部员工：可见范围 + 本人文档；知识管理员/管理员：全部状态。',
      points: [
        { code: 'space:view', name: '浏览空间与文档', desc: '所有角色，数据按可见范围过滤', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] },
        { code: 'space:manage', name: '新建 / 管理机构空间', desc: '知识管理员、系统管理员、安全管理员', roles: ['knowledge_admin', 'system_admin', 'security_admin'] },
        { code: 'doc:create', name: '上传文档', desc: '内部角色可用，经销商不可上传', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'doc:version', name: '管理文档（版本/权限）', desc: '知识管理员、管理员', roles: ['knowledge_admin', 'system_admin', 'security_admin'] }
      ]
    },
    exceptions: [
      { title: '空间暂无文档', desc: '显示「该目录暂无文档」空态；有上传权限时提供「上传第一篇文档」按钮，否则提示联系知识管理员。' },
      { title: '筛选无结果', desc: '显示「未找到符合条件的文档」+「清除筛选」按钮。' },
      { title: '空间不存在或无权访问', desc: '提示「空间不存在或你无权访问」，并提供返回全部空间按钮。' },
      { title: '经销商访问内部空间', desc: '内部空间不出现在列表中；直链访问按 403 处理，提示仅可访问对外资料。' }
    ]
  },

  catalog: {
    id: 'catalog', name: '目录分类与模板', route: '#/catalog', group: '知识内容', version: 'v1.0',
    positioning: '知识治理配置页（知识管理员与管理员）。统一维护全局目录分类树、标签库与文档模板，保证内容组织一致、可检索、可复用。',
    features: [
      'Tab 目录分类：按空间展示目录树与各节点文档数；选中节点查看子分类与文档数；新增分类、重命名、删除分类',
      'Tab 标签管理：标签表（标签、分组、关联文档数、状态、操作）；新增标签、停用/启用标签',
      'Tab 文档模板：模板卡片（名称、说明、预置字段、使用次数、更新时间）；预览模板结构；新建模板；使用模板创建文档'
    ],
    fields: [
      { name: '分类名称', control: '文本（弹窗）', rule: '必填，2–20 字；同一空间同级不可重名；最多 4 级' },
      { name: '上级分类', control: '下拉', rule: '默认当前选中节点；可建为一层分类' },
      { name: '分类删除', control: '按钮', rule: '分类下存在文档时禁止删除并提示「该分类下仍有 N 篇文档，请先迁移文档」；需二次确认' },
      { name: '标签名称', control: '文本', rule: '必填；全局唯一；分组：产品/政策/流程/售后/其他；停用后不可新选但保留历史关联' },
      { name: '模板名称 / 字段', control: '文本 / 逗号分隔', rule: '名称必填；字段用于填充正文骨架；可预览模板正文结构' }
    ],
    interactions: [
      '切换 Tab 不改变当前页面路由（页面文档仍为 P04 目录分类与模板）',
      '点击目录节点 → 右侧展示节点信息、子分类与文档数；「新增子分类」自动带入上级',
      '点击模板「预览」→ 弹窗展示结构字段与正文骨架；「使用模板」→ 跳转文档上传页并预选模板',
      '标签「停用/启用」即时更新状态徽标与关联展示'
    ],
    permissions: {
      dataScope: '全局配置数据，仅内部管理角色可访问；经销商与普通员工不可见。',
      points: [
        { code: 'catalog:view', name: '查看目录与模板', desc: '知识管理员、审批人（只读）、管理员', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'catalog:manage', name: '目录分类增删改', desc: '知识管理员、系统管理员、安全管理员', roles: ['knowledge_admin', 'system_admin', 'security_admin'] },
        { code: 'tag:manage', name: '标签库维护', desc: '知识管理员、系统管理员', roles: ['knowledge_admin', 'system_admin'] },
        { code: 'template:manage', name: '文档模板维护', desc: '知识管理员、系统管理员、安全管理员', roles: ['knowledge_admin', 'system_admin', 'security_admin'] }
      ]
    },
    exceptions: [
      { title: '分类重名', desc: '保存时行内提示「同一空间下已存在同名分类，请修改名称」。' },
      { title: '删除含文档的分类', desc: '禁止删除并提示文档数量与迁移建议。' },
      { title: '无子分类 / 无模板', desc: '显示「暂无子分类」或「暂无模板」空态与新增入口。' },
      { title: '审批人只读', desc: '审批人可查看目录与模板，但新增/编辑/删除按钮不展示。' }
    ]
  },

  'doc-detail': {
    id: 'doc-detail', name: '文档详情', route: '#/doc-detail?id=d01', group: '知识内容', version: 'v1.0',
    positioning: '单篇文档的完整查看与管理页：正文、元信息、版本历史（对比/回滚）、标签、权限摘要、有效期与过期提醒，以及收藏/订阅/下载/分享/编辑等操作。',
    features: [
      '面包屑与标题区：空间 / 分类 / 标题；类型、版本、状态、密级、对外版徽标；操作按钮（收藏、订阅、下载、分享、编辑、申请权限）',
      '过期/临期横幅：已过期显示红色横幅；30 天内到期显示橙色提醒',
      '元信息：负责人/组织、更新时间、访问量、下载量、有效期至',
      '正文：按章节标题与段落渲染',
      '右侧信息卡：文档信息（目录路径、标签可增删、有效期与状态、敏感扫描结果）；权限摘要（继承空间 + 文档级授权）；版本历史（版本列表、当前版本、对比、回滚）'
    ],
    fields: [
      { name: '版本历史', control: '列表 + 按钮', rule: '默认展示全部版本；「对比」打开展示章节级差异；「回滚」仅管理员可用，生成新版本号并记录日志' },
      { name: '标签', control: '标签 + 输入框', rule: '管理员可增删（≤8 个）；新增标签即时写入文档并记录日志' },
      { name: '下载', control: '按钮', rule: '有权用户可下载（模拟下载提示水印：查看人 + 时间）；机密文档禁用并提示「机密文档下载需外发审批」' },
      { name: '分享', control: '按钮', rule: '内部/机密文档提示不可对外分享；对外文档可生成经销商域链接（模拟 7 天有效期）；经销商可域内分享' },
      { name: '编辑', control: '按钮', rule: '有编辑权限的角色进入编辑页；无权用户不显示' },
      { name: '申请权限', control: '按钮', rule: '无权限访问时在 403 状态页展示「申请访问」入口（模拟提交权限申请）' }
    ],
    interactions: [
      '点击「收藏」切换收藏状态并刷新计数；「订阅」切换订阅状态并提示',
      '点击「查看原文 / 版本对比 / 回滚」打开对应弹窗或更新状态并 toast 提示',
      '过期文档顶部显示「已过期」横幅，建议查看最新版本或联系负责人',
      '无权限访问时（如经销商直链内部文档）展示「文档不存在或无权访问」且不泄露标题，同时记录越权拦截事件'
    ],
    permissions: {
      dataScope: '仅 visibleDocs(当前用户) 内的文档可查看；经销商仅对外版；机密文档仅被点名人员与安全管理员。',
      points: [
        { code: 'doc:view', name: '查看文档详情', desc: '按可见范围判定', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] },
        { code: 'doc:download', name: '下载（水印）', desc: '按可见范围；机密文档需外发审批', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] },
        { code: 'doc:share', name: '分享（域内链接）', desc: '内部/机密不可对外分享', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] },
        { code: 'doc:edit', name: '编辑文档', desc: '知识管理员、审批人、管理员；员工仅本人草稿/驳回件', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'doc:version', name: '版本对比 / 回滚', desc: '知识管理员、系统管理员、安全管理员', roles: ['knowledge_admin', 'system_admin', 'security_admin'] }
      ]
    },
    exceptions: [
      { title: '文档不存在或无权访问', desc: '统一提示「文档不存在或你无权访问」（不区分不存在与无权限，避免泄露文档存在性），提供返回工作台/知识空间按钮；经销商申请访问内部文档时提示联系渠道运营经理。' },
      { title: '文档已过期', desc: '顶部红色横幅「本政策已过期（有效期至 2026-03-31），请以最新发布版本为准」，并提供最新政策入口（如有）。' },
      { title: '版本对比无差异', desc: '提示「两个版本内容一致，无差异项」。' },
      { title: '下载/分享受限', desc: '按钮禁用并展示原因：机密文档需外发审批；内部文档不可对外分享。' }
    ]
  },

  'doc-upload': {
    id: 'doc-upload', name: '文档上传与编辑', route: '#/doc-upload', group: '知识内容', version: 'v1.0',
    positioning: '文档创作者与知识管理员创建/编辑文档的工作台：按模板填写、设置标签/密级/权限/有效期，提交前自动敏感扫描，提交后进入审批流。',
    features: [
      '模板与类型：选择文档模板自动填充正文骨架；切换在线编辑 / 上传文件（模拟）',
      '基础信息：标题、所属空间、所属目录、摘要、正文',
      '知识属性：标签（选择/新增）、密级与可见范围（对外可见 / 仅内部 / 指定范围 / 机密）、对外发布版本开关',
      '权限与有效期：权限继承 / 文档级自定义授权、有效期至、到期提醒策略',
      '敏感内容扫描：提交前强制扫描，展示扫描结果与命中规则；阻断规则阻止提交',
      '操作：保存草稿、提交审批、取消'
    ],
    fields: [
      { name: '文档标题', control: '输入框', rule: '必填，2–60 字；同空间重名警告但允许' },
      { name: '所属空间', control: '下拉', rule: '必填；切换空间时目录下拉联动刷新' },
      { name: '所属目录', control: '下拉', rule: '必填；展示当前空间的分类树（含路径）' },
      { name: '文档模板', control: '下拉', rule: '可选；选择后填充正文骨架，不覆盖已填写正文前需确认（原型直接填充）' },
      { name: '文档类型', control: '单选', rule: '在线文档 / PDF / Word / 表格 / PPT；在线文档使用正文编辑，其余使用上传区' },
      { name: '摘要', control: '多行文本', rule: '≤200 字；用于列表与检索摘要' },
      { name: '正文', control: '多行文本 / 上传区', rule: '必填（≥10 字）；上传文件支持 PDF/DOCX/XLSX/PPTX，单文件 ≤100MB（原型模拟文件选择）' },
      { name: '标签', control: '多选 + 新建', rule: '最多 8 个；可从标签库选择或输入新增' },
      { name: '密级与可见范围', control: '单选卡片', rule: '默认继承空间；对外可见需开启「对外发布版本」并走对外发布审批；指定范围需选择组织/角色/用户；机密默认仅指定人可见' },
      { name: '对外发布版本', control: '开关', rule: '仅密级=对外可见时可开；开启后经销商可见（审批通过后生效）' },
      { name: '有效期至', control: '日期', rule: '默认 2027-12-31；到期自动标记已过期并提醒负责人' },
      { name: '到期提醒', control: '下拉', rule: '提前 30 / 7 / 1 天，默认 30 天' }
    ],
    interactions: [
      '选择模板 → 正文自动填充模板骨架，字段提示随模板展示',
      '点击「立即扫描」或「提交审批」→ 运行敏感规则：命中「阻断」阻止提交并列出规则与命中词；「转人工」提示将转安全管理员复核；「脱敏/提醒」提示但可继续',
      '「保存草稿」→ 校验标题/空间/目录后保存 draft，跳转文档详情并提示',
      '「提交审批」→ 校验 + 扫描通过 → 创建 pending 文档与审批单（对外可见走对外发布流程）→ 跳转审批页（无审批权限跳工作台）',
      '编辑已有文档（?id=）→ 预填内容；提交后生成「版本更新」审批单，审批通过后版本号 +0.1'
    ],
    permissions: {
      dataScope: '员工可创建草稿并提交（仅本人草稿可编辑）；知识管理员/审批人/管理员可编辑任意有权文档；经销商不可访问本页。',
      points: [
        { code: 'doc:create', name: '创建 / 上传文档', desc: '内部角色可用；经销商不可', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'doc:edit', name: '编辑文档', desc: '知识管理员、审批人、管理员；员工本人草稿', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'doc:submit', name: '提交审批', desc: '与创建/编辑权限一致', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'security:rule', name: '敏感规则配置', desc: '敏感词库与规则在安全页配置（系统/安全管理员）', roles: ['system_admin', 'security_admin'] }
      ]
    },
    exceptions: [
      { title: '必填校验失败', desc: '字段下方红字提示（如「请填写文档标题」「请选择所属空间」「正文至少 10 个字」），页面滚动到首个错误字段。' },
      { title: '敏感内容命中（阻断）', desc: '红色提示「命中阻断规则：内部机密代号「星火计划」，已阻止提交。请修改内容或联系安全管理员」；提交不生效。' },
      { title: '敏感内容命中（转人工 / 提醒）', desc: '橙色提示「命中规则：价格与底价信息（转人工），提交后将由安全管理员复核」或提醒后允许继续。' },
      { title: '无权限访问', desc: '经销商直链访问进入 403 页面「无权限访问该页面」。' },
      { title: '文件超限 / 格式不支持', desc: '提示允许的格式与 100MB 限制（模拟上传区给出示例文件与错误演示）。' }
    ]
  },

  approval: {
    id: 'approval', name: '文档审批', route: '#/approval', group: '知识内容', version: 'v1.0',
    positioning: '文档发布、版本更新、对外发布与权限变更的审批中心。审批人处理待办，提交人查看进度，知识管理员可配置审批流程模板。',
    features: [
      'Tab：待我审批（数量徽标）、我已处理、我发起的、审批流程配置（知识管理员/系统管理员）',
      '待我审批列表：单号、类型、标题、提交人、提交时间、当前节点、状态、操作（去审批）',
      '审批详情弹窗：文档信息与摘要、变更说明、版本对比（更新类）、风险扫描结果、流程时间线、审批意见、同意/驳回',
      '我已处理 / 我发起的：列表与结果查看（只读弹窗）',
      '审批流程配置：流程模板列表（名称、场景、节点、启用状态）、编辑节点（新增/删除节点）、启用停用'
    ],
    fields: [
      { name: '审批单列表', control: '表格', rule: '待我审批=status=pending；我已处理=approved/rejected；我发起的=submitterId 为当前用户' },
      { name: '审批意见', control: '多行文本', rule: '同意时选填；驳回时必填（≥2 字），未填提示「请填写驳回原因」' },
      { name: '同意按钮', control: '按钮', rule: '当前节点通过；若仍有后续节点则流转到下一节点；末节点通过后审批单完成并执行副作用（发布/更新/写入授权）' },
      { name: '驳回按钮', control: '按钮', rule: '审批单变 rejected，文档变 rejected，记录原因并通知提交人' },
      { name: '流程节点', control: '时间线', rule: '展示各节点名称、审批人、状态（已通过/待处理/待流转/已驳回）、时间、意见' },
      { name: '流程模板节点', control: '列表 + 添加/删除', rule: '节点包含名称与处理角色；至少保留 1 个节点；保存后立即生效用于新提交的审批' }
    ],
    interactions: [
      '点击「去审批」→ 打开审批详情弹窗，展示变更说明、扫描结果与流程时间线',
      '点击「同意」→ 若后续节点存在，流转并 toast「已同意，流转至下一节点：xxx」；若为末节点，toast「审批通过，文档已发布/更新/授权已生效」并刷新列表与文档状态',
      '点击「驳回」→ 校验原因 → 更新状态为已驳回并 toast；文档状态回写为已驳回',
      '审批动作写入操作日志；被处理条目从待我审批消失，进入我已处理'
    ],
    permissions: {
      dataScope: '审批人可查看审批单对应文档的摘要与变更说明（不越过文档密级读取正文，涉密审批记录留痕）；经销商与普通员工不可访问本页（员工在工作台查看我的提交）。',
      points: [
        { code: 'approval:view', name: '查看审批中心', desc: '知识管理员、审批人、管理员', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'approval:approve', name: '同意审批', desc: '知识管理员、审批人、管理员', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'approval:reject', name: '驳回审批', desc: '同上，必须填写原因', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'approval:config', name: '审批流程配置', desc: '知识管理员、系统管理员、安全管理员', roles: ['knowledge_admin', 'system_admin', 'security_admin'] }
      ]
    },
    exceptions: [
      { title: '无待审批', desc: '显示「暂无待你审批的单据」空态；「我已处理」「我发起的」为空时提示「暂无记录」。' },
      { title: '驳回未填原因', desc: '意见框下方红字「请填写驳回原因（至少 2 个字）」，不提交。' },
      { title: '审批单已被处理', desc: '提示「该审批单已被处理，请刷新列表」并关闭弹窗刷新。' },
      { title: '流程模板节点不足', desc: '保存时提示「至少保留 1 个审批节点」。' }
    ]
  },

  permission: {
    id: 'permission', name: '权限管理', route: '#/permission', group: '权限与安全', version: 'v1.0',
    positioning: '权限与身份治理中心（系统管理员/安全管理员）：维护组织与用户、角色分配（一人多角色）、文档级授权与有效期，并提供可见性校验工具验证内部/经销商隔离。',
    features: [
      'Tab 组织与用户：组织树（总部 5 部门 / 外部经销商 3 家）+ 用户表（姓名、账号、组织、身份域、角色标签、状态、配置角色）',
      '角色配置弹窗：为用户勾选角色（一人多角色），实时预览有效权限（可见页面、可见文档数），经销商域禁用内部角色',
      'Tab 角色管理：7 类角色定义（编码、身份域、职责、默认页面、用户数、权限点）',
      'Tab 权限配置：选择文档 → 查看密级/继承说明与文档级授权表（主体、类型、级别、来源、有效期、状态、移除）；添加授权（主体类型/主体/级别/有效期/说明）',
      '可见性校验工具：选择用户 + 文档 → 输出「可见 / 不可见」与原因列表（身份域、密级、授权、状态）',
      'Tab 隔离规则：R1–R8 规则卡片与内部/经销商域对照'
    ],
    fields: [
      { name: '组织树节点', control: '树形', rule: '点击筛选该组织（含下级）用户；显示用户数' },
      { name: '角色勾选框', control: '多选', rule: '内部角色可多选（并集）；经销商域用户内部角色禁用并提示「经销商域不可授予内部角色」' },
      { name: '资源选择', control: '下拉', rule: '列出全部文档（含密级标识）；切换后刷新授权表与继承说明' },
      { name: '授权主体类型', control: '单选：组织 / 角色 / 用户 / 经销商组织', rule: '资源为内部/受限/机密文档时，经销商组织与经销商用户选项禁用并提示「内部文档不可授予经销商域」' },
      { name: '权限级别', control: '单选：查看 / 下载 / 编辑 / 管理', rule: '默认查看；下载含查看' },
      { name: '授权有效期', control: '单选：永久 / 30 天 / 90 天 / 自定义日期', rule: '默认 30 天；到期自动失效；写入授权记录 expireAt' },
      { name: '可见性校验', control: '用户下拉 + 文档下拉 + 校验按钮', rule: '输出可见布尔值、命中规则与原因列表' }
    ],
    interactions: [
      '保存角色分配 → 更新用户角色标签、角色用户数、有效权限预览；写入操作日志；若修改的是演示身份，切回该视角后导航同步变化',
      '添加授权 → 校验主体与密级合法性 → 写入文档 grants（记录 grantedBy/时间/有效期/来源）→ toast 并写日志',
      '移除授权 → 二次确认 → 从文档 grants 移除并写日志；到期授权自动显示「已过期」',
      '可见性校验 → 实时计算并展示原因（如「身份域隔离：经销商域不可访问仅内部文档」「已命中文档级授权：组织 销售部 查看」）'
    ],
    permissions: {
      dataScope: '仅系统管理员、安全管理员可访问；可管理全部文档授权与用户角色；经销商与普通员工不可见。',
      points: [
        { code: 'org:manage', name: '组织与用户管理', desc: '系统管理员', roles: ['system_admin'] },
        { code: 'role:assign', name: '角色分配（一人多角色）', desc: '系统管理员、安全管理员', roles: ['system_admin', 'security_admin'] },
        { code: 'permission:grant', name: '新增文档级授权', desc: '系统管理员、安全管理员', roles: ['system_admin', 'security_admin'] },
        { code: 'permission:revoke', name: '移除文档级授权', desc: '系统管理员、安全管理员', roles: ['system_admin', 'security_admin'] },
        { code: 'permission:check', name: '可见性校验', desc: '系统管理员、安全管理员', roles: ['system_admin', 'security_admin'] }
      ]
    },
    exceptions: [
      { title: '给内部文档授权经销商', desc: '主体选项禁用并提示「内部文档不可授予经销商域（身份域隔离 R1）」；强行提交被拦截。' },
      { title: '资源无文档级授权', desc: '授权表显示空态「当前仅继承空间权限，未配置文档级授权」+ 添加授权按钮。' },
      { title: '授权已过期', desc: '授权行显示「已过期」灰色徽标，不再生效；可重新授权。' },
      { title: '校验结果为不可见', desc: '展示原因列表（如身份域隔离 / 密级不足 / 未命中授权 / 文档未发布），并给出处理建议。' }
    ]
  },

  security: {
    id: 'security', name: '安全与分享管控', route: '#/security', group: '权限与安全', version: 'v1.0',
    positioning: '内容安全与分享治理中心（系统管理员/安全管理员）：维护敏感内容扫描规则与词库、配置分享策略、管理分享链接与安全事件处置。',
    features: [
      'Tab 敏感内容管控：扫描规则表（规则、类型、动作、命中数、启停）；敏感词库（词、分类、动作、启停、删除、新增）；最近扫描记录',
      'Tab 分享管控：分享策略开关（禁止内部/机密对外分享、经销商域内分享、需登录、默认 7 天、水印、防复制、外发审批）；分享链接列表（文档、创建人、范围、创建/到期、访问量、提取码、状态、撤销）',
      'Tab 安全事件：越权拦截、敏感命中、外发审批、分享撤销等事件列表'
    ],
    fields: [
      { name: '规则启用开关', control: '开关', rule: '停用后扫描不再命中该规则；变更写操作日志' },
      { name: '新增敏感词', control: '输入框 + 分类 + 动作', rule: '必填，去重；动作：阻断 / 转人工 / 脱敏 / 提醒；保存后立即用于上传扫描' },
      { name: '分享策略开关', control: '开关', rule: '即时生效并写日志；策略影响文档详情分享入口的可用性' },
      { name: '分享链接撤销', control: '按钮', rule: '二次确认后状态变「已撤销」，链接立即失效；记录操作日志与安全事件' }
    ],
    interactions: [
      '新增/删除敏感词 → 词库表与规则命中数更新 → toast 提示',
      '切换分享策略 → 状态徽标变化 + toast「策略已更新」+ 操作日志',
      '点击「撤销」→ 确认弹窗 → 分享链接状态变为「已撤销」，撤销按钮禁用',
      '切换 Tab 不改变页面路由，页面文档保持为 P09'
    ],
    permissions: {
      dataScope: '仅系统管理员、安全管理员可访问；词库与策略为全局配置；安全事件中的敏感正文片段打码展示。',
      points: [
        { code: 'security:rule', name: '敏感规则 / 词库 / 分享策略维护', desc: '系统管理员、安全管理员', roles: ['system_admin', 'security_admin'] },
        { code: 'share:revoke', name: '撤销分享链接', desc: '系统管理员、安全管理员', roles: ['system_admin', 'security_admin'] },
        { code: 'security:audit', name: '查看与处置安全事件', desc: '系统管理员、安全管理员', roles: ['system_admin', 'security_admin'] }
      ]
    },
    exceptions: [
      { title: '敏感词重复', desc: '提示「该敏感词已存在，请勿重复添加」。' },
      { title: '扫描记录为空', desc: '显示「暂无扫描命中记录」空态。' },
      { title: '无分享链接', desc: '显示「暂无分享链接」空态与说明。' },
      { title: '非管理员访问', desc: '直链进入 403 页面，并记录越权拦截事件。' }
    ]
  },

  search: {
    id: 'search', name: '全文检索', route: '#/search', group: '智能应用', version: 'v1.0',
    positioning: '统一检索入口：关键词检索知识库文档，结果严格按当前用户权限过滤（先鉴权后检索），支持筛选、分面、排序、高亮摘要、空态引导，并记录检索行为用于指标统计。',
    features: [
      '检索头部：搜索框（支持回车）、检索按钮、知识范围提示（当前视角可检索文档数）',
      '热门检索词与最近搜索（点击可快速检索）',
      '筛选栏：空间、类型、标签、时间（不限/近 7/30/90 天）、排序（相关度/最新/最热）',
      '分面与结果：结果计数与耗时、各空间命中数分面、结果列表（标题高亮、摘要片段高亮、路径、版本、更新时间、访问量、标签、密级徽标）',
      '无结果空态：提示、清除筛选、热门词、「向 AI 提问」入口',
      '经销商视角提示：仅检索对外版已发布资料'
    ],
    fields: [
      { name: '搜索关键词', control: '输入框', rule: '支持空格分词（AND 匹配）与中文子串；标题×6、标签×4、摘要×3、正文×1 加权；回车或点击检索' },
      { name: '空间筛选', control: '下拉', rule: '仅列当前视角可见空间；选择后结果与分面按空间过滤' },
      { name: '类型 / 标签 / 时间', control: '下拉', rule: '与关键词为 AND 关系；时间按文档更新时间距今过滤' },
      { name: '排序', control: '下拉', rule: '相关度（默认，分数降序）；最新（更新时间降序）；最热（访问量降序）' },
      { name: '结果项', control: '列表项', rule: '点击标题或「查看」进入文档详情；「收藏」切换收藏状态' }
    ],
    interactions: [
      '输入关键词回车 → 检索并在结果列表上方显示「共 N 条结果 · 耗时 Xms」；结果为空显示空态',
      '修改筛选/排序 → 即时刷新结果与分面计数（不新增搜索历史）',
      '点击结果 → 记录点击并跳转文档详情（#/doc-detail?id=xxx）',
      '点击「向 AI 提问」→ 跳转 AI 问答页并自动发送当前关键词问题'
    ],
    permissions: {
      dataScope: '仅检索 visibleDocs(当前用户) 内状态为已发布/已过期的文档；经销商仅对外版；草稿/待审批/驳回/归档不进入检索。',
      points: [
        { code: 'search:use', name: '使用全文检索', desc: '所有角色；结果按 doc:view 数据范围过滤', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] },
        { code: 'doc:favorite', name: '结果收藏', desc: '所有登录角色', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] }
      ]
    },
    exceptions: [
      { title: '零结果', desc: '显示「未找到与「xxx」相关的文档」+ 建议（检查关键词/清除筛选）+ 热门检索词 +「向 AI 提问」按钮；无结果检索计入零结果率。' },
      { title: '经销商检索内部关键词', desc: '结果为空并显示提示「当前为经销商视角，仅检索对外版资料；如需内部资料请联系渠道运营经理」，不泄露内部文档存在性。' },
      { title: '关键词为空', desc: '提示「请输入检索关键词」，不发起检索。' },
      { title: '筛选过严', desc: '显示「当前筛选下无结果」并提供「清除筛选」按钮。' }
    ]
  },

  qa: {
    id: 'qa', name: 'AI 智能问答', route: '#/qa', group: '智能应用', version: 'v1.0',
    positioning: '基于知识库的 RAG 智能问答：多轮对话、流式回答、强制引用溯源（[n] 可展开查看原文片段）、无依据拒答与越权隔离，并提供点赞/点踩反馈用于持续优化。',
    features: [
      '会话侧栏：新建对话、历史会话列表（标题为首个问题）',
      '知识范围条：当前视角可检索文档数、身份域说明（经销商仅对外版）',
      '推荐问题（按角色区分：内部员工含 SOP，经销商为对外政策/产品问题）',
      '对话区：用户消息、AI 回答（含 [n] 引用角标、依据来源卡片、展开原文、查看原文、有用/没用反馈、推荐追问）',
      '输入区：多行输入、发送按钮、Enter 发送（Shift+Enter 换行）；回答中禁用发送',
      '拒答与隔离：无依据拒答（no_basis）、无权限拒答（permission），引用不来自无权文档'
    ],
    fields: [
      { name: '问题输入', control: '多行文本', rule: '必填，1–500 字；发送后清空并追加用户消息；回答中禁用' },
      { name: '引用角标 [n]', control: '可点击', rule: '点击滚动/展开对应引用卡片；引用卡片展示文档标题、章节、原文摘录、版本、更新时间、相关度' },
      { name: '展开原文 / 查看原文', control: '按钮', rule: '展开显示更长原文片段；「查看原文」跳转对应文档详情（若当前视角仍可见）' },
      { name: '有用 / 没用', control: '按钮', rule: '单选反馈，记录 qa_feedback；点踩后可补充原因（原型简化为提示）' },
      { name: '推荐追问', control: '标签按钮', rule: '点击即发送该问题，形成多轮对话' }
    ],
    interactions: [
      '发送问题 → 显示「正在检索知识库…」→ 约 400ms 后返回带引用的回答（多轮上下文：区域/结算等追问自动补全主题）',
      '点击 [1] 或「依据来源」→ 展开引用卡片与原文摘录；点击「查看原文」→ 跳转文档详情',
      '经销商问内部话题（如销售提成）→ 返回越权拒答：说明当前视角仅可访问对外版资料，不泄露内部文档标题与内容',
      '提问库外问题（如天气）→ 返回无依据拒答，不编造答案',
      '点击「新对话」→ 清空当前会话并新建会话；历史会话可切换查看'
    ],
    permissions: {
      dataScope: '检索与引用均限定在 visibleDocs(当前用户) 内且优先已发布最新版本；经销商仅对外版；越权问题拒答并记录。',
      points: [
        { code: 'qa:ask', name: '发起提问', desc: '所有登录角色，检索范围按权限过滤', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] },
        { code: 'qa:citation', name: '查看引用与原文', desc: '引用仅来自有权文档；越权文档不展示', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] },
        { code: 'qa:feedback', name: '回答反馈', desc: '所有登录角色', roles: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'] }
      ]
    },
    exceptions: [
      { title: '无依据拒答', desc: '「知识库中未找到可依据的资料，暂时无法回答这个问题。你可以换一种说法、补充关键词，或联系知识管理员补充资料。」不输出推测内容。' },
      { title: '无权限拒答（经销商问内部资料）', desc: '「该问题涉及内部资料，当前为经销商视角，仅可访问对外版资料，无法回答。你可以询问经销商返利、促销政策、产品规格等对外内容。」' },
      { title: '无权限拒答（受限/机密）', desc: '「该问题涉及仅向指定组织开放/内部机密的资料，你当前的身份暂无查看权限，无法回答。如需访问请联系知识管理员申请授权。」' },
      { title: '过期资料提示', desc: '仅命中过期文档时回答中标注「依据来自已过期文档（有效期至 X），请以最新政策为准」。' },
      { title: '模型超时 / 服务异常', desc: '显示「回答生成超时，请重试」并提供重试按钮（原型以提示模拟）。' }
    ]
  },

  dashboard: {
    id: 'dashboard', name: '知识数据看板', route: '#/dashboard', group: '数据运营', version: 'v1.0',
    positioning: '知识使用与治理的数据全景（知识管理员/审批人/管理员）：按时间范围与角色域查看文档访问、检索、AI 问答效果与治理待办，支持导出当前视图报表。',
    features: [
      '筛选栏：时间范围（近 7 / 30 / 90 天）、角色域（全部 / 内部员工 / 经销商）、数据更新至（T+1）与口径版本提示',
      'KPI 卡（8）：文档总数、新增文档、文档访问量 PV、访问用户数 UV、检索次数、零结果率、问答提问数、有效回答率',
      '二级指标条：文档访问覆盖率、平均阅读时长、检索点击率、引用覆盖率、好评率、过期文档数',
      '图表：访问与检索趋势（折线）、空间访问分布（条形）、热门文档 TOP5、检索热词 TOP6、问答效果趋势（有效回答率/好评率）',
      '治理待办：过期文档、7 天内到期、待审批、低效文档、未命中问题 TOP5；可跳转对应页面',
      '导出报表：生成当前筛选视图 CSV（真实下载）并写操作日志'
    ],
    fields: [
      { name: '时间范围', control: '按钮组', rule: '近 7 / 30 / 90 天切换整套数据集；默认近 7 天' },
      { name: '角色域', control: '下拉', rule: '全部 / 内部员工 / 经销商；经销商域访问/检索/问答按占比缩放，热门文档与热词切换为对外资料集合' },
      { name: 'KPI 卡', control: '指标卡', rule: '展示数值与口径提示；文档总数/过期文档数/待审批由原型数据实时计算' },
      { name: '导出报表', control: '按钮', rule: '按当前筛选生成 CSV，文件名 知识数据看板_{起}_{止}_{角色域}.csv；导出记录与操作日志追加' }
    ],
    interactions: [
      '切换时间范围/角色域 → 全部 KPI、趋势、分布、排行、热词、治理待办同步更新，toast 提示口径',
      '点击治理待办项 → 跳转过期文档/审批页/检索（按模块）',
      '点击「导出报表」→ 浏览器下载 CSV，toast「已导出 ...csv（演示导出）」'
    ],
    permissions: {
      dataScope: '知识管理员、审批人、系统管理员、安全管理员可见；数据按角色域聚合，不展示机密文档明细标题；经销商与普通员工不可见。',
      points: [
        { code: 'analytics:view', name: '查看数据看板', desc: '知识管理员、审批人、管理员', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'analytics:export', name: '导出看板报表', desc: '知识管理员、审批人、管理员', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] }
      ]
    },
    exceptions: [
      { title: '筛选无数据', desc: '显示「该筛选条件下暂无数据」空态与重置筛选按钮。' },
      { title: '分母为 0', desc: '比率类指标展示「—」，不显示 0%。' },
      { title: '无权限访问', desc: '普通员工/经销商直链访问显示 403 无权限页面并记录越权拦截。' },
      { title: '导出超限', desc: '超过 100,000 行提示缩小时间范围（方案口径；原型数据量小）。' }
    ]
  },

  reports: {
    id: 'reports', name: '报表中心', route: '#/reports', group: '数据运营', version: 'v1.0',
    positioning: '标准化报表的查看、导出与订阅中心：提供文档访问、检索分析、问答效果、内容治理、权限与安全审计五类报表，支持按筛选预览并导出真实 CSV。',
    features: [
      '报表目录（左侧）：5 类报表卡片，展示说明与最近生成时间，点击切换',
      '报表预览（右侧）：筛选（时间范围、空间）、汇总说明、数据表格（前 12 行预览）、导出 CSV 按钮、订阅按钮',
      '导出记录：展示最近导出文件名、报表、行数、操作人、时间',
      '订阅配置弹窗：选择报表、频率（日报/周报）、接收人（飞书群/个人）'
    ],
    fields: [
      { name: '报表选择', control: '列表', rule: '点击切换当前报表；文档访问/治理/审计为动态数据，检索/问答为模拟明细' },
      { name: '时间范围', control: '下拉：近 7 天 / 近 30 天 / 近 90 天', rule: '影响导出文件名日期区间与页头展示' },
      { name: '空间筛选', control: '下拉：全部空间 / 各空间', rule: '按空间过滤访问与治理报表行' },
      { name: '导出 CSV', control: '按钮', rule: '生成当前筛选视图 CSV（UTF-8 BOM），文件名 {报表名}_{开始日期}_{结束日期}_{角色域}.csv' },
      { name: '订阅', control: '弹窗表单', rule: '选择频率与接收飞书群后保存，toast 提示（演示）' }
    ],
    interactions: [
      '点击报表卡片 → 右侧标题、说明、表头与数据切换',
      '修改筛选 → 预览表格与汇总数即时更新',
      '点击「导出 CSV」→ 下载文件 + 追加导出记录 + 操作日志 + toast',
      '点击「订阅」→ 弹窗选择后保存，toast「订阅已创建（演示）」'
    ],
    permissions: {
      dataScope: '知识管理员、审批人、系统管理员、安全管理员可见；导出数据限定在当前筛选与查看者权限内；机密文档明细不进入报表；导出写审计日志。',
      points: [
        { code: 'report:view', name: '查看报表', desc: '知识管理员、审批人、管理员', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'report:export', name: '导出 CSV', desc: '知识管理员、审批人、管理员', roles: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'] },
        { code: 'report:subscribe', name: '订阅报表', desc: '知识管理员、系统管理员、安全管理员', roles: ['knowledge_admin', 'system_admin', 'security_admin'] }
      ]
    },
    exceptions: [
      { title: '所选筛选无数据', desc: '表格区域显示「暂无数据」空态；导出按钮禁用并提示。' },
      { title: '无导出权限', desc: '订阅/导出按钮不展示；直链访问页面显示 403。' },
      { title: '导出进行中', desc: '按钮显示「导出中…」并禁用，完成后恢复。' }
    ]
  },

  system: {
    id: 'system', name: '系统管理', route: '#/system', group: '系统', version: 'v1.0',
    positioning: '平台集成与系统治理中心（系统管理员/安全管理员）：管理飞书与业务中台连接器、SSO 登录配置、开放 API 密钥与调用方，并查看/导出全量操作日志。',
    features: [
      'Tab 飞书与中台对接：连接器卡片（状态、能力、最近同步、测试连接/配置按钮）、同步日志表',
      'Tab SSO 配置：登录提供方（飞书 OAuth2 / 中台 OIDC / 本地应急）、账号映射规则、登录策略开关、测试登录',
      'Tab 开放 API：API 密钥表（名称、用途、知识范围、限流、模式、状态、最近调用、操作）、接口列表、新建密钥',
      'Tab 操作日志：筛选（模块、动作、结果、关键词）、日志表、详情弹窗、导出 CSV'
    ],
    fields: [
      { name: '连接器状态', control: '卡片', rule: '已连接 / 待配置；「测试连接」模拟返回结果并写日志' },
      { name: 'SSO 开关', control: '开关', rule: '强制 SSO、管理员双因子、会话超时、JIT 自动建号；保存写操作日志' },
      { name: 'API 密钥', control: '表格 + 按钮', rule: '新建密钥（名称、用途、知识范围、限流）生成掩码密钥；启用/停用即时生效并写日志' },
      { name: '操作日志筛选', control: '下拉 + 输入框', rule: '模块（全部/文档/审批/权限/安全/系统）、动作、结果、关键词（操作人/对象/详情模糊匹配）' },
      { name: '操作日志导出', control: '按钮', rule: '导出当前筛选结果为 CSV（文件名 权限与安全审计报表_{日期}_{日期}_全部.csv）并追加导出日志' }
    ],
    interactions: [
      '点击「测试连接」→ toast 显示连通性结果（飞书/中台成功；供应链提示待配置）并写操作日志',
      '切换 SSO 策略开关 → 即时更新 + toast + 操作日志',
      '新建 API 密钥 → 弹窗填写 → 生成掩码密钥（仅展示一次）+ 写入密钥表 + 日志',
      '操作日志按筛选实时刷新；点击「详情」查看完整记录；「导出 CSV」生成真实文件'
    ],
    permissions: {
      dataScope: '仅系统管理员、安全管理员可访问；操作日志只读不可删除；日志详情对敏感字段脱敏。',
      points: [
        { code: 'system:integration', name: '飞书/中台连接器管理', desc: '系统管理员', roles: ['system_admin'] },
        { code: 'sso:config', name: 'SSO 登录配置', desc: '系统管理员', roles: ['system_admin'] },
        { code: 'openapi:manage', name: '开放 API 密钥管理', desc: '系统管理员', roles: ['system_admin'] },
        { code: 'audit:view', name: '查看操作日志', desc: '系统管理员、安全管理员', roles: ['system_admin', 'security_admin'] },
        { code: 'audit:export', name: '导出操作日志', desc: '系统管理员、安全管理员', roles: ['system_admin', 'security_admin'] }
      ]
    },
    exceptions: [
      { title: '连接测试失败', desc: 'toast 显示失败原因（凭证无效/网络超时）并提示检查配置；记录失败日志（运营侧）。' },
      { title: '待配置连接器', desc: '「测试连接」提示「请先完成凭证配置」；卡片显示待配置徽标。' },
      { title: '日志无匹配', desc: '表格显示「未找到符合条件的日志」空态与清除筛选按钮。' },
      { title: '无权限访问', desc: '非管理员直链进入 403 页面并记录越权拦截事件。' }
    ]
  }
};
