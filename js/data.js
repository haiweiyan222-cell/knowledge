/* 知源 · 企业知识库平台 演示原型 —— 模拟数据层（全部为虚构演示数据） */
window.MOCK_DATA = (function () {
  const TODAY = '2026-12-25';

  const ORGS = [
    { id: 'org-hq', name: '总部', type: 'internal', parentId: null, desc: '内部员工组织' },
    { id: 'dept-product', name: '产品部', type: 'internal', parentId: 'org-hq', desc: '产品规划、规格与发布' },
    { id: 'dept-sales', name: '销售部', type: 'internal', parentId: 'org-hq', desc: '直销与大客户销售' },
    { id: 'dept-channel', name: '渠道运营部', type: 'internal', parentId: 'org-hq', desc: '经销商政策、渠道运营' },
    { id: 'dept-service', name: '客服中心', type: 'internal', parentId: 'org-hq', desc: '客服与售后支持' },
    { id: 'dept-it', name: '信息部', type: 'internal', parentId: 'org-hq', desc: '平台与系统管理' },
    { id: 'org-dealer', name: '外部经销商', type: 'external', parentId: null, desc: '经销商组织（经销商域）' },
    { id: 'dealer-east', name: '华东经销商', type: 'external', parentId: 'org-dealer', desc: '华东区域签约经销商' },
    { id: 'dealer-south', name: '华南经销商', type: 'external', parentId: 'org-dealer', desc: '华南区域签约经销商' },
    { id: 'dealer-north', name: '华北经销商', type: 'external', parentId: 'org-dealer', desc: '华北区域签约经销商' }
  ];

  const USERS = [
    { id: 'u-lin', name: '林晓', title: '销售代表', orgId: 'dept-sales', orgName: '总部·销售部', domain: 'internal', roles: ['employee'], email: 'lin.xiao@example.com', status: 'active', color: '#2563eb' },
    { id: 'u-zhou', name: '周敏', title: '渠道运营经理', orgId: 'dept-channel', orgName: '总部·渠道运营部', domain: 'internal', roles: ['employee', 'knowledge_admin', 'approver'], email: 'zhou.min@example.com', status: 'active', color: '#7c3aed' },
    { id: 'u-wang', name: '王强', title: '知识平台管理员', orgId: 'dept-it', orgName: '总部·信息部', domain: 'internal', roles: ['employee', 'system_admin', 'security_admin'], email: 'wang.qiang@example.com', status: 'active', color: '#0e7490' },
    { id: 'u-zhao', name: '赵磊', title: '产品部负责人', orgId: 'dept-product', orgName: '总部·产品部', domain: 'internal', roles: ['employee', 'approver'], email: 'zhao.lei@example.com', status: 'active', color: '#b45309' },
    { id: 'u-chen', name: '陈晓', title: '经销商运营专员', orgId: 'dealer-east', orgName: '华东经销商', domain: 'dealer', roles: ['dealer'], email: 'chen.xiao@east-dealer.example.com', status: 'active', color: '#0e9f6e' },
    { id: 'u-liu', name: '刘洋', title: '门店经理', orgId: 'dealer-south', orgName: '华南经销商', domain: 'dealer', roles: ['dealer'], email: 'liu.yang@south-dealer.example.com', status: 'active', color: '#64748b' }
  ];

  const ROLE_DEFS = [
    { code: 'employee', name: '内部员工', domain: 'internal', desc: '查阅内部/对外文档、检索、AI 问答、上传草稿、收藏订阅、申请权限', pages: 'P01–P03、P05、P06、P10、P11', color: 'blue' },
    { code: 'knowledge_admin', name: '知识管理员', domain: 'internal', desc: '空间、目录、标签、模板、文档全生命周期、过期治理、审批配置、看板报表', pages: 'P01–P07、P10–P13', color: 'purple' },
    { code: 'approver', name: '审批人', domain: 'internal', desc: '审批新文档发布、版本更新、对外发布与权限变更', pages: 'P01–P05、P07、P10–P13', color: 'amber' },
    { code: 'system_admin', name: '系统管理员', domain: 'internal', desc: '组织与用户、角色分配、资源授权、系统集成、SSO、开放 API、操作日志', pages: '全部页面', color: 'cyan' },
    { code: 'security_admin', name: '安全管理员', domain: 'internal', desc: '敏感内容规则与词库、分享管控、安全事件处置、审计', pages: '全部页面', color: 'cyan' },
    { code: 'dealer', name: '经销商', domain: 'dealer', desc: '仅对外版资料：查阅、检索、AI 问答、收藏、申请授权；不可上传/编辑/管理', pages: 'P01–P03、P05、P10、P11（仅对外数据）', color: 'green' },
    { code: 'ai_agent', name: 'AI 数字员工 / 服务账号', domain: 'service', desc: '通过开放 API 在授权知识范围内检索、问答、推送资料；无界面页面', pages: '仅开放 API', color: 'gray' }
  ];

  const SPACES = [
    { id: 'sp-product', name: '产品知识库', desc: '产品规格、产品手册、发布说明与常见问题', descDealer: '产品规格与对外发布资料', icon: 'cube', color: '#2563eb', ownerId: 'u-zhao', ownerName: '赵磊', orgName: '总部·产品部', visibility: 'internal_dealer', visibilityLabel: '内部 + 对外版', updatedAt: '2026-12-23', status: 'active' },
    { id: 'sp-dealer', name: '经销商政策库', desc: '经销商政策、返利结算、培训认证与市场支持', descDealer: '经销商政策、返利结算与市场支持', icon: 'handshake', color: '#0e9f6e', ownerId: 'u-zhou', ownerName: '周敏', orgName: '总部·渠道运营部', visibility: 'dealer', visibilityLabel: '对外可见（经销商）', updatedAt: '2026-12-24', status: 'active' },
    { id: 'sp-sop', name: '内部运营 SOP', desc: '销售、客服、交付与内部管理制度（仅内部）', descDealer: '', icon: 'flow', color: '#7c3aed', ownerId: 'u-zhou', ownerName: '周敏', orgName: '总部·渠道运营部', visibility: 'internal', visibilityLabel: '仅内部', updatedAt: '2026-12-19', status: 'active' },
    { id: 'sp-service', name: '客服知识库', desc: '常见问题、故障排查与话术库', descDealer: '常见问题与对外服务指引', icon: 'headset', color: '#0e7490', ownerId: 'u-zhou', ownerName: '周敏', orgName: '总部·渠道运营部', visibility: 'internal_dealer', visibilityLabel: '内部 + 对外版', updatedAt: '2026-12-16', status: 'active' }
  ];

  const CATEGORIES = [
    { id: 'cat-prod-spec', spaceId: 'sp-product', name: '产品规格', parentId: null },
    { id: 'cat-prod-manual', spaceId: 'sp-product', name: '产品手册', parentId: null },
    { id: 'cat-prod-release', spaceId: 'sp-product', name: '发布说明', parentId: null },
    { id: 'cat-prod-faq', spaceId: 'sp-product', name: '常见问题', parentId: null },
    { id: 'cat-dealer-policy', spaceId: 'sp-dealer', name: '渠道政策', parentId: null },
    { id: 'cat-dealer-rebate', spaceId: 'sp-dealer', name: '返利与结算', parentId: 'cat-dealer-policy' },
    { id: 'cat-dealer-promo', spaceId: 'sp-dealer', name: '促销与市场支持', parentId: 'cat-dealer-policy' },
    { id: 'cat-dealer-train', spaceId: 'sp-dealer', name: '培训认证', parentId: null },
    { id: 'cat-dealer-store', spaceId: 'sp-dealer', name: '门店运营', parentId: null },
    { id: 'cat-sop-sales', spaceId: 'sp-sop', name: '销售 SOP', parentId: null },
    { id: 'cat-sop-service', spaceId: 'sp-sop', name: '客服 SOP', parentId: null },
    { id: 'cat-sop-delivery', spaceId: 'sp-sop', name: '交付实施', parentId: null },
    { id: 'cat-sop-policy', spaceId: 'sp-sop', name: '内部制度', parentId: null },
    { id: 'cat-svc-faq', spaceId: 'sp-service', name: '常见问题', parentId: null },
    { id: 'cat-svc-trouble', spaceId: 'sp-service', name: '故障排查', parentId: null },
    { id: 'cat-svc-script', spaceId: 'sp-service', name: '话术库', parentId: null }
  ];

  const TAGS = [
    { id: 'tag-new', name: '新品', group: '产品', docs: 0, status: 'enabled' },
    { id: 'tag-spec', name: '产品规格', group: '产品', docs: 0, status: 'enabled' },
    { id: 'tag-install', name: '安装', group: '产品', docs: 0, status: 'enabled' },
    { id: 'tag-rebate', name: '返利', group: '政策', docs: 0, status: 'enabled' },
    { id: 'tag-policy', name: '渠道政策', group: '政策', docs: 0, status: 'enabled' },
    { id: 'tag-promo', name: '促销', group: '政策', docs: 0, status: 'enabled' },
    { id: 'tag-aftersale', name: '售后', group: '售后', docs: 0, status: 'enabled' },
    { id: 'tag-return', name: '退货', group: '售后', docs: 0, status: 'enabled' },
    { id: 'tag-warranty', name: '保修', group: '售后', docs: 0, status: 'enabled' },
    { id: 'tag-sop', name: 'SOP', group: '流程', docs: 0, status: 'enabled' },
    { id: 'tag-faq', name: 'FAQ', group: '售后', docs: 0, status: 'enabled' },
    { id: 'tag-training', name: '培训', group: '政策', docs: 0, status: 'enabled' },
    { id: 'tag-trouble', name: '故障排查', group: '售后', docs: 0, status: 'enabled' },
    { id: 'tag-internal', name: '内部资料', group: '其他', docs: 0, status: 'enabled' },
    { id: 'tag-compliance', name: '合规', group: '其他', docs: 0, status: 'enabled' }
  ];

  const TEMPLATES = [
    { id: 'tpl-spec', name: '产品规格说明书', desc: '适用于产品规格、参数与部署环境说明，供售前与交付使用。', fields: ['产品名称', '型号', '核心参数', '接口与协议', '部署环境', '版本说明'], used: 6, owner: '赵磊', updatedAt: '2026-11-20', body: '一、产品概述\n（填写产品定位、适用场景与核心能力）\n\n二、核心参数\n（填写处理器、内存、接口、工作温度、功耗等参数）\n\n三、接口与协议\n（填写支持的协议与接口类型）\n\n四、部署环境\n（填写安装方式、供电与环境要求）' },
    { id: 'tpl-policy', name: '经销商政策通知', desc: '适用于经销商政策、返利、促销等对外通知类文档。', fields: ['政策名称', '适用渠道', '生效日期', '政策条款', '结算方式', '附则'], used: 4, owner: '周敏', updatedAt: '2026-12-22', body: '一、政策名称与适用范围\n（填写政策名称、适用渠道与区域）\n\n二、生效日期\n（填写起止日期）\n\n三、政策条款\n（逐条列出返利/促销/支持政策）\n\n四、结算方式\n（填写核算周期与发放方式）\n\n五、附则\n（填写解释权、咨询方式与附则）' },
    { id: 'tpl-sop', name: 'SOP 操作手册', desc: '适用于销售、客服、交付等标准操作流程。', fields: ['流程名称', '适用岗位', '操作步骤', '注意事项', '检查清单'], used: 8, owner: '周敏', updatedAt: '2026-10-15', body: '一、流程目的与适用范围\n（填写流程目标与适用岗位）\n\n二、操作步骤\n1. （步骤一）\n2. （步骤二）\n\n三、注意事项\n（填写关键风险点）\n\n四、检查清单\n（填写完成标准）' },
    { id: 'tpl-faq', name: 'FAQ 问答模板', desc: '适用于常见问题、故障排查与对外答疑文档。', fields: ['问题', '适用产品', '标准答案', '关联文档'], used: 5, owner: '周敏', updatedAt: '2026-11-25', body: 'Q1：（填写问题）\nA1：（填写标准答案与处理建议）\n\nQ2：（填写问题）\nA2：（填写标准答案与处理建议）' }
  ];

  /* ---------------- 文档 ---------------- */
  const DOCS = [
    {
      id: 'd01', title: '星云 X3 智能网关产品规格书', spaceId: 'sp-product', categoryId: 'cat-prod-spec', type: 'PDF', tags: ['新品', '产品规格'],
      ownerId: 'u-zhao', ownerName: '赵磊', ownerOrg: '总部·产品部', version: 'v2.1', status: 'published', visibility: 'dealer', external: true,
      createdAt: '2026-08-20', updatedAt: '2026-11-18', expireAt: '2027-06-30', remindDays: 30, views: 1286, downloads: 86, favorites: 34,
      summary: '星云 X3 智能网关的完整技术规格、接口定义与部署环境要求，适用于经销商售前选型与项目交付。',
      body: [
        { h: '产品概述', p: '星云 X3 是面向中小型工业现场的智能网关，支持 Modbus、MQTT、OPC UA 等主流协议，内置边缘计算与断网续传能力，可用于设备数据采集、协议转换与本地联动控制。' },
        { h: '核心参数', p: '处理器：四核 ARM Cortex-A53 1.6GHz；内存：2GB DDR4；存储：16GB eMMC；网络接口：2×千兆网口、1×RS485、1×RS232、Wi-Fi 6 双频、4G Cat.1（可选）；工作温度：-20℃ ~ 70℃；供电：DC 12V–24V；整机功耗：≤ 8W；防护等级：IP30。' },
        { h: '接口与协议', p: '支持 Modbus TCP/RTU、MQTT 3.1.1、OPC UA、BACnet IP；内置星云 OS 4.0，支持容器化应用部署；上行支持 MQTT over TLS 与 HTTPS 加密传输。' },
        { h: '部署环境', p: '安装方式：DIN 导轨或壁挂；推荐使用独立 24V 电源；部署间距 ≥ 5cm 保证散热；需提前在星云云平台完成设备注册与授权码绑定。' },
        { h: '版本说明', p: 'v2.1 更新 Wi-Fi 7 并发参数说明与整机功耗指标，新增 OPC UA 证书配置要求。' }
      ],
      versions: [
        { version: 'v2.1', author: '赵磊', date: '2026-11-18', note: '更新 Wi-Fi 7 并发参数与功耗说明', current: true },
        { version: 'v2.0', author: '赵磊', date: '2026-09-12', note: '新增 4G Cat.1 选配与 IP30 防护说明' },
        { version: 'v1.9', author: '赵磊', date: '2026-08-20', note: '首发版本' }
      ],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd02', title: '星云 X3 快速安装与部署手册', spaceId: 'sp-product', categoryId: 'cat-prod-manual', type: 'PDF', tags: ['安装', '产品规格'],
      ownerId: 'u-zhao', ownerName: '赵磊', ownerOrg: '总部·产品部', version: 'v1.4', status: 'published', visibility: 'dealer', external: true,
      createdAt: '2026-07-15', updatedAt: '2026-10-08', expireAt: '2026-12-31', remindDays: 30, views: 864, downloads: 132, favorites: 21,
      summary: '星云 X3 从开箱、硬件安装、配网到云平台绑定的完整操作步骤与常见问题。',
      body: [
        { h: '安装前准备', p: '确认包装清单包含网关主机、24V 电源适配器、DIN 导轨卡扣、快速指南与合格证；准备可用的有线网络与电源插座；确认已获取设备授权码。' },
        { h: '硬件安装步骤', p: '1）将网关固定在 DIN 导轨或墙面；2）连接电源并确认 PWR 指示灯常亮；3）使用网线连接 LAN 口与交换机；4）上电约 90 秒后系统启动完成，SYS 指示灯呈绿色呼吸状态。' },
        { h: '配网与平台绑定', p: '使用手机连接网关热点 Xingyun-X3-XXXX，打开星云云助手 App 完成 Wi-Fi 配网；在星云云平台「设备管理」中输入设备 SN 与授权码完成绑定；绑定成功后设备状态变为「在线」。' },
        { h: '常见安装问题', p: '若 PWR 灯不亮，检查电源规格是否为 12V–24V 且极性正确；若 SYS 灯红色常亮，长按复位键 10 秒恢复出厂设置后重新配网；若平台显示离线，检查防火墙是否放行 MQTT 8883 与 HTTPS 443 端口。' }
      ],
      versions: [
        { version: 'v1.4', author: '赵磊', date: '2026-10-08', note: '更新配网步骤与指示灯说明', current: true },
        { version: 'v1.3', author: '赵磊', date: '2026-07-15', note: '首发版本' }
      ],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd03', title: '星云 X3 常见问题（对外版）', spaceId: 'sp-product', categoryId: 'cat-prod-faq', type: '在线文档', tags: ['FAQ', '新品', '售后'],
      ownerId: 'u-zhao', ownerName: '赵磊', ownerOrg: '总部·产品部', version: 'v1.2', status: 'published', visibility: 'dealer', external: true,
      createdAt: '2026-10-15', updatedAt: '2026-11-25', expireAt: '2027-03-31', remindDays: 30, views: 3120, downloads: 40, favorites: 66,
      summary: '星云 X3 连接、重置、保修、协议与固件升级等高频问题解答（经销商与客户可直接查阅）。',
      body: [
        { h: '设备无法连接平台怎么办？', p: '先确认设备网络指示灯状态，绿色常亮表示已联网；检查路由器是否开启 DHCP；在云平台核对设备 SN 与授权码是否一致；仍无法解决时导出诊断日志并联系经销商技术支持。' },
        { h: '如何重置网关？', p: '长按机身 RESET 键 10 秒，SYS 指示灯快闪后松开，设备恢复出厂设置，需重新配网与绑定。' },
        { h: '保修期是多久？', p: '整机保修 24 个月，电源适配器保修 12 个月，保修期自发货之日起计算；非人为损坏可申请免费维修或更换。' },
        { h: '支持哪些接入协议？', p: '支持 Modbus TCP/RTU、MQTT、OPC UA 与 BACnet IP，可通过星云 OS 应用市场扩展更多协议插件。' },
        { h: '固件如何升级？', p: '在云平台「设备详情-固件管理」中选择目标版本下发升级任务，升级期间请勿断电，约 3–5 分钟完成。' }
      ],
      versions: [
        { version: 'v1.2', author: '赵磊', date: '2026-11-25', note: '新增固件升级与协议插件说明', current: true },
        { version: 'v1.1', author: '赵磊', date: '2026-10-15', note: '首发对外版本' }
      ],
      grants: [{ type: 'all_dealer', level: '下载', source: '继承空间', grantedBy: '周敏', grantedAt: '2026-10-15', expireAt: null }],
      scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd04', title: '星云 X3 内部技术白皮书', spaceId: 'sp-product', categoryId: 'cat-prod-spec', type: 'PDF', tags: ['新品', '内部资料'],
      ownerId: 'u-zhao', ownerName: '赵磊', ownerOrg: '总部·产品部', version: 'v1.0', status: 'published', visibility: 'internal', external: false,
      createdAt: '2026-10-30', updatedAt: '2026-10-30', expireAt: '2027-06-30', remindDays: 30, views: 96, downloads: 12, favorites: 5,
      summary: '内部研发与售前技术团队使用：硬件架构、边缘计算框架、性能压测数据与安全加固方案。',
      body: [
        { h: '硬件架构', p: '采用主控 SoC + 独立安全芯片双芯片架构，安全芯片提供密钥存储与安全启动校验。' },
        { h: '性能数据', p: 'Modbus 并发采集 10 万点/秒；MQTT 上行 5,000 条/秒；断网本地缓存 ≥ 72 小时。' },
        { h: '安全加固', p: '默认关闭 Telnet；支持固件签名校验与安全启动；所有远程调试需经堡垒机审计。' }
      ],
      versions: [{ version: 'v1.0', author: '赵磊', date: '2026-10-30', note: '首发版本', current: true }],
      grants: [{ type: 'org', id: 'dept-product', level: '管理', source: '文档级', grantedBy: '赵磊', grantedAt: '2026-10-30', expireAt: null }],
      scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd05', title: '星云 OS 4.0 发布说明', spaceId: 'sp-product', categoryId: 'cat-prod-release', type: '在线文档', tags: ['新品', '发布说明'],
      ownerId: 'u-zhao', ownerName: '赵磊', ownerOrg: '总部·产品部', version: 'v1.1', status: 'published', visibility: 'dealer', external: true,
      createdAt: '2026-11-01', updatedAt: '2026-12-20', expireAt: '2027-06-30', remindDays: 30, views: 542, downloads: 18, favorites: 12,
      summary: '星云 OS 4.0 版本亮点、新增功能、升级说明与已知问题。',
      body: [
        { h: '版本亮点', p: '星云 OS 4.0 带来全新的边缘应用市场、可视化规则引擎与断网续传增强，网关本地联动时延降低至 50ms 以内。' },
        { h: '新增功能', p: '1）应用市场支持一键部署协议插件；2）规则引擎支持图形化拖拽编排；3）新增 OPC UA 证书自动轮换；4）支持批量远程升级。' },
        { h: '升级说明', p: '支持从 3.x 版本平滑升级，升级前系统会自动备份配置；升级完成后需重新校验第三方协议插件兼容性。' },
        { h: '已知问题', p: '部分老款 4G 模块在弱网环境下重连时间较长，计划在 4.1 版本优化。' }
      ],
      versions: [
        { version: 'v1.1', author: '赵磊', date: '2026-12-20', note: '补充已知问题与升级说明', current: true },
        { version: 'v1.0', author: '赵磊', date: '2026-11-01', note: '首发版本' }
      ],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd06', title: '2026 年产品路线图（内部）', spaceId: 'sp-product', categoryId: 'cat-prod-spec', type: '在线文档', tags: ['内部资料', '新品'],
      ownerId: 'u-zhao', ownerName: '赵磊', ownerOrg: '总部·产品部', version: 'v1.3', status: 'published', visibility: 'restricted', external: false,
      createdAt: '2026-09-01', updatedAt: '2026-12-02', expireAt: '2027-01-31', remindDays: 30, views: 154, downloads: 22, favorites: 8,
      summary: '2027 年产品规划与项目排期（受限：仅产品部与销售部相关同事查阅，禁止外传）。',
      body: [
        { h: '2027 年规划', p: '星云 X3 Pro 计划 Q1 发布，支持 4TOPS 边缘算力与本地视觉分析；星云边缘控制器 E1 计划 Q2 发布。' },
        { h: '市场与合规', p: '海外认证计划覆盖 CE 与 FCC，预计 Q4 完成送测。' }
      ],
      versions: [{ version: 'v1.3', author: '赵磊', date: '2026-12-02', note: '更新 Q4 认证计划', current: true }],
      grants: [
        { type: 'org', id: 'dept-product', level: '管理', source: '文档级', grantedBy: '赵磊', grantedAt: '2026-09-01', expireAt: null },
        { type: 'org', id: 'dept-sales', level: '查看', source: '跨组织授权', grantedBy: '王强', grantedAt: '2026-09-05', expireAt: '2027-03-31', approvalNo: 'AP-2026-0912' }
      ],
      scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd07', title: '2026 年经销商合作与返利政策', spaceId: 'sp-dealer', categoryId: 'cat-dealer-policy', type: 'PDF', tags: ['返利', '渠道政策', '政策'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v3.0', status: 'published', visibility: 'dealer', external: true,
      createdAt: '2026-01-10', updatedAt: '2026-12-22', expireAt: '2027-03-31', remindDays: 30, views: 2450, downloads: 310, favorites: 78,
      summary: '2026 年度经销商合作模式、返利构成、结算周期与考核规则，适用于全部签约经销商。',
      body: [
        { h: '合作模式', p: '经销商分为金牌、银牌、认证三级，按年度回款额与终端开拓数量评定；金牌经销商享受优先供货与联合营销支持。' },
        { h: '返利计算方式', p: '经销商返利由「基础返利 + 阶梯奖励 + 专项支持」三部分构成。基础返利按季度回款额的 3% 计提；季度回款达到年度目标的 100% 与 120% 时，阶梯奖励分别上浮 1% 与 2%；新品推广、门店陈列等专项支持按活动方案单独核算。' },
        { h: '结算与发放', p: '返利于次季度首月 15 日前随对账单确认发放，可在下季度订单中抵扣货款，也可申请现金结算（需提供合规发票）。' },
        { h: '考核与扣减', p: '出现跨区窜货、低价倾销或虚假报备的，取消当季返利并计入年度信用档案；连续两个季度未达年度目标 60% 的，降级处理。' }
      ],
      versions: [
        { version: 'v3.0', author: '周敏', date: '2026-12-22', note: '更新 2026 年阶梯奖励比例与结算周期', current: true },
        { version: 'v2.0', author: '周敏', date: '2026-06-30', note: '补充专项支持核算规则' },
        { version: 'v1.0', author: '周敏', date: '2026-01-10', note: '年度首发' }
      ],
      grants: [{ type: 'all_dealer', level: '下载', source: '文档级', grantedBy: '周敏', grantedAt: '2026-01-10', expireAt: null }],
      scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd08', title: '华东区域 2026 冬季促销政策', spaceId: 'sp-dealer', categoryId: 'cat-dealer-promo', type: '在线文档', tags: ['促销', '返利', '华东'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v1.2', status: 'published', visibility: 'dealer', external: true,
      createdAt: '2026-11-20', updatedAt: '2026-12-18', expireAt: '2027-02-28', remindDays: 30, views: 890, downloads: 64, favorites: 29,
      summary: '华东区域冬季促销活动时间、促销返点叠加规则、物料与培训支持与参与方式。',
      body: [
        { h: '活动时间与范围', p: '2026 年 12 月 1 日至 2027 年 2 月 28 日，适用于华东区域签约经销商。' },
        { h: '促销返点', p: '在基础返利之上叠加冬季促销专项返点：星云 X3 系列进货满 200 台额外享受 1.5% 的促销返点，满 500 台提升至 2.5%，促销返点与基础返利叠加发放。' },
        { h: '物料与培训支持', p: '参与活动的经销商可免费申请冬季物料包（展架、易拉宝、产品折页各 1 套），并优先安排星云 X3 安装认证培训专场。' },
        { h: '参与方式', p: '在星云渠道平台「促销活动」页面报名，返点以实际回款与出货记录核算，活动结束后 30 个工作日内发放。' }
      ],
      versions: [
        { version: 'v1.2', author: '周敏', date: '2026-12-18', note: '补充物料包与培训专场说明', current: true },
        { version: 'v1.0', author: '周敏', date: '2026-11-20', note: '活动首发' }
      ],
      grants: [{ type: 'org', id: 'dealer-east', level: '下载', source: '文档级', grantedBy: '周敏', grantedAt: '2026-11-20', expireAt: '2027-02-28' }],
      scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd09', title: '经销商培训认证体系说明', spaceId: 'sp-dealer', categoryId: 'cat-dealer-train', type: 'PDF', tags: ['培训', '认证'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v2.0', status: 'published', visibility: 'dealer', external: true,
      createdAt: '2026-03-01', updatedAt: '2026-09-05', expireAt: '2027-05-31', remindDays: 30, views: 640, downloads: 28, favorites: 15,
      summary: '经销商培训认证等级、学习路径、考试证书与复训要求。',
      body: [
        { h: '认证等级', p: '分为「星云认证顾问」「星云认证工程师」「星云金牌讲师」三级，分别对应售前咨询、安装交付与内部培训能力。' },
        { h: '学习路径', p: '在线课程（8 课时）+ 实操考核（现场安装与配置）+ 认证考试（笔试 80 分合格）；认证有效期 2 年，到期需参加复训。' },
        { h: '考试与证书', p: '每月最后一个周五组织线上考试，通过后 3 个工作日发放电子证书，可在经销商门户查询与下载。' },
        { h: '复训要求', p: '新产品发布后 60 天内，认证工程师需完成新品课程并通过随堂测验。' }
      ],
      versions: [
        { version: 'v2.0', author: '周敏', date: '2026-09-05', note: '新增金牌讲师等级与复训要求', current: true },
        { version: 'v1.9', author: '周敏', date: '2026-03-01', note: '首发版本' }
      ],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd10', title: '2025 年经销商年度返利细则（已过期）', spaceId: 'sp-dealer', categoryId: 'cat-dealer-rebate', type: 'PDF', tags: ['返利', '历史政策'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v1.0', status: 'expired', visibility: 'dealer', external: true,
      createdAt: '2025-01-15', updatedAt: '2026-01-15', expireAt: '2026-03-31', remindDays: 30, views: 310, downloads: 20, favorites: 2,
      summary: '2025 年度返利细则，已被 2026 年政策替代，仅作历史存档。',
      body: [
        { h: '2025 年返利标准', p: '本细则适用于 2025 年度，基础返利按季度回款额的 2.5% 计提，阶梯奖励上浮 0.5%/1%；自 2026 年 1 月 1 日起相关条款已被《2026 年经销商合作与返利政策》替代，本文件仅作历史存档。' },
        { h: '历史说明', p: '2025 年返利核算已全部完成，如对历史对账单有疑问请联系渠道运营部。' }
      ],
      versions: [{ version: 'v1.0', author: '周敏', date: '2025-01-15', note: '年度首发（已过期）', current: true }],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd11', title: '经销商门店陈列与市场支持标准', spaceId: 'sp-dealer', categoryId: 'cat-dealer-store', type: '在线文档', tags: ['促销', '门店', '市场支持'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v1.5', status: 'published', visibility: 'dealer', external: true,
      createdAt: '2026-02-12', updatedAt: '2026-08-12', expireAt: '2026-12-31', remindDays: 30, views: 410, downloads: 22, favorites: 9,
      summary: '经销商门店陈列标准、市场支持申请流程与验收核销要求。',
      body: [
        { h: '陈列标准', p: '门店需设置星云品牌专区，主推产品样机不少于 2 台，展架与价签统一使用最新版物料；产品演示区保持通电可体验。' },
        { h: '市场支持申请', p: '经销商可在渠道平台提交联合营销与物料申请，单店每季度物料额度不超过 3,000 元，需提前 10 个工作日提交。' },
        { h: '验收与核销', p: '陈列照片与活动总结经区域经理验收后核销；未按标准陈列的，暂停当季市场支持资格。' }
      ],
      versions: [
        { version: 'v1.5', author: '周敏', date: '2026-08-12', note: '更新物料额度与验收要求', current: true },
        { version: 'v1.0', author: '周敏', date: '2026-02-12', note: '首发版本' }
      ],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd12', title: '华南区域专项激励方案（受限）', spaceId: 'sp-dealer', categoryId: 'cat-dealer-promo', type: '在线文档', tags: ['促销', '华南', '专项激励'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v1.0', status: 'published', visibility: 'restricted', external: false,
      createdAt: '2026-11-10', updatedAt: '2026-11-10', expireAt: '2027-01-31', remindDays: 30, views: 58, downloads: 6, favorites: 1,
      summary: '华南区域专属预售激励方案（受限：仅华南经销商与渠道运营负责人可见）。',
      body: [
        { h: '方案范围', p: '本方案仅面向华南区域签约经销商：2026 年 11 月至 2027 年 1 月，华南经销商完成星云 X3 Pro 预售登记满 100 台的，可额外获得 3% 专项激励与首批现货优先权。方案涉及区域专属商务条件，不对外公开。' },
        { h: '参与条件', p: '限华南区域签约经销商，需在渠道平台提交预售登记表并经区域经理确认。' },
        { h: '激励标准', p: '预售登记满 100 台额外 3% 专项激励，满 300 台提升至 4.5%；首批现货优先供应。' }
      ],
      versions: [{ version: 'v1.0', author: '周敏', date: '2026-11-10', note: '方案首发', current: true }],
      grants: [
        { type: 'org', id: 'dealer-south', level: '下载', source: '文档级', grantedBy: '周敏', grantedAt: '2026-11-10', expireAt: '2027-01-31' },
        { type: 'user', id: 'u-zhou', level: '管理', source: '文档级', grantedBy: '周敏', grantedAt: '2026-11-10', expireAt: null }
      ],
      scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd13', title: '2026 年渠道价格与折扣体系（机密）', spaceId: 'sp-dealer', categoryId: 'cat-dealer-policy', type: '在线文档', tags: ['定价', '合规', '内部资料'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v2.2', status: 'published', visibility: 'confidential', external: false,
      createdAt: '2026-04-01', updatedAt: '2026-12-05', expireAt: '2027-03-31', remindDays: 30, views: 42, downloads: 0, favorites: 1,
      summary: '机密：渠道供货底价、阶梯折扣与特批流程，仅限指定人员查阅，严禁外传。',
      body: [
        { h: '供货折扣', p: '机密：渠道供货底价、阶梯折扣与特批流程。金牌经销商供货折扣 72%，银牌 78%，认证 84%（以建议零售价为基准）。严禁向客户或第三方披露底价与折扣区间。' },
        { h: '特批流程', p: '单笔订单超过 500 台可申请特批折扣，最低不低于 68%，须由渠道总监与财务负责人双签审批。' }
      ],
      versions: [
        { version: 'v2.2', author: '周敏', date: '2026-12-05', note: '更新 2026 年四季度特批门槛', current: true },
        { version: 'v2.0', author: '周敏', date: '2026-04-01', note: '年度首发（机密）' }
      ],
      grants: [
        { type: 'user', id: 'u-zhou', level: '管理', source: '文档级', grantedBy: '王强', grantedAt: '2026-04-01', expireAt: null },
        { type: 'user', id: 'u-wang', level: '查看', source: '文档级', grantedBy: '王强', grantedAt: '2026-04-01', expireAt: null }
      ],
      scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd14', title: '销售线索跟进 SOP', spaceId: 'sp-sop', categoryId: 'cat-sop-sales', type: '在线文档', tags: ['SOP', '销售'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v2.0', status: 'published', visibility: 'internal', external: false,
      createdAt: '2026-05-10', updatedAt: '2026-10-15', expireAt: '2027-06-30', remindDays: 30, views: 720, downloads: 48, favorites: 19,
      summary: '销售线索分配、跟进节奏、商机推进与公海回收的标准操作流程。',
      body: [
        { h: '线索分配', p: '市场线索进入 CRM 后 2 小时内由系统按区域与行业自动分配至销售；销售需在 24 小时内完成首次联系并在 CRM 记录跟进结果。' },
        { h: '跟进节奏', p: '首次联系后第 3、7、14 天至少各跟进一次；超过 14 天无有效进展的线索退回公海，由销售主管重新分配。' },
        { h: '商机推进', p: '完成需求确认后 5 个工作日内录入商机，明确预算、决策链与预计成交时间；关键节点需在周例会同步。' },
        { h: '线索退回与公海', p: '公海线索 30 天内无人认领自动关闭；销售可从公海认领线索，每人每月最多认领 30 条。' }
      ],
      versions: [
        { version: 'v2.0', author: '周敏', date: '2026-10-15', note: '更新公海认领规则与跟进节奏', current: true },
        { version: 'v1.0', author: '周敏', date: '2026-05-10', note: '首发版本' }
      ],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd15', title: '大客户招投标操作 SOP', spaceId: 'sp-sop', categoryId: 'cat-sop-sales', type: 'PDF', tags: ['SOP', '招投标'],
      ownerId: 'u-zhao', ownerName: '赵磊', ownerOrg: '总部·产品部', version: 'v1.2', status: 'published', visibility: 'internal', external: false,
      createdAt: '2026-04-20', updatedAt: '2026-09-22', expireAt: '2027-03-31', remindDays: 30, views: 288, downloads: 16, favorites: 6,
      summary: '大客户招投标立项授权、标书制作与投标复盘流程。',
      body: [
        { h: '立项与授权', p: '投标金额超过 200 万元的项目需在投标前 10 个工作日提交立项申请，由销售总监与财务负责人审批授权。' },
        { h: '标书制作', p: '技术标由售前工程师牵头，商务标由销售与法务会签；所有对外报价须经过价格审批流程，不得使用未审批价格。' },
        { h: '投标与复盘', p: '开标后 5 个工作日内完成投标复盘并录入 CRM；中标项目 3 个工作日内转交付实施流程。' }
      ],
      versions: [{ version: 'v1.2', author: '赵磊', date: '2026-09-22', note: '更新立项金额门槛', current: true }],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd16', title: '客户投诉与升级处理 SOP', spaceId: 'sp-sop', categoryId: 'cat-sop-service', type: '在线文档', tags: ['SOP', '售后', '客诉'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v2.1', status: 'published', visibility: 'internal', external: false,
      createdAt: '2026-03-15', updatedAt: '2026-11-08', expireAt: '2027-06-30', remindDays: 30, views: 530, downloads: 33, favorites: 14,
      summary: '客户投诉受理分级、处理时限、升级路径与回访归档要求。',
      body: [
        { h: '受理与分级', p: '客服在接到投诉后 30 分钟内录入工单；一般投诉（咨询、交付延迟）由一线客服处理，重大投诉（安全事故、群体投诉、媒体曝光风险）15 分钟内升级至客服主管与区域负责人。' },
        { h: '处理时限', p: '一般投诉 24 小时内首次响应、72 小时内闭环；重大投诉 2 小时内响应，24 小时内给出处理方案并每日同步进展。' },
        { h: '升级路径', p: '一线客服 → 客服主管 → 区域负责人 → 质量与法务；两次升级仍未解决的，启动跨部门专项小组。' },
        { h: '回访与归档', p: '投诉闭环后 3 个工作日内完成回访，记录满意度并归档；重大投诉需形成复盘报告。' }
      ],
      versions: [
        { version: 'v2.1', author: '周敏', date: '2026-11-08', note: '补充重大投诉响应时限', current: true },
        { version: 'v2.0', author: '周敏', date: '2026-06-18', note: '新增跨部门专项小组机制' }
      ],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd17', title: '内部员工差旅与报销制度', spaceId: 'sp-sop', categoryId: 'cat-sop-policy', type: 'PDF', tags: ['内部制度', '合规'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v1.0', status: 'published', visibility: 'internal', external: false,
      createdAt: '2026-07-01', updatedAt: '2026-07-01', expireAt: '2027-01-31', remindDays: 30, views: 210, downloads: 15, favorites: 7,
      summary: '差旅住宿与交通标准、报销流程与特殊情形处理。',
      body: [
        { h: '差旅标准', p: '一线城市住宿标准 500 元/晚，其他城市 350 元/晚；高铁二等座、飞机经济舱；市内交通按实报销。' },
        { h: '报销流程', p: '出差结束后 10 个工作日内在 OA 提交报销单并附发票与行程单；直属上级审批后由财务复核，5 个工作日内打款。' },
        { h: '特殊情形', p: '因公延期或改签需提前在 OA 报备；超标准费用需提交说明并由部门负责人审批。' }
      ],
      versions: [{ version: 'v1.0', author: '周敏', date: '2026-07-01', note: '年度修订', current: true }],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd18', title: '2026 年销售提成与激励方案（内部机密）', spaceId: 'sp-sop', categoryId: 'cat-sop-policy', type: '在线文档', tags: ['内部制度', '销售', '薪酬'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v1.0', status: 'published', visibility: 'confidential', external: false,
      createdAt: '2026-11-28', updatedAt: '2026-11-28', expireAt: '2027-03-31', remindDays: 30, views: 36, downloads: 0, favorites: 0,
      summary: '机密：销售提成比例、超额奖励、大客户专项奖金与发放规则。',
      body: [
        { h: '提成计算', p: '机密：销售提成按季度回款额的 1.8% 计提，超额完成部分提成比例提升至 2.5%；大客户项目另设专项奖金，单项目最高 5 万元。' },
        { h: '发放规则', p: '次季度首月随工资发放，离职人员按实际回款核发。薪酬与提成数据仅限销售负责人与人力资源负责人查阅，严禁外传。' }
      ],
      versions: [{ version: 'v1.0', author: '周敏', date: '2026-11-28', note: '年度首发（机密）', current: true }],
      grants: [
        { type: 'user', id: 'u-zhou', level: '管理', source: '文档级', grantedBy: '王强', grantedAt: '2026-11-28', expireAt: null },
        { type: 'user', id: 'u-zhao', level: '查看', source: '文档级', grantedBy: '王强', grantedAt: '2026-11-28', expireAt: null }
      ],
      scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd19', title: '产品退换货处理流程（对外版 FAQ）', spaceId: 'sp-service', categoryId: 'cat-svc-faq', type: '在线文档', tags: ['售后', '退货', 'FAQ'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v1.1', status: 'published', visibility: 'dealer', external: true,
      createdAt: '2026-08-01', updatedAt: '2026-12-10', expireAt: '2027-06-30', remindDays: 30, views: 1950, downloads: 46, favorites: 41,
      summary: '七天无理由退货、质量问题换货、退货流程与不予退换情形。',
      body: [
        { h: '七天无理由退货', p: '终端客户自签收之日起 7 天内，产品未拆封、配件齐全且不影响二次销售的，可申请无理由退货；经销商需在 3 个工作日内提交退货申请。' },
        { h: '质量问题换货', p: '产品到货 15 天内出现非人为性能故障，经技术支持确认后可申请换货；换货周期一般为 5–7 个工作日。' },
        { h: '退货流程', p: '经销商在渠道平台提交退货申请 → 区域经理审核 → 售后中心检测 → 确认后 7 个工作日内退款或换发；退回运费由责任方承担。' },
        { h: '不予退换情形', p: '人为损坏、私自拆机、超出售后期限或缺少配件的产品不予退换。' }
      ],
      versions: [
        { version: 'v1.1', author: '周敏', date: '2026-12-10', note: '补充运费承担与检测周期说明', current: true },
        { version: 'v1.0', author: '周敏', date: '2026-08-01', note: '首发版本' }
      ],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd20', title: '星云设备离线故障排查指南', spaceId: 'sp-service', categoryId: 'cat-svc-trouble', type: 'PDF', tags: ['故障排查', '售后'],
      ownerId: 'u-zhao', ownerName: '赵磊', ownerOrg: '总部·产品部', version: 'v1.5', status: 'published', visibility: 'internal', external: false,
      createdAt: '2026-06-10', updatedAt: '2026-10-20', expireAt: '2027-06-30', remindDays: 30, views: 340, downloads: 21, favorites: 8,
      summary: '内部客服与技术支持使用：设备离线四步排查法（供电、网络、平台侧、诊断日志）。',
      body: [
        { h: '第一步 检查供电与指示灯', p: 'PWR 不亮检查电源；NET 灯闪烁表示正在协商网络；SYS 红灯常亮表示系统异常，需复位。' },
        { h: '第二步 检查网络连通性', p: '登录现场路由器查看设备是否获取 IP；使用 ping 与 telnet 8883 测试 MQTT 端口连通性；确认未启用端口隔离。' },
        { h: '第三步 检查平台侧状态', p: '在云平台确认设备是否被解绑或授权过期；查看最近上线时间与离线告警；必要时重新下发配置。' },
        { h: '第四步 抓取诊断日志', p: '通过 USB 导出诊断日志并上传工单，研发 24 小时内给出分析结论。' }
      ],
      versions: [{ version: 'v1.5', author: '赵磊', date: '2026-10-20', note: '新增端口连通性检查步骤', current: true }],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd21', title: '客服话术库（内部）', spaceId: 'sp-service', categoryId: 'cat-svc-script', type: '在线文档', tags: ['话术', '客服', '内部资料'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v2.3', status: 'published', visibility: 'internal', external: false,
      createdAt: '2026-04-12', updatedAt: '2026-11-19', expireAt: '2027-03-31', remindDays: 30, views: 280, downloads: 9, favorites: 6,
      summary: '内部客服使用：常见开场白、投诉安抚与升级转接话术（含真实案例编号，禁止外传）。',
      body: [
        { h: '投诉安抚', p: '先共情再确认事实，避免推诿；明确告知处理时限与下一步动作。' },
        { h: '升级转接', p: '当客户情绪激烈或涉及安全问题时，立即致歉并说明将转交主管在 2 小时内回电。' }
      ],
      versions: [
        { version: 'v2.3', author: '周敏', date: '2026-11-19', note: '更新升级转接话术', current: true },
        { version: 'v2.2', author: '周敏', date: '2026-08-02', note: '补充投诉安抚案例' }
      ],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd22', title: '保修政策与延保服务说明（对外版）', spaceId: 'sp-service', categoryId: 'cat-svc-faq', type: 'PDF', tags: ['售后', '保修', 'FAQ'],
      ownerId: 'u-zhao', ownerName: '赵磊', ownerOrg: '总部·产品部', version: 'v2.0', status: 'published', visibility: 'dealer', external: true,
      createdAt: '2026-05-20', updatedAt: '2026-09-18', expireAt: '2027-06-30', remindDays: 30, views: 1120, downloads: 38, favorites: 25,
      summary: '星云 X3 标准保修、保修范围、延保服务与报修方式。',
      body: [
        { h: '标准保修', p: '星云 X3 整机保修 24 个月，电源适配器 12 个月，自发货之日起计算；保修期内非人为损坏免费维修或更换。' },
        { h: '保修范围', p: '覆盖硬件故障与元器件的非人为损坏；不包含人为损坏、进液、雷击、私自拆机及不可抗力造成的损坏。' },
        { h: '延保服务', p: '经销商可为终端客户购买延保服务包，最长延长至 48 个月；延保服务需在标准保修到期前 30 天内购买。' },
        { h: '报修方式', p: '通过经销商或星云服务热线报修，提供设备 SN 与购买凭证，售后中心在 1 个工作日内响应。' }
      ],
      versions: [
        { version: 'v2.0', author: '赵磊', date: '2026-09-18', note: '更新延保购买时限与报修响应时效', current: true },
        { version: 'v1.0', author: '赵磊', date: '2026-05-20', note: '首发版本' }
      ],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd23', title: '安装失败常见问题排查（客服内部）', spaceId: 'sp-service', categoryId: 'cat-svc-trouble', type: '在线文档', tags: ['故障排查', '安装', '内部资料'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v1.1', status: 'published', visibility: 'internal', external: false,
      createdAt: '2026-07-28', updatedAt: '2026-10-05', expireAt: '2027-06-30', remindDays: 30, views: 190, downloads: 7, favorites: 4,
      summary: '内部客服使用：配网失败、绑定失败与指示灯异常排查。',
      body: [
        { h: '配网失败', p: '确认路由器为 2.4GHz 或双频合一；网关热点仅支持 2.4GHz 配网；检查 Wi-Fi 密码是否包含特殊字符导致 App 解析失败。' },
        { h: '绑定失败', p: '核对 SN 与授权码是否一一对应；确认授权码未被其他账号绑定；若提示授权过期，联系渠道运营部重新生成。' },
        { h: '指示灯异常', p: '快速闪烁黄灯表示正在配网，常亮黄灯表示联网失败；红灯快闪表示固件损坏，需返厂处理。' }
      ],
      versions: [{ version: 'v1.1', author: '周敏', date: '2026-10-05', note: '补充授权过期处理', current: true }],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd24', title: '经销商常见问答（对外版）', spaceId: 'sp-service', categoryId: 'cat-svc-faq', type: '在线文档', tags: ['FAQ', '售后', '经销商'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v1.8', status: 'published', visibility: 'dealer', external: true,
      createdAt: '2026-02-01', updatedAt: '2026-12-16', expireAt: '2027-03-31', remindDays: 30, views: 1670, downloads: 52, favorites: 37,
      summary: '经销商账号、培训报名、返利对账单与政策过期等常见问题。',
      body: [
        { h: '如何申请经销商账号？', p: '签约经销商由渠道运营部在中台创建组织与账号，员工首次登录使用业务中台账号或手机号验证码，登录后默认进入经销商工作台。' },
        { h: '如何申请产品培训？', p: '登录经销商工作台，在「培训认证」中报名线上课程或申请线下专场，区域经理确认后安排。' },
        { h: '如何查询返利对账单？', p: '返利于次季度首月 15 日前生成对账单，经销商可在渠道平台「返利结算」中查看与下载。' },
        { h: '政策文件过期了怎么办？', p: '过期的政策文件页面会显示过期提示，请以最新发布版本为准，或联系渠道运营经理获取更新。' }
      ],
      versions: [
        { version: 'v1.8', author: '周敏', date: '2026-12-16', note: '新增政策过期与培训报名说明', current: true },
        { version: 'v1.7', author: '周敏', date: '2026-11-02', note: '更新账号申请流程' }
      ],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd25', title: '星云 X3 Pro 产品规格书（草稿）', spaceId: 'sp-product', categoryId: 'cat-prod-spec', type: '在线文档', tags: ['新品', '产品规格'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v0.3', status: 'draft', visibility: 'internal', external: false,
      createdAt: '2026-12-24', updatedAt: '2026-12-24', expireAt: '2027-12-31', remindDays: 30, views: 0, downloads: 0, favorites: 0,
      summary: '星云 X3 Pro 产品规格书草稿（待产品部确认参数后提交审批）。',
      body: [
        { h: '草稿说明', p: '星云 X3 Pro 在 X3 基础上升级 4TOPS 边缘算力与双网口冗余，支持本地视觉分析；具体参数待产品部确认后发布。' }
      ],
      versions: [{ version: 'v0.3', author: '周敏', date: '2026-12-24', note: '草稿保存', current: true }],
      grants: [], scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd26', title: '2027 年经销商返利政策（征求意见稿）', spaceId: 'sp-dealer', categoryId: 'cat-dealer-policy', type: 'PDF', tags: ['返利', '渠道政策'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v0.9', status: 'pending', visibility: 'dealer', external: true,
      createdAt: '2026-12-24', updatedAt: '2026-12-24', expireAt: '2027-12-31', remindDays: 30, views: 0, downloads: 0, favorites: 0,
      summary: '2027 年经销商返利政策征求意见稿：基础返利拟调整为 3.2%，阶梯门槛调整为 95%/115%，新增数字化经营专项奖励。',
      body: [
        { h: '征求意见稿说明', p: '2027 年基础返利拟调整为季度回款额的 3.2%，阶梯奖励门槛调整为年度目标的 95% 与 115%，新增数字化经营专项奖励。最终条款以正式发布版本为准。' }
      ],
      versions: [{ version: 'v0.9', author: '周敏', date: '2026-12-24', note: '提交发布审批', current: true }],
      grants: [{ type: 'all_dealer', level: '查看', source: '文档级', grantedBy: '周敏', grantedAt: '2026-12-24', expireAt: null }],
      approvalId: 'ap-1001', scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd27', title: '星云 OS 4.1 发布说明', spaceId: 'sp-product', categoryId: 'cat-prod-release', type: '在线文档', tags: ['新品', '发布说明'],
      ownerId: 'u-zhou', ownerName: '周敏', ownerOrg: '总部·渠道运营部', version: 'v1.2', status: 'pending', visibility: 'dealer', external: true,
      createdAt: '2026-12-23', updatedAt: '2026-12-23', expireAt: '2027-12-31', remindDays: 30, views: 0, downloads: 0, favorites: 0,
      summary: '星云 OS 4.1 发布说明（版本更新，待审批）：优化 4G 弱网重连、新增批量配置模板与定时任务。',
      body: [
        { h: '版本说明', p: '星云 OS 4.1 计划优化 4G 弱网重连策略，新增批量配置模板与定时任务；修复了 OPC UA 证书轮换偶发失败的问题。' }
      ],
      versions: [
        { version: 'v1.2', author: '周敏', date: '2026-12-23', note: '提交版本更新审批', current: true },
        { version: 'v1.1', author: '赵磊', date: '2026-10-10', note: '草稿版本' }
      ],
      grants: [], approvalId: 'ap-1002', scan: { status: 'passed', hits: [] }
    },
    {
      id: 'd28', title: '客户投诉升级处理补充说明', spaceId: 'sp-sop', categoryId: 'cat-sop-service', type: '在线文档', tags: ['SOP', '售后', '客诉'],
      ownerId: 'u-lin', ownerName: '林晓', ownerOrg: '总部·销售部', version: 'v0.1', status: 'rejected', visibility: 'internal', external: false,
      createdAt: '2026-12-19', updatedAt: '2026-12-19', expireAt: '2027-06-30', remindDays: 30, views: 0, downloads: 0, favorites: 0,
      summary: '拟补充重大投诉升级时限与满意度回访时限（已被驳回，建议与现有 SOP 合并）。',
      body: [
        { h: '补充说明', p: '拟补充：重大投诉 15 分钟内升级至区域负责人，2 小时内首次响应；客户满意度回访改为 48 小时内完成。' }
      ],
      versions: [{ version: 'v0.1', author: '林晓', date: '2026-12-19', note: '提交审批', current: true }],
      grants: [], approvalId: 'ap-1006', scan: { status: 'passed', hits: [] }
    }
  ];

  /* ---------------- 审批流 ---------------- */
  const FLOW_TEMPLATES = [
    { id: 'ft-standard', name: '标准文档发布审批', scene: '内部文档新发布 / 版本更新', enabled: true, steps: [{ name: '知识管理员初审', role: 'knowledge_admin' }, { name: '内容负责人复审', role: 'approver' }] },
    { id: 'ft-external', name: '对外发布 / 密级变更审批', scene: '对外可见、对外版发布、密级调整', enabled: true, steps: [{ name: '知识管理员初审', role: 'knowledge_admin' }, { name: '内容负责人复审', role: 'approver' }, { name: '安全管理员合规审核', role: 'security_admin' }] },
    { id: 'ft-permission', name: '权限变更审批', scene: '文档级授权新增、范围扩大、跨组织授权', enabled: true, steps: [{ name: '文档负责人审批', role: 'approver' }, { name: '知识管理员复核', role: 'knowledge_admin' }] }
  ];

  const APPROVALS = [
    {
      id: 'ap-1001', docId: 'd26', docTitle: '2027 年经销商返利政策（征求意见稿）', type: 'new', typeLabel: '新文档发布',
      submitterId: 'u-zhou', submitterName: '周敏', submitterOrg: '总部·渠道运营部', submitTime: '2026-12-24 16:20',
      status: 'pending', stepIndex: 1, flowTemplate: 'ft-external',
      changeNote: '新增《2027 年经销商返利政策（征求意见稿）》，对外可见并发布对外版，需完成对外发布合规审核。',
      steps: [
        { name: '知识管理员初审', role: 'knowledge_admin', approverName: '周敏', status: 'approved', time: '2026-12-24 16:22', comment: '目录、标签与对外版本已核对，条款与 2026 年政策衔接一致。' },
        { name: '内容负责人复审', role: 'approver', approverName: '周敏', status: 'pending', time: '', comment: '' },
        { name: '安全管理员合规审核', role: 'security_admin', approverName: '王强', status: 'waiting', time: '', comment: '' }
      ],
      scan: { level: 'passed', hits: [] }
    },
    {
      id: 'ap-1002', docId: 'd27', docTitle: '星云 OS 4.1 发布说明', type: 'update', typeLabel: '版本更新',
      submitterId: 'u-zhou', submitterName: '周敏', submitterOrg: '总部·渠道运营部', submitTime: '2026-12-23 10:05',
      status: 'pending', stepIndex: 0, flowTemplate: 'ft-external',
      changeNote: '版本 v1.1 → v1.2：新增 4G 弱网重连优化说明与已修复问题；对外发布，需对外审核。',
      steps: [
        { name: '知识管理员初审', role: 'knowledge_admin', approverName: '周敏', status: 'pending', time: '', comment: '' },
        { name: '内容负责人复审', role: 'approver', approverName: '周敏', status: 'waiting', time: '', comment: '' },
        { name: '安全管理员合规审核', role: 'security_admin', approverName: '王强', status: 'waiting', time: '', comment: '' }
      ],
      scan: { level: 'passed', hits: [] }
    },
    {
      id: 'ap-1003', docId: 'd04', docTitle: '星云 X3 内部技术白皮书', type: 'permission', typeLabel: '权限变更',
      submitterId: 'u-zhou', submitterName: '周敏', submitterOrg: '总部·渠道运营部', submitTime: '2026-12-24 09:40',
      status: 'pending', stepIndex: 0, flowTemplate: 'ft-permission',
      changeNote: '新增文档级授权：组织「渠道运营部」获得「查看」权限，有效期 30 天（至 2027-01-24），用于新品渠道培训筹备。',
      change: { grant: { type: 'org', id: 'dept-channel', level: '查看', expireAt: '2027-01-24' } },
      steps: [
        { name: '文档负责人审批', role: 'approver', approverName: '赵磊', status: 'pending', time: '', comment: '' },
        { name: '知识管理员复核', role: 'knowledge_admin', approverName: '周敏', status: 'waiting', time: '', comment: '' }
      ],
      scan: { level: 'passed', hits: [] }
    },
    {
      id: 'ap-1004', docId: 'd03', docTitle: '星云 X3 常见问题（对外版）', type: 'publish_external', typeLabel: '对外发布',
      submitterId: 'u-zhao', submitterName: '赵磊', submitterOrg: '总部·产品部', submitTime: '2026-11-24 14:10',
      status: 'approved', stepIndex: -1, flowTemplate: 'ft-external',
      changeNote: '首次对外发布星云 X3 常见问题，发布对外版并开启经销商可见。',
      steps: [
        { name: '知识管理员初审', role: 'knowledge_admin', approverName: '周敏', status: 'approved', time: '2026-11-24 15:02', comment: '内容无敏感信息，目录正确。' },
        { name: '内容负责人复审', role: 'approver', approverName: '赵磊', status: 'approved', time: '2026-11-24 16:30', comment: '同意对外发布。' },
        { name: '安全管理员合规审核', role: 'security_admin', approverName: '王强', status: 'approved', time: '2026-11-25 09:12', comment: '敏感扫描通过，同意对外。' }
      ],
      scan: { level: 'passed', hits: [] }
    },
    {
      id: 'ap-1005', docId: 'd11', docTitle: '经销商门店陈列与市场支持标准', type: 'new', typeLabel: '新文档发布',
      submitterId: 'u-zhou', submitterName: '周敏', submitterOrg: '总部·渠道运营部', submitTime: '2026-08-11 10:00',
      status: 'approved', stepIndex: -1, flowTemplate: 'ft-standard',
      changeNote: '新增门店陈列与市场支持标准，对外可见。',
      steps: [
        { name: '知识管理员初审', role: 'knowledge_admin', approverName: '周敏', status: 'approved', time: '2026-08-11 10:20', comment: '同意。' },
        { name: '内容负责人复审', role: 'approver', approverName: '赵磊', status: 'approved', time: '2026-08-12 09:30', comment: '同意发布。' }
      ],
      scan: { level: 'passed', hits: [] }
    },
    {
      id: 'ap-1006', docId: 'd28', docTitle: '客户投诉升级处理补充说明', type: 'new', typeLabel: '新文档发布',
      submitterId: 'u-lin', submitterName: '林晓', submitterOrg: '总部·销售部', submitTime: '2026-12-19 11:05',
      status: 'rejected', stepIndex: 0, flowTemplate: 'ft-standard',
      changeNote: '新增客户投诉升级处理补充说明。',
      steps: [
        { name: '知识管理员初审', role: 'knowledge_admin', approverName: '周敏', status: 'rejected', time: '2026-12-19 14:30', comment: '与《客户投诉与升级处理 SOP》内容重复，建议合并到现有 SOP 后重新提交。' },
        { name: '内容负责人复审', role: 'approver', approverName: '赵磊', status: 'waiting', time: '', comment: '' }
      ],
      scan: { level: 'passed', hits: [] }
    },
    {
      id: 'ap-1007', docId: 'd09', docTitle: '经销商培训认证体系说明', type: 'update', typeLabel: '版本更新',
      submitterId: 'u-zhou', submitterName: '周敏', submitterOrg: '总部·渠道运营部', submitTime: '2026-09-04 09:00',
      status: 'approved', stepIndex: -1, flowTemplate: 'ft-standard',
      changeNote: '版本 v1.9 → v2.0：新增金牌讲师等级与复训要求。',
      steps: [
        { name: '知识管理员初审', role: 'knowledge_admin', approverName: '周敏', status: 'approved', time: '2026-09-04 09:20', comment: '同意。' },
        { name: '内容负责人复审', role: 'approver', approverName: '赵磊', status: 'approved', time: '2026-09-05 10:00', comment: '同意更新。' }
      ],
      scan: { level: 'passed', hits: [] }
    }
  ];

  /* ---------------- 安全与分享 ---------------- */
  const SENSITIVE_RULES = [
    { id: 'sr-01', name: '身份证号', type: '正则', pattern: '\\d{17}[\\dXx]', action: '阻断', enabled: true, hits: 2 },
    { id: 'sr-02', name: '银行卡号', type: '正则', pattern: '\\d{16,19}', action: '阻断', enabled: true, hits: 0 },
    { id: 'sr-03', name: '手机号', type: '正则', pattern: '1[3-9]\\d{9}', action: '脱敏', enabled: true, hits: 6 },
    { id: 'sr-04', name: '内部机密代号', type: '词库', words: ['星火计划', '天枢项目'], action: '阻断', enabled: true, hits: 5 },
    { id: 'sr-05', name: '价格与底价信息', type: '词库', words: ['底价', '供货折扣', '最低价'], action: '转人工', enabled: true, hits: 3 },
    { id: 'sr-06', name: '薪酬关键词', type: '词库', words: ['薪酬', '提成', '工资明细'], action: '提醒', enabled: true, hits: 4 },
    { id: 'sr-07', name: '客户名单', type: '词库', words: ['客户名单', '联系方式清单'], action: '转人工', enabled: true, hits: 1 }
  ];

  const SENSITIVE_WORDS = [
    { id: 'sw-01', word: '星火计划', ruleId: 'sr-04', category: '内部机密代号', action: '阻断', enabled: true },
    { id: 'sw-02', word: '天枢项目', ruleId: 'sr-04', category: '内部机密代号', action: '阻断', enabled: true },
    { id: 'sw-03', word: '底价', ruleId: 'sr-05', category: '价格与底价', action: '转人工', enabled: true },
    { id: 'sw-04', word: '供货折扣', ruleId: 'sr-05', category: '价格与底价', action: '转人工', enabled: true },
    { id: 'sw-05', word: '最低价', ruleId: 'sr-05', category: '价格与底价', action: '转人工', enabled: true },
    { id: 'sw-06', word: '薪酬', ruleId: 'sr-06', category: '薪酬', action: '提醒', enabled: true },
    { id: 'sw-07', word: '提成', ruleId: 'sr-06', category: '薪酬', action: '提醒', enabled: true },
    { id: 'sw-08', word: '工资明细', ruleId: 'sr-06', category: '薪酬', action: '提醒', enabled: true },
    { id: 'sw-09', word: '客户名单', ruleId: 'sr-07', category: '客户隐私', action: '转人工', enabled: true },
    { id: 'sw-10', word: '联系方式清单', ruleId: 'sr-07', category: '客户隐私', action: '转人工', enabled: true }
  ];

  const SCAN_RECORDS = [
    { id: 'sc-01', docTitle: '2027 年经销商返利政策（征求意见稿）', rule: '手机号', action: '脱敏', result: '已脱敏后提交', time: '2026-12-24 16:18', operator: '周敏' },
    { id: 'sc-02', docTitle: '星云 X3 Pro 产品规格书（草稿）', rule: '价格与底价信息', action: '转人工', result: '待安全管理员复核', time: '2026-12-24 11:02', operator: '周敏' },
    { id: 'sc-03', docTitle: '某渠道会议纪要（未提交）', rule: '内部机密代号「星火计划」', action: '阻断', result: '已阻断提交', time: '2026-12-22 15:40', operator: '林晓' },
    { id: 'sc-04', docTitle: '客服话术库（内部）', rule: '客户名单', action: '转人工', result: '复核通过（已移除案例编号）', time: '2026-11-19 10:12', operator: '周敏' },
    { id: 'sc-05', docTitle: '2026 年销售提成与激励方案（内部机密）', rule: '薪酬关键词', action: '提醒', result: '已确认（保密文档）', time: '2026-11-28 17:05', operator: '王强' }
  ];

  const SHARE_POLICIES = [
    { id: 'sp-01', name: '内部/机密文档禁止对外分享', desc: '非管理员无法为 internal / confidential 文档生成对外分享链接', enabled: true },
    { id: 'sp-02', name: '经销商文档仅经销商域内分享', desc: '分享对象仅可选择经销商组织或经销商账号', enabled: true },
    { id: 'sp-03', name: '分享链接需登录后访问', desc: '禁止匿名访问；未登录用户跳转 SSO', enabled: true },
    { id: 'sp-04', name: '分享链接默认有效期 7 天', desc: '可选 1 / 7 / 30 天或自定义，到期自动失效', enabled: true },
    { id: 'sp-05', name: '下载添加动态水印', desc: '水印含查看人姓名、组织、时间与 IP 摘要', enabled: true },
    { id: 'sp-06', name: '对外版文档禁止复制正文', desc: '仅允许复制短引用（≤200 字）', enabled: true },
    { id: 'sp-07', name: '机密文档下载 / 外发需审批', desc: '需文档负责人与安全管理员审批并留痕', enabled: true }
  ];

  const SHARE_LINKS = [
    { id: 'sl-01', docId: 'd08', docTitle: '华东区域 2026 冬季促销政策', creator: '周敏', scope: '经销商域', createdAt: '2026-12-18 10:20', expireAt: '2026-12-25 10:20', views: 38, password: '否', status: 'active' },
    { id: 'sl-02', docId: 'd01', docTitle: '星云 X3 智能网关产品规格书', creator: '赵磊', scope: '内部域', createdAt: '2026-12-10 09:00', expireAt: '2026-12-17 09:00', views: 12, password: '否', status: 'expired' },
    { id: 'sl-03', docId: 'd07', docTitle: '2026 年经销商合作与返利政策', creator: '周敏', scope: '经销商域', createdAt: '2026-12-20 14:00', expireAt: '2026-12-27 14:00', views: 56, password: '是', status: 'active' },
    { id: 'sl-04', docId: 'd04', docTitle: '星云 X3 内部技术白皮书', creator: '赵磊', scope: '公开链接', createdAt: '2026-11-02 11:30', expireAt: '2026-11-09 11:30', views: 3, password: '否', status: 'revoked' },
    { id: 'sl-05', docId: 'd19', docTitle: '产品退换货处理流程（对外版 FAQ）', creator: '周敏', scope: '经销商域', createdAt: '2026-12-12 09:15', expireAt: '2026-12-19 09:15', views: 21, password: '否', status: 'expired' },
    { id: 'sl-06', docId: 'd14', docTitle: '销售线索跟进 SOP', creator: '林晓', scope: '内部域', createdAt: '2026-12-22 16:40', expireAt: '2026-12-29 16:40', views: 9, password: '否', status: 'active' }
  ];

  const SECURITY_EVENTS = [
    { id: 'se-01', time: '2026-12-25 09:42', type: '越权访问拦截', actor: '陈晓（华东经销商）', target: '内部运营 SOP / 销售线索跟进 SOP', detail: '经销商域直链访问内部文档，已拦截并返回「文档不存在或无权访问」', result: '已拦截' },
    { id: 'se-02', time: '2026-12-24 16:18', type: '敏感内容命中', actor: '周敏', target: '2027 年经销商返利政策（征求意见稿）', detail: '命中规则「手机号」（脱敏），已自动脱敏后提交', result: '已处置' },
    { id: 'se-03', time: '2026-12-24 11:02', type: '敏感内容命中', actor: '周敏', target: '星云 X3 Pro 产品规格书（草稿）', detail: '命中规则「价格与底价信息」（转人工），待安全管理员复核', result: '待复核' },
    { id: 'se-04', time: '2026-12-22 15:40', type: '敏感内容命中', actor: '林晓', target: '某渠道会议纪要（未提交）', detail: '命中规则「内部机密代号：星火计划」（阻断），提交已阻断', result: '已拦截' },
    { id: 'se-05', time: '2026-12-21 10:05', type: '外发审批', actor: '赵磊', target: '星云 X3 内部技术白皮书', detail: '申请向渠道运营部临时授权（30 天），审批中', result: '处理中' },
    { id: 'se-06', time: '2026-12-18 17:20', type: '分享链接撤销', actor: '王强', target: '星云 X3 内部技术白皮书 分享链接 sl-04', detail: '检测到公开链接分享内部文档，已撤销', result: '已撤销' }
  ];

  /* ---------------- 操作日志 ---------------- */
  const AUDIT_LOGS = [
    { id: 'au-001', time: '2026-12-25 09:42:10', actor: '陈晓', role: '经销商', module: '权限', action: '越权访问拦截', object: '文档：销售线索跟进 SOP', result: '拦截', detail: '经销商域访问内部文档被拒绝', ip: '203.0.113.24' },
    { id: 'au-002', time: '2026-12-25 09:30:05', actor: '王强', role: '系统管理员', module: '系统', action: 'SSO 配置保存', object: 'SSO 登录策略', result: '成功', detail: '开启管理员双因子认证', ip: '10.8.1.12' },
    { id: 'au-003', time: '2026-12-24 16:20:31', actor: '周敏', role: '知识管理员', module: '审批', action: '提交审批', object: '审批单 ap-1001 / 2027 年经销商返利政策（征求意见稿）', result: '成功', detail: '新文档发布，对外发布流程', ip: '10.8.2.31' },
    { id: 'au-004', time: '2026-12-24 16:22:04', actor: '周敏', role: '审批人', module: '审批', action: '审批同意', object: '审批单 ap-1001 / 节点：知识管理员初审', result: '成功', detail: '意见：目录、标签与对外版本已核对', ip: '10.8.2.31' },
    { id: 'au-005', time: '2026-12-24 16:18:22', actor: '周敏', role: '知识管理员', module: '安全', action: '敏感扫描', object: '文档草稿 / 2027 年经销商返利政策', result: '脱敏', detail: '命中手机号 1 处，已脱敏', ip: '10.8.2.31' },
    { id: 'au-006', time: '2026-12-24 11:02:10', actor: '周敏', role: '知识管理员', module: '安全', action: '敏感扫描', object: '文档草稿 / 星云 X3 Pro 产品规格书', result: '转人工', detail: '命中规则：价格与底价信息', ip: '10.8.2.31' },
    { id: 'au-007', time: '2026-12-24 09:40:15', actor: '周敏', role: '知识管理员', module: '权限', action: '提交权限变更', object: '文档 d04 / 渠道运营部 查看 30 天', result: '成功', detail: '审批单 ap-1003', ip: '10.8.2.31' },
    { id: 'au-008', time: '2026-12-23 10:05:33', actor: '周敏', role: '知识管理员', module: '审批', action: '提交审批', object: '审批单 ap-1002 / 星云 OS 4.1 发布说明', result: '成功', detail: '版本更新 v1.1 → v1.2', ip: '10.8.2.31' },
    { id: 'au-009', time: '2026-12-22 16:40:02', actor: '林晓', role: '内部员工', module: '文档', action: '生成分享链接', object: '文档：销售线索跟进 SOP', result: '成功', detail: '内部域，有效期 7 天', ip: '10.8.5.66' },
    { id: 'au-010', time: '2026-12-22 15:40:12', actor: '林晓', role: '内部员工', module: '安全', action: '敏感扫描', object: '文档草稿 / 某渠道会议纪要', result: '阻断', detail: '命中规则：内部机密代号「星火计划」', ip: '10.8.5.66' },
    { id: 'au-011', time: '2026-12-21 10:05:44', actor: '赵磊', role: '审批人', module: '权限', action: '提交权限变更', object: '文档 d04 / 渠道运营部 查看 30 天', result: '成功', detail: '用于新品渠道培训筹备', ip: '10.8.3.21' },
    { id: 'au-012', time: '2026-12-20 14:00:20', actor: '周敏', role: '知识管理员', module: '文档', action: '生成分享链接', object: '文档：2026 年经销商合作与返利政策', result: '成功', detail: '经销商域，有效期 7 天，提取码开启', ip: '10.8.2.31' },
    { id: 'au-013', time: '2026-12-19 14:30:08', actor: '周敏', role: '审批人', module: '审批', action: '审批驳回', object: '审批单 ap-1006 / 客户投诉升级处理补充说明', result: '成功', detail: '原因：与现有 SOP 重复，建议合并后重新提交', ip: '10.8.2.31' },
    { id: 'au-014', time: '2026-12-19 11:05:27', actor: '林晓', role: '内部员工', module: '审批', action: '提交审批', object: '审批单 ap-1006 / 客户投诉升级处理补充说明', result: '成功', detail: '新文档发布', ip: '10.8.5.66' },
    { id: 'au-015', time: '2026-12-18 17:20:03', actor: '王强', role: '安全管理员', module: '安全', action: '撤销分享链接', object: '分享链接 sl-04 / 星云 X3 内部技术白皮书', result: '成功', detail: '公开链接分享内部文档，违反分享策略', ip: '10.8.1.12' },
    { id: 'au-016', time: '2026-12-18 10:20:11', actor: '周敏', role: '知识管理员', module: '文档', action: '生成分享链接', object: '文档：华东区域 2026 冬季促销政策', result: '成功', detail: '经销商域，有效期 7 天', ip: '10.8.2.31' },
    { id: 'au-017', time: '2026-12-17 16:30:45', actor: '王强', role: '系统管理员', module: '系统', action: '测试连接', object: '连接器：飞书开放平台', result: '成功', detail: '连通性正常，耗时 186ms', ip: '10.8.1.12' },
    { id: 'au-018', time: '2026-12-16 09:12:00', actor: '周敏', role: '知识管理员', module: '审批', action: '审批同意', object: '审批单 ap-1005 / 经销商门店陈列与市场支持标准', result: '成功', detail: '同意发布', ip: '10.8.2.31' },
    { id: 'au-019', time: '2026-12-15 11:08:19', actor: '王强', role: '系统管理员', module: '权限', action: '分配角色', object: '用户：刘洋（华南经销商）', result: '成功', detail: '角色：经销商（由主数据同步）', ip: '10.8.1.12' },
    { id: 'au-020', time: '2026-12-14 15:22:37', actor: '王强', role: '系统管理员', module: '权限', action: '新增文档级授权', object: '文档 d12 / 组织：华南经销商 下载', result: '成功', detail: '有效期至 2027-01-31', ip: '10.8.1.12' },
    { id: 'au-021', time: '2026-12-12 09:15:48', actor: '周敏', role: '知识管理员', module: '文档', action: '生成分享链接', object: '文档：产品退换货处理流程（对外版 FAQ）', result: '成功', detail: '经销商域，有效期 7 天', ip: '10.8.2.31' },
    { id: 'au-022', time: '2026-12-10 10:30:00', actor: '周敏', role: '知识管理员', module: '文档', action: '发布新版本', object: '文档：产品退换货处理流程（对外版 FAQ）', result: '成功', detail: 'v1.0 → v1.1', ip: '10.8.2.31' },
    { id: 'au-023', time: '2026-12-08 14:05:12', actor: '王强', role: '系统管理员', module: '系统', action: '导出报表', object: '报表：问答效果报表（近 30 天）', result: '成功', detail: '共 5 行，文件名 问答效果报表_2026-11-09_2026-12-08_全部.csv', ip: '10.8.1.12' },
    { id: 'au-024', time: '2026-12-05 16:18:26', actor: '周敏', role: '知识管理员', module: '文档', action: '发布新版本', object: '文档：2026 年渠道价格与折扣体系（机密）', result: '成功', detail: 'v2.0 → v2.2', ip: '10.8.2.31' },
    { id: 'au-025', time: '2026-12-02 09:02:13', actor: '赵磊', role: '审批人', module: '文档', action: '编辑文档', object: '文档：2026 年产品路线图（内部）', result: '成功', detail: '更新 Q4 认证计划', ip: '10.8.3.21' },
    { id: 'au-026', time: '2026-11-28 17:05:34', actor: '王强', role: '安全管理员', module: '安全', action: '敏感扫描', object: '文档：2026 年销售提成与激励方案（内部机密）', result: '提醒', detail: '命中规则：薪酬关键词，已确认保密文档', ip: '10.8.1.12' },
    { id: 'au-027', time: '2026-11-25 09:12:07', actor: '王强', role: '安全管理员', module: '审批', action: '审批同意', object: '审批单 ap-1004 / 星云 X3 常见问题（对外版）', result: '成功', detail: '敏感扫描通过，同意对外', ip: '10.8.1.12' },
    { id: 'au-028', time: '2026-11-24 14:10:02', actor: '赵磊', role: '审批人', module: '审批', action: '提交审批', object: '审批单 ap-1004 / 星云 X3 常见问题（对外版）', result: '成功', detail: '对外发布申请', ip: '10.8.3.21' },
    { id: 'au-029', time: '2026-11-19 10:12:20', actor: '周敏', role: '知识管理员', module: '文档', action: '发布新版本', object: '文档：客服话术库（内部）', result: '成功', detail: 'v2.2 → v2.3', ip: '10.8.2.31' },
    { id: 'au-030', time: '2026-11-10 09:30:11', actor: '周敏', role: '知识管理员', module: '权限', action: '新增文档级授权', object: '文档 d12 / 组织：华南经销商 下载', result: '成功', detail: '有效期至 2027-01-31', ip: '10.8.2.31' }
  ];

  const NOTIFICATIONS = [
    { id: 'nt-01', title: '2 条审批待你处理', desc: '2027 年经销商返利政策（征求意见稿）等', time: '10 分钟前', page: 'approval' },
    { id: 'nt-02', title: '2 篇文档即将到期', desc: '星云 X3 快速安装与部署手册、经销商门店陈列与市场支持标准将于 2026-12-31 到期', time: '1 小时前', page: 'spaces' },
    { id: 'nt-03', title: '权限变更待审批', desc: '星云 X3 内部技术白皮书 → 渠道运营部（查看 30 天）', time: '2 小时前', page: 'approval' },
    { id: 'nt-04', title: '安全事件待复核', desc: '敏感扫描命中「价格与底价信息」1 条（转人工）', time: '昨天', page: 'security' }
  ];

  /* ---------------- 问答知识库（模拟 RAG 条目） ---------------- */
  const QA_KB = [
    {
      id: 'kb-rebate', topic: '经销商返利', keywords: ['返利', '返点', '怎么计算', '怎么算', '如何计算', '核算', '计提'],
      answer: '经销商返利由「基础返利 + 阶梯奖励 + 专项支持」三部分构成：基础返利按季度回款额的 3% 计提；季度回款达到年度目标 100% 与 120% 时，阶梯奖励分别上浮 1% 与 2%；新品推广、门店陈列等专项支持按活动方案单独核算。返利于次季度首月 15 日前随对账单确认发放，可在下季度订单中抵扣货款，也可申请现金结算。此外，华东区域在基础返利之上叠加冬季促销专项返点。[1][2]',
      refs: [
        { docId: 'd07', section: '返利计算方式', quote: '经销商返利由「基础返利 + 阶梯奖励 + 专项支持」三部分构成。基础返利按季度回款额的 3% 计提；季度回款达到年度目标的 100% 与 120% 时，阶梯奖励分别上浮 1% 与 2%；新品推广、门店陈列等专项支持按活动方案单独核算。', relevance: 96 },
        { docId: 'd08', section: '促销返点', quote: '在基础返利之上叠加冬季促销专项返点：星云 X3 系列进货满 200 台额外享受 1.5% 的促销返点，满 500 台提升至 2.5%，促销返点与基础返利叠加发放。', relevance: 88 }
      ],
      followups: ['华东地区的促销返点是多少？', '返利什么时候发放、如何结算？', '出现窜货会扣减返利吗？']
    },
    {
      id: 'kb-rebate-east', topic: '华东区域促销政策', keywords: ['华东', '冬季', '促销返点', '促销政策', '区域促销', '促销'],
      answer: '华东区域在基础返利之上叠加冬季促销专项返点：活动时间为 2026 年 12 月 1 日至 2027 年 2 月 28 日，适用于华东区域签约经销商。星云 X3 系列进货满 200 台额外享受 1.5% 的促销返点，满 500 台提升至 2.5%，促销返点与基础返利叠加发放，活动结束后 30 个工作日内发放；参与活动还可免费申请冬季物料包并优先安排安装认证培训专场。[1][2]',
      refs: [
        { docId: 'd08', section: '促销返点', quote: '在基础返利之上叠加冬季促销专项返点：星云 X3 系列进货满 200 台额外享受 1.5% 的促销返点，满 500 台提升至 2.5%，促销返点与基础返利叠加发放。', relevance: 94 },
        { docId: 'd08', section: '活动时间与范围', quote: '2026 年 12 月 1 日至 2027 年 2 月 28 日，适用于华东区域签约经销商。', relevance: 90 }
      ],
      followups: ['经销商返利的基础部分怎么计算？', '冬季物料包如何申请？', '2025 年的返利政策还有效吗？']
    },
    {
      id: 'kb-rebate-settle', topic: '返利结算与发放', keywords: ['发放', '结算', '什么时候发', '对账单', '抵扣', '现金结算'],
      answer: '返利于次季度首月 15 日前随对账单确认发放，可在下季度订单中抵扣货款，也可申请现金结算（需提供合规发票）。经销商可在渠道平台「返利结算」中查看与下载对账单。[1][2]',
      refs: [
        { docId: 'd07', section: '结算与发放', quote: '返利于次季度首月 15 日前随对账单确认发放，可在下季度订单中抵扣货款，也可申请现金结算（需提供合规发票）。', relevance: 93 },
        { docId: 'd24', section: '如何查询返利对账单？', quote: '返利于次季度首月 15 日前生成对账单，经销商可在渠道平台「返利结算」中查看与下载。', relevance: 86 }
      ],
      followups: ['经销商返利怎么计算？', '华东地区的促销返点是多少？']
    },
    {
      id: 'kb-rebate-penalty', topic: '返利考核与扣减', keywords: ['窜货', '扣减', '低价倾销', '降级', '虚假报备'],
      answer: '出现跨区窜货、低价倾销或虚假报备的，取消当季返利并计入年度信用档案；连续两个季度未达年度目标 60% 的，将降级处理。[1]',
      refs: [{ docId: 'd07', section: '考核与扣减', quote: '出现跨区窜货、低价倾销或虚假报备的，取消当季返利并计入年度信用档案；连续两个季度未达年度目标 60% 的，降级处理。', relevance: 91 }],
      followups: ['经销商返利怎么计算？', '2025 年的返利政策还有效吗？']
    },
    {
      id: 'kb-expired', topic: '过期政策说明', keywords: ['2025', '过期', '还有效', '历史政策', '旧政策'],
      answer: '《2025 年经销商年度返利细则》已于 2026 年 3 月 31 日到期，自 2026 年 1 月 1 日起相关条款已被《2026 年经销商合作与返利政策》替代，仅作历史存档。请以最新发布的 2026 年政策为准；如对历史对账单有疑问请联系渠道运营部。[1][2]',
      refs: [
        { docId: 'd10', section: '2025 年返利标准', quote: '本细则适用于 2025 年度，基础返利按季度回款额的 2.5% 计提……自 2026 年 1 月 1 日起相关条款已被《2026 年经销商合作与返利政策》替代，本文件仅作历史存档。', relevance: 92 },
        { docId: 'd07', section: '返利计算方式', quote: '基础返利按季度回款额的 3% 计提；季度回款达到年度目标的 100% 与 120% 时，阶梯奖励分别上浮 1% 与 2%。', relevance: 84 }
      ],
      followups: ['经销商返利怎么计算？', '华东地区的促销返点是多少？']
    },
    {
      id: 'kb-rebate-south', topic: '华南区域专项激励', keywords: ['华南', '专项激励', '华南区域', '预售登记'],
      answer: '华南区域专项激励方案面向华南区域签约经销商：2026 年 11 月至 2027 年 1 月，完成星云 X3 Pro 预售登记满 100 台的，可额外获得 3% 专项激励与首批现货优先权；满 300 台提升至 4.5%。[1]',
      refs: [{ docId: 'd12', section: '激励标准', quote: '预售登记满 100 台额外 3% 专项激励，满 300 台提升至 4.5%；首批现货优先供应。', relevance: 92 }],
      followups: ['经销商返利怎么计算？', '华东地区的促销返点是多少？']
    },
    {
      id: 'kb-return', topic: '退换货流程', keywords: ['退换货', '退货', '换货', '退款', '无理由', '退换'],
      answer: '退换货分两类：① 七天无理由退货——终端客户自签收之日起 7 天内，产品未拆封、配件齐全且不影响二次销售的可申请退货，经销商需在 3 个工作日内提交申请；② 质量问题换货——到货 15 天内出现非人为性能故障，经技术支持确认后可换货，周期约 5–7 个工作日。流程：经销商在渠道平台提交退货申请 → 区域经理审核 → 售后中心检测 → 确认后 7 个工作日内退款或换发；退回运费由责任方承担；人为损坏、私自拆机、超期或缺件的产品不予退换。[1][2][3]',
      refs: [
        { docId: 'd19', section: '七天无理由退货', quote: '终端客户自签收之日起 7 天内，产品未拆封、配件齐全且不影响二次销售的，可申请无理由退货；经销商需在 3 个工作日内提交退货申请。', relevance: 95 },
        { docId: 'd19', section: '质量问题换货', quote: '产品到货 15 天内出现非人为性能故障，经技术支持确认后可申请换货；换货周期一般为 5–7 个工作日。', relevance: 90 },
        { docId: 'd19', section: '退货流程', quote: '经销商在渠道平台提交退货申请 → 区域经理审核 → 售后中心检测 → 确认后 7 个工作日内退款或换发；退回运费由责任方承担。', relevance: 88 }
      ],
      followups: ['星云 X3 的保修期是多久？', '退货的运费由谁承担？']
    },
    {
      id: 'kb-warranty', topic: '保修与延保', keywords: ['保修', '质保', '延保', '保修期', '维修'],
      answer: '星云 X3 整机保修 24 个月，电源适配器保修 12 个月，保修期自发货之日起计算；保修期内非人为损坏可免费维修或更换。人为损坏、进液、雷击、私自拆机及不可抗力造成的损坏不在保修范围。经销商可为终端客户购买延保服务包，最长延长至 48 个月，需在标准保修到期前 30 天内购买；报修需提供设备 SN 与购买凭证，售后中心 1 个工作日内响应。[1][2][3]',
      refs: [
        { docId: 'd22', section: '标准保修', quote: '星云 X3 整机保修 24 个月，电源适配器 12 个月，自发货之日起计算；保修期内非人为损坏免费维修或更换。', relevance: 95 },
        { docId: 'd22', section: '保修范围', quote: '覆盖硬件故障与元器件的非人为损坏；不包含人为损坏、进液、雷击、私自拆机及不可抗力造成的损坏。', relevance: 89 },
        { docId: 'd22', section: '延保服务', quote: '经销商可为终端客户购买延保服务包，最长延长至 48 个月；延保服务需在标准保修到期前 30 天内购买。', relevance: 87 }
      ],
      followups: ['产品退换货流程是什么？', '星云 X3 常见问题有哪些？']
    },
    {
      id: 'kb-x3-params', topic: '星云 X3 产品规格', keywords: ['星云 X3', 'X3', '参数', '规格', '网关', '接口', '性能', '硬件'],
      answer: '星云 X3 是面向中小型工业现场的智能网关，支持 Modbus、MQTT、OPC UA 等协议，内置边缘计算与断网续传。核心参数：四核 ARM Cortex-A53 1.6GHz 处理器、2GB DDR4 内存、16GB eMMC 存储；2×千兆网口、1×RS485、1×RS232、Wi-Fi 6 双频、4G Cat.1（可选）；工作温度 -20℃~70℃，供电 DC 12V–24V，整机功耗 ≤ 8W，防护等级 IP30；支持 Modbus TCP/RTU、MQTT、OPC UA、BACnet IP。[1][2]',
      refs: [
        { docId: 'd01', section: '核心参数', quote: '处理器：四核 ARM Cortex-A53 1.6GHz；内存：2GB DDR4；存储：16GB eMMC；网络接口：2×千兆网口、1×RS485、1×RS232、Wi-Fi 6 双频、4G Cat.1（可选）；工作温度：-20℃ ~ 70℃；供电：DC 12V–24V；整机功耗：≤ 8W；防护等级：IP30。', relevance: 96 },
        { docId: 'd01', section: '接口与协议', quote: '支持 Modbus TCP/RTU、MQTT 3.1.1、OPC UA、BACnet IP；内置星云 OS 4.0，支持容器化应用部署；上行支持 MQTT over TLS 与 HTTPS 加密传输。', relevance: 90 }
      ],
      followups: ['星云 X3 怎么安装部署？', '星云 OS 4.0 有哪些新功能？', '星云 X3 的保修期是多久？']
    },
    {
      id: 'kb-os40', topic: '星云 OS 4.0 发布说明', keywords: ['星云 OS', 'OS 4.0', '4.0', '发布说明', '新功能', '规则引擎'],
      answer: '星云 OS 4.0 带来边缘应用市场、可视化规则引擎与断网续传增强：新增协议插件一键部署、规则引擎图形化拖拽编排、OPC UA 证书自动轮换与批量远程升级；本地联动时延降低至 50ms 以内，支持从 3.x 平滑升级。已知部分老款 4G 模块弱网重连较慢，计划在 4.1 版本优化。[1][2][3]',
      refs: [
        { docId: 'd05', section: '版本亮点', quote: '星云 OS 4.0 带来全新的边缘应用市场、可视化规则引擎与断网续传增强，网关本地联动时延降低至 50ms 以内。', relevance: 94 },
        { docId: 'd05', section: '新增功能', quote: '1）应用市场支持一键部署协议插件；2）规则引擎支持图形化拖拽编排；3）新增 OPC UA 证书自动轮换；4）支持批量远程升级。', relevance: 90 },
        { docId: 'd05', section: '已知问题', quote: '部分老款 4G 模块在弱网环境下重连时间较长，计划在 4.1 版本优化。', relevance: 85 }
      ],
      followups: ['星云 X3 的核心参数有哪些？', '星云 X3 怎么安装部署？']
    },
    {
      id: 'kb-install', topic: '星云 X3 安装部署', keywords: ['安装', '部署', '配网', '联网', '绑定', '指示灯', '上电', '重新配网'],
      answer: '安装步骤：① 用 DIN 导轨或壁挂固定网关；② 连接 12V–24V 电源，确认 PWR 指示灯常亮；③ 用网线连接 LAN 口与交换机；④ 上电约 90 秒后系统启动完成，SYS 指示灯呈绿色呼吸状态。配网绑定：手机连接网关热点 Xingyun-X3-XXXX，在星云云助手 App 完成 Wi-Fi 配网，再在星云云平台「设备管理」输入设备 SN 与授权码完成绑定。PWR 灯不亮请检查电源规格；SYS 红灯常亮可长按 RESET 键 10 秒恢复出厂设置；平台离线请检查 MQTT 8883 与 HTTPS 443 端口是否放行。[1][2][3]',
      refs: [
        { docId: 'd02', section: '硬件安装步骤', quote: '1）将网关固定在 DIN 导轨或墙面；2）连接电源并确认 PWR 指示灯常亮；3）使用网线连接 LAN 口与交换机；4）上电约 90 秒后系统启动完成，SYS 指示灯呈绿色呼吸状态。', relevance: 95 },
        { docId: 'd02', section: '配网与平台绑定', quote: '使用手机连接网关热点 Xingyun-X3-XXXX，打开星云云助手 App 完成 Wi-Fi 配网；在星云云平台「设备管理」中输入设备 SN 与授权码完成绑定。', relevance: 92 },
        { docId: 'd02', section: '常见安装问题', quote: '若 PWR 灯不亮，检查电源规格是否为 12V–24V 且极性正确；若 SYS 灯红色常亮，长按复位键 10 秒恢复出厂设置后重新配网；若平台显示离线，检查防火墙是否放行 MQTT 8883 与 HTTPS 443 端口。', relevance: 87 }
      ],
      followups: ['星云 X3 无法连接平台怎么办？', '星云 X3 支持哪些接入协议？']
    },
    {
      id: 'kb-faq-x3', topic: '星云 X3 常见问题（对外版）', keywords: ['无法连接平台', '重置网关', '固件升级', '保修期多久', '支持哪些协议', '怎么重置'],
      answer: '根据《星云 X3 常见问题（对外版）》：设备无法连接平台时，先确认网络指示灯为绿色常亮、路由器已开启 DHCP，并核对云平台设备 SN 与授权码是否一致；重置网关需长按 RESET 键 10 秒至 SYS 指示灯快闪；固件升级在云平台「设备详情-固件管理」下发，升级期间请勿断电，约 3–5 分钟完成。[1][2][3]',
      refs: [
        { docId: 'd03', section: '设备无法连接平台怎么办？', quote: '先确认设备网络指示灯状态，绿色常亮表示已联网；检查路由器是否开启 DHCP；在云平台核对设备 SN 与授权码是否一致；仍无法解决时导出诊断日志并联系经销商技术支持。', relevance: 95 },
        { docId: 'd03', section: '如何重置网关？', quote: '长按机身 RESET 键 10 秒，SYS 指示灯快闪后松开，设备恢复出厂设置，需重新配网与绑定。', relevance: 89 },
        { docId: 'd03', section: '固件如何升级？', quote: '在云平台「设备详情-固件管理」中选择目标版本下发升级任务，升级期间请勿断电，约 3–5 分钟完成。', relevance: 85 }
      ],
      followups: ['星云 X3 怎么安装部署？', '星云 X3 的保修期是多久？']
    },
    {
      id: 'kb-offline', topic: '设备离线排查', keywords: ['离线', '掉线', '断连', '故障', '排查', '连不上', '无法连接', '断网'],
      answer: '星云设备离线排查四步：① 检查供电与指示灯（PWR 不亮查电源；SYS 红灯常亮需复位）；② 检查网络连通性（确认设备获取 IP，测试 MQTT 8883 端口，确认未启用端口隔离）；③ 在云平台确认设备是否被解绑或授权过期，查看最近上线时间；④ 通过 USB 导出诊断日志并上传工单，研发 24 小时内给出分析结论。[1][2][3]',
      refs: [
        { docId: 'd20', section: '第一步 检查供电与指示灯', quote: 'PWR 不亮检查电源；NET 灯闪烁表示正在协商网络；SYS 红灯常亮表示系统异常，需复位。', relevance: 93 },
        { docId: 'd20', section: '第二步 检查网络连通性', quote: '登录现场路由器查看设备是否获取 IP；使用 ping 与 telnet 8883 测试 MQTT 端口连通性；确认未启用端口隔离。', relevance: 90 },
        { docId: 'd20', section: '第四步 抓取诊断日志', quote: '通过 USB 导出诊断日志并上传工单，研发 24 小时内给出分析结论。', relevance: 84 }
      ],
      followups: ['星云 X3 常见问题有哪些？', '星云 X3 怎么重新配网？']
    },
    {
      id: 'kb-training', topic: '经销商培训认证', keywords: ['培训', '认证', '考试', '证书', '课程', '复训'],
      answer: '经销商培训认证分三级：「星云认证顾问」「星云认证工程师」「星云金牌讲师」，分别对应售前咨询、安装交付与内部培训能力。学习路径为在线课程（8 课时）+ 实操考核 + 认证考试（笔试 80 分合格），认证有效期 2 年，到期需复训；每月最后一个周五组织线上考试，通过后 3 个工作日发放电子证书。新产品发布后 60 天内，认证工程师需完成新品课程并通过随堂测验。[1][2][3]',
      refs: [
        { docId: 'd09', section: '认证等级', quote: '分为「星云认证顾问」「星云认证工程师」「星云金牌讲师」三级，分别对应售前咨询、安装交付与内部培训能力。', relevance: 94 },
        { docId: 'd09', section: '学习路径', quote: '在线课程（8 课时）+ 实操考核（现场安装与配置）+ 认证考试（笔试 80 分合格）；认证有效期 2 年，到期需参加复训。', relevance: 91 },
        { docId: 'd09', section: '考试与证书', quote: '每月最后一个周五组织线上考试，通过后 3 个工作日发放电子证书，可在经销商门户查询与下载。', relevance: 86 }
      ],
      followups: ['经销商如何申请产品培训？', '经销商门店陈列有哪些要求？']
    },
    {
      id: 'kb-display', topic: '门店陈列与市场支持', keywords: ['陈列', '门店', '市场支持', '物料', '展架', '物料包'],
      answer: '门店需设置星云品牌专区，主推产品样机不少于 2 台，展架与价签统一使用最新版物料；经销商可在渠道平台提交联合营销与物料申请，单店每季度物料额度不超过 3,000 元，需提前 10 个工作日提交；陈列照片与活动总结经区域经理验收后核销，未按标准陈列的将暂停当季市场支持资格。华东区域参与冬季促销的经销商还可免费申请冬季物料包并优先安排安装认证培训专场。[1][2]',
      refs: [
        { docId: 'd11', section: '陈列标准', quote: '门店需设置星云品牌专区，主推产品样机不少于 2 台，展架与价签统一使用最新版物料；产品演示区保持通电可体验。', relevance: 93 },
        { docId: 'd11', section: '市场支持申请', quote: '经销商可在渠道平台提交联合营销与物料申请，单店每季度物料额度不超过 3,000 元，需提前 10 个工作日提交。', relevance: 90 }
      ],
      followups: ['华东区域冬季促销有什么支持？', '经销商培训认证如何报名？']
    },
    {
      id: 'kb-commission', topic: '销售提成与激励方案', keywords: ['提成', '销售提成', '薪酬', '工资', '激励方案', '奖金'],
      answer: '销售提成按季度回款额的 1.8% 计提，超额完成部分的提成比例提升至 2.5%；大客户项目另设专项奖金，单项目最高 5 万元。提成于次季度首月随工资发放，离职人员按实际回款核发。该方案属于内部机密资料，仅限授权人员查阅。[1][2]',
      refs: [
        { docId: 'd18', section: '提成计算', quote: '销售提成按季度回款额的 1.8% 计提，超额完成部分提成比例提升至 2.5%；大客户项目另设专项奖金，单项目最高 5 万元。', relevance: 95 },
        { docId: 'd18', section: '发放规则', quote: '次季度首月随工资发放，离职人员按实际回款核发。薪酬与提成数据仅限销售负责人与人力资源负责人查阅，严禁外传。', relevance: 88 }
      ],
      followups: ['2026 年渠道价格与折扣体系是什么？', '差旅报销标准是什么？']
    },
    {
      id: 'kb-pricing', topic: '渠道价格与折扣体系', keywords: ['底价', '折扣', '供货价', '定价', '价格体系', '供货折扣', '特批'],
      answer: '渠道供货折扣（以建议零售价为基准）：金牌经销商 72%、银牌 78%、认证经销商 84%。单笔订单超过 500 台可申请特批折扣，最低不低于 68%，须由渠道总监与财务负责人双签审批。该内容为内部机密资料，严禁向客户或第三方披露。[1][2]',
      refs: [
        { docId: 'd13', section: '供货折扣', quote: '金牌经销商供货折扣 72%，银牌 78%，认证 84%（以建议零售价为基准）。严禁向客户或第三方披露底价与折扣区间。', relevance: 94 },
        { docId: 'd13', section: '特批流程', quote: '单笔订单超过 500 台可申请特批折扣，最低不低于 68%，须由渠道总监与财务负责人双签审批。', relevance: 89 }
      ],
      followups: ['经销商返利怎么计算？', '华东区域冬季促销政策是什么？']
    },
    {
      id: 'kb-travel', topic: '差旅与报销制度', keywords: ['差旅', '报销', '出差', '住宿', '发票'],
      answer: '差旅标准：一线城市住宿 500 元/晚，其他城市 350 元/晚；高铁二等座、飞机经济舱；市内交通按实报销。出差结束后 10 个工作日内在 OA 提交报销单并附发票与行程单，直属上级审批后由财务复核，5 个工作日内打款；超标准费用需提交说明并由部门负责人审批。[1][2]',
      refs: [
        { docId: 'd17', section: '差旅标准', quote: '一线城市住宿标准 500 元/晚，其他城市 350 元/晚；高铁二等座、飞机经济舱；市内交通按实报销。', relevance: 93 },
        { docId: 'd17', section: '报销流程', quote: '出差结束后 10 个工作日内在 OA 提交报销单并附发票与行程单；直属上级审批后由财务复核，5 个工作日内打款。', relevance: 89 }
      ],
      followups: ['客户投诉升级处理流程是什么？', '销售线索跟进 SOP 有哪些要求？']
    },
    {
      id: 'kb-complaint', topic: '客户投诉与升级处理', keywords: ['投诉', '客诉', '升级处理', '客户投诉'],
      answer: '客服接到投诉后 30 分钟内录入工单：一般投诉（咨询、交付延迟）由一线客服处理，24 小时内首次响应、72 小时内闭环；重大投诉（安全事故、群体投诉、媒体曝光风险）15 分钟内升级至客服主管与区域负责人，2 小时内响应、24 小时内给出处理方案并每日同步进展。升级路径：一线客服 → 客服主管 → 区域负责人 → 质量与法务；闭环后 3 个工作日内完成回访归档。[1][2][3]',
      refs: [
        { docId: 'd16', section: '受理与分级', quote: '客服在接到投诉后 30 分钟内录入工单；一般投诉（咨询、交付延迟）由一线客服处理，重大投诉（安全事故、群体投诉、媒体曝光风险）15 分钟内升级至客服主管与区域负责人。', relevance: 94 },
        { docId: 'd16', section: '处理时限', quote: '一般投诉 24 小时内首次响应、72 小时内闭环；重大投诉 2 小时内响应，24 小时内给出处理方案并每日同步进展。', relevance: 91 },
        { docId: 'd16', section: '升级路径', quote: '一线客服 → 客服主管 → 区域负责人 → 质量与法务；两次升级仍未解决的，启动跨部门专项小组。', relevance: 86 }
      ],
      followups: ['客服话术库有哪些要点？', '客户投诉升级处理补充说明有哪些内容？']
    },
    {
      id: 'kb-lead', topic: '销售线索跟进 SOP', keywords: ['线索', '跟进', '商机', '公海', '销售线索'],
      answer: '市场线索进入 CRM 后 2 小时内按区域与行业自动分配至销售，销售需在 24 小时内完成首次联系并在 CRM 记录结果；首次联系后第 3、7、14 天至少各跟进一次，超过 14 天无有效进展的线索退回公海。完成需求确认后 5 个工作日内录入商机，明确预算、决策链与预计成交时间；公海线索 30 天内无人认领自动关闭，每人每月最多认领 30 条。[1][2][3]',
      refs: [
        { docId: 'd14', section: '线索分配', quote: '市场线索进入 CRM 后 2 小时内由系统按区域与行业自动分配至销售；销售需在 24 小时内完成首次联系并在 CRM 记录跟进结果。', relevance: 95 },
        { docId: 'd14', section: '跟进节奏', quote: '首次联系后第 3、7、14 天至少各跟进一次；超过 14 天无有效进展的线索退回公海，由销售主管重新分配。', relevance: 91 },
        { docId: 'd14', section: '商机推进', quote: '完成需求确认后 5 个工作日内录入商机，明确预算、决策链与预计成交时间；关键节点需在周例会同步。', relevance: 85 }
      ],
      followups: ['大客户招投标需要哪些审批？', '客户投诉如何处理？']
    },
    {
      id: 'kb-roadmap', topic: '2026 年产品路线图', keywords: ['路线图', 'X3 Pro', '上市计划', '新品计划', '2027'],
      answer: '内部产品路线图：2027 Q1 计划发布星云 X3 Pro（4TOPS 边缘算力、本地视觉分析），Q2 发布星云边缘控制器 E1，Q3 完成星云 OS 4.1 与云平台多租户能力，Q4 完成 CE/FCC 海外认证送测。该内容为内部受限资料，仅限产品部与销售部相关同事查阅。[1]',
      refs: [
        { docId: 'd06', section: '2027 年规划', quote: '星云 X3 Pro 计划 Q1 发布，支持 4TOPS 边缘算力与本地视觉分析；星云边缘控制器 E1 计划 Q2 发布。', relevance: 93 },
        { docId: 'd06', section: '市场与合规', quote: '海外认证计划覆盖 CE 与 FCC，预计 Q4 完成送测。', relevance: 85 }
      ],
      followups: ['星云 X3 的核心参数有哪些？', '星云 OS 4.0 有哪些新功能？']
    },
    {
      id: 'kb-whitepaper', topic: '星云 X3 内部技术白皮书', keywords: ['白皮书', '技术架构', '压测', '性能数据', '安全加固'],
      answer: '星云 X3 采用主控 SoC + 独立安全芯片双芯片架构，安全芯片提供密钥存储与安全启动校验；Modbus 并发采集 10 万点/秒，MQTT 上行 5,000 条/秒，断网本地缓存 ≥ 72 小时；默认关闭 Telnet，支持固件签名校验与安全启动，远程调试需经堡垒机审计。[1][2][3]',
      refs: [
        { docId: 'd04', section: '硬件架构', quote: '采用主控 SoC + 独立安全芯片双芯片架构，安全芯片提供密钥存储与安全启动校验。', relevance: 94 },
        { docId: 'd04', section: '性能数据', quote: 'Modbus 并发采集 10 万点/秒；MQTT 上行 5,000 条/秒；断网本地缓存 ≥ 72 小时。', relevance: 91 },
        { docId: 'd04', section: '安全加固', quote: '默认关闭 Telnet；支持固件签名校验与安全启动；所有远程调试需经堡垒机审计。', relevance: 86 }
      ],
      followups: ['星云 X3 的核心参数有哪些？', '2026 年产品路线图是什么？']
    },
    {
      id: 'kb-account', topic: '经销商常见问答', keywords: ['经销商账号', '如何申请培训', '对账单查询', '政策文件过期', '经销商常见问答'],
      answer: '签约经销商由渠道运营部在中台创建组织与账号，员工首次登录使用业务中台账号或手机号验证码，登录后进入经销商工作台。产品培训可在经销商工作台「培训认证」报名；返利对账单于次季度首月 15 日前生成，可在渠道平台「返利结算」查看下载；政策文件过期时页面会显示过期提示，请以最新发布版本为准或联系渠道运营经理。[1][2][3]',
      refs: [
        { docId: 'd24', section: '如何申请经销商账号？', quote: '签约经销商由渠道运营部在中台创建组织与账号，员工首次登录使用业务中台账号或手机号验证码，登录后默认进入经销商工作台。', relevance: 93 },
        { docId: 'd24', section: '如何申请产品培训？', quote: '登录经销商工作台，在「培训认证」中报名线上课程或申请线下专场，区域经理确认后安排。', relevance: 90 },
        { docId: 'd24', section: '政策文件过期了怎么办？', quote: '过期的政策文件页面会显示过期提示，请以最新发布版本为准，或联系渠道运营经理获取更新。', relevance: 85 }
      ],
      followups: ['经销商培训认证体系是怎样的？', '经销商返利怎么计算？']
    }
  ];

  /* ---------------- 数据看板（7 / 30 / 90 天模拟数据） ---------------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function makeLabels(days, endDate) {
    const out = [];
    const end = new Date(endDate + 'T00:00:00');
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(end.getTime() - i * 86400000);
      out.push(pad(d.getMonth() + 1) + '-' + pad(d.getDate()));
    }
    return out;
  }
  function wave(n, base, amp, phase) {
    const out = [];
    for (let i = 0; i < n; i++) out.push(Math.round(base + amp * Math.sin(i * 0.9 + phase) + (i % 4) * (amp * 0.12)));
    return out;
  }
  function buildRange(days, cfg) {
    return {
      label: '近 ' + days + ' 天',
      start: cfg.start, end: cfg.end,
      kpis: cfg.kpis,
      trend: { labels: makeLabels(days, '2026-12-25'), views: wave(days, cfg.viewsBase, cfg.viewsAmp, 0.4), searches: wave(days, cfg.searchBase, cfg.searchAmp, 1.1) },
      qaTrend: { labels: makeLabels(days, '2026-12-25'), validRate: wave(days, cfg.validBase, 1.6, 0.2).map(v => Math.min(96, v)), goodRate: wave(days, cfg.goodBase, 2.2, 1.4).map(v => Math.min(93, v)) },
      spaceDist: cfg.spaceDist,
      topDocs: cfg.topDocs,
      topDocsDealer: cfg.topDocsDealer,
      hotQueries: cfg.hotQueries,
      hotQueriesDealer: cfg.hotQueriesDealer,
      governance: cfg.governance
    };
  }
  const DASHBOARD = {
    updatedAt: '2026-12-25',
    ranges: {
      '7': buildRange(7, {
        start: '2026-12-19', end: '2026-12-25',
        kpis: { newDocs: 2, pv: 4860, uv: 386, searches: 1920, zeroRate: 11.4, qaAsks: 642, validRate: 88.2, coverage: 79.2, avgRead: 168, ctr: 63.5, citationCoverage: 100, goodRate: 84.6 },
        viewsBase: 700, viewsAmp: 130, searchBase: 270, searchAmp: 50, validBase: 88, goodBase: 84.5,
        spaceDist: [{ name: '产品知识库', value: 38 }, { name: '经销商政策库', value: 31 }, { name: '内部运营 SOP', value: 19 }, { name: '客服知识库', value: 12 }],
        topDocs: [
          { title: '星云 X3 常见问题（对外版）', space: '产品知识库', views: 860 },
          { title: '2026 年经销商合作与返利政策', space: '经销商政策库', views: 720 },
          { title: '产品退换货处理流程（对外版 FAQ）', space: '客服知识库', views: 540 },
          { title: '星云 X3 智能网关产品规格书', space: '产品知识库', views: 480 },
          { title: '销售线索跟进 SOP', space: '内部运营 SOP', views: 390 }
        ],
        topDocsDealer: [
          { title: '星云 X3 常见问题（对外版）', space: '产品知识库', views: 860 },
          { title: '2026 年经销商合作与返利政策', space: '经销商政策库', views: 720 },
          { title: '产品退换货处理流程（对外版 FAQ）', space: '客服知识库', views: 540 },
          { title: '星云 X3 智能网关产品规格书', space: '产品知识库', views: 480 },
          { title: '华东区域 2026 冬季促销政策', space: '经销商政策库', views: 340 }
        ],
        hotQueries: [{ q: '经销商返利', count: 86 }, { q: '星云 X3 参数', count: 72 }, { q: '退换货流程', count: 58 }, { q: '安装部署', count: 47 }, { q: '保修政策', count: 39 }, { q: 'SOP', count: 31 }],
        hotQueriesDealer: [{ q: '经销商返利', count: 86 }, { q: '冬季促销', count: 64 }, { q: '星云 X3 安装', count: 55 }, { q: '退换货流程', count: 42 }, { q: '保修政策', count: 36 }, { q: '培训认证', count: 21 }],
        governance: { lowEff: 7, unanswered: ['星云 X3 Pro 何时上市？', '海外保修政策', '如何申请成为金牌经销商', '供应链账期政策', '设备如何接入华为云'] }
      }),
      '30': buildRange(30, {
        start: '2026-11-26', end: '2026-12-25',
        kpis: { newDocs: 5, pv: 18420, uv: 512, searches: 7860, zeroRate: 9.8, qaAsks: 2480, validRate: 86.9, coverage: 91.7, avgRead: 156, ctr: 61.2, citationCoverage: 100, goodRate: 82.1 },
        viewsBase: 610, viewsAmp: 140, searchBase: 260, searchAmp: 55, validBase: 86.8, goodBase: 82.2,
        spaceDist: [{ name: '产品知识库', value: 36 }, { name: '经销商政策库', value: 33 }, { name: '内部运营 SOP', value: 19 }, { name: '客服知识库', value: 12 }],
        topDocs: [
          { title: '星云 X3 常见问题（对外版）', space: '产品知识库', views: 1120 },
          { title: '2026 年经销商合作与返利政策', space: '经销商政策库', views: 980 },
          { title: '产品退换货处理流程（对外版 FAQ）', space: '客服知识库', views: 760 },
          { title: '星云 X3 智能网关产品规格书', space: '产品知识库', views: 520 },
          { title: '华东区域 2026 冬季促销政策', space: '经销商政策库', views: 430 }
        ],
        topDocsDealer: [
          { title: '星云 X3 常见问题（对外版）', space: '产品知识库', views: 1120 },
          { title: '2026 年经销商合作与返利政策', space: '经销商政策库', views: 980 },
          { title: '产品退换货处理流程（对外版 FAQ）', space: '客服知识库', views: 760 },
          { title: '星云 X3 智能网关产品规格书', space: '产品知识库', views: 520 },
          { title: '华东区域 2026 冬季促销政策', space: '经销商政策库', views: 430 }
        ],
        hotQueries: [{ q: '经销商返利', count: 312 }, { q: '星云 X3 参数', count: 248 }, { q: '退换货流程', count: 196 }, { q: '安装部署', count: 164 }, { q: '保修政策', count: 132 }, { q: 'SOP', count: 98 }],
        hotQueriesDealer: [{ q: '经销商返利', count: 312 }, { q: '冬季促销', count: 214 }, { q: '星云 X3 安装', count: 186 }, { q: '退换货流程', count: 142 }, { q: '保修政策', count: 118 }, { q: '培训认证', count: 74 }],
        governance: { lowEff: 6, unanswered: ['星云 X3 Pro 何时上市？', '海外保修政策', '如何申请成为金牌经销商', '供应链账期政策', '设备如何接入华为云'] }
      }),
      '90': buildRange(90, {
        start: '2026-09-27', end: '2026-12-25',
        kpis: { newDocs: 9, pv: 52300, uv: 648, searches: 22410, zeroRate: 10.6, qaAsks: 7120, validRate: 85.4, coverage: 96.0, avgRead: 150, ctr: 59.8, citationCoverage: 100, goodRate: 81.3 },
        viewsBase: 570, viewsAmp: 150, searchBase: 245, searchAmp: 60, validBase: 85.4, goodBase: 81.4,
        spaceDist: [{ name: '产品知识库', value: 35 }, { name: '经销商政策库', value: 34 }, { name: '内部运营 SOP', value: 19 }, { name: '客服知识库', value: 12 }],
        topDocs: [
          { title: '星云 X3 常见问题（对外版）', space: '产品知识库', views: 3360 },
          { title: '2026 年经销商合作与返利政策', space: '经销商政策库', views: 2810 },
          { title: '产品退换货处理流程（对外版 FAQ）', space: '客服知识库', views: 2240 },
          { title: '经销商常见问答（对外版）', space: '客服知识库', views: 1880 },
          { title: '星云 X3 智能网关产品规格书', space: '产品知识库', views: 1490 }
        ],
        topDocsDealer: [
          { title: '星云 X3 常见问题（对外版）', space: '产品知识库', views: 3360 },
          { title: '2026 年经销商合作与返利政策', space: '经销商政策库', views: 2810 },
          { title: '产品退换货处理流程（对外版 FAQ）', space: '客服知识库', views: 2240 },
          { title: '经销商常见问答（对外版）', space: '客服知识库', views: 1880 },
          { title: '星云 X3 智能网关产品规格书', space: '产品知识库', views: 1490 }
        ],
        hotQueries: [{ q: '经销商返利', count: 886 }, { q: '星云 X3 参数', count: 702 }, { q: '退换货流程', count: 548 }, { q: '安装部署', count: 462 }, { q: '保修政策', count: 371 }, { q: 'SOP', count: 286 }],
        hotQueriesDealer: [{ q: '经销商返利', count: 886 }, { q: '冬季促销', count: 602 }, { q: '星云 X3 安装', count: 524 }, { q: '退换货流程', count: 402 }, { q: '保修政策', count: 336 }, { q: '培训认证', count: 212 }],
        governance: { lowEff: 5, unanswered: ['星云 X3 Pro 何时上市？', '海外保修政策', '如何成为金牌经销商', '供应链账期政策', '设备如何接入华为云'] }
      })
    }
  };

  /* ---------------- 报表 ---------------- */
  const REPORTS = [
    {
      id: 'rep-access', name: '文档访问报表', desc: '按文档统计访问量、用户数、平均阅读时长、下载与收藏情况', dynamic: 'access', updatedAt: '2026-12-25 06:00',
      columns: ['文档ID', '文档标题', '所属空间', '密级', '访问量(PV)', '访问用户数(UV)', '平均阅读时长(秒)', '下载次数', '收藏数', '过期状态']
    },
    {
      id: 'rep-search', name: '检索分析报表', desc: '按检索词统计检索次数、零结果、点击率与平均耗时', updatedAt: '2026-12-25 06:00',
      columns: ['检索词', '检索次数', '零结果次数', '零结果率', '点击率', '平均耗时(ms)', '检索用户数'],
      rows: [
        ['经销商返利', 86, 3, '3.5%', '68.6%', 420, 54],
        ['星云 X3 参数', 72, 2, '2.8%', '65.3%', 398, 47],
        ['退换货流程', 58, 1, '1.7%', '72.4%', 386, 39],
        ['安装部署', 47, 2, '4.3%', '61.7%', 412, 31],
        ['保修政策', 39, 1, '2.6%', '69.2%', 377, 26],
        ['经销商培训', 31, 3, '9.7%', '58.1%', 430, 22],
        ['SOP', 28, 0, '0.0%', '71.4%', 446, 18],
        ['渠道折扣', 21, 0, '0.0%', '52.4%', 455, 9]
      ]
    },
    {
      id: 'rep-qa', name: '问答效果报表', desc: '按主题统计提问量、有效回答率、引用覆盖率、好评率与一次解决率', updatedAt: '2026-12-25 06:00',
      columns: ['主题', '提问数', '有效回答数', '有效回答率', '拒答率', '引用覆盖率', '引用点击率', '好评率', '平均响应时长(ms)', '一次解决率'],
      rows: [
        ['经销商返利与政策', 248, 226, '91.1%', '8.9%', '100%', '31.2%', '86.4%', 2140, '74.2%'],
        ['产品规格与安装', 186, 168, '90.3%', '9.7%', '100%', '28.6%', '84.1%', 2230, '71.8%'],
        ['退换货与保修', 112, 98, '87.5%', '12.5%', '100%', '26.8%', '82.6%', 2080, '70.5%'],
        ['培训认证与门店', 58, 46, '79.3%', '20.7%', '100%', '22.4%', '78.9%', 2310, '64.7%'],
        ['内部 SOP 与制度', 38, 34, '89.5%', '10.5%', '100%', '30.1%', '85.3%', 2260, '73.0%']
      ]
    },
    {
      id: 'rep-governance', name: '内容治理报表', desc: '过期、临期、待审批、草稿与低效文档清单及治理建议', dynamic: 'governance', updatedAt: '2026-12-25 06:00',
      columns: ['文档ID', '文档标题', '所属空间', '负责人', '状态', '有效期至', '剩余天数', '近90天访问量', '治理建议']
    },
    {
      id: 'rep-audit', name: '权限与安全审计报表', desc: '权限变更、敏感命中、越权拦截、分享与导出等审计记录', dynamic: 'audit', updatedAt: '2026-12-25 06:00',
      columns: ['时间', '操作人', '角色', '模块', '动作', '对象', '结果', '详情']
    }
  ];

  /* ---------------- 系统管理：集成 / SSO / 开放 API ---------------- */
  const INTEGRATIONS = [
    {
      id: 'int-feishu', name: '飞书开放平台', type: '飞书', status: 'connected', statusLabel: '已连接', icon: 'feishu',
      account: '企业自建应用：知源企业知识库（cli_a9f2****）', capabilities: ['组织与用户同步', '云文档导入', '应用消息与卡片通知', '机器人问答', '审批待办推送'],
      lastSync: '2026-12-25 09:12', syncCount: 386, desc: '内部员工 SSO、组织通讯录同步、文档导入与消息通知。'
    },
    {
      id: 'int-middle', name: '业务中台', type: '中台', status: 'connected', statusLabel: '已连接', icon: 'middle',
      account: 'OIDC 客户端：knowledge-hub（OIDC / OAuth2）', capabilities: ['组织与员工主数据', '经销商主数据与账号', '产品主数据', '知识推送 API', 'OIDC 单点登录'],
      lastSync: '2026-12-25 09:05', syncCount: 1240, desc: '主数据来源、经销商账号来源与统一身份认证。'
    },
    {
      id: 'int-crm', name: 'CRM 系统', type: '中台', status: 'connected', statusLabel: '已连接', icon: 'crm',
      account: 'API 凭证：crm-knowledge-sync（只读）', capabilities: ['客户与商机关联资料推荐', '销售 SOP 推送'],
      lastSync: '2026-12-24 22:00', syncCount: 214, desc: '为销售与 AI 数字员工提供客户上下文，知识库不回写客户数据。'
    },
    {
      id: 'int-supply', name: '供应链系统', type: '中台', status: 'pending', statusLabel: '待配置', icon: 'supply',
      account: '未配置凭证', capabilities: ['备件与保修 SOP 联动', '物流异常处理知识推送'],
      lastSync: '—', syncCount: 0, desc: '按需接入，用于售后与交付 SOP 联动。'
    }
  ];

  const SYNC_LOGS = [
    { time: '2026-12-25 09:12', source: '飞书开放平台', task: '组织与用户增量同步', count: 386, status: '成功', cost: '1.8s', detail: '新增 2 人，更新 5 人，停用 1 人' },
    { time: '2026-12-25 09:05', source: '业务中台', task: '经销商主数据同步', count: 1240, status: '成功', cost: '3.2s', detail: '经销商组织 3 个，账号 186 个，无变更' },
    { time: '2026-12-25 08:30', source: '飞书开放平台', task: '云文档导入（经销商政策库）', count: 12, status: '成功', cost: '42.6s', detail: '导入 12 篇，3 篇待清洗' },
    { time: '2026-12-25 08:00', source: '业务中台', task: '产品主数据同步', count: 86, status: '成功', cost: '2.1s', detail: '新增 1 个 SKU，更新 3 个' },
    { time: '2026-12-24 22:00', source: 'CRM 系统', task: '商机关联标签同步', count: 214, status: '成功', cost: '5.4s', detail: '同步成功，无异常' },
    { time: '2026-12-24 09:12', source: '飞书开放平台', task: '组织与用户增量同步', count: 385, status: '成功', cost: '1.6s', detail: '无变更' },
    { time: '2026-12-24 08:00', source: '业务中台', task: '组织与员工主数据同步', count: 386, status: '成功', cost: '2.8s', detail: '更新 2 人岗位信息' },
    { time: '2026-12-23 16:40', source: '飞书开放平台', task: '消息通知推送', count: 18, status: '成功', cost: '0.9s', detail: '审批待办提醒 18 条' },
    { time: '2026-12-23 08:00', source: '业务中台', task: '组织与员工主数据同步', count: 386, status: '失败', cost: '30.0s', detail: '接口超时，已重试 3 次成功（09:00）' }
  ];

  const SSO_CONFIG = {
    providers: [
      { id: 'sso-feishu', name: '飞书 OAuth2', desc: '内部员工扫码或飞书工作台免登', status: 'enabled', clientId: 'cli_a9f2****', callback: 'https://kb.example.com/auth/feishu/callback', scope: 'contact:user.base:readonly, contact:user.employee_id:readonly' },
      { id: 'sso-oidc', name: '业务中台 OIDC', desc: '内部员工与经销商统一身份源（OAuth2 / OIDC）', status: 'enabled', clientId: 'knowledge-hub', callback: 'https://kb.example.com/auth/oidc/callback', scope: 'openid profile org dealer' },
      { id: 'sso-local', name: '本地账号（应急）', desc: '仅系统管理员应急使用，默认停用', status: 'disabled', clientId: '—', callback: '—', scope: '—' }
    ],
    mapping: [
      { key: '内部员工主标识', value: '飞书 union_id' },
      { key: '内部员工备用映射', value: '工号 → 企业邮箱' },
      { key: '经销商主标识', value: '中台经销商账号 ID' },
      { key: '经销商备用映射', value: '手机号 + 所属经销商组织' },
      { key: '默认角色', value: '内部员工 → employee；经销商 → dealer' }
    ],
    policies: [
      { id: 'sso-force', name: '强制使用 SSO 登录', desc: '关闭账号密码登录入口（应急本地账号除外）', enabled: true },
      { id: 'sso-mfa', name: '管理员双因子认证（TOTP）', desc: '系统管理员、安全管理员登录需二次验证', enabled: true },
      { id: 'sso-timeout', name: '会话闲置 30 分钟自动超时', desc: '无操作 30 分钟后需重新认证', enabled: true },
      { id: 'sso-jit', name: '允许飞书用户首次登录自动建号', desc: '首次登录自动创建基础角色账号，待管理员确认', enabled: true }
    ]
  };

  const API_KEYS = [
    { id: 'ak-01', name: 'AI 数字员工（销服助手）', purpose: 'AI 数字员工', scope: '经销商政策库、产品知识库（对外版）', rateLimit: '600 次/分钟', status: 'enabled', lastUsed: '2026-12-25 09:30', calls: 18240, mode: '代表用户（OAuth 委托）' },
    { id: 'ak-02', name: '业务中台知识推送', purpose: '业务系统', scope: '全部内部空间 + 对外版', rateLimit: '120 次/分钟', status: 'enabled', lastUsed: '2026-12-25 08:30', calls: 3120, mode: '服务账号 + 知识范围' },
    { id: 'ak-03', name: 'CRM 嵌入检索', purpose: '业务系统', scope: '产品知识库、客服知识库（对外 FAQ）', rateLimit: '300 次/分钟', status: 'enabled', lastUsed: '2026-12-24 22:00', calls: 5860, mode: '代表用户（OAuth 委托）' },
    { id: 'ak-04', name: '历史测试密钥', purpose: '测试', scope: '产品知识库', rateLimit: '60 次/分钟', status: 'disabled', lastUsed: '2026-10-02 11:20', calls: 88, mode: '测试' }
  ];

  const OPEN_ENDPOINTS = [
    { method: 'POST', path: '/open/v1/search', desc: '检索知识库（按调用主体权限过滤），返回文档摘要与高亮片段', scope: 'search:read' },
    { method: 'POST', path: '/open/v1/qa', desc: 'RAG 问答：返回带引用的答案与拒绝原因（无依据/无权限）', scope: 'qa:ask' },
    { method: 'GET', path: '/open/v1/docs/{id}', desc: '读取有权文档的元信息与正文片段（带水印标识）', scope: 'doc:read' },
    { method: 'POST', path: '/open/v1/subscribe/push', desc: '订阅新政策/文档更新并推送到指定用户或群（飞书卡片）', scope: 'push:write' },
    { method: 'GET', path: '/open/v1/health', desc: '健康检查与配额查询', scope: '—' }
  ];

  return {
    TODAY, ORGS, USERS, ROLE_DEFS, SPACES, CATEGORIES, TAGS, TEMPLATES, DOCS, FLOW_TEMPLATES, APPROVALS,
    SENSITIVE_RULES, SENSITIVE_WORDS, SCAN_RECORDS, SHARE_POLICIES, SHARE_LINKS, SECURITY_EVENTS, AUDIT_LOGS,
    NOTIFICATIONS, QA_KB, DASHBOARD, REPORTS, INTEGRATIONS, SYNC_LOGS, SSO_CONFIG, API_KEYS, OPEN_ENDPOINTS
  };
})();
