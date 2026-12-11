// ==================== 内置免网络矢量图标库 (Self-contained SVG Icons) ====================
function maskPhone(s) {
  var v = String(s == null ? '' : s).trim();
  return /^1\d{10}$/.test(v) ? v.slice(0, 3) + '****' + v.slice(7) : v;
}
var ICON_PATHS = {
  'share-2': '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
  'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  'user-check': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
  'user-plus': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>',
  'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  'wallet': '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
  'wallet-cards': '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2"/><path d="M3 11h3c.8 0 1.6.3 2.1.9l1.1.9c.5.6 1.3.9 2.1.9H21"/>',
  'coins': '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>',
  'badge-percent': '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m15 9-6 6"/><path d="M9 9h.01"/><path d="M15 15h.01"/>',
  'headphones': '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
  'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  'bell': '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  'plus-circle': '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  'phone': '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  'lock': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'eye': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>',
  'key-round': '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
  'alert-circle': '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
  'check': '<path d="M20 6 9 17l-5-5"/>',
  'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  'check-circle-2': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  'x-circle': '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
  'sparkles': '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
  'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  'tag': '<path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/>',
  'copy': '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  'link-2': '<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" y1="12" x2="16" y2="12"/>',
  'pencil': '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  'trending-up': '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  'banknote': '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="2" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
  'building-2': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
  'image': '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  'smartphone': '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
  'arrow-up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  'arrow-down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  'shopping-bag': '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'
};

function renderIcons() {
  var els = document.querySelectorAll('[data-lucide]');
  els.forEach(function(el) {
    var name = el.getAttribute('data-lucide');
    var path = ICON_PATHS[name] || '';
    if (!path) return;
    var cls = el.getAttribute('class') || '';
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('class', cls);
    svg.innerHTML = path;
    el.parentNode.replaceChild(svg, el);
  });
}

// ==================== 共享演示存储 (与后台 Admin 互通) ====================
var DEMO_STORE_PREFIX = 'll_s1_demo_v5_';
var REF_DATE = '2026-11-06';

function lsGet(key, fallback) {
  try {
    var raw = localStorage.getItem(DEMO_STORE_PREFIX + key);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return fallback;
}
function lsSet(key, val) {
  try { localStorage.setItem(DEMO_STORE_PREFIX + key, JSON.stringify(val)); } catch (e) {}
}

var SEED_CONFIG = { default_first_rate: 30, default_renew_rate: 20, unfreeze_days: 7 };
var SEED_UNITS = [
  { id: 'UNIT-001', name: '赤道银河', admin_account: 'chidao001', admin_phone: '13900001001', admin_pwd: 'Unit1234', first_rate: 30, renew_rate: 20, invite_token: 'u001' },
  { id: 'UNIT-002', name: '中部知光', admin_account: 'zhongbu001', admin_phone: '13900001002', admin_pwd: 'Unit1234', first_rate: 25, renew_rate: 15, invite_token: 'u002' },
  { id: 'UNIT-003', name: '启点视界', admin_account: 'qidian001', admin_phone: '13900001003', admin_pwd: 'Unit1234', first_rate: 28, renew_rate: 18, invite_token: 'u003' },
  { id: 'UNIT-004', name: '知行智算', admin_account: 'zhixing001', admin_phone: '13900001004', admin_pwd: 'Unit1234', first_rate: 30, renew_rate: 20, invite_token: 'u004' }
];
var SEED_PARTNERS = [
  {
    id: 'PT-8266', name: '张伟', unit: '赤道银河', org: '赤道银河', role: '高级销售',
    phone: '13800000003', pwd: 'Test1234', wx: 'zhangwei_s1', code: '8266',
    customers_count: 8, paying_count: 8, status: 'NORMAL', freeze_reason: '', join_time: '2026-09-05 15:40',
    orders: [
      { id: 'ORD-20261103-0921', customer_phone: '13812345678', product: 'Pro 月卡', order_type: 'RENEW', pay_amount: 369.00, rate: 20, points: 73.80, status: 'FROZEN', unfreeze_at: '2026-12-10', created_at: '2026-11-03 14:20' },
      { id: 'ORD-20261015-0388', customer_phone: '13999887723', product: 'Pro 月卡', order_type: 'FIRST', pay_amount: 369.00, rate: 30, points: 110.70, status: 'FROZEN', created_at: '2026-10-15 10:08', refunds: [{ amount: 100.00, date: '2026-10-20', reason: '客户差价调整部分退款' }] },
      { id: 'ORD-20261012-0455', customer_phone: '15011223344', product: 'Pro 年卡', order_type: 'FIRST', pay_amount: 2999.00, rate: 30, points: 899.70, status: 'FROZEN', created_at: '2026-10-12 09:41' },
      { id: 'ORD-20260925-0102', customer_phone: '18600112233', product: 'Pro 月卡', order_type: 'FIRST', pay_amount: 299.00, rate: 30, points: 89.70, status: 'UNFROZEN', created_at: '2026-09-25 18:05' },
      { id: 'ORD-20260920-0088', customer_phone: '13966554433', product: 'Lite 年卡', order_type: 'FIRST', pay_amount: 999.00, rate: 30, points: 299.70, status: 'UNFROZEN', created_at: '2026-09-20 11:30' },
      { id: 'ORD-20260820-0066', customer_phone: '17722334455', product: 'Pro 年卡', order_type: 'FIRST', pay_amount: 2999.00, rate: 30, points: 899.70, status: 'PAID', created_at: '2026-08-20 11:30', refunds: [{ amount: 2374.20, date: '2026-11-06', reason: '未使用期次退订，从未结算期次自动抵扣' }] },
      { id: 'ORD-20260701-0215', customer_phone: '13688990011', product: 'Lite 年卡', order_type: 'FIRST', pay_amount: 999.00, rate: 30, points: 299.70, status: 'PAID', created_at: '2026-07-01 16:42', refunds: [{ amount: 500.00, date: '2026-09-15', reason: '未结算部分退单自动抵扣' }] },
      { id: 'ORD-20260305-0132', customer_phone: '13812345678', product: 'Pro 年卡', order_type: 'FIRST', pay_amount: 2999.00, rate: 30, points: 899.70, status: 'UNFROZEN', created_at: '2026-03-05 20:15' }
    ],
    flow: [], settlements: [],
    customers: [
      { phone: '13812345678', bind_time: '2026-03-05 20:10', reg_time: '2026-03-05 20:15', plan: 'Pro 月卡', plan_status: 'ACTIVE_MONTH', expire_at: '2026-12-03', orders_cnt: 2, gmv: 3368.00, remark: '张老师课题组 5 人采购', tag: '核心' },
      { phone: '13999887723', bind_time: '2026-10-15 10:00', reg_time: '2026-10-15 10:08', plan: 'Pro 月卡', plan_status: 'ACTIVE_MONTH', expire_at: '2026-11-15', orders_cnt: 1, gmv: 269.00, remark: '上海交大 AI 实验室', tag: '重要' },
      { phone: '15011223344', bind_time: '2026-10-11 12:30', reg_time: '2026-10-12 09:41', plan: 'Pro 年卡', plan_status: 'ACTIVE_YEAR', expire_at: '2027-10-12', orders_cnt: 1, gmv: 2999.00, remark: '医学影像课题组负责人', tag: '重要' },
      { phone: '13966554433', bind_time: '2026-09-18 14:11', reg_time: '2026-09-20 11:30', plan: 'Lite 年卡', plan_status: 'ACTIVE_YEAR', expire_at: '2027-09-20', orders_cnt: 1, gmv: 999.00, remark: '高校博士生', tag: '一般' },
      { phone: '18600112233', bind_time: '2026-09-25 17:50', reg_time: '2026-09-25 18:05', plan: 'Pro 月卡', plan_status: 'EXPIRED', expire_at: '2026-10-25', orders_cnt: 1, gmv: 299.00, remark: '月卡已到期，沟通续订中', tag: '待召回' },
      { phone: '13577665544', bind_time: '2026-08-12 09:20', reg_time: '2026-08-12 09:25', plan: 'Pro 月卡', plan_status: 'ACTIVE_MONTH', expire_at: '2026-11-22', orders_cnt: 1, gmv: 299.00, remark: '原周凯跟进客户，重点维护续费', tag: '重要', transferred_from: '周凯' },
      { phone: '13744332211', bind_time: '2026-09-01 14:10', reg_time: '2026-09-01 14:15', plan: 'Lite 年卡', plan_status: 'ACTIVE_YEAR', expire_at: '2027-09-01', orders_cnt: 1, gmv: 999.00, remark: '原周凯交接客户', tag: '一般', transferred_from: '周凯' },
      { phone: '15822113344', bind_time: '2026-10-05 11:00', reg_time: '2026-10-05 11:08', plan: 'Pro 月卡', plan_status: 'EXPIRED', expire_at: '2026-11-05', orders_cnt: 1, gmv: 299.00, remark: '到期待回访', tag: '待召回', transferred_from: '周凯' }
    ],
    logs: []
  },
  {
    id: 'PT-8866', name: '李维国', unit: '赤道银河', org: '赤道银河', role: '机构大客户销售',
    phone: '13700001111', pwd: 'Test1234', wx: 'prof_li_buaa', code: '8866',
    customers_count: 1, paying_count: 2, status: 'NORMAL', freeze_reason: '', join_time: '2026-09-18 14:22',
    orders: [
      { id: 'ORD-20260828-0301', customer_phone: '13344556677', product: 'Pro 月卡', order_type: 'FIRST', pay_amount: 299.00, rate: 30, points: 89.70, status: 'UNFROZEN', created_at: '2026-08-28 09:30' },
      { id: 'ORD-20260918-0412', customer_phone: '13344556677', product: 'Pro 月卡', order_type: 'RENEW', pay_amount: 299.00, rate: 20, points: 59.80, status: 'UNFROZEN', created_at: '2026-09-18 11:20' },
      { id: 'ORG-20260810-001', customer_phone: '', org_name: '北京航空航天大学人工智能研究院', contract_no: 'HT-2026-0810-A', kind: 'ORG', order_type: 'FIRST', product: '机构版年度合同', pay_amount: 40000.00, rate: 30, points: 12000, status: 'ORG', created_at: '2026-08-10 10:00', start: '2026-08-10', months: 12, settled_amount: 0, received_amount: 0 }
    ],
    flow: [], settlements: [],
    customers: [{ phone: '13344556677', bind_time: '2026-08-28 09:20', reg_time: '2026-08-28 09:30', plan: 'Pro 月卡', plan_status: 'ACTIVE_MONTH', expire_at: '2026-10-18', orders_cnt: 2, gmv: 598.00, remark: '北航计算机实验室学生', tag: '重要' }],
    logs: []
  },
  {
    id: 'PT-7701', name: '周凯', unit: '赤道银河', org: '赤道银河', role: '区域销售（已离职）',
    phone: '13800000007', pwd: 'Test1234', wx: 'zhoukai_sales', code: '7701', code_invalid: true,
    customers_count: 0, paying_count: 2, status: 'RESIGNED', handover_to: 'PT-8266', handover_to_name: '张伟', handover_time: '2026-10-28 14:00',
    freeze_reason: '员工离职，客户已一键交接给张伟，历史在途订单仍记在周凯名下按单位结算。', join_time: '2026-08-01 10:00',
    orders: [
      { id: 'ORD-20260812-0118', customer_phone: '13577665544', product: 'Pro 月卡', order_type: 'FIRST', pay_amount: 299.00, rate: 30, points: 89.70, status: 'UNFROZEN', created_at: '2026-08-12 09:25' },
      { id: 'ORD-20260901-0204', customer_phone: '13744332211', product: 'Lite 年卡', order_type: 'FIRST', pay_amount: 999.00, rate: 30, points: 299.70, status: 'UNFROZEN', created_at: '2026-09-01 14:15' }
    ],
    flow: [], settlements: [], customers: [], logs: []
  },
  {
    id: 'PT-6601', name: '宋建华', unit: '启点视界', org: '启点视界', role: '合作销售',
    phone: '13800002222', pwd: 'Test1234', wx: 'song_qidian', code: '6601',
    customers_count: 2, paying_count: 2, status: 'NORMAL', freeze_reason: '', join_time: '2026-08-20 09:30',
    orders: [
      { id: 'ORD-20261102-0199', customer_phone: '13611229988', product: 'Max 年卡', order_type: 'FIRST', pay_amount: 3999.00, rate: 28, points: 1119.72, status: 'FROZEN', created_at: '2026-11-02 10:15' },
      { id: 'ORD-20260910-0031', customer_phone: '13955667788', product: 'Pro 月卡', order_type: 'FIRST', pay_amount: 299.00, rate: 28, points: 83.72, status: 'UNFROZEN', created_at: '2026-09-10 09:30' }
    ],
    flow: [], settlements: [],
    customers: [
      { phone: '13611229988', bind_time: '2026-10-28 09:12', reg_time: '2026-11-02 10:15', plan: 'Max 年卡', plan_status: 'ACTIVE_YEAR', expire_at: '2027-11-02', orders_cnt: 1, gmv: 3999.00, remark: '重点实验室客户', tag: '核心' },
      { phone: '13955667788', bind_time: '2026-09-10 09:20', reg_time: '2026-09-10 09:30', plan: 'Pro 月卡', plan_status: 'EXPIRED', expire_at: '2026-10-10', orders_cnt: 1, gmv: 299.00, remark: '', tag: '一般' }
    ],
    logs: []
  },
  {
    id: 'PT-7711', name: '赵子豪', unit: '中部知光', org: '中部知光', role: '渠道销售',
    phone: '13500003333', pwd: 'Test1234', wx: 'geek_zhao', code: '7711',
    customers_count: 1, paying_count: 2, status: 'NORMAL', freeze_reason: '', join_time: '2026-07-01 10:00',
    orders: [
      { id: 'ORD-20260410-0155', customer_phone: '15566778899', product: 'Pro 年卡', order_type: 'FIRST', pay_amount: 2999.00, rate: 25, points: 749.75, status: 'FROZEN', created_at: '2026-04-10 16:20' },
      { id: 'ORD-20260912-0220', customer_phone: '15566778899', product: 'Pro 月卡', order_type: 'RENEW', pay_amount: 299.00, rate: 15, points: 44.85, status: 'UNFROZEN', created_at: '2026-09-12 10:00' }
    ],
    flow: [], settlements: [],
    customers: [{ phone: '15566778899', bind_time: '2026-04-10 16:15', reg_time: '2026-04-10 16:20', plan: 'Pro 年卡', plan_status: 'ACTIVE_YEAR', expire_at: '2027-04-10', orders_cnt: 2, gmv: 3298.00, remark: '技术社区负责人', tag: '重要' }],
    logs: []
  },
  {
    id: 'PT-9902', name: '韩磊', unit: '知行智算', org: '知行智算', role: '顾问销售',
    phone: '13800000004', pwd: 'Test1234', wx: 'hanlei_zhixing', code: '9902', code_invalid: true,
    customers_count: 1, paying_count: 1, status: 'FROZEN', freeze_reason: '存在异常推广行为争议，暂冻结账号登录与新增推广。', join_time: '2026-09-22 16:00',
    orders: [
      { id: 'ORG-20260315-001', customer_phone: '', org_name: '南京大学人工智能学院', contract_no: 'HT-2026-0315-B', kind: 'ORG', order_type: 'FIRST', product: '机构版年度合同', pay_amount: 25000.00, rate: 30, points: 7500, status: 'ORG', created_at: '2026-03-15 11:00', start: '2026-03-15', months: 12, settled_amount: 0, received_amount: 0 }
    ],
    flow: [], settlements: [],
    customers: [{ phone: '18800998877', bind_time: '2026-09-23 11:00', reg_time: '2026-09-23 11:05', plan: 'Pro 月卡', plan_status: 'ACTIVE_MONTH', expire_at: '2026-11-23', orders_cnt: 1, gmv: 299.00, remark: '', tag: '一般' }],
    logs: []
  }
];
var SEED_ORG_REQUESTS = [
  { id: 'ORGREQ-20261108-009', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河', org: '东南大学计算机科学与工程学院', contract_no: 'LL-2026-1108-04', order_type: 'FIRST', amount: 60000, rate: null, start: '2026-11-08', months: 12, remark: '分两期支付，首期 50% 本周打款', imgs: 2, status: 'PENDING', created_at: '2026-11-08 11:15', reviewed_at: '', reviewer: '', reject_reason: '', order_id: '', settled_amount: 0 },
  { id: 'ORGREQ-20261106-001', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河', org: '中国科学技术大学未来技术学院', contract_no: 'LL-2026-1106-01', order_type: 'FIRST', amount: 50000, rate: null, start: '2026-11-06', months: 12, remark: '首笔款项按合同约定 30 日内到账', imgs: 2, status: 'PENDING', created_at: '2026-11-06 14:20', reviewed_at: '', reviewer: '', reject_reason: '', order_id: '', settled_amount: 0 },
  { id: 'ORGREQ-20261029-002', partner_id: 'PT-8866', partner_name: '李维国', unit: '赤道银河', org: '南京大学人工智能学院', contract_no: 'LL-2026-1029-07', order_type: 'RENEW', amount: 30000, rate: null, start: '2026-10-29', months: 6, remark: '客户去年签过一次，本次为续约', imgs: 1, status: 'REJECTED', created_at: '2026-10-29 09:40', reviewed_at: '2026-11-02 10:15', reviewer: '陈嘉禾', reject_reason: '合同盖章页缺失，请补充后重新提交。', order_id: '', settled_amount: 0 },
  { id: 'ORGREQ-20261025-006', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河', org: '同济大学医学院', contract_no: 'LL-2026-1025-09', order_type: 'FIRST', amount: 42000, rate: null, start: '2026-10-25', months: 12, remark: '实验室年度采购合作', imgs: 1, status: 'REJECTED', created_at: '2026-10-25 16:30', reviewed_at: '2026-10-26 10:20', reviewer: '陈嘉禾', reject_reason: '合同扫描件公章模糊，且未体现签约主体名称，请重新上传清晰盖章版。', order_id: '', settled_amount: 0 },
  { id: 'ORGREQ-20261018-007', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河', org: '华东师范大学生命科学学院', contract_no: 'LL-2026-1018-03', order_type: 'RENEW', amount: 35000, rate: null, start: '2026-10-18', months: 12, remark: '老客户年度续签', imgs: 2, status: 'REJECTED', created_at: '2026-10-18 14:10', reviewed_at: '2026-10-19 09:50', reviewer: '陈嘉禾', reject_reason: '录入合同金额与附件报价单不一致，请核对后重新提交。', order_id: '', settled_amount: 0 },
  { id: 'ORGREQ-20261103-003', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河', org: '复旦大学类脑智能研究院', contract_no: 'LL-2026-1103-02', order_type: 'FIRST', amount: 80000, rate: 30, start: '2026-11-03', months: 12, remark: '', imgs: 2, status: 'APPROVED', created_at: '2026-11-03 10:05', reviewed_at: '2026-11-03 15:20', reviewer: '陈嘉禾', reject_reason: '', order_id: 'ORG-20261103-001', settled_amount: 0 },
  { id: 'ORGREQ-20260912-008', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河', org: '北京航空航天大学自动化学院', contract_no: 'LL-2026-0912-06', order_type: 'RENEW', amount: 45000, rate: 20, start: '2026-09-12', months: 12, remark: '上年度签约课题组续签', imgs: 2, status: 'APPROVED', created_at: '2026-09-12 13:50', reviewed_at: '2026-09-13 11:05', reviewer: '陈嘉禾', reject_reason: '', order_id: 'ORG-20260912-004', settled_amount: 0 },
  { id: 'ORGREQ-20260928-004', partner_id: 'PT-8866', partner_name: '李维国', unit: '赤道银河', org: '上海交通大学医学院', contract_no: 'LL-2026-0928-05', order_type: 'RENEW', amount: 60000, rate: 20, start: '2026-09-28', months: 12, remark: '首笔款已到账，续单按 20% 核定', imgs: 1, status: 'APPROVED', created_at: '2026-09-28 09:10', reviewed_at: '2026-09-28 16:40', reviewer: '陈嘉禾', reject_reason: '', order_id: 'ORG-20260928-002', settled_amount: 4800, received: 24000 },
  { id: 'ORGREQ-20260815-005', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河', org: '浙江大学计算机学院', contract_no: 'LL-2026-0815-03', order_type: 'FIRST', amount: 100000, rate: 30, start: '2026-08-15', months: 12, remark: '合同款项已全额到账，佣金结清', imgs: 3, status: 'APPROVED', created_at: '2026-08-15 11:25', reviewed_at: '2026-08-15 17:10', reviewer: '陈嘉禾', reject_reason: '', order_id: 'ORG-20260815-003', settled_amount: 30000, received: 100000 }
];
var SEED_SETTLEMENTS = [
  { settle_id: 'SETTLE-202610-008', unit_id: 'UNIT-001', unit_name: '赤道银河', admin_phone: '13900001001', partner_id: 'UNIT-001', partner_name: '赤道银河', partner_phone: '13900001001', points: 299.90, voucher: 'BCM202610288892', operator: '财务王敏', settle_time: '2026-10-28 15:00', remark: '2026年10月度【赤道银河】个人订单推广服务费，公对公打款付清', source: 'USER', lines: [] },
  { settle_id: 'SETTLE-202610-005', unit_id: 'UNIT-001', unit_name: '赤道银河', admin_phone: '13900001001', partner_id: 'PT-8866', partner_name: '李维国', partner_phone: '13700001111', points: 4800, received: 24000, rate: 20, org_name: '上海交通大学医学院', voucher: 'BCM202610158801', operator: '财务王敏', settle_time: '2026-10-15 10:30', remark: '赤道银河 · 上海交通大学医学院 机构续单结算', source: 'ORG', org_order_id: 'ORG-20260928-002', lines: [] },
  { settle_id: 'SETTLE-202610-006', unit_id: 'UNIT-001', unit_name: '赤道银河', admin_phone: '13900001001', partner_id: 'PT-8266', partner_name: '张伟', partner_phone: '13800000003', points: 30000, received: 100000, rate: 30, org_name: '浙江大学计算机学院', voucher: 'BCM202610208812', operator: '财务王敏', settle_time: '2026-10-20 14:10', remark: '赤道银河 · 浙江大学计算机学院 机构首单结算', source: 'ORG', org_order_id: 'ORG-20260815-003', lines: [] },
  { settle_id: 'SETTLE-202609-002', unit_id: 'UNIT-002', unit_name: '中部知光', admin_phone: '13900001002', partner_id: 'UNIT-002', partner_name: '中部知光', partner_phone: '13900001002', points: 312.40, voucher: 'ALI2026093000881', operator: '财务王敏', settle_time: '2026-09-30 11:20', remark: '2026年9月度【中部知光】个人订单月结付清', source: 'USER', lines: [] }
];
var SEED_LINE_SETTLED = {
  'ORD-20260305-0132#1': 74.98, 'ORD-20260305-0132#2': 74.98, 'ORD-20260305-0132#3': 74.98, 'ORD-20260305-0132#4': 74.96,
  'ORD-20260410-0155#1': 62.48, 'ORD-20260410-0155#2': 62.48, 'ORD-20260410-0155#3': 62.48, 'ORD-20260410-0155#4': 62.48, 'ORD-20260410-0155#5': 62.48
};

var SEED_APPLICATIONS = [
  { id: 'APP-1005', name: '赵子轩', unit: '赤道银河', org: '赤道银河', role: '区域销售经理', phone: '13800001005', pwd: 'Test1234', wx: 'zhao_sales', apply_time: '2026-11-06 10:20', status: 'PENDING', approve_time: '', approve_by: '', reject_time: '', reject_by: '', reject_reason: '', logs: [{ time: '2026-11-06 10:20', operator: '本人提交', action: '提交入驻申请', detail: '申请加入合作单位：赤道银河' }] },
  { id: 'APP-1006', name: '林思语', unit: '中部知光', org: '中部知光', role: '高校渠道销售', phone: '13800001006', pwd: 'Test1234', wx: 'lin_edu', apply_time: '2026-11-05 16:45', status: 'PENDING', approve_time: '', approve_by: '', reject_time: '', reject_by: '', reject_reason: '', logs: [{ time: '2026-11-05 16:45', operator: '本人提交', action: '提交入驻申请', detail: '申请加入合作单位：中部知光' }] },
  { id: 'APP-1004', name: '李维国', unit: '赤道银河', org: '赤道银河', role: '机构大客户销售', phone: '13700001111', pwd: 'Test1234', wx: 'prof_li_buaa', apply_time: '2026-09-18 10:15', status: 'APPROVED', approve_time: '2026-09-18 14:22', approve_by: '赤道银河负责人', reject_time: '', reject_by: '', reject_reason: '', logs: [{ time: '2026-09-18 14:22', operator: '赤道银河负责人', action: '审核通过', detail: '归属单位赤道银河，分配推荐码 8866' }] }
];

var GLOBAL_CONFIG = lsGet('config', JSON.parse(JSON.stringify(SEED_CONFIG)));
var UNIT_LIST = lsGet('units', JSON.parse(JSON.stringify(SEED_UNITS)));
// 兼容旧缓存：补齐负责人登录账号（旧数据只有 admin_phone）
UNIT_LIST.forEach(function(u, i) {
  if (!u.admin_account) u.admin_account = 'unit' + String(i + 1).padStart(3, '0');
});
var PARTNERS = lsGet('partners', JSON.parse(JSON.stringify(SEED_PARTNERS)));
var APPLICATIONS = lsGet('applications', JSON.parse(JSON.stringify(SEED_APPLICATIONS)));
var ORG_REQUESTS = lsGet('orgReqs', JSON.parse(JSON.stringify(SEED_ORG_REQUESTS)));
SEED_ORG_REQUESTS.forEach(function(sr) {
  if (!ORG_REQUESTS.some(function(x) { return x.id === sr.id; })) ORG_REQUESTS.push(JSON.parse(JSON.stringify(sr)));
});
var SETTLEMENT_HISTORY = lsGet('settlements', JSON.parse(JSON.stringify(SEED_SETTLEMENTS)));
var LINE_SETTLED = lsGet('lineSettled', JSON.parse(JSON.stringify(SEED_LINE_SETTLED)));

function savePartnerStore() {
  lsSet('config', GLOBAL_CONFIG);
  lsSet('units', UNIT_LIST);
  lsSet('partners', PARTNERS);
  lsSet('applications', APPLICATIONS);
  lsSet('orgReqs', ORG_REQUESTS);
  lsSet('settlements', SETTLEMENT_HISTORY);
  lsSet('lineSettled', LINE_SETTLED);
}

function appByPhone(phone) {
  return APPLICATIONS.find(function(a) { return a.phone === phone; }) || null;
}
function appOf(phone) {
  return appByPhone(phone) || { name: S.user ? S.user.name : '申请人', org: S.user ? (S.user.unitName || '赤道银河') : '赤道银河', time: nowStr(), apply_time: nowStr(), status: S.user ? S.user.st : 'PENDING' };
}

if (!localStorage.getItem(DEMO_STORE_PREFIX + 'units')) {
  savePartnerStore();
}

// ==================== 全局状态与角色辅助 ====================
var S = {
  user: null,
  sort: 'exp',
  dir: 'asc',
  filter: 'all',
  query: '',
  tab: 'flow',
  perfDim: 'ALL',
  open: {},
  pending: '',
  lmode: 'pwd',
  edit: -1,
  done: false,
  cp: 1,
  op: 1,
  ordQ: '',
  ordF: 'all',
  ordSales: 'all'
};

var OPS = {
  'ops_admin': { pwd: 'Admin1234', name: '陈嘉禾', role: '立理运营 / 财务' },
  'ops_finance': { pwd: 'Finance1234', name: '王敏', role: '立理财务' }
};

// 后台成员账号（与 admin/js/common.js 的 ADMIN_MEMBERS 共用同一份 localStorage）
var DEFAULT_ADMIN_MEMBERS = [
  { id: 'MB-001', name: '陈嘉禾', account: 'ops_admin', pwd: 'Admin1234', perms: ['dashboard', 'applications', 'partners', 'orders', 'settlements', 'settings'], enabled: true, is_super: true, created_at: '2026-01-01 09:00' },
  { id: 'MB-002', name: '王敏', account: 'ops_finance', pwd: 'Finance1234', perms: ['dashboard', 'settlements'], enabled: true, is_super: false, created_at: '2026-01-01 09:00' }
];
function adminMembers() {
  var list = lsGet('adminMembers', null);
  if (!Array.isArray(list) || !list.length) return JSON.parse(JSON.stringify(DEFAULT_ADMIN_MEMBERS));
  return list;
}
function memberByAccount(account) {
  return adminMembers().find(function(m) { return m.account === account; }) || null;
}

var ST = {
  none: { text: '未开通', badge: 'bg-surface-subtle text-slate-muted border border-surface-border' },
  NONE: { text: '未开通', badge: 'bg-surface-subtle text-slate-muted border border-surface-border' },
  month: { text: '月卡生效中', badge: 'bg-brand-50 text-brand-600 border border-brand-100 font-semibold' },
  year: { text: '年卡生效中', badge: 'bg-emerald-50 text-emerald-600 border border-emerald-100 font-semibold' },
  expired: { text: '会员已过期', badge: 'bg-rose-50 text-rose-600 border border-rose-100' },
  ACTIVE_MONTH: { text: '月卡生效中', badge: 'bg-brand-50 text-brand-600 border border-brand-100 font-semibold' },
  ACTIVE_YEAR: { text: '年卡生效中', badge: 'bg-emerald-50 text-emerald-600 border border-emerald-100 font-semibold' },
  EXPIRED: { text: '会员已过期', badge: 'bg-rose-50 text-rose-600 border border-rose-100' }
};

function unitOf(nameOrId) {
  return UNIT_LIST.find(function(u) {
    return u.name === nameOrId || u.id === nameOrId || u.invite_token === nameOrId;
  }) || null;
}
function unitByPhone(phone) {
  return UNIT_LIST.find(function(u) { return u.admin_phone === phone; }) || null;
}
function unitByAccount(account) {
  return UNIT_LIST.find(function(u) { return u.admin_account === account; }) || null;
}
function partnerByPhone(phone) {
  return PARTNERS.find(function(p) { return p.phone === phone; }) || null;
}
function currentRole() {
  return 'SALES';
}
function currentUnit() {
  if (!S.user) return UNIT_LIST[0];
  return unitOf(S.user.unitId || S.user.unitName) || UNIT_LIST[0];
}
function currentPartner() {
  if (!S.user) return PARTNERS[0];
  return partnerByPhone(S.user.phone) || PARTNERS[0];
}
function unitInviteUrl(u) {
  try {
    var base = new URL('apply.html', location.href);
    base.searchParams.set('unit', u.id);
    return base.href;
  } catch (e) {
    return 'apply.html?unit=' + encodeURIComponent(u.id);
  }
}

// ==================== 右下角独立演示助手控制器 ====================
var demoToolkitOpen = true;

function toggleDemoToolkit(force) {
  if (typeof force === 'boolean') demoToolkitOpen = force;
  else demoToolkitOpen = !demoToolkitOpen;
  var panel = $('demo-toolkit-panel');
  var btn = $('demo-toolkit-btn');
  if (panel && btn) {
    panel.style.display = demoToolkitOpen ? 'block' : 'none';
    btn.style.display = demoToolkitOpen ? 'none' : 'flex';
  }
}

function initDemoToolkitPanel() {
  var panel = $('demo-toolkit-panel');
  if (!panel) return;
  panel.innerHTML = [
    '<div class="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#F1F3F7]">',
      '<div class="flex items-center space-x-1.5">',
        '<div class="w-6 h-6 rounded-lg bg-[#FFF5F0] text-[#FF5C28] flex items-center justify-center shadow-2xs"><i data-lucide="sparkles" class="w-3.5 h-3.5"></i></div>',
        '<span class="font-bold text-xs text-[#111827]">演示控制助手</span>',
        '<span class="text-xs px-2 py-0.5 rounded-full bg-[#FAFAFC] text-[#4B5563] border border-[#E8ECF2] font-medium">Demo</span>',
      '</div>',
      '<button type="button" onclick="toggleDemoToolkit(false)" class="text-[#4B5563] hover:text-[#111827] p-1 rounded-md text-xs" title="收起面板"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>',
    '</div>',
    '<div class="space-y-1.5 mb-3">',
      '<div class="text-xs font-semibold text-[#4B5563] flex items-center justify-between">',
        '<span>快捷切换角色视角:</span>',
        '<span class="text-[11px] text-[#6B7280]">双端互通</span>',
      '</div>',
      '<div class="grid grid-cols-2 gap-1.5 text-xs">',
        '<button type="button" onclick="demoSwitchAccount(\'13800000003\')" class="p-2 rounded-xl bg-[#FAFAFC] border border-[#E8ECF2] hover:border-[#FF5C28] hover:bg-white text-left transition-all group">',
          '<div class="font-bold text-[#111827] group-hover:text-[#FF5C28]">张伟 (销售)</div>',
          '<div class="text-[10.5px] font-mono text-[#6B7280]">13800000003</div>',
          '<div class="text-emerald-600 font-semibold flex items-center text-[11px] mt-0.5"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1 flex-shrink-0"></span>无佣金/比例视图</div>',
        '</button>',
        '<button type="button" onclick="demoSwitchAccount(\'13900001001\')" class="p-2 rounded-xl bg-[#FAFAFC] border border-[#E8ECF2] hover:border-[#FF5C28] hover:bg-white text-left transition-all group">',
          '<div class="font-bold text-[#111827] group-hover:text-[#FF5C28]">赤道银河 (单位)</div>',
          '<div class="text-[10.5px] font-mono text-[#6B7280]">13900001001</div>',
          '<div class="text-brand-600 font-semibold flex items-center text-[11px] mt-0.5"><span class="w-1.5 h-1.5 rounded-full bg-brand-500 mr-1 flex-shrink-0"></span>仅本单位管理后台</div>',
        '</button>',
        '<button type="button" onclick="demoSwitchAccount(\'13800000007\')" class="p-2 rounded-xl bg-[#FAFAFC] border border-[#E8ECF2] hover:border-[#FF5C28] hover:bg-white text-left transition-all group">',
          '<div class="font-bold text-[#111827] group-hover:text-[#FF5C28]">周凯 (已离职)</div>',
          '<div class="text-[10.5px] font-mono text-[#6B7280]">13800000007</div>',
          '<div class="text-rose-600 font-semibold flex items-center text-[11px] mt-0.5"><span class="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1 flex-shrink-0"></span>推荐码作废测试</div>',
        '</button>',
        '<button type="button" onclick="demoSwitchAccount(\'13800000004\')" class="p-2 rounded-xl bg-[#FAFAFC] border border-[#E8ECF2] hover:border-[#FF5C28] hover:bg-white text-left transition-all group">',
          '<div class="font-bold text-[#111827] group-hover:text-[#FF5C28]">韩磊 (已冻结)</div>',
          '<div class="text-[10.5px] font-mono text-[#6B7280]">13800000004</div>',
          '<div class="text-[#4B5563] font-semibold flex items-center text-[11px] mt-0.5"><span class="w-1.5 h-1.5 rounded-full bg-slate-400 mr-1 flex-shrink-0"></span>冻结拦截测试</div>',
        '</button>',
      '</div>',
      '<button type="button" onclick="demoFillOps()" class="mt-1 w-full p-2 rounded-xl bg-[#FAFAFC] border border-[#E8ECF2] hover:border-[#FF5C28] hover:bg-white text-left transition-all group">',
        '<div class="font-bold text-[#111827] group-hover:text-[#FF5C28] text-xs">立理运营 / 财务后台 (ops_admin)</div>',
        '<div class="text-[#4B5563] font-semibold flex items-center text-[11px]"><span class="w-1.5 h-1.5 rounded-full bg-indigo-500 mr-1 flex-shrink-0"></span>点击进入分销管理系统</div>',
      '</button>',
    '</div>',
    '<div class="pt-2.5 border-t border-[#F1F3F7] flex flex-col space-y-1.5">',
      '<button type="button" onclick="location.href=\'apply.html?unit=UNIT-001\'" class="w-full py-2 px-3 rounded-full bg-[#FF5C28] hover:bg-[#E04816] text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-1">',
        '<i data-lucide="user-plus" class="w-3.5 h-3.5"></i>',
        '<span>体验销售入驻申请（需审核）</span>',
      '</button>',
    '</div>'
  ].join('');
  toggleDemoToolkit(demoToolkitOpen);
}

function demoSwitchAccount(phone) {
  var u = unitByPhone(phone);
  if (u) {
    localStorage.setItem('ll_s1_admin_session_v4', JSON.stringify({
      role: 'UNIT',
      unitId: u.id,
      unitName: u.name,
      name: u.name + '负责人',
      title: '合作单位管理员（仅本单位）'
    }));
    toast('已切换为单位负责人【' + u.name + '】，正在进入后台...');
    setTimeout(function() { window.location.href = '../admin/partners.html'; }, 250);
    return;
  }
  var p = partnerByPhone(phone);
  if (!p) return;
  if (p.status === 'RESIGNED') {
    toast('该销售（' + p.name + '）已离职，原推荐码 ' + p.code + ' 已作废，禁止登录');
    return;
  }
  if (p.status === 'FROZEN') {
    toast('销售 ' + p.name + ' 账号权限已被冻结');
    return;
  }
  var unitObj = unitOf(p.unit);
  S.user = { phone: p.phone, role: 'SALES', unitId: unitObj ? unitObj.id : '', unitName: p.unit, name: p.name, st: 'APPROVED' };
  localStorage.setItem('lili_partner_user', JSON.stringify(S.user));
  toast('已切换为销售视角：' + p.name + '（' + p.unit + '）');
  go('promotion');
}

function demoFillOps() {
  localStorage.setItem('ll_s1_admin_session_v4', JSON.stringify({
    role: 'PLATFORM',
    unitId: null,
    unitName: null,
    name: '陈嘉禾',
    title: '立理总后台（全平台）'
  }));
  window.location.href = '../admin/dashboard.html';
}

// ==================== 格式化与佣金引擎（含未结算退单自动抵扣，无待追回） ====================
function fmt(n) { return Number(n || 0).toLocaleString('en-US'); }
function fmt2(n) { return Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
function addMonthsDate(dateStr, m, extraDays) {
  var p = dateStr.slice(0, 10).split('-');
  return new Date(Date.UTC(+p[0], +p[1] - 1 + m, +p[2] + extraDays)).toISOString().slice(0, 10);
}

function calcPartnerOrder(o, p) {
  var isOrg = o.kind === 'ORG' || o.kind === 'orgc';
  var paid = Number(o.pay_amount != null ? o.pay_amount : o.paid || 0);
  var refunded = (o.refunds || []).reduce(function(a, r) { return a + (r.amount || 0); }, 0) || Number(o.refund || 0);
  var rate = Number(o.rate || 0);
  if (isOrg) {
    var pool = round2(paid * rate / 100);
    var settled = Math.min(round2(Math.max(o.settled_amount || 0, LINE_SETTLED[o.id + '#1'] || 0)), pool);
    var remain = Math.max(0, round2(pool - settled));
    return {
      o: o, p: p, isOrg: true, total0: pool, eff: pool, deduct: 0,
      ins: [{ k: 1, orig: pool, amt: pool, cut: 0, unlock: '审核通过可结算', done: true, sAmt: settled }],
      unlocked: pool, settled: settled, settleable: remain, frozen: 0, doneCnt: 1, n: 1
    };
  }
  var total0 = round2(paid * rate / 100);
  var eff = round2(Math.max(0, paid - refunded) * rate / 100);
  var wantRecover = round2(Math.max(0, total0 - eff));
  var isYear = /年卡/.test(o.product || o.name || '');
  var n = isYear ? 12 : 1;
  var ins = [], k, i;
  var baseOrig = n === 1 ? total0 : round2(total0 / n);
  var start = o.start || (o.created_at || '').slice(0, 10);
  var unfreezeDays = GLOBAL_CONFIG.unfreeze_days != null ? GLOBAL_CONFIG.unfreeze_days : 7;
  for (k = 1; k <= n; k++) {
    var origAmt = n === 1 ? total0 : (k < n ? baseOrig : round2(total0 - baseOrig * (n - 1)));
    var ud = addMonthsDate(start, k, unfreezeDays);
    var key = (o.id || o.no) + '#' + k;
    var sAmt = Math.min(LINE_SETTLED[key] || 0, origAmt);
    ins.push({ k: k, orig: origAmt, amt: origAmt, cut: 0, unlock: ud, done: ud <= REF_DATE, sAmt: sAmt });
  }
  // 退单仅从未解冻（FROZEN）与可结算（UNLOCKED）余额自动抵扣，不设已发放待追回
  var left = wantRecover, room, take, actualDeduct = 0;
  for (i = n - 1; i >= 0 && left > 0; i--) {
    if (!ins[i].done) {
      room = round2(ins[i].amt - ins[i].sAmt - ins[i].cut);
      if (room > 0) { take = Math.min(left, room); ins[i].cut = round2(ins[i].cut + take); left = round2(left - take); actualDeduct = round2(actualDeduct + take); }
    }
  }
  for (i = n - 1; i >= 0 && left > 0; i--) {
    if (ins[i].done) {
      room = round2(ins[i].amt - ins[i].sAmt - ins[i].cut);
      if (room > 0) { take = Math.min(left, room); ins[i].cut = round2(ins[i].cut + take); left = round2(left - take); actualDeduct = round2(actualDeduct + take); }
    }
  }
  var settleable = 0, frozen = 0, settledAmt = 0, unlocked = 0, doneCnt = 0;
  ins.forEach(function(x) {
    x.amt = round2(x.orig - x.cut);
    var unsettled = round2(Math.max(0, x.amt - x.sAmt));
    settledAmt = round2(settledAmt + x.sAmt);
    if (x.done) { settleable = round2(settleable + unsettled); unlocked = round2(unlocked + x.amt); if (x.amt > 0) doneCnt++; }
    else frozen = round2(frozen + unsettled);
  });
  return {
    o: o, p: p, isOrg: false, total0: total0, eff: round2(total0 - actualDeduct), deduct: actualDeduct,
    refunded: refunded, paid: paid, ins: ins,
    unlocked: unlocked, settled: settledAmt, settleable: settleable, frozen: frozen, doneCnt: doneCnt, n: n
  };
}

function getPartnerPersonalOrders(p) {
  return (p.orders || []).filter(function(o) { return o.kind !== 'ORG' && o.kind !== 'orgc'; });
}
function getUnitPersonalOrders(unitName) {
  var list = [];
  PARTNERS.filter(function(p) { return p.unit === unitName; }).forEach(function(p) {
    getPartnerPersonalOrders(p).forEach(function(o) { list.push({ o: o, p: p }); });
  });
  return list;
}
function perfDimLabel() {
  return S.perfDim === 'MONTH' ? '本月' : (S.perfDim === 'LAST' ? '上月' : '');
}
function perfDimMonth(dim) {
  if (dim === 'MONTH') return REF_DATE.slice(0, 7);
  if (dim === 'LAST') {
    var y = +REF_DATE.slice(0, 4), m = +REF_DATE.slice(5, 7);
    var d = new Date(y, m - 2, 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }
  return '';
}
function getSalesPerfSum(p, dim) {
  var ym = perfDimMonth(dim);
  var inDim = function(o) { return !ym || String(o.created_at || '').slice(0, 7) === ym; };
  var personalOrders = getPartnerPersonalOrders(p).filter(inDim);
  var personalGmv = 0;
  personalOrders.forEach(function(o) {
    var refunded = (o.refunds || []).reduce(function(a, r) { return a + (r.amount || 0); }, 0);
    personalGmv += Math.max(0, round2((o.pay_amount || 0) - refunded));
  });
  var orgOrders = (p.orders || []).filter(function(o) { return o.kind === 'ORG'; }).filter(inDim);
  var orgReqs = ORG_REQUESTS.filter(function(r) { return r.partner_id === p.id; }).filter(inDim);
  var approvedOrgReqs = orgReqs.filter(function(r) { return r.status === 'APPROVED'; });
  var orgApprovedCount = Math.max(orgOrders.length, approvedOrgReqs.length);
  var orgGmv = orgOrders.length >= approvedOrgReqs.length
    ? orgOrders.reduce(function(a, o) { return a + (o.pay_amount || 0); }, 0)
    : approvedOrgReqs.reduce(function(a, r) { return a + (r.amount || 0); }, 0);
  return {
    personalCount: personalOrders.length,
    personalGmv: round2(personalGmv),
    orgCount: orgReqs.length,
    orgApprovedCount: orgApprovedCount,
    orgGmv: round2(orgGmv),
    totalOrders: personalOrders.length + orgApprovedCount,
    totalGmv: round2(personalGmv + orgGmv)
  };
}
var BADGE = {
  emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border border-rose-200',
  blue: 'bg-brand-50 text-brand-700 border border-brand-200',
  neutral: 'bg-surface-subtle text-slate-body border border-surface-border'
};
function badge(t, c) { return '<span class="px-2 py-0.5 rounded-full text-xs font-semibold ' + (BADGE[c] || BADGE.neutral) + '">' + t + '</span>'; }
function togOrder(no) { S.open[no] = !S.open[no]; pComm(); }

var PAGE_SIZE = 10;
function paged(list, page) {
  var size = S.pageSize || PAGE_SIZE;
  var total = Math.max(1, Math.ceil(list.length / size));
  var p = Math.min(Math.max(page || 1, 1), total);
  return { items: list.slice((p - 1) * size, p * size), total: total, page: p, count: list.length, size: size };
}
function setPagerSize(v, fnName) { S.pageSize = parseInt(v, 10) || PAGE_SIZE; window[fnName](1); }
function pagerHtml(info, fnName) {
  var base = 'px-3 py-1.5 rounded-full text-xs font-semibold transition-all ';
  var prev = info.page > 1
    ? '<button onclick="' + fnName + '(' + (info.page - 1) + ')" class="' + base + 'border border-surface-border bg-white text-slate-body hover:bg-surface-subtle">‹ 上一页</button>'
    : '<button disabled class="' + base + 'border border-surface-border bg-white text-slate-muted opacity-40 cursor-not-allowed">‹ 上一页</button>';
  var next = info.page < info.total
    ? '<button onclick="' + fnName + '(' + (info.page + 1) + ')" class="' + base + 'border border-surface-border bg-white text-slate-body hover:bg-surface-subtle">下一页 ›</button>'
    : '<button disabled class="' + base + 'border border-surface-border bg-white text-slate-muted opacity-40 cursor-not-allowed">下一页 ›</button>';
  var sizeSel = '<select onchange="setPagerSize(this.value, \'' + fnName + '\')" class="px-2 py-1.5 rounded-full border border-surface-border bg-white text-xs text-slate-body outline-none">'
    + '<option value="10"' + (info.size === 10 ? ' selected' : '') + '>10 条/页</option>'
    + '<option value="20"' + (info.size === 20 ? ' selected' : '') + '>20 条/页</option>'
    + '<option value="50"' + (info.size === 50 ? ' selected' : '') + '>50 条/页</option>'
    + '</select>';
  return '<div class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 mt-3 border-t border-surface-border-subtle text-xs text-slate-muted">'
    + '<span>共 ' + info.count + ' 条 · 第 ' + info.page + '/' + info.total + ' 页</span>'
    + '<div class="flex items-center space-x-1.5">' + sizeSel + prev + next + '</div>'
    + '</div>';
}
function goCustPage(n) { S.cp = n; pCust(); }
function goOrdPage(n) { S.op = n; pComm(); }
function stateOfCalc(c) {
  if (c.eff === 0) return 'REFUNDED';
  var valid = c.ins.filter(function(x) { return x.amt > 0; });
  var pending = valid.some(function(x) { return round2(x.amt - x.sAmt) > 0; });
  if (!pending) return 'SETTLED';
  return c.doneCnt > 0 ? 'SETTLEABLE' : 'FROZEN';
}
function ordFilterActive() {
  return !!((S.ordQ || '').trim()) || !!(S.ordF && S.ordF !== 'all') || !!(S.ordSales && S.ordSales !== 'all');
}
function ordFiltered() {
  var isUnit = currentRole() === 'UNIT';
  var q = (S.ordQ || '').trim().toLowerCase(), f = S.ordF || 'all', sf = S.ordSales || 'all';
  var W = { SETTLEABLE: 0, FROZEN: 1, SETTLED: 2, REFUNDED: 3 };
  var all = isUnit
    ? getUnitPersonalOrders(currentUnit().name)
    : getPartnerPersonalOrders(currentPartner()).map(function(o) { return { o: o, p: currentPartner() }; });
  var ym = perfDimMonth(S.perfDim);
  if (ym) all = all.filter(function(item) { return String(item.o.created_at || '').slice(0, 7) === ym; });
  var list = all.filter(function(item) {
    var o = item.o, p = item.p;
    if (isUnit && sf !== 'all' && p.id !== sf) return false;
    if (f !== 'all') {
      if (isUnit && stateOfCalc(calcPartnerOrder(o, p)) !== f) return false;
      if (!isUnit) {
        var ref = (o.refunds || []).reduce(function(a, r) { return a + (r.amount || 0); }, 0);
        if (f === 'PAID' && ref > 0) return false;
        if (f === 'REFUNDED' && ref <= 0) return false;
      }
    }
    if (q) {
      var hay = [o.product, o.id, o.customer_phone, p.name].join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  }).sort(function(a, b) {
    if (isUnit) {
      var wa = W[stateOfCalc(calcPartnerOrder(a.o, a.p))], wb = W[stateOfCalc(calcPartnerOrder(b.o, b.p))];
      if (wa !== wb) return wa - wb;
    }
    return (b.o.created_at || '').localeCompare(a.o.created_at || '');
  });
  return { all: all, list: list };
}
function ordFilterBar() {
  var isUnit = currentRole() === 'UNIT';
  var f = S.ordF || 'all';
  var opts = isUnit
    ? [['all', '全部状态'], ['SETTLEABLE', '可结算'], ['FROZEN', '冻结中'], ['SETTLED', '已结算'], ['REFUNDED', '已退款']]
    : [['all', '全部状态'], ['PAID', '已支付'], ['REFUNDED', '已退款']];
  var salesFilter = '';
  if (isUnit) {
    var ps = PARTNERS.filter(function(p) { return p.unit === currentUnit().name; });
    salesFilter = '<select onchange="setOrdSales(this.value)" class="bg-surface-subtle border border-surface-border rounded-full px-3 py-1.5 text-xs text-slate-title font-medium focus:outline-none cursor-pointer">'
      + '<option value="all">全部销售</option>'
      + ps.map(function(p) { return '<option value="' + p.id + '"' + ((S.ordSales || 'all') === p.id ? ' selected' : '') + '>' + esc(p.name) + (p.status === 'RESIGNED' ? ' (离职)' : '') + '</option>'; }).join('')
      + '</select>';
  }
  return '<div class="flex flex-wrap items-center gap-2.5">'
    + '<div class="relative w-full sm:w-64">'
      + '<i data-lucide="search" class="w-3.5 h-3.5 text-slate-muted absolute left-3 top-1/2 -translate-y-1/2"></i>'
      + '<input type="text" value="' + esc(S.ordQ || '') + '" oninput="setOrdQuery(this.value)" placeholder="搜索订单号 / 客户手机号 / 产品..." class="w-full bg-surface-subtle text-slate-title text-xs rounded-full pl-8 pr-3 py-1.5 border border-surface-border focus:outline-none focus:border-brand-500">'
    + '</div>'
    + salesFilter
    + '<select onchange="setOrdFilter(this.value)" class="bg-surface-subtle border border-surface-border rounded-full px-3 py-1.5 text-xs text-slate-title font-medium focus:outline-none cursor-pointer">'
      + opts.map(function(o) { return '<option value="' + o[0] + '"' + (f === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('')
    + '</select>'
    + '<button id="ord-clear" type="button" onclick="clearOrdFilter()" class="text-xs font-bold text-brand-600 hover:text-brand-700 px-2 py-1' + (ordFilterActive() ? '' : ' hidden') + '">清除筛选</button>'
  + '</div>';
}
function ordListInner() {
  var d = ordFiltered();
  if (!d.all.length) return '<div class="py-10 text-center text-xs text-slate-muted">暂无' + perfDimLabel() + '个人订单</div>';
  if (!d.list.length) return '<div class="py-10 text-center text-xs text-slate-muted">没有匹配条件的订单</div>';
  var pg = paged(d.list, S.op);
  return ordersHtml(pg.items) + pagerHtml(pg, 'goOrdPage');
}
function setOrdQuery(v) { S.ordQ = v; S.op = 1; updateOrdList(); }
function setOrdFilter(v) { S.ordF = v; S.op = 1; updateOrdList(); }
function setOrdSales(v) { S.ordSales = v; S.op = 1; updateOrdList(); }
function clearOrdFilter() { S.ordQ = ''; S.ordF = 'all'; S.ordSales = 'all'; S.op = 1; pComm(); }
function updateOrdList() {
  var el = $('ord-list'); if (el) el.innerHTML = ordListInner();
  var c = $('ord-clear');
  if (c) c.className = 'text-xs font-bold text-brand-600 hover:text-brand-700 px-2 py-1' + (ordFilterActive() ? '' : ' hidden');
  renderIcons();
}

function ordersHtml(items) {
  var isUnit = currentRole() === 'UNIT';
  return items.map(function(entry) {
    var o = entry.o || entry, p = entry.p || currentPartner();
    var c = calcPartnerOrder(o, p);
    var isFirst = (o.order_type || 'FIRST') === 'FIRST';
    var typeTag = isFirst ? badge('首单', 'blue') : badge('续单', 'neutral');

    if (!isUnit) {
      // 销售视角：完全脱敏，隐藏比例、佣金与结算状态
      var isRefund = c.refunded > 0;
      var payBadge = isRefund ? badge('已退款 ¥' + fmt2(c.refunded), 'rose') : badge('已支付', 'emerald');
      return '<div class="p-4 rounded-2xl bg-surface-subtle border border-surface-border hover:border-brand-200 transition-all">'
        + '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">'
          + '<div class="min-w-0">'
            + '<div class="flex flex-wrap items-center gap-2"><span class="font-bold text-sm text-slate-title">' + esc(o.product) + '</span>' + typeTag + payBadge + '</div>'
            + '<div class="text-xs text-slate-muted mt-1.5">' + esc(o.id) + ' · 下单时间 ' + esc(o.created_at) + '</div>'
            + '<div class="text-xs text-slate-muted mt-0.5">下单客户 <b class="text-slate-body font-mono font-normal">' + esc(maskPhone(o.customer_phone) || '-') + '</b></div>'
          + '</div>'
          + '<div class="sm:text-right flex-none">'
            + '<div class="text-xs text-slate-muted">订单实付金额</div>'
            + '<div class="font-extrabold text-xl tabular-nums text-slate-title">¥' + fmt2(Math.max(0, c.paid - c.refunded)) + '</div>'
            + (c.refunded > 0 ? '<div class="text-xs text-slate-muted">原付 <span class="line-through">¥' + fmt2(c.paid) + '</span></div>' : '')
          + '</div>'
        + '</div>'
      + '</div>';
    }

    // 单位负责人视角：完整展示该单归属销售、分成比例、有效佣金、冻结/可结算/已结算与分期解冻明细
    var st = stateOfCalc(c);
    var validN = c.ins.filter(function(x) { return x.amt > 0; }).length;
    var badges = st === 'REFUNDED' ? badge('已退款', 'rose')
      : st === 'SETTLED' ? badge('已结算', 'emerald')
      : st === 'SETTLEABLE' ? badge('可结算', 'emerald')
      : badge('冻结中', 'amber');
    var salesBadge = '<span class="px-2 py-0.5 rounded-full text-xs bg-white border border-surface-border text-slate-body">销售：' + esc(p.name) + (p.status === 'RESIGNED' ? ' (离职)' : '') + '</span>';
    var refundLine = c.refunded > 0
      ? '<div class="text-xs mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">'
        + '<span class="inline-flex items-center rounded-full bg-brand-100 px-2 py-0.5 font-semibold text-brand-700">退单抵扣</span>'
        + '<span class="text-slate-title">累计退款 ¥' + fmt2(c.refunded) + '</span>'
        + '<span class="text-slate-muted">·</span>'
        + '<span class="text-rose-600">未结算自动抵扣 ¥' + fmt2(c.deduct) + '</span>'
        + '</div>'
      : '';
    var cell = function(label, val, color) {
      return '<div class="rounded-xl bg-white border border-surface-border py-2 text-center"><div class="text-xs text-slate-muted">' + label + '</div><div class="font-bold tabular-nums ' + color + '">' + val + '</div></div>';
    };
    var grid = '<div class="mt-3 grid grid-cols-3 gap-2">'
      + cell('可结算', '¥' + fmt2(c.settleable), 'text-emerald-600')
      + cell('冻结中', '¥' + fmt2(c.frozen), 'text-amber-600')
      + cell('已结算', '¥' + fmt2(c.settled), 'text-slate-title')
      + '</div>';
    var extra = '';
    if (c.n === 1 && c.eff > 0) {
      var i0 = c.ins[0];
      extra = '<div class="mt-2 text-xs text-slate-muted">' + (i0.done ? '已于 ' + i0.unlock + ' 解冻' : '预计 ' + i0.unlock + ' 解冻') + '</div>';
    }
    if (c.n > 1) {
      var next = null;
      c.ins.forEach(function(x) { if (!next && !x.done && x.amt > 0 && x.sAmt === 0) next = x; });
      var seg = c.ins.map(function(x) {
        var cl;
        if (x.orig > 0 && x.amt === 0) cl = 'bg-rose-300';
        else if (x.sAmt > 0 && round2(x.amt - x.sAmt) <= 0) cl = 'bg-blue-500';
        else if (x.done) cl = 'bg-emerald-400';
        else cl = 'bg-amber-300';
        return '<div class="h-1.5 flex-1 rounded-full ' + cl + '"></div>';
      }).join('');
      var open = !!S.open[o.id];
      var rows = '';
      if (open) {
        var parts = [], i = 0, rowHtml = function(label, mid, amtTxt, amtCls, st2) {
          return '<div class="flex items-center justify-between gap-2 px-3 py-2"><span class="text-slate-body flex-none whitespace-nowrap">' + label + '</span><span class="text-slate-muted flex-1">' + mid + '</span><span class="font-bold tabular-nums ' + amtCls + '">' + amtTxt + '</span>' + st2 + '</div>';
        };
        while (i < c.ins.length) {
          var x = c.ins[i];
          if (x.orig > 0 && x.amt === 0) {
            var j = i, sum = 0;
            while (j < c.ins.length && c.ins[j].orig > 0 && c.ins[j].amt === 0) { sum = round2(sum + c.ins[j].orig); j++; }
            var cnt = j - i;
            parts.push(rowHtml(cnt > 1 ? '第 ' + c.ins[i].k + '–' + c.ins[j - 1].k + ' 期' : '第 ' + x.k + ' 期', cnt > 1 ? '共 ' + cnt + ' 期' : '解冻日 ' + x.unlock, '¥' + fmt2(sum), 'text-slate-muted line-through', badge('退单抵扣', 'rose')));
            i = j;
          } else {
            var note = x.cut > 0 ? '<span class="text-slate-muted font-normal">（已扣 ¥' + fmt2(x.cut) + '）</span>' : '';
            var st3 = (x.sAmt > 0 && round2(x.amt - x.sAmt) <= 0 ? badge('已结算', 'emerald') : (x.done ? badge('可结算', 'emerald') : badge('冻结中', 'amber')));
            parts.push(rowHtml('第 ' + x.k + ' 期', '解冻日 ' + x.unlock, '+¥' + fmt2(x.amt) + note, 'text-slate-title', st3));
            i++;
          }
        }
        rows = '<div class="mt-2 rounded-xl bg-white border border-surface-border divide-y divide-surface-border text-xs">' + parts.join('') + '</div>';
      }
      var summary = validN === 0
        ? '该订单已退单，全部期次已抵扣'
        : '已解冻 ' + c.doneCnt + '/' + validN + ' 期' + (next ? ' · 下期 ' + next.unlock + ' 解冻 +¥' + fmt2(next.amt) : '');
      extra = '<div class="mt-3"><div class="flex gap-1">' + seg + '</div>'
        + '<div class="mt-2 flex items-center justify-between gap-2 text-xs text-slate-muted"><span>' + summary + '</span>'
        + '<button onclick="togOrder(\'' + o.id + '\')" class="font-bold text-brand-600 hover:underline flex-none">' + (open ? '收起分期明细' : '查看分期明细') + '</button></div>' + rows + '</div>';
    }
    return '<div class="p-4 rounded-2xl bg-surface-subtle border border-surface-border hover:border-brand-200 transition-all">'
      + '<div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">'
        + '<div class="min-w-0">'
          + '<div class="flex flex-wrap items-center gap-2"><span class="font-bold text-sm text-slate-title">' + esc(o.product) + '</span>' + typeTag + badges + salesBadge + '</div>'
          + '<div class="text-xs text-slate-body mt-1 flex items-center space-x-3"><span>订单实付: <b class="text-slate-title">¥' + fmt2(c.paid) + '</b></span><span>单位比例: <b class="text-brand-600">' + o.rate + '%</b></span></div>'
          + '<div class="text-xs text-slate-muted mt-0.5">' + esc(o.id) + ' · ' + esc(o.created_at) + ' · 下单客户 <b class="text-slate-body font-mono font-normal">' + esc(maskPhone(o.customer_phone) || '-') + '</b></div>' + refundLine
        + '</div>'
        + '<div class="sm:text-right flex-none"><div class="text-xs text-slate-muted">本单给单位佣金</div>'
          + '<div class="font-extrabold text-xl tabular-nums ' + (c.eff > 0 ? 'text-brand-600' : 'text-slate-muted') + '">¥' + fmt2(c.eff) + '</div>'
          + (c.deduct > 0 ? '<div class="text-xs text-slate-muted">原 <span class="line-through">¥' + fmt2(c.total0) + '</span></div>' : (c.n > 1 ? '<div class="text-xs text-slate-muted">按 12 个月分期解冻</div>' : ''))
        + '</div>'
      + '</div>' + grid + extra + '</div>';
  }).join('');
}

// ==================== 机构订单：列表 / 录入 / 详情 ====================
function orgReqState(r) {
  if (r.status === 'PENDING') return 'PENDING';
  if (r.status === 'REJECTED') return 'REJECTED';
  var p = PARTNERS.find(function(x) { return x.id === r.partner_id; });
  var o = p && (p.orders || []).find(function(x) { return x.id === r.order_id; });
  if (!o) return 'PENDING_SETTLE';
  var pool = round2(o.points || 0);
  var settled = Math.min(round2(Math.max(o.settled_amount || 0, LINE_SETTLED[o.id + '#1'] || 0)), pool);
  return settled >= pool && pool > 0 ? 'SETTLED' : 'PENDING_SETTLE';
}
function orgReqBadge(state) {
  if (state === 'SETTLED' || state === 'PENDING_SETTLE') return badge('审核通过', 'emerald');
  if (state === 'REJECTED') return badge('已驳回', 'rose');
  return badge('待审核', 'amber');
}
function orgNums(r) {
  var p = PARTNERS.find(function(x) { return x.id === r.partner_id; });
  var o = p && (p.orders || []).find(function(x) { return x.id === r.order_id; });
  var rate = Number(r.rate != null ? r.rate : (o ? o.rate : 0)) || 0;
  var pool = round2(r.amount * rate / 100);
  var settled = o ? Math.min(round2(Math.max(o.settled_amount || 0, LINE_SETTLED[o.id + '#1'] || 0)), pool) : round2(r.settled_amount || 0);
  var due = Math.max(0, round2(pool - settled));
  return { pool: pool, settled: settled, due: due, rate: rate };
}

function orgReqCard(r) {
  var isUnit = currentRole() === 'UNIT';
  var st = orgReqState(r);
  var approved = r.status === 'APPROVED';
  var otBadge = approved ? ((r.order_type === 'RENEW') ? badge('续单', 'neutral') : badge('首单', 'blue')) : '';

  var head = '<div class="flex items-start justify-between gap-2">'
    + '<div class="min-w-0 flex flex-wrap items-center gap-2"><span class="font-bold text-sm text-slate-title">' + esc(r.org) + '</span>' + otBadge + orgReqBadge(st)
    + (isUnit ? '<span class="px-2 py-0.5 rounded-full text-xs bg-white border border-surface-border text-slate-body">销售：' + esc(r.partner_name) + '</span>' : '')
    + '</div>'
    + '<button type="button" onclick="showOrgDetail(\'' + r.id + '\')" class="flex-none text-xs font-bold text-brand-600 hover:underline">查看详情 ›</button>'
    + '</div>';

  var meta = '<div class="mt-1.5 text-xs text-slate-muted">合同金额 <b class="text-slate-title tabular-nums">¥' + fmt(r.amount) + '</b>'
    + (isUnit && approved ? ' · 核定比例 <b class="text-slate-title">' + orgNums(r).rate + '%</b>' : ' · 服务周期 ' + svcRange(r))
    + '</div>'
    + '<div class="mt-0.5 text-xs text-slate-muted">合同编号 ' + esc(r.contract_no) + ' · 提交时间 ' + esc(r.created_at) + '</div>';

  var body = '';
  if (r.status === 'REJECTED') {
    body = '<div class="mt-3 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5">'
      + '<div class="flex-1 min-w-0 text-xs leading-relaxed text-rose-700"><b>驳回原因：</b>' + esc(r.reject_reason || '—') + '</div>'
      + (!isUnit ? '<button type="button" onclick="showOrgEntryModal(\'' + r.id + '\')" class="flex-shrink-0 px-2.5 py-1 rounded-full border border-rose-300 bg-white text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-all">重新提交</button>' : '')
      + '</div>';
  } else if (approved && isUnit) {
    var n = orgNums(r);
    var cell = function(label, val, cls) {
      return '<div class="rounded-xl border px-3 py-2.5 ' + cls + '"><div class="text-xs text-slate-muted">' + label + '</div><div class="mt-0.5 text-base font-extrabold tabular-nums text-slate-title">¥' + fmt2(val) + '</div></div>';
    };
    body = '<div class="mt-3 grid grid-cols-3 gap-2">'
      + cell('给单位总佣金', n.pool, 'bg-white border-surface-border')
      + cell('已结算', n.settled, 'bg-white border-surface-border')
      + cell('待结算', n.due, 'bg-white border-surface-border')
      + '</div>';
  }
  return '<div class="p-4 rounded-2xl bg-surface-subtle border border-surface-border">' + head + meta + body + '</div>';
}

function closeOrgDetail() {
  S.orgDetail = '';
  var el = $('org-detail'); if (el) el.remove();
}

function showOrgDetail(id) {
  var isUnit = currentRole() === 'UNIT';
  var r = ORG_REQUESTS.filter(function(x) { return x.id === id; })[0];
  if (!r) { toast('未找到该机构订单'); return; }
  var old = $('org-detail'); if (old) old.remove();
  S.orgDetail = id;
  var st = orgReqState(r);
  var approved = r.status === 'APPROVED';
  var row = function(k, v) {
    return '<div class="flex items-start justify-between gap-4 py-2"><span class="text-slate-muted flex-none">' + k + '</span><span class="text-slate-title text-right break-all">' + v + '</span></div>';
  };
  var sec = function(title, inner) {
    return '<section><div class="flex items-center justify-between mb-2"><h4 class="text-xs font-bold text-slate-title">' + title + '</h4></div>' + inner + '</section>';
  };
  var box = function(inner) { return '<div class="rounded-xl bg-surface-subtle border border-surface-border px-3 text-xs divide-y divide-surface-border">' + inner + '</div>'; };

  var info = row('机构名称', esc(r.org))
    + row('发起销售', esc(r.partner_name))
    + row('单号', '<span class="font-mono">' + esc(approved ? r.order_id : r.id) + '</span>')
    + row('提交时间', esc(r.created_at))
    + (r.remark ? row('备注', esc(r.remark)) : '');

  var contract = row('合同编号', '<span class="font-mono">' + esc(r.contract_no) + '</span>')
    + row('签约日期', esc(r.start))
    + row('服务周期', svcRange(r))
    + row('合同金额', '¥' + fmt2(r.amount));

  var srBox = '';
  if (approved && isUnit) {
    var n = orgNums(r);
    contract += row('订单性质', r.order_type === 'RENEW' ? '机构续单' : '机构首单')
      + row('核定比例', n.rate + '%')
      + row('给单位总佣金', '<b class="tabular-nums">¥' + fmt2(n.pool) + '</b>')
      + row('已结算', '<b class="tabular-nums">¥' + fmt2(n.settled) + '</b>')
      + row('待结算', '<b class="tabular-nums text-amber-700">¥' + fmt2(n.due) + '</b>');
    var srs = SETTLEMENT_HISTORY.filter(function(s) { return s.org_order_id === r.order_id; });
    var srHtml = srs.length ? srs.map(function(x) {
      return '<div class="flex items-center justify-between gap-2 py-2"><span class="text-slate-body">' + esc(x.settle_time) + ' · ' + esc(x.voucher) + '</span><span class="font-bold tabular-nums text-emerald-700">已结算 ¥' + fmt2(x.points) + '</span></div>';
    }).join('') : '<div class="py-4 text-center text-slate-muted">暂无结算记录</div>';
    srBox = sec('单位结算记录', box(srHtml));
  }

  var html = '';
  if (r.status === 'REJECTED') {
    html += '<div class="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs leading-relaxed text-rose-700"><b>驳回原因：</b>' + esc(r.reject_reason || '—') + '</div>';
  } else if (r.status === 'PENDING') {
    html += '<div class="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-700">已提交立理运营审核，通过后由运营判定首单/续单及比例。</div>';
  }
  html += sec('基本信息', box(info)) + sec('合同信息', box(contract)) + srBox;

  var m = document.createElement('div');
  m.id = 'org-detail';
  m.className = 'fixed inset-0 z-50 bg-slate-title/50 backdrop-blur-xs flex items-end sm:items-stretch sm:justify-end animate-fade-in';
  m.onclick = function(e) { if (e.target === m) closeOrgDetail(); };
  m.innerHTML = '<div class="bg-surface-card w-full sm:w-[440px] max-h-[88vh] sm:max-h-none sm:h-full rounded-t-[24px] sm:rounded-none sm:rounded-l-[24px] border border-surface-border shadow-dropdown flex flex-col">'
    + '<div class="flex items-center justify-between px-5 pt-5 pb-4 border-b border-surface-border">'
      + '<div class="min-w-0"><div class="text-xs text-slate-muted">机构订单详情</div>'
      + '<div class="mt-1 flex flex-wrap items-center gap-2"><span class="text-base font-bold text-slate-title">' + esc(r.org) + '</span>' + orgReqBadge(st) + '</div></div>'
      + '<button type="button" onclick="closeOrgDetail()" class="w-8 h-8 rounded-full hover:bg-surface-subtle text-slate-muted flex items-center justify-center flex-none"><i data-lucide="x" class="w-4 h-4"></i></button>'
    + '</div>'
    + '<div data-scroll class="px-5 py-4 overflow-y-auto space-y-5 text-xs">' + html + '</div>'
    + '</div>';
  document.body.appendChild(m);
  renderIcons();
}

function orgFilterActive() {
  return !!((S.orgQ || '').trim()) || !!(S.orgF && S.orgF !== 'all');
}
function orgFiltered() {
  var isUnit = currentRole() === 'UNIT';
  var q = (S.orgQ || '').trim().toLowerCase(), f = S.orgF || 'all';
  var W = { PENDING: 0, REJECTED: 1, PENDING_SETTLE: 2, SETTLED: 3 };
  var all = ORG_REQUESTS.filter(function(r) {
    if (isUnit) {
      var uName = currentUnit().name;
      var p = PARTNERS.find(function(x) { return x.id === r.partner_id; });
      return (p ? p.unit === uName : r.unit === uName);
    }
    return r.partner_id === currentPartner().id;
  });
  var ym = perfDimMonth(S.perfDim);
  if (ym) all = all.filter(function(r) { return String(r.created_at || '').slice(0, 7) === ym; });
  var list = all.filter(function(r) {
    if (f !== 'all') {      var st = orgReqState(r);
      if (f === 'PENDING_SETTLE') {
        if (st !== 'PENDING_SETTLE' && st !== 'SETTLED') return false;
      } else if (st !== f) return false;
    }
    if (q) {
      var hay = [r.org, r.contract_no, r.order_id, r.id, r.partner_name].join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  }).sort(function(a, b) {
    var wa = W[orgReqState(a)], wb = W[orgReqState(b)];
    if (wa !== wb) return wa - wb;
    return (b.created_at || '').localeCompare(a.created_at || '');
  });
  return { all: all, list: list };
}
function orgListInner() {
  var isUnit = currentRole() === 'UNIT';
  var d = orgFiltered();
  if (!d.all.length) {
    return '<div class="py-10 text-center">'
      + '<div class="w-12 h-12 mx-auto rounded-2xl bg-white border border-surface-border flex items-center justify-center text-slate-muted"><i data-lucide="building-2" class="w-6 h-6"></i></div>'
      + '<div class="text-sm font-bold text-slate-title mt-3">暂无' + perfDimLabel() + '机构订单申请</div>'
      + '<div class="text-xs text-slate-muted mt-1">' + (isUnit ? '旗下销售录入机构合同后，将在此同步展示审核与结算状态。' : '点击右上角「录入机构订单」提交合同信息，由立理运营审核。') + '</div>'
      + '</div>';
  }
  if (!d.list.length) return '<div class="py-10 text-center text-xs text-slate-muted">没有匹配条件的机构订单</div>';
  return '<div class="text-xs text-slate-muted">共 <b class="text-slate-title">' + d.list.length + '</b> 条合同' + (orgFilterActive() ? '（全部 ' + d.all.length + ' 条）' : '') + '</div>'
    + '<div class="mt-3 space-y-3">' + d.list.map(orgReqCard).join('') + '</div>';
}
function updateOrgList() {
  var el = $('org-list'); if (el) el.innerHTML = orgListInner();
  var c = $('org-clear'); if (c) c.className = 'text-xs font-bold text-brand-600 hover:text-brand-700 px-2 py-1' + (orgFilterActive() ? '' : ' hidden');
  renderIcons();
}
function setOrgQuery(v) { S.orgQ = v; updateOrgList(); }
function setOrgFilter(v) { S.orgF = v; pComm(); }
function clearOrgFilter() { S.orgQ = ''; S.orgF = 'all'; pComm(); }
function safeOrgReqHtml() {
  try { return orgReqHtml(); } catch (e) { return '<div class="text-xs text-rose-600">加载失败</div>'; }
}
function orgReqHtml() {
  var isUnit = currentRole() === 'UNIT';
  var opts = isUnit
    ? [['all', '全部状态'], ['PENDING', '待审核'], ['REJECTED', '已驳回'], ['PENDING_SETTLE', '待结算'], ['SETTLED', '已结算']]
    : [['all', '全部状态'], ['PENDING', '待审核'], ['REJECTED', '已驳回'], ['PENDING_SETTLE', '审核通过']];
  var cur = S.orgF || 'all';
  return '<div class="flex flex-wrap items-center justify-between gap-3">'
    + '<div class="flex flex-wrap items-center gap-2.5">'
      + '<div class="relative w-full sm:w-64">'
        + '<i data-lucide="search" class="w-3.5 h-3.5 text-slate-muted absolute left-3 top-1/2 -translate-y-1/2"></i>'
        + '<input type="text" value="' + esc(S.orgQ || '') + '" oninput="setOrgQuery(this.value)" placeholder="搜索机构名称 / 合同编号..." class="w-full bg-surface-subtle text-slate-title text-xs rounded-full pl-8 pr-3 py-1.5 border border-surface-border focus:outline-none focus:border-brand-500">'
      + '</div>'
      + '<select onchange="setOrgFilter(this.value)" class="bg-surface-subtle border border-surface-border rounded-full px-3 py-1.5 text-xs text-slate-title font-medium focus:outline-none cursor-pointer">'
        + opts.map(function(o) { return '<option value="' + o[0] + '"' + (cur === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('')
      + '</select>'
      + '<button id="org-clear" type="button" onclick="clearOrgFilter()" class="text-xs font-bold text-brand-600 hover:text-brand-700 px-2 py-1' + (orgFilterActive() ? '' : ' hidden') + '">清除筛选</button>'
    + '</div>'
    + (!isUnit ? '<button type="button" onclick="showOrgEntryModal()" class="px-4 py-2 rounded-full bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-sm shadow-brand-500/25 flex items-center space-x-1.5 transition-all"><i data-lucide="plus" class="w-4 h-4"></i><span>录入机构订单</span></button>' : '')
    + '</div>'
    + '<div id="org-list" class="mt-4">' + orgListInner() + '</div>';
}

var ORG_IMGS = [];
function closeOrgEntryModal() { var el = $('org-entry-modal'); if (el) el.remove(); }
function renderOrgImgs() {
  var el = $('oe_imgs'); if (!el) return;
  el.innerHTML = ORG_IMGS.map(function(src, i) {
    return '<div class="relative rounded-xl overflow-hidden border border-surface-border bg-white h-[92px]">'
      + '<img src="' + src + '" alt="合同图片" class="w-full h-full object-cover">'
      + '<button type="button" onclick="removeOrgImg(' + i + ')" class="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-title/70 text-white flex items-center justify-center hover:bg-rose-600 transition-all"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>'
      + '</div>';
  }).join('');
  renderIcons();
}
function removeOrgImg(i) { ORG_IMGS.splice(i, 1); renderOrgImgs(); }
function readOrgImages(files) {
  Array.prototype.slice.call(files || []).slice(0, 3 - ORG_IMGS.length).forEach(function(file) {
    var fr = new FileReader();
    fr.onload = function() { ORG_IMGS.push(fr.result); renderOrgImgs(); };
    fr.readAsDataURL(file);
  });
}
function showOrgEntryModal(prefillId) {
  var old = $('org-entry-modal'); if (old) old.remove();
  var src = prefillId ? ORG_REQUESTS.filter(function(r) { return r.id === prefillId; })[0] : null;
  ORG_IMGS = src ? (src.contract_imgs || []).slice(0, 3) : [];
  var fld = function(label, id, type, ph, val, extra) {
    return '<label class="block"><span class="block text-xs font-semibold text-slate-body mb-1">' + label + ' <span class="text-rose-500">*</span></span>'
      + '<input id="' + id + '" type="' + type + '" placeholder="' + ph + '" value="' + (val || '') + '" ' + (extra || '') + ' class="w-full px-3.5 py-2.5 rounded-xl bg-surface-subtle border border-surface-border text-xs text-slate-title focus:outline-none focus:border-brand-500 focus:bg-white transition-all"></label>';
  };
  var svcStart0 = src ? src.start : REF_DATE;
  var svcEnd0 = addDays(addMonths(svcStart0, src ? (src.months || 12) : 12), -1);
  var m = document.createElement('div');
  m.id = 'org-entry-modal';
  m.className = 'fixed inset-0 bg-slate-title/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in';
  m.innerHTML = '<div class="bg-surface-card rounded-[24px] border border-surface-border shadow-dropdown max-w-xl w-full max-h-[90vh] flex flex-col">'
    + '<div class="flex items-start justify-between px-6 pt-5 pb-4 border-b border-surface-border"><h3 class="text-base font-bold text-slate-title">录入机构订单（由立理运营审核首/续单）</h3><button type="button" onclick="closeOrgEntryModal()" class="w-8 h-8 rounded-full hover:bg-surface-subtle text-slate-muted flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button></div>'
    + '<div class="px-6 py-5 overflow-y-auto space-y-3.5">'
      + '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">'
        + fld('机构名称', 'oe_name', 'text', '如 南京大学人工智能学院', src ? src.org : '')
        + fld('合同编号', 'oe_contract', 'text', '线下合同编号', src ? src.contract_no : '')
        + fld('合同金额（元）', 'oe_amount', 'number', '如 50000', src ? src.amount : '', 'min="1" step="0.01"')
        + fld('签约日期', 'oe_start', 'date', '', src ? src.start : REF_DATE)
      + '</div>'
      + '<div class="grid grid-cols-2 gap-2">'
        + '<div><span class="block text-xs font-semibold text-slate-body mb-1">服务开始日期</span><input id="oe_svc_start" type="date" value="' + svcStart0 + '" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-subtle border border-surface-border text-xs"></div>'
        + '<div><span class="block text-xs font-semibold text-slate-body mb-1">服务结束日期</span><input id="oe_svc_end" type="date" value="' + svcEnd0 + '" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-subtle border border-surface-border text-xs"></div>'
      + '</div>'
      + '<div><span class="block text-xs font-semibold text-slate-body mb-1">合同图片（演示可不传）</span><div id="oe_imgs" class="grid grid-cols-4 gap-2"></div><input id="oe_file" type="file" accept="image/*" multiple class="hidden" onchange="readOrgImages(this.files); this.value=\'\'"><button type="button" onclick="$(\'oe_file\').click()" class="mt-2 w-full py-2 rounded-xl border border-dashed border-surface-border bg-surface-subtle text-xs font-semibold text-slate-body">上传合同图片</button></div>'
      + '<label class="block"><span class="block text-xs font-semibold text-slate-body mb-1">备注</span><input id="oe_remark" type="text" placeholder="选填，如首签或续签说明" value="' + (src ? esc(src.remark || '') : '') + '" class="w-full px-3.5 py-2.5 rounded-xl bg-surface-subtle border border-surface-border text-xs"></label>'
    + '</div>'
    + '<div class="px-6 py-4 border-t border-surface-border flex justify-end space-x-2">'
      + '<button type="button" onclick="closeOrgEntryModal()" class="px-5 py-2.5 rounded-full border border-surface-border text-xs font-semibold text-slate-body">取消</button>'
      + '<button type="button" onclick="submitOrgReq(\'' + (prefillId || '') + '\')" class="px-5 py-2.5 rounded-full bg-brand-500 text-white text-xs font-bold">提交立理审核</button>'
    + '</div></div>';
  document.body.appendChild(m);
  renderOrgImgs();
  renderIcons();
}

function addMonths(dateStr, n) {
  var d = new Date(dateStr + 'T00:00:00'); d.setMonth(d.getMonth() + Number(n)); return dateStrOf(d);
}
function addDays(dateStr, n) {
  var d = new Date(dateStr + 'T00:00:00'); d.setDate(d.getDate() + Number(n)); return dateStrOf(d);
}
function dateStrOf(d) {
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
function svcRange(r) {
  var s = r.start, m = r.months || 12;
  return s + ' 至 ' + addDays(addMonths(s, m), -1);
}
function submitOrgReq(prefillId) {
  var p = currentPartner();
  var name = (($('oe_name') || {}).value || '').trim();
  var contract = (($('oe_contract') || {}).value || '').trim();
  var amount = Number(($('oe_amount') || {}).value || 0);
  var start = ($('oe_start') || {}).value || '';
  var svcStart = ($('oe_svc_start') || {}).value || '';
  var svcEnd = ($('oe_svc_end') || {}).value || '';
  var months = (svcStart && svcEnd) ? Math.max(1, Math.round((new Date(svcEnd + 'T00:00:00') - new Date(svcStart + 'T00:00:00') + 86400000) / 2629800000)) : 12;
  var remark = (($('oe_remark') || {}).value || '').trim();
  if (!name || !contract || !(amount > 0) || !start) { toast('请完整填写机构名称、合同编号、金额和签约日期'); return; }
  var id = prefillId || ('ORGREQ-' + REF_DATE.replace(/-/g, '') + '-' + String(ORG_REQUESTS.length + 1).padStart(3, '0'));
  var req = {
    id: id, partner_id: p.id, partner_name: p.name, unit: p.unit,
    org: name, contract_no: contract, order_type: 'FIRST', amount: amount, rate: null, start: start, months: months,
    remark: remark, imgs: Math.max(1, ORG_IMGS.length), contract_imgs: ORG_IMGS.slice(0, 3),
    status: 'PENDING', created_at: nowStr(), reviewed_at: '', reviewer: '', reject_reason: '', order_id: '', settled_amount: 0
  };
  if (prefillId) ORG_REQUESTS = ORG_REQUESTS.map(function(x) { return x.id === prefillId ? req : x; });
  else ORG_REQUESTS.unshift(req);
  savePartnerStore();
  closeOrgEntryModal();
  S.tab = 'org';
  pComm();
  toast('已提交立理运营审核');
}

// ==================== 基础工具函数 ====================
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s || '').replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function go(h) {
  var map = {
    login: 'login.html', apply: 'apply.html', forgot: 'forgot.html', status: 'status.html',
    promotion: 'promotion.html', customers: 'customers.html', commission: 'commission.html', profile: 'profile.html'
  };
  var target = map[h] || (h + '.html');
  var curPage = location.pathname.split('/').pop() || '';
  if (curPage === target) {
    if (typeof renderCurrentPage === 'function') renderCurrentPage();
  } else {
    location.href = target;
  }
}
function phoneOk(p) { return /^1[3-9]\d{9}$/.test(p); }
function pwdOk(v) { return v && v.length >= 6 && v.length <= 20; }
function err(id, msg) { var e = $(id); if (e) e.textContent = msg || ''; }
function nowStr() {
  var d = new Date(), z = function(n){ return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + z(d.getMonth()+1) + '-' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes());
}
function toast(msg) {
  var t = $('toast'), tx = $('toast-text');
  if (!t || !tx) return;
  tx.textContent = msg;
  t.classList.add('show');
  setTimeout(function(){ t.classList.remove('show'); }, 2400);
}
function copy(text, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function(){ toast((label || '内容') + ' 已复制到剪贴板！'); }).catch(function(){ toast('复制失败，请手动长按复制'); });
  } else {
    toast((label || '内容') + '：' + text);
  }
}
function sendCode(btnId, phoneId, errId) {
  var p = $(phoneId).value.trim();
  if (/^[A-Za-z]/.test(p)) { err(errId, '运营账号不支持短信验证码'); return; }
  if (!phoneOk(p)) { err(errId, '请输入有效的 11 位手机号'); return; }
  err(errId, '');
  var b = $(btnId), n = 60;
  b.disabled = true;
  toast('短信验证码已发送（演示：输入任意 6 位数字）');
  var timer = setInterval(function(){
    n--;
    if (!$(btnId)) { clearInterval(timer); return; }
    b.textContent = n + ' 秒后重发';
    if (n <= 0) { clearInterval(timer); b.disabled = false; b.textContent = '获取验证码'; }
  }, 1000);
  b.textContent = '60 秒后重发';
}
function togglePwdVisibility(inputId, btn) {
  var input = $(inputId); if (!input) return;
  var isPass = input.type === 'password';
  input.type = isPass ? 'text' : 'password';
  btn.innerHTML = isPass ? '<i data-lucide="eye-off" class="w-4 h-4 text-slate-muted"></i>' : '<i data-lucide="eye" class="w-4 h-4 text-slate-muted"></i>';
  renderIcons();
}

// ==================== 统一母版布局渲染器 ====================
function renderAuthLayout(title, subtitle, contentHtml) {
  initDemoToolkitPanel();
  return [
    '<div class="min-h-screen bg-surface-canvas flex flex-col justify-between relative overflow-hidden">',
      '<div class="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-brand-500/10 via-brand-500/5 to-transparent rounded-full blur-3xl pointer-events-none"></div>',
      '<header class="w-full px-6 py-6 max-w-6xl mx-auto flex items-center justify-between z-10">',
        '<div class="flex items-center space-x-3 cursor-pointer" onclick="go(\'login\')">',
          '<div class="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white shadow-sm shadow-brand-500/30">',
            '<svg class="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path></svg>',
          '</div>',
          '<div>',
            '<div class="font-extrabold text-base tracking-tight text-slate-title flex items-center">立理 S1 合伙人<span class="ml-2 text-xs font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-600 border border-brand-100">分销平台</span></div>',
            '<p class="text-xs text-slate-muted font-medium">合作单位与销售双端工作台</p>',
          '</div>',
        '</div>',
        '<div class="text-xs text-slate-muted"><a href="../../index.html" class="hover:text-brand-600 transition-colors flex items-center">返回总入口 <i data-lucide="external-link" class="w-3.5 h-3.5 ml-1"></i></a></div>',
      '</header>',
      '<div class="flex-1 flex items-center justify-center p-4 sm:p-6 z-10">',
        '<div class="w-full max-w-md bg-surface-card rounded-[24px] border border-surface-border p-6 sm:p-8 shadow-card-hover transition-all">',
          '<div class="text-center mb-6">',
            '<h2 class="text-xl sm:text-2xl font-bold tracking-tight text-slate-title">' + title + '</h2>',
            subtitle ? '<p class="text-xs sm:text-sm text-slate-body mt-1.5 leading-relaxed">' + subtitle + '</p>' : '',
          '</div>',
          contentHtml,
        '</div>',
      '</div>',
      '<footer class="w-full py-5 text-center text-xs text-slate-muted border-t border-surface-border-subtle z-10 leading-relaxed"><div>Copyright © 2026 LitLit AI</div></footer>',
    '</div>'
  ].join('');
}

function renderDashboardLayout(cur, pageTitle, pageBadge, contentHtml) {
  initDemoToolkitPanel();
  var isUnit = currentRole() === 'UNIT';
  var u = currentUnit();
  var p = currentPartner();
  var displayName = isUnit ? (u.name + '（单位）') : p.name;
  var displaySub = isUnit ? '合作单位工作台' : (p.unit + ' · 销售');

  var navItems = isUnit
    ? [
        { key: 'commission', label: '单位对账单', icon: 'wallet' },
        { key: 'customers', label: '团队与销售', icon: 'users', count: PARTNERS.filter(function(x) { return x.unit === u.name; }).length },
        { key: 'profile', label: '单位资料', icon: 'building-2' }
      ]
    : [
        { key: 'promotion', label: '推广中心', icon: 'share-2' },
        { key: 'customers', label: '我的客户', icon: 'users', count: (p.customers || []).length },
        { key: 'commission', label: '我的订单', icon: 'shopping-bag' },
        { key: 'profile', label: '我的资料', icon: 'user-check' }
      ];

  var asideNavHtml = navItems.map(function(item) {
    var isActive = cur === item.key;
    if (isActive) {
      return '<a href="' + item.key + '.html" class="flex items-center justify-between px-3.5 py-2.5 rounded-full bg-brand-500 text-white font-semibold text-sm shadow-sm shadow-brand-500/25 transition-all">'
        + '<div class="flex items-center space-x-3"><i data-lucide="' + item.icon + '" class="w-4 h-4"></i><span>' + item.label + '</span></div>'
        + (item.count != null ? '<span class="px-2 py-0.5 text-xs font-bold rounded-full bg-white/20 text-white">' + item.count + '</span>' : '')
        + '</a>';
    }
    return '<a href="' + item.key + '.html" class="flex items-center justify-between px-3.5 py-2.5 rounded-full text-slate-body hover:text-slate-title hover:bg-surface-subtle font-medium text-sm transition-all group">'
      + '<div class="flex items-center space-x-3"><i data-lucide="' + item.icon + '" class="w-4 h-4 text-slate-muted group-hover:text-slate-title transition-colors"></i><span>' + item.label + '</span></div>'
      + (item.count != null ? '<span class="text-xs text-slate-muted">' + item.count + '</span>' : '')
      + '</a>';
  }).join('');

  var mobileTabsHtml = navItems.map(function(item) {
    var isActive = cur === item.key;
    return '<a href="' + item.key + '.html" class="flex flex-col items-center py-1.5 px-3 rounded-2xl transition-all ' + (isActive ? 'text-brand-600 font-bold' : 'text-slate-muted hover:text-slate-title') + '">'
      + '<i data-lucide="' + item.icon + '" class="w-5 h-5 ' + (isActive ? 'text-brand-500 stroke-[2.5]' : '') + '"></i>'
      + '<span class="text-xs mt-1">' + item.label + '</span></a>';
  }).join('');

  return [
    '<div class="min-h-screen flex w-full bg-surface-canvas text-slate-title">',
      '<aside class="w-64 bg-surface-card border-r border-surface-border flex-shrink-0 flex-col justify-between hidden md:flex sticky top-0 h-screen z-20">',
        '<div>',
          '<div class="h-16 px-6 flex items-center justify-between border-b border-surface-border-subtle">',
            '<div class="flex items-center space-x-3">',
              '<div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white shadow-sm shadow-brand-500/30"><svg class="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path></svg></div>',
              '<div><h1 class="font-bold text-base tracking-tight text-slate-title leading-tight">立理 S1</h1><p class="text-xs text-slate-muted font-medium">' + esc(displaySub) + '</p></div>',
            '</div>',
          '</div>',
          '<div class="px-4 py-5 space-y-6"><div><div class="px-3 mb-2 text-xs font-bold text-slate-muted uppercase tracking-wider">' + (isUnit ? '单位管理中心' : '销售工作台') + '</div><nav class="space-y-1">' + asideNavHtml + '</nav></div></div>',
        '</div>',
        '<div class="p-4 border-t border-surface-border-subtle">',
          '<div class="p-2.5 rounded-2xl bg-surface-subtle border border-surface-border flex items-center justify-between">',
            '<div class="flex items-center space-x-3 min-w-0">',
              '<div class="w-9 h-9 rounded-full bg-brand-100 text-brand-700 font-bold text-xs flex items-center justify-center ring-2 ring-brand-200 flex-shrink-0">' + esc(displayName.charAt(0)) + '</div>',
              '<div class="truncate"><div class="font-bold text-xs text-slate-title leading-tight truncate">' + esc(displayName) + '</div><div class="text-[11px] text-slate-muted truncate">' + (isUnit ? '公司主体账号' : '推荐码 ' + p.code) + '</div></div>',
            '</div>',
            '<button onclick="logout()" class="text-slate-muted hover:text-rose-600 p-1.5 rounded-lg hover:bg-white transition-all flex-shrink-0" title="退出登录"><i data-lucide="log-out" class="w-4 h-4"></i></button>',
          '</div>',
        '</div>',
      '</aside>',
      '<main class="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">',
        '<header class="h-16 bg-surface-card border-b border-surface-border px-4 sm:px-6 md:px-8 flex items-center justify-between sticky top-0 z-20">',
          '<div class="flex items-center space-x-2">',
            '<span class="font-bold text-base md:text-lg text-slate-title">' + pageTitle + '</span>',
            (pageBadge ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-600 border border-brand-100">' + pageBadge + '</span>' : ''),
          '</div>',
        '</header>',
        '<div class="p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl w-full mx-auto">' + contentHtml + '</div>',
      '</main>',
      '<nav class="md:hidden fixed bottom-0 left-0 right-0 bg-surface-card/95 backdrop-blur border-t border-surface-border px-3 py-1 flex items-center justify-around z-30">' + mobileTabsHtml + '</nav>',
    '</div>'
  ].join('');
}

function setDim(t) { S.tab = t; pComm(); }
function setPerfDim(d) { S.perfDim = d; pComm(); }
function initAuth(requireApproved) {
  var saved = localStorage.getItem('lili_partner_user');
  if (saved) {
    try { S.user = JSON.parse(saved); } catch (e) {}
  }
  if (!S.user || !S.user.phone || S.user.role === 'UNIT') {
    S.user = { phone: '13800000003', role: 'SALES', unitId: 'UNIT-001', unitName: '赤道银河', name: '张伟', st: 'APPROVED' };
    localStorage.setItem('lili_partner_user', JSON.stringify(S.user));
    return;
  }
  // 同步最新的合伙人或入驻申请状态
  var p = partnerByPhone(S.user.phone);
  if (p) {
    S.user.role = 'SALES';
    S.user.unitName = p.unit;
    S.user.name = p.name;
    S.user.st = p.status === 'NORMAL' ? 'APPROVED' : p.status;
    if (requireApproved && p.status !== 'NORMAL') {
      toast('当前账号已离职或冻结，已切换回默认演示账号');
      S.user = { phone: '13800000003', role: 'SALES', unitId: 'UNIT-001', unitName: '赤道银河', name: '张伟', st: 'APPROVED' };
    }
    localStorage.setItem('lili_partner_user', JSON.stringify(S.user));
    return;
  }
  var app = appByPhone(S.user.phone);
  if (app) {
    S.user.role = 'SALES';
    S.user.unitName = app.unit || app.org;
    S.user.name = app.name;
    S.user.st = app.status;
    localStorage.setItem('lili_partner_user', JSON.stringify(S.user));
    if (requireApproved && app.status !== 'APPROVED') {
      go('status');
    }
    return;
  }
  S.user = { phone: '13800000003', role: 'SALES', unitId: 'UNIT-001', unitName: '赤道银河', name: '张伟', st: 'APPROVED' };
  localStorage.setItem('lili_partner_user', JSON.stringify(S.user));
}

function logout() {
  localStorage.removeItem('lili_partner_user');
  S.user = null;
  toast('已安全退出登录');
  setTimeout(function() { go('login'); }, 400);
}
