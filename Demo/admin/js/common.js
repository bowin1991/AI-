// ==================== 共享本地演示存储 (LocalStorage Sync v4) ====================
const DEMO_STORE_PREFIX = 'll_s1_demo_v5_';
const ADMIN_SESSION_KEY = 'll_s1_admin_session_v4';

function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(DEMO_STORE_PREFIX + key);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return fallback;
}

function lsSet(key, val) {
  try {
    localStorage.setItem(DEMO_STORE_PREFIX + key, JSON.stringify(val));
  } catch (e) {}
}

let ADMIN_SESSION = (() => {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { role: 'PLATFORM', unitId: null, unitName: null, name: '陈嘉禾', title: '立理总后台（全平台）' };
})();

const ADMIN_CUR_UNIT_KEY = 'll_s1_admin_cur_unit_v4';
function adminUnitNames() {
  if (!ADMIN_SESSION || ADMIN_SESSION.role !== 'UNIT') return [];
  if (Array.isArray(ADMIN_SESSION.unitNames) && ADMIN_SESSION.unitNames.length) return ADMIN_SESSION.unitNames;
  return ADMIN_SESSION.unitName ? [ADMIN_SESSION.unitName] : [];
}
function adminUnitList() {
  return adminUnitNames().map(n => unitOf(n)).filter(Boolean);
}
function isUnitAdmin() {
  return !!ADMIN_SESSION && ADMIN_SESSION.role === 'UNIT' && adminUnitNames().length > 0;
}
// 多单位账号：当前正在查看的单位（同一时间只展示一个单位的数据）
function adminCurrentUnitId() {
  const list = adminUnitList();
  if (!list.length) return null;
  const ids = list.map(u => u.id);
  let saved = '';
  try { saved = localStorage.getItem(ADMIN_CUR_UNIT_KEY) || ''; } catch (e) {}
  if (saved && ids.indexOf(saved) >= 0) return saved;
  const prefer = ADMIN_SESSION.unitId;
  return (prefer && ids.indexOf(prefer) >= 0) ? prefer : ids[0];
}
function adminUnitName() {
  const u = adminUnitObj();
  return u ? u.name : null;
}
function adminUnitObj() {
  if (!isUnitAdmin()) return null;
  return unitOf(adminCurrentUnitId());
}
function switchAdminUnit(unitId) {
  const list = adminUnitList();
  const u = list.find(x => x.id === unitId);
  if (!u) return;
  try { localStorage.setItem(ADMIN_CUR_UNIT_KEY, u.id); } catch (e) {}
  ADMIN_SESSION.unitId = u.id;
  ADMIN_SESSION.unitName = u.name;
  try { localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(ADMIN_SESSION)); } catch (e) {}
  reloadDashUnitsSel();
  const activeItem = document.querySelector('.sidebar-menu-item.active');
  if (activeItem) initAdminNav(activeItem.id);
  else syncAdminSidebarIdentity();
  if (typeof renderCurrentPage === 'function') renderCurrentPage();
}
// 多单位账号在标题旁展示的单位切换器；只有一个单位时返回空
function adminUnitSwitcherHtml() {
  const list = adminUnitList();
  if (list.length < 2) return '';
  const curId = adminCurrentUnitId();
  return `<label style="display:inline-flex; align-items:center; gap:4px; height:30px; padding:0 6px 0 10px; border:1px solid var(--border, #E4E4E7); border-radius:999px; background:#fff; font-size:12.5px; color:var(--muted-foreground); cursor:pointer;">
      <span style="flex:none;">切换单位</span>
      <select onchange="switchAdminUnit(this.value)" style="border:none; background:transparent; font-size:12.5px; font-weight:700; color:var(--foreground, #09090B); cursor:pointer; padding:2px 4px; outline:none;">
        ${list.map(u => `<option value="${esc(u.id)}" ${u.id === curId ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}
      </select>
    </label>`;
}
function isSuperAdmin() {
  return !isUnitAdmin() && (ADMIN_SESSION.is_super === true || !Array.isArray(ADMIN_SESSION.perms));
}
function adminPerms() {
  if (isUnitAdmin()) return [];
  if (isSuperAdmin()) return ADMIN_MODULES.map(m => m.key);
  return ADMIN_SESSION.perms || [];
}
function memberCan(perm) {
  return adminPerms().indexOf(perm) >= 0;
}
function scopedPartners() {
  if (!isUnitAdmin()) return PARTNERS;
  const uName = adminUnitName();
  return PARTNERS.filter(p => p.unit === uName);
}
function scopedOrgRequests() {
  if (!isUnitAdmin()) return ORG_REQUESTS;
  const uName = adminUnitName();
  return ORG_REQUESTS.filter(r => {
    const p = PARTNERS.find(x => x.id === r.partner_id);
    return (p ? p.unit : r.unit) === uName;
  });
}
function scopedSettlementHistory() {
  if (!isUnitAdmin()) return SETTLEMENT_HISTORY;
  const uName = adminUnitName();
  const uId = adminCurrentUnitId();
  return SETTLEMENT_HISTORY.filter(s => s.unit_name === uName || (s.unit_id && s.unit_id === uId));
}
function scopedApplications() {
  if (!isUnitAdmin()) return APPLICATIONS;
  const uName = adminUnitName();
  return APPLICATIONS.filter(a => (a.unit || a.org) === uName);
}
function switchAdminRole(role, unitId) {
  if (role === 'UNIT') {
    const u = unitOf(unitId) || UNIT_LIST[0];
    ADMIN_SESSION = { role: 'UNIT', unitId: u.id, unitName: u.name, name: u.name + '负责人', title: '合作单位管理员（仅本单位）' };
    toast(`已切换至【${u.name}】单位视角（申请审核 / 合伙人管理 / 订单与结算）`);
  } else {
    ADMIN_SESSION = { role: 'PLATFORM', unitId: null, unitName: null, name: '陈嘉禾', title: '立理总后台（全平台）' };
    toast('已切换至【立理总后台】全平台视角');
  }
  try { localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(ADMIN_SESSION)); } catch (e) {}
  reloadDashUnitsSel();
  if (isUnitAdmin() && !/(applications|partners|partner-detail|unit-orders|dashboard)\.html/i.test(location.pathname)) {
    window.location.href = 'partners.html';
    return;
  }
  if (!isUnitAdmin() && /unit-orders\.html/i.test(location.pathname)) {
    window.location.href = 'orders.html';
    return;
  }
  const activeItem = document.querySelector('.sidebar-menu-item.active');
  initAdminNav(activeItem ? activeItem.id : '');
  renderActiveView();
}

function switchAdminMultiUnit(unitIds) {
  const units = (unitIds || []).map(unitOf).filter(Boolean);
  if (units.length < 2) return;
  const first = units[0];
  ADMIN_SESSION = {
    role: 'UNIT', unitId: first.id, unitName: first.name,
    unitIds: units.map(u => u.id), unitNames: units.map(u => u.name),
    name: '多单位负责人', title: '合作单位管理员（多单位）'
  };
  try { localStorage.setItem(ADMIN_CUR_UNIT_KEY, first.id); } catch (e) {}
  try { localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(ADMIN_SESSION)); } catch (e) {}
  reloadDashUnitsSel();
  toast(`已切换至【${units.map(u => u.name).join('、')}】多单位视角，可在标题旁切换单位`);
  if (!/(applications|partners|partner-detail|unit-orders|dashboard)\.html/i.test(location.pathname)) {
    window.location.href = 'partners.html';
    return;
  }
  const activeItem = document.querySelector('.sidebar-menu-item.active');
  initAdminNav(activeItem ? activeItem.id : '');
  renderActiveView();
}

function resetAllDemoData() {
  if (!confirm('确认重置所有演示数据为初始状态？')) return;
  ['config', 'configLogs', 'units', 'partners', 'applications', 'orgReqs', 'settlements', 'lineSettled', 'lineSettleId', 'unitOffsets', 'adminMembers', 'adminMenus', 'adminRoles'].forEach(k => {
    try { localStorage.removeItem(DEMO_STORE_PREFIX + k); } catch (e) {}
  });
  try { localStorage.removeItem('ll_s1_partner_org_v4'); } catch (e) {}
  location.reload();
}

// ==================== 看板单位展示配置 ====================
let dashUnitsSel = [];
function dashSelStorageKey() { return isUnitAdmin() ? 'll_dash_units_unit' : 'll_dash_units'; }
function reloadDashUnitsSel() {
  try { dashUnitsSel = JSON.parse(localStorage.getItem(dashSelStorageKey()) || '[]') || []; } catch (e) { dashUnitsSel = []; }
}
reloadDashUnitsSel();
let dashUnitsDraft = [];
function saveDashUnits() { try { localStorage.setItem(dashSelStorageKey(), JSON.stringify(dashUnitsSel)); } catch (e) {} }
function availDashUnits() {
  if (isUnitAdmin()) return adminUnitList().map(u => u.name);
  return UNITS.concat(PARTNERS.some(p => UNITS.indexOf(p.unit) < 0) ? ['未分配'] : []);
}
function openDashUnitModal() {
  dashUnitsDraft = dashUnitsSel.slice();
  const all = availDashUnits();
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-mask show" id="modal-dash-units" onclick="if(event.target===this)closeModal('modal-dash-units')">
      <div class="modal-dialog" style="max-width: 440px;">
        <div class="modal-dialog-header">
          <h3>看板展示单位</h3>
          <button class="btn-ghost" style="padding: 4px;" onclick="closeModal('modal-dash-units')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-dialog-body">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px;">
            <span class="form-hint-note" style="margin:0;">仅勾选的合作单位会显示在分单位数据区</span>
            <div style="display:flex; gap:4px; flex:none;">
              <button class="btn btn-ghost btn-sm" onclick="dashUnitsAll(true)">全选</button>
              <button class="btn btn-ghost btn-sm" onclick="dashUnitsAll(false)">清空</button>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${all.map(u => `<label style="display:flex; align-items:center; gap:10px; border:1px solid var(--border); border-radius:var(--radius-md); padding:10px 12px; cursor:pointer;">
              <input type="checkbox" value="${esc(u)}" ${dashUnitsDraft.indexOf(u) >= 0 ? 'checked' : ''} onchange="toggleDashUnit(this)">
              <span style="font-size:13px;">${esc(u)}</span>
            </label>`).join('')}
          </div>
        </div>
        <div class="modal-dialog-footer">
          <button class="btn btn-outline" onclick="closeModal('modal-dash-units')">取消</button>
          <button class="btn btn-primary" onclick="confirmDashUnits()">确定</button>
        </div>
      </div>
    </div>`;
}
function toggleDashUnit(cb) {
  if (cb.checked) { if (dashUnitsDraft.indexOf(cb.value) < 0) dashUnitsDraft.push(cb.value); }
  else dashUnitsDraft = dashUnitsDraft.filter(x => x !== cb.value);
}
function dashUnitsAll(on) {
  dashUnitsDraft = on ? availDashUnits().slice() : [];
  document.querySelectorAll('#modal-dash-units input[type=checkbox]').forEach(cb => { cb.checked = on; });
}
function confirmDashUnits() {
  dashUnitsSel = dashUnitsDraft.slice();
  saveDashUnits();
  closeModal('modal-dash-units');
  renderActiveView();
}

// ==========================================
// 默认种子数据与持久化初始化
// ==========================================
const SEED_CONFIG = {
  default_first_rate: 30,
  default_renew_rate: 20,
  unfreeze_days: 7
};

const SEED_CONFIG_LOGS = [
  { time: '2026-10-15 10:00', operator: '陈嘉禾', text: '初始化全局默认合作比例：首单 30% / 续单 20%，取消 90 天复购冷静期' }
];

const SEED_UNITS = [
  { id: 'UNIT-001', name: '赤道银河', admin_account: 'chidao001', admin_phone: '13900001001', admin_pwd: 'Unit1234', first_rate: 30, renew_rate: 20, invite_token: 'u001' },
  { id: 'UNIT-002', name: '中部知光', admin_account: 'zhongbu001', admin_phone: '13900001002', admin_pwd: 'Unit1234', first_rate: 25, renew_rate: 15, invite_token: 'u002' },
  { id: 'UNIT-003', name: '启点视界', admin_account: 'qidian001', admin_phone: '13900001003', admin_pwd: 'Unit1234', first_rate: 28, renew_rate: 18, invite_token: 'u003' },
  { id: 'UNIT-004', name: '知行智算', admin_account: 'zhixing001', admin_phone: '13900001004', admin_pwd: 'Unit1234', first_rate: 30, renew_rate: 20, invite_token: 'u004' }
];

const SEED_PARTNERS = [
  {
    id: 'PT-8266',
    name: '张伟',
    unit: '赤道银河',
    org: '赤道银河',
    role: '高级销售',
    phone: '13800000003',
    pwd: 'Test1234',
    wx: 'zhangwei_s1',
    code: '8266',
    customers_count: 14,
    paying_count: 8,
    points: { total: 0, withdrawable: 0, frozen: 0, settled: 0 },
    status: 'NORMAL',
    freeze_reason: '',
    join_time: '2026-09-05 15:40',
    orders: [
      { id: 'ORD-20261103-0921', customer_phone: '13812345678', product: 'Pro 月卡', order_type: 'RENEW', pay_amount: 369.00, rate: 20, points: 73.80, status: 'FROZEN', unfreeze_at: '2026-12-10', created_at: '2026-11-03 14:20' },
      { id: 'ORD-20261015-0388', customer_phone: '13999887723', product: 'Pro 月卡', order_type: 'FIRST', pay_amount: 369.00, rate: 30, points: 110.70, status: 'FROZEN', created_at: '2026-10-15 10:08', refunds: [{ amount: 100.00, date: '2026-10-20', reason: '客户差价调整部分退款', voucher: 'TK-20261020-011' }] },
      { id: 'ORD-20261012-0455', customer_phone: '15011223344', product: 'Pro 年卡', order_type: 'FIRST', pay_amount: 2999.00, rate: 30, points: 899.70, status: 'FROZEN', created_at: '2026-10-12 09:41' },
      { id: 'ORD-20260925-0102', customer_phone: '18600112233', product: 'Pro 月卡', order_type: 'FIRST', pay_amount: 299.00, rate: 30, points: 89.70, status: 'UNFROZEN', created_at: '2026-09-25 18:05' },
      { id: 'ORD-20260920-0088', customer_phone: '13966554433', product: 'Lite 年卡', order_type: 'FIRST', pay_amount: 999.00, rate: 30, points: 299.70, status: 'UNFROZEN', created_at: '2026-09-20 11:30' },
      { id: 'ORD-20260820-0066', customer_phone: '17722334455', product: 'Pro 年卡', order_type: 'FIRST', pay_amount: 2999.00, rate: 30, points: 899.70, status: 'PAID', created_at: '2026-08-20 11:30', refunds: [{ amount: 2374.20, date: '2026-11-06', reason: '未使用期次退订，从未结算期次自动抵扣', voucher: 'TK-20261106-001' }] },
      { id: 'ORD-20260718-0201', customer_phone: '15533556677', product: 'Pro 年卡', order_type: 'FIRST', pay_amount: 2999.00, rate: 30, points: 899.70, status: 'PAID', created_at: '2026-07-18 15:10', refunds: [{ amount: 2999.00, date: '2026-11-05', reason: '客户使用 2 个月后全额退款，前 2 期已结打款计入单位待追回', voucher: 'TK-20261105-002' }] },
      { id: 'ORD-20260701-0215', customer_phone: '13688990011', product: 'Lite 年卡', order_type: 'FIRST', pay_amount: 999.00, rate: 30, points: 299.70, status: 'PAID', created_at: '2026-07-01 16:42', refunds: [{ amount: 500.00, date: '2026-09-15', reason: '未结算部分退单自动抵扣', voucher: 'TK-20260915-003' }] },
      { id: 'ORD-20260305-0132', customer_phone: '13812345678', product: 'Pro 年卡', order_type: 'FIRST', pay_amount: 2999.00, rate: 30, points: 899.70, status: 'UNFROZEN', created_at: '2026-03-05 20:15' }
    ],
    flow: [
      { time: '2026-11-03 14:20', order_id: 'ORD-20261103-0921', type: '冻结计入 (续单)', points: '+73.80', status: '冻结中 (预计 2026-12-10 解冻)' },
      { time: '2026-10-28 14:00', order_id: 'HANDOVER-7701', type: '离职交接转入', points: '-', status: '接收原销售【周凯】名下 3 位客户，后续续单归属张伟' },
      { time: '2026-10-27 01:00', order_id: 'ORD-20260920-0088', type: '年卡分期解冻 (第 1/12 期)', points: '+24.98', status: '划入单位可结算金额' }
    ],
    settlements: [],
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
    logs: [
      { time: '2026-09-05 15:40', operator: '系统自动', action: '专属链接免审建档', before: '未建档', after: '赤道银河 · 正式销售 (推荐码 8266)', reason: '通过单位专属邀请链接自主注册，自动开通' },
      { time: '2026-10-28 14:00', operator: '陈嘉禾', action: '接收离职交接客户', before: '名下 5 位客户', after: '接收周凯名下 3 位客户', reason: '销售周凯离职一键交接，后续续单归属张伟' }
    ]
  },
  {
    id: 'PT-8866',
    name: '李维国',
    unit: '赤道银河',
    org: '赤道银河',
    role: '机构大客户销售',
    phone: '13700001111',
    pwd: 'Test1234',
    wx: 'prof_li_buaa',
    code: '8866',
    customers_count: 8,
    paying_count: 4,
    points: { total: 0, withdrawable: 0, frozen: 0, settled: 0 },
    status: 'NORMAL',
    freeze_reason: '',
    join_time: '2026-09-18 14:22',
    orders: [
      { id: 'ORD-20260828-0301', customer_phone: '13344556677', product: 'Pro 月卡', order_type: 'FIRST', pay_amount: 299.00, rate: 30, points: 89.70, status: 'UNFROZEN', created_at: '2026-08-28 09:30' },
      { id: 'ORD-20260918-0412', customer_phone: '13344556677', product: 'Pro 月卡', order_type: 'RENEW', pay_amount: 299.00, rate: 20, points: 59.80, status: 'UNFROZEN', created_at: '2026-09-18 11:20' },
      { id: 'ORG-20260810-001', customer_phone: '', org_name: '北京航空航天大学人工智能研究院', contract_no: 'HT-2026-0810-A', kind: 'ORG', order_type: 'FIRST', product: '机构版年度合同', pay_amount: 40000.00, rate: 30, points: 12000, status: 'ORG', unfreeze_at: '按结算释放', created_at: '2026-08-10 10:00', start: '2026-08-10', months: 12, settled_amount: 0, received_amount: 0, remark: '首次签约机构合同' }
    ],
    flow: [],
    settlements: [],
    customers: [
      { phone: '13344556677', bind_time: '2026-08-28 09:20', reg_time: '2026-08-28 09:30', plan: 'Pro 月卡', plan_status: 'ACTIVE_MONTH', expire_at: '2026-10-18', orders_cnt: 2, gmv: 598.00, remark: '北航计算机实验室学生', tag: '重要' }
    ],
    logs: [
      { time: '2026-09-18 14:22', operator: '赤道银河负责人', action: '单位端新增销售', before: '—', after: '赤道银河 · 正式销售 (推荐码 8866)', reason: '单位管理后台直接添加' }
    ]
  },
  {
    id: 'PT-7701',
    name: '周凯',
    unit: '赤道银河',
    org: '赤道银河',
    role: '区域销售（已离职）',
    phone: '13800000007',
    pwd: 'Test1234',
    wx: 'zhoukai_sales',
    code: '7701',
    code_invalid: true,
    customers_count: 0,
    paying_count: 2,
    points: { total: 0, withdrawable: 0, frozen: 0, settled: 0 },
    status: 'RESIGNED',
    handover_to: 'PT-8266',
    handover_to_name: '张伟',
    handover_time: '2026-10-28 14:00',
    freeze_reason: '员工离职，客户已一键交接给张伟，历史在途订单仍记在周凯名下按单位结算。',
    join_time: '2026-08-01 10:00',
    orders: [
      { id: 'ORD-20260812-0118', customer_phone: '13577665544', product: 'Pro 月卡', order_type: 'FIRST', pay_amount: 299.00, rate: 30, points: 89.70, status: 'UNFROZEN', created_at: '2026-08-12 09:25' },
      { id: 'ORD-20260901-0204', customer_phone: '13744332211', product: 'Lite 年卡', order_type: 'FIRST', pay_amount: 999.00, rate: 30, points: 299.70, status: 'UNFROZEN', created_at: '2026-09-01 14:15' }
    ],
    flow: [],
    settlements: [],
    customers: [],
    logs: [
      { time: '2026-08-01 10:00', operator: '系统自动', action: '专属链接免审建档', before: '—', after: '赤道银河 · 正式销售 (推荐码 7701)', reason: '通过单位专属链接注册' },
      { time: '2026-10-28 14:00', operator: '赤道银河负责人', action: '离职一键交接', before: '在职（名下 3 位客户）', after: '已离职 · 推荐码 7701 作废', reason: '客户全部转交张伟（PT-8266），历史在途订单保留在原销售名下' }
    ]
  },
  {
    id: 'PT-6601',
    name: '宋建华',
    unit: '启点视界',
    org: '启点视界',
    role: '合作销售',
    phone: '13800002222',
    pwd: 'Test1234',
    wx: 'song_qidian',
    code: '6601',
    customers_count: 12,
    paying_count: 3,
    points: { total: 0, withdrawable: 0, frozen: 0, settled: 0 },
    status: 'NORMAL',
    freeze_reason: '',
    join_time: '2026-08-20 09:30',
    orders: [
      { id: 'ORD-20261102-0199', customer_phone: '13611229988', product: 'Max 年卡', order_type: 'FIRST', pay_amount: 3999.00, rate: 28, points: 1119.72, status: 'FROZEN', created_at: '2026-11-02 10:15' },
      { id: 'ORD-20260910-0031', customer_phone: '13955667788', product: 'Pro 月卡', order_type: 'FIRST', pay_amount: 299.00, rate: 28, points: 83.72, status: 'UNFROZEN', created_at: '2026-09-10 09:30' }
    ],
    flow: [],
    settlements: [],
    customers: [
      { phone: '13611229988', bind_time: '2026-10-28 09:12', reg_time: '2026-11-02 10:15', plan: 'Max 年卡', plan_status: 'ACTIVE_YEAR', expire_at: '2027-11-02', orders_cnt: 1, gmv: 3999.00, remark: '重点实验室客户', tag: '核心' },
      { phone: '13955667788', bind_time: '2026-09-10 09:20', reg_time: '2026-09-10 09:30', plan: 'Pro 月卡', plan_status: 'EXPIRED', expire_at: '2026-10-10', orders_cnt: 1, gmv: 299.00, remark: '', tag: '一般' }
    ],
    logs: [
      { time: '2026-08-20 09:30', operator: '系统自动', action: '专属链接免审建档', before: '—', after: '启点视界 · 正式销售 (推荐码 6601)', reason: '通过单位专属链接注册' }
    ]
  },
  {
    id: 'PT-7711',
    name: '赵子豪',
    unit: '中部知光',
    org: '中部知光',
    role: '渠道销售',
    phone: '13500003333',
    pwd: 'Test1234',
    wx: 'geek_zhao',
    code: '7711',
    customers_count: 6,
    paying_count: 2,
    points: { total: 0, withdrawable: 0, frozen: 0, settled: 0 },
    status: 'NORMAL',
    freeze_reason: '',
    join_time: '2026-07-01 10:00',
    orders: [
      { id: 'ORD-20260410-0155', customer_phone: '15566778899', product: 'Pro 年卡', order_type: 'FIRST', pay_amount: 2999.00, rate: 25, points: 749.75, status: 'FROZEN', created_at: '2026-04-10 16:20' },
      { id: 'ORD-20260912-0220', customer_phone: '15566778899', product: 'Pro 月卡', order_type: 'RENEW', pay_amount: 299.00, rate: 15, points: 44.85, status: 'UNFROZEN', created_at: '2026-09-12 10:00' }
    ],
    flow: [],
    settlements: [],
    customers: [
      { phone: '15566778899', bind_time: '2026-04-10 16:15', reg_time: '2026-04-10 16:20', plan: 'Pro 年卡', plan_status: 'ACTIVE_YEAR', expire_at: '2027-04-10', orders_cnt: 2, gmv: 3298.00, remark: '技术社区负责人', tag: '重要' }
    ],
    logs: [
      { time: '2026-07-01 10:00', operator: '系统自动', action: '专属链接免审建档', before: '—', after: '中部知光 · 正式销售 (推荐码 7711)', reason: '通过单位专属链接注册' }
    ]
  },
  {
    id: 'PT-9902',
    name: '韩磊',
    unit: '知行智算',
    org: '知行智算',
    role: '顾问销售',
    phone: '13800000004',
    pwd: 'Test1234',
    wx: 'hanlei_zhixing',
    code: '9902',
    code_invalid: true,
    customers_count: 4,
    paying_count: 1,
    points: { total: 0, withdrawable: 0, frozen: 0, settled: 0 },
    status: 'FROZEN',
    freeze_reason: '存在异常推广行为争议，暂冻结账号登录与新增推广，历史订单保留核对。',
    join_time: '2026-09-22 16:00',
    orders: [
      { id: 'ORG-20260315-001', customer_phone: '', org_name: '南京大学人工智能学院', contract_no: 'HT-2026-0315-B', kind: 'ORG', order_type: 'FIRST', product: '机构版年度合同', pay_amount: 25000.00, rate: 30, points: 7500, status: 'ORG', unfreeze_at: '按结算释放', created_at: '2026-03-15 11:00', start: '2026-03-15', months: 12, settled_amount: 0, received_amount: 0, remark: '' }
    ],
    flow: [],
    settlements: [],
    customers: [
      { phone: '18800998877', bind_time: '2026-09-23 11:00', reg_time: '2026-09-23 11:05', plan: 'Pro 月卡', plan_status: 'ACTIVE_MONTH', expire_at: '2026-11-23', orders_cnt: 1, gmv: 299.00, remark: '', tag: '一般' }
    ],
    logs: [
      { time: '2026-09-22 16:00', operator: '系统自动', action: '专属链接免审建档', before: '—', after: '知行智算 · 正式销售 (推荐码 9902)', reason: '通过单位专属链接注册' },
      { time: '2026-11-01 18:20', operator: '陈嘉禾', action: '冻结账号', before: '正常', after: '已冻结', reason: '存在异常推广行为争议，暂时冻结' }
    ]
  }
];

const SEED_ORG_REQUESTS = [
  {
    id: 'ORGREQ-20261108-009', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河',
    org: '东南大学计算机科学与工程学院', contract_no: 'LL-2026-1108-04', order_type: 'FIRST',
    amount: 60000, rate: null, start: '2026-11-08', months: 12, remark: '分两期支付，首期 50% 本周打款', imgs: 2,
    status: 'PENDING', created_at: '2026-11-08 11:15', reviewed_at: '', reviewer: '', reject_reason: '', order_id: '', settled_amount: 0
  },
  {
    id: 'ORGREQ-20261106-001', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河',
    org: '中国科学技术大学未来技术学院', contract_no: 'LL-2026-1106-01', order_type: 'FIRST',
    amount: 50000, rate: null, start: '2026-11-06', months: 12, remark: '首笔款项按合同约定 30 日内到账', imgs: 2,
    status: 'PENDING', created_at: '2026-11-06 14:20', reviewed_at: '', reviewer: '', reject_reason: '', order_id: '', settled_amount: 0
  },
  {
    id: 'ORGREQ-20261029-002', partner_id: 'PT-8866', partner_name: '李维国', unit: '赤道银河',
    org: '南京大学人工智能学院', contract_no: 'LL-2026-1029-07', order_type: 'RENEW',
    amount: 30000, rate: null, start: '2026-10-29', months: 6, remark: '客户去年签过一次，本次为续约', imgs: 1,
    status: 'REJECTED', created_at: '2026-10-29 09:40', reviewed_at: '2026-11-02 10:15', reviewer: '陈嘉禾', reject_reason: '合同盖章页缺失，请补充后重新提交。', order_id: '', settled_amount: 0
  },
  {
    id: 'ORGREQ-20261025-006', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河',
    org: '同济大学医学院', contract_no: 'LL-2026-1025-09', order_type: 'FIRST',
    amount: 42000, rate: null, start: '2026-10-25', months: 12, remark: '实验室年度采购合作', imgs: 1,
    status: 'REJECTED', created_at: '2026-10-25 16:30', reviewed_at: '2026-10-26 10:20', reviewer: '陈嘉禾', reject_reason: '合同扫描件公章模糊，且未体现签约主体名称，请重新上传清晰盖章版。', order_id: '', settled_amount: 0
  },
  {
    id: 'ORGREQ-20261018-007', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河',
    org: '华东师范大学生命科学学院', contract_no: 'LL-2026-1018-03', order_type: 'RENEW',
    amount: 35000, rate: null, start: '2026-10-18', months: 12, remark: '老客户年度续签', imgs: 2,
    status: 'REJECTED', created_at: '2026-10-18 14:10', reviewed_at: '2026-10-19 09:50', reviewer: '陈嘉禾', reject_reason: '录入合同金额与附件报价单不一致，请核对后重新提交。', order_id: '', settled_amount: 0
  },
  {
    id: 'ORGREQ-20261103-003', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河',
    org: '复旦大学类脑智能研究院', contract_no: 'LL-2026-1103-02', order_type: 'FIRST',
    amount: 80000, rate: 30, start: '2026-11-03', months: 12, remark: '', imgs: 2,
    status: 'APPROVED', created_at: '2026-11-03 10:05', reviewed_at: '2026-11-03 15:20', reviewer: '陈嘉禾', reject_reason: '', order_id: 'ORG-20261103-001', settled_amount: 0
  },
  {
    id: 'ORGREQ-20260912-008', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河',
    org: '北京航空航天大学自动化学院', contract_no: 'LL-2026-0912-06', order_type: 'RENEW',
    amount: 45000, rate: 20, start: '2026-09-12', months: 12, remark: '上年度签约课题组续签', imgs: 2,
    status: 'APPROVED', created_at: '2026-09-12 13:50', reviewed_at: '2026-09-13 11:05', reviewer: '陈嘉禾', reject_reason: '', order_id: 'ORG-20260912-004', settled_amount: 0
  },
  {
    id: 'ORGREQ-20260928-004', partner_id: 'PT-8866', partner_name: '李维国', unit: '赤道银河',
    org: '上海交通大学医学院', contract_no: 'LL-2026-0928-05', order_type: 'RENEW',
    amount: 60000, rate: 20, start: '2026-09-28', months: 12, remark: '首笔款已到账，续单按 20% 核定', imgs: 1,
    status: 'APPROVED', created_at: '2026-09-28 09:10', reviewed_at: '2026-09-28 16:40', reviewer: '陈嘉禾', reject_reason: '', order_id: 'ORG-20260928-002', settled_amount: 4800, received: 24000
  },
  {
    id: 'ORGREQ-20260815-005', partner_id: 'PT-8266', partner_name: '张伟', unit: '赤道银河',
    org: '浙江大学计算机学院', contract_no: 'LL-2026-0815-03', order_type: 'FIRST',
    amount: 100000, rate: 30, start: '2026-08-15', months: 12, remark: '合同款项已全额到账，佣金结清', imgs: 3,
    status: 'APPROVED', created_at: '2026-08-15 11:25', reviewed_at: '2026-08-15 17:10', reviewer: '陈嘉禾', reject_reason: '', order_id: 'ORG-20260815-003', settled_amount: 30000, received: 100000
  }
];

const SEED_SETTLEMENTS = [
  {
    settle_id: 'SETTLE-202610-008',
    unit_id: 'UNIT-001',
    unit_name: '赤道银河',
    admin_phone: '13900001001',
    partner_id: 'UNIT-001',
    partner_name: '赤道银河',
    partner_phone: '13900001001',
    points: 299.90,
    voucher: 'BCM202610288892',
    operator: '财务王敏',
    settle_time: '2026-10-28 15:00',
    remark: '2026年10月度【赤道银河】个人订单推广服务费，公对公打款付清',
    source: 'USER',
    lines: [
      { key: 'ORD-20260305-0132#1', order_id: 'ORD-20260305-0132', partner_id: 'PT-8266', partner_name: '张伟', k: 1, n: 12, kind: 'YEAR', source: 'Pro 年卡', amt: 74.98, unlock: '2026-04-12' },
      { key: 'ORD-20260305-0132#2', order_id: 'ORD-20260305-0132', partner_id: 'PT-8266', partner_name: '张伟', k: 2, n: 12, kind: 'YEAR', source: 'Pro 年卡', amt: 74.98, unlock: '2026-05-12' },
      { key: 'ORD-20260305-0132#3', order_id: 'ORD-20260305-0132', partner_id: 'PT-8266', partner_name: '张伟', k: 3, n: 12, kind: 'YEAR', source: 'Pro 年卡', amt: 74.98, unlock: '2026-06-12' },
      { key: 'ORD-20260305-0132#4', order_id: 'ORD-20260305-0132', partner_id: 'PT-8266', partner_name: '张伟', k: 4, n: 12, kind: 'YEAR', source: 'Pro 年卡', amt: 74.96, unlock: '2026-07-12' }
    ]
  },
  {
    settle_id: 'SETTLE-202610-005',
    unit_id: 'UNIT-001',
    unit_name: '赤道银河',
    admin_phone: '13900001001',
    partner_id: 'PT-8866',
    partner_name: '李维国',
    partner_phone: '13700001111',
    points: 4800,
    received: 24000,
    rate: 20,
    org_name: '上海交通大学医学院',
    voucher: 'BCM202610158801',
    operator: '财务王敏',
    settle_time: '2026-10-15 10:30',
    remark: '赤道银河 · 上海交通大学医学院 机构续单结算（首笔回款 24000 × 20%）',
    source: 'ORG',
    org_order_id: 'ORG-20260928-002',
    lines: []
  },
  {
    settle_id: 'SETTLE-202610-006',
    unit_id: 'UNIT-001',
    unit_name: '赤道银河',
    admin_phone: '13900001001',
    partner_id: 'PT-8266',
    partner_name: '张伟',
    partner_phone: '13800000003',
    points: 30000,
    received: 100000,
    rate: 30,
    org_name: '浙江大学计算机学院',
    voucher: 'BCM202610208812',
    operator: '财务王敏',
    settle_time: '2026-10-20 14:10',
    remark: '赤道银河 · 浙江大学计算机学院 机构首单结算（全额回款 100000 × 30%）',
    source: 'ORG',
    org_order_id: 'ORG-20260815-003',
    lines: []
  },
  {
    settle_id: 'SETTLE-202610-009',
    unit_id: 'UNIT-002',
    unit_name: '中部知光',
    admin_phone: '13900001002',
    partner_id: 'UNIT-002',
    partner_name: '中部知光',
    partner_phone: '13900001002',
    gross_points: 599.60,
    offset: 89.70,
    points: 509.90,
    voucher: 'ALI2026103100912',
    operator: '财务王敏',
    settle_time: '2026-10-31 16:20',
    remark: '2026年10月度【中部知光】个人订单月结，已自动抵扣待追回 ¥89.70',
    source: 'USER',
    offset_orders: [
      { order_id: 'ORD-20260720-0198', partner_name: '赵子豪', product: 'Pro 月卡', refund_date: '2026-10-12', amt: 89.70 }
    ],
    lines: [
      { key: 'ORD-20260410-0155#6', order_id: 'ORD-20260410-0155', partner_id: 'PT-7711', partner_name: '赵子豪', k: 6, n: 12, kind: 'YEAR', source: 'Pro 年卡', amt: 62.48, unlock: '2026-10-17' }
    ]
  },
  {
    settle_id: 'SETTLE-202609-002',
    unit_id: 'UNIT-002',
    unit_name: '中部知光',
    admin_phone: '13900001002',
    partner_id: 'UNIT-002',
    partner_name: '中部知光',
    partner_phone: '13900001002',
    points: 312.40,
    voucher: 'ALI2026093000881',
    operator: '财务王敏',
    settle_time: '2026-09-30 11:20',
    remark: '2026年9月度【中部知光】个人订单月结付清',
    source: 'USER',
    lines: [
      { key: 'ORD-20260410-0155#1', order_id: 'ORD-20260410-0155', partner_id: 'PT-7711', partner_name: '赵子豪', k: 1, n: 12, kind: 'YEAR', source: 'Pro 年卡', amt: 62.48, unlock: '2026-05-17' },
      { key: 'ORD-20260410-0155#2', order_id: 'ORD-20260410-0155', partner_id: 'PT-7711', partner_name: '赵子豪', k: 2, n: 12, kind: 'YEAR', source: 'Pro 年卡', amt: 62.48, unlock: '2026-06-17' },
      { key: 'ORD-20260410-0155#3', order_id: 'ORD-20260410-0155', partner_id: 'PT-7711', partner_name: '赵子豪', k: 3, n: 12, kind: 'YEAR', source: 'Pro 年卡', amt: 62.48, unlock: '2026-07-17' },
      { key: 'ORD-20260410-0155#4', order_id: 'ORD-20260410-0155', partner_id: 'PT-7711', partner_name: '赵子豪', k: 4, n: 12, kind: 'YEAR', source: 'Pro 年卡', amt: 62.48, unlock: '2026-08-17' },
      { key: 'ORD-20260410-0155#5', order_id: 'ORD-20260410-0155', partner_id: 'PT-7711', partner_name: '赵子豪', k: 5, n: 12, kind: 'YEAR', source: 'Pro 年卡', amt: 62.48, unlock: '2026-09-17' }
    ]
  }
];

const SEED_LINE_SETTLED = {
  'ORD-20260305-0132#1': 74.98,
  'ORD-20260305-0132#2': 74.98,
  'ORD-20260305-0132#3': 74.98,
  'ORD-20260305-0132#4': 74.96,
  'ORD-20260718-0201#1': 74.98,
  'ORD-20260718-0201#2': 74.98,
  'ORD-20260410-0155#1': 62.48,
  'ORD-20260410-0155#2': 62.48,
  'ORD-20260410-0155#3': 62.48,
  'ORD-20260410-0155#4': 62.48,
  'ORD-20260410-0155#5': 62.48
};

const SEED_LINE_SETTLE_ID = {
  'ORD-20260305-0132#1': 'SETTLE-202610-008',
  'ORD-20260305-0132#2': 'SETTLE-202610-008',
  'ORD-20260305-0132#3': 'SETTLE-202610-008',
  'ORD-20260305-0132#4': 'SETTLE-202610-008',
  'ORD-20260718-0201#1': 'SETTLE-202609-001',
  'ORD-20260718-0201#2': 'SETTLE-202609-001',
  'ORD-20260410-0155#1': 'SETTLE-202609-002',
  'ORD-20260410-0155#2': 'SETTLE-202609-002',
  'ORD-20260410-0155#3': 'SETTLE-202609-002',
  'ORD-20260410-0155#4': 'SETTLE-202609-002',
  'ORD-20260410-0155#5': 'SETTLE-202609-002'
};

// 加载或初始化全局状态
const GLOBAL_CONFIG = lsGet('config', JSON.parse(JSON.stringify(SEED_CONFIG)));
const CONFIG_LOGS = lsGet('configLogs', JSON.parse(JSON.stringify(SEED_CONFIG_LOGS)));
let UNIT_LIST = lsGet('units', JSON.parse(JSON.stringify(SEED_UNITS)));
// 兼容旧缓存：补齐负责人登录账号（旧数据只有 admin_phone）
UNIT_LIST.forEach((u, i) => { if (!u.admin_account) u.admin_account = 'unit' + String(i + 1).padStart(3, '0'); });

// ==================== 后台成员（运营账号） ====================
const SEED_ADMIN_MEMBERS = [
  { id: 'MB-001', name: '陈嘉禾', account: 'ops_admin', pwd: 'Admin1234', perms: ['dashboard', 'applications', 'partners', 'orders', 'settlements', 'settings'], enabled: true, is_super: true, created_at: '2026-01-01 09:00' },
  { id: 'MB-002', name: '王敏', account: 'ops_finance', pwd: 'Finance1234', perms: ['dashboard', 'settlements'], enabled: true, is_super: false, role_id: 'R-FIN', created_at: '2026-01-01 09:00' }
];
let ADMIN_MEMBERS = lsGet('adminMembers', JSON.parse(JSON.stringify(SEED_ADMIN_MEMBERS)));
if (!Array.isArray(ADMIN_MEMBERS) || !ADMIN_MEMBERS.some(m => m.is_super)) {
  ADMIN_MEMBERS = JSON.parse(JSON.stringify(SEED_ADMIN_MEMBERS));
}
const ADMIN_MODULES = [
  { key: 'dashboard', label: '数据看板', page: 'dashboard.html' },
  { key: 'applications', label: '申请审核', page: 'applications.html' },
  { key: 'partners', label: '合伙人管理', page: 'partners.html' },
  { key: 'orders', label: '订单管理', page: 'orders.html' },
  { key: 'settlements', label: '结算管理', page: 'settlements.html' },
  { key: 'settings', label: '系统设置', page: 'settings.html' },
  { key: 'members', label: '成员管理', page: 'members.html' },
  { key: 'roles', label: '角色管理', page: 'roles.html' },
  { key: 'menus', label: '菜单管理', page: 'menus.html' }
];
function memberFirstPage(perms) {
  const mod = ADMIN_MODULES.find(m => (perms || []).indexOf(m.key) >= 0);
  return mod ? mod.page : 'dashboard.html';
}

// ==================== 角色与菜单（权限配置） ====================
const SEED_ADMIN_MENUS = [
  { key: 'dashboard', label: '数据看板', href: 'dashboard.html', nav_id: 'nav-dashboard', group: '管理后台', icon: 'grid', order: 10, enabled: true, builtin: true, scope: 'ALL', perm: 'dashboard' },
  { key: 'applications', label: '申请审核', href: 'applications.html', nav_id: 'nav-applications', group: '管理后台', icon: 'file', order: 20, enabled: true, builtin: true, scope: 'ALL', perm: 'applications' },
  { key: 'partners', label: '合伙人管理', href: 'partners.html', nav_id: 'nav-list', group: '管理后台', icon: 'users', order: 30, enabled: true, builtin: true, scope: 'ALL', perm: 'partners' },
  { key: 'unit-orders', label: '订单与结算', href: 'unit-orders.html', nav_id: 'nav-unit-orders', group: '单位端', icon: 'package', order: 40, enabled: true, builtin: true, scope: 'UNIT', unitOnly: true },
  { key: 'orders', label: '订单管理', href: 'orders.html', nav_id: 'nav-orders', group: '业务管理', icon: 'package', order: 50, enabled: true, builtin: true, scope: 'ALL', perm: 'orders' },
  { key: 'settlements', label: '结算管理', href: 'settlements.html', nav_id: 'nav-settlements', group: '业务管理', icon: 'wallet', order: 60, enabled: true, builtin: true, scope: 'ALL', perm: 'settlements' },
  { key: 'members', label: '成员管理', href: 'members.html', nav_id: 'nav-members', group: '系统管理', icon: 'shield', order: 70, enabled: true, builtin: true, scope: 'ALL', locked: true, perm: 'members' },
  { key: 'settings', label: '系统设置', href: 'settings.html', nav_id: 'nav-settings', group: '系统管理', icon: 'settings', order: 80, enabled: true, builtin: true, scope: 'ALL', perm: 'settings' },
  { key: 'roles', label: '角色管理', href: 'roles.html', nav_id: 'nav-roles', group: '系统管理', icon: 'shield', order: 90, enabled: true, builtin: true, scope: 'ALL', locked: true, perm: 'roles', custom: true },
  { key: 'menus', label: '菜单管理', href: 'menus.html', nav_id: 'nav-menus', group: '系统管理', icon: 'list', order: 100, enabled: true, builtin: true, scope: 'ALL', locked: true, perm: 'menus', custom: true }
];
const SEED_ADMIN_ROLES = [
  { id: 'R-SUPER', name: '超级管理员', desc: '拥有全部菜单与系统配置权限', builtin: true, locked: true, scope: 'ALL', menus: SEED_ADMIN_MENUS.map(m => m.key) },
  { id: 'R-ADMIN', name: '平台管理员', desc: '平台日常业务管理，可查看订单、合伙人与结算', builtin: true, scope: 'ALL', menus: ['dashboard', 'applications', 'partners', 'orders', 'settlements', 'settings'] },
  { id: 'R-FIN', name: '财务专员', desc: '仅查看数据看板与结算管理', builtin: true, scope: 'ALL', menus: ['dashboard', 'settlements'] },
  { id: 'R-UNIT', name: '单位负责人', desc: '合作单位后台，查看本单位订单与结算', builtin: true, unit_role: true, scope: 'UNIT', menus: ['unit-orders'] }
];
let ADMIN_MENUS = lsGet('adminMenus', JSON.parse(JSON.stringify(SEED_ADMIN_MENUS)));
let ADMIN_ROLES = lsGet('adminRoles', JSON.parse(JSON.stringify(SEED_ADMIN_ROLES)));
if (!Array.isArray(ADMIN_MENUS) || !ADMIN_MENUS.length) ADMIN_MENUS = JSON.parse(JSON.stringify(SEED_ADMIN_MENUS));
if (!Array.isArray(ADMIN_ROLES) || !ADMIN_ROLES.length) ADMIN_ROLES = JSON.parse(JSON.stringify(SEED_ADMIN_ROLES));
(function ensureAclSeeds() {
  SEED_ADMIN_MENUS.forEach(sm => { if (!ADMIN_MENUS.some(m => m.key === sm.key)) ADMIN_MENUS.push(JSON.parse(JSON.stringify(sm))); });
  SEED_ADMIN_ROLES.forEach(sr => { if (!ADMIN_ROLES.some(r => r.id === sr.id)) ADMIN_ROLES.push(JSON.parse(JSON.stringify(sr))); });
  ADMIN_MENUS.forEach(m => { if (!m.scope) m.scope = (m.key === 'unit-orders' || m.unitOnly) ? 'UNIT' : 'ALL'; });
  // 成员管理 / 角色管理 / 菜单管理 改为按角色授权，不再限定超级管理员
  ['members', 'roles', 'menus'].forEach(k => {
    const m = ADMIN_MENUS.find(x => x.key === k);
    if (m) { delete m.superOnly; if (!m.perm) m.perm = k; }
  });
  ADMIN_ROLES.forEach(r => {
    if (!r.scope) r.scope = (r.unit_role || r.id === 'R-UNIT' || (r.menus || []).indexOf('unit-orders') >= 0) ? 'UNIT' : 'ALL';
  });
  const unitRole = ADMIN_ROLES.find(r => r.id === 'R-UNIT');
  if (unitRole) { unitRole.unit_role = true; unitRole.scope = 'UNIT'; }
})();

function adminMenuList() {
  return ADMIN_MENUS.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
}
function roleById(id) {
  return ADMIN_ROLES.find(r => r.id === id) || null;
}
function memberRoleLabel(m) {
  const r = roleById((m || {}).role_id);
  return r ? r.name : '自定义权限';
}
function canSeeMenu(menu) {
  if (!menu || !menu.enabled) return false;
  if (menu.scope === 'UNIT') return isUnitAdmin();
  if (menu.unitOnly || menu.key === 'unit-orders') return isUnitAdmin();
  if (isUnitAdmin()) return false;
  if (menu.perm && ADMIN_MODULES.some(x => x.key === menu.perm)) return memberCan(menu.perm);
  const r = roleById(ADMIN_SESSION.role_id);
  if (r) return (r.menus || []).indexOf(menu.key) >= 0;
  return isSuperAdmin();
}
const MENU_ICON_MAP = {
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
  package: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  wallet: '<rect x="2" y="4" width="20" height="16" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
};
function menuIconSvg(icon) {
  return MENU_ICON_MAP[icon] || MENU_ICON_MAP.grid;
}
function applyAdminMenuCustomization() {
  const wrap = document.querySelector('#app-sidebar .sidebar-menu-wrap');
  if (!wrap) return;
  adminMenuList().forEach(m => {
    if (!m.nav_id) return;
    const el = document.getElementById(m.nav_id);
    if (!el || el.hasAttribute('data-custom-menu')) return;
    if (!m.enabled) { el.style.display = 'none'; return; }
    if (m.href && !m.custom) el.setAttribute('href', m.href);
    Array.from(el.childNodes).forEach(n => {
      if (n.nodeType === 3 && n.textContent.trim()) n.textContent = ' ' + m.label + ' ';
    });
  });
  wrap.querySelectorAll('[data-custom-menu]').forEach(el => el.remove());
  adminMenuList().filter(m => m.custom).forEach(m => {
    if (!m.enabled || !canSeeMenu(m)) return;
    const a = document.createElement('a');
    a.className = 'sidebar-menu-item';
    a.href = m.href;
    a.id = m.nav_id || ('nav-custom-' + m.key);
    a.setAttribute('data-custom-menu', '1');
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + menuIconSvg(m.icon) + '</svg>' + esc(m.label);
    wrap.appendChild(a);
  });
}
let UNITS = UNIT_LIST.map(u => u.name);
let PARTNERS = lsGet('partners', JSON.parse(JSON.stringify(SEED_PARTNERS)));
let ORG_REQUESTS = lsGet('orgReqs', JSON.parse(JSON.stringify(SEED_ORG_REQUESTS)));
let SETTLEMENT_HISTORY = lsGet('settlements', JSON.parse(JSON.stringify(SEED_SETTLEMENTS)));
const LINE_SETTLED = lsGet('lineSettled', JSON.parse(JSON.stringify(SEED_LINE_SETTLED)));
const LINE_SETTLE_ID = lsGet('lineSettleId', JSON.parse(JSON.stringify(SEED_LINE_SETTLE_ID)));
const UNIT_OFFSETS = lsGet('unitOffsets', {});

const SEED_APPLICATIONS = [
  { id: 'APP-1005', name: '赵子轩', unit: '赤道银河', org: '赤道银河', role: '区域销售经理', phone: '13800001005', pwd: 'Test1234', wx: 'zhao_sales', apply_time: '2026-11-06 10:20', status: 'PENDING', approve_time: '', approve_by: '', reject_time: '', reject_by: '', reject_reason: '', logs: [{ time: '2026-11-06 10:20', operator: '本人提交', action: '提交入驻申请', detail: '申请加入合作单位：赤道银河' }] },
  { id: 'APP-1006', name: '林思语', unit: '中部知光', org: '中部知光', role: '高校渠道销售', phone: '13800001006', pwd: 'Test1234', wx: 'lin_edu', apply_time: '2026-11-05 16:45', status: 'PENDING', approve_time: '', approve_by: '', reject_time: '', reject_by: '', reject_reason: '', logs: [{ time: '2026-11-05 16:45', operator: '本人提交', action: '提交入驻申请', detail: '申请加入合作单位：中部知光' }] },
  { id: 'APP-1004', name: '李维国', unit: '赤道银河', org: '赤道银河', role: '机构大客户销售', phone: '13700001111', pwd: 'Test1234', wx: 'prof_li_buaa', apply_time: '2026-09-18 10:15', status: 'APPROVED', approve_time: '2026-09-18 14:22', approve_by: '赤道银河负责人', reject_time: '', reject_by: '', reject_reason: '', logs: [{ time: '2026-09-18 14:22', operator: '赤道银河负责人', action: '审核通过', detail: '归属单位赤道银河，分配推荐码 8866' }] }
];

let APPLICATIONS = lsGet('applications', JSON.parse(JSON.stringify(SEED_APPLICATIONS)));

function syncUnitsArray() {
  UNITS = UNIT_LIST.map(u => u.name);
}

function saveAdminStore() {
  syncUnitsArray();
  lsSet('config', GLOBAL_CONFIG);
  lsSet('configLogs', CONFIG_LOGS);
  lsSet('units', UNIT_LIST);
  lsSet('partners', PARTNERS);
  lsSet('applications', APPLICATIONS);
  lsSet('orgReqs', ORG_REQUESTS);
  lsSet('settlements', SETTLEMENT_HISTORY);
  lsSet('lineSettled', LINE_SETTLED);
  lsSet('lineSettleId', LINE_SETTLE_ID);
  lsSet('unitOffsets', UNIT_OFFSETS);
  lsSet('adminMembers', ADMIN_MEMBERS);
  lsSet('adminMenus', ADMIN_MENUS);
  lsSet('adminRoles', ADMIN_ROLES);
}

function unitOf(nameOrId) {
  return UNIT_LIST.find(u => u.name === nameOrId || u.id === nameOrId || u.invite_token === nameOrId) || null;
}

function partnerRates(p) {
  const u = unitOf(p.unit);
  return {
    first: u ? u.first_rate : GLOBAL_CONFIG.default_first_rate,
    renew: u ? u.renew_rate : GLOBAL_CONFIG.default_renew_rate
  };
}

function unitInviteUrl(u) {
  try {
    const base = new URL('../partner/apply.html', location.href);
    base.searchParams.set('unit', u.id);
    return base.href;
  } catch (e) {
    return '../partner/apply.html?unit=' + encodeURIComponent(u.id);
  }
}

// 第一次未存在存储时立即落盘，确保前端 partner 端能同步读到同一份初始化数据
if (!localStorage.getItem(DEMO_STORE_PREFIX + 'units')) {
  saveAdminStore();
}

// ==========================================
// 佣金明细引擎：订单 → 分期明细 → 解冻 → 结算
// 规则：T+N 解冻及年卡 12 期分期规则不变；退单仅在未结算前（FROZEN / UNLOCKED）自动抵扣，不设已发放待追回
// ==========================================
const REF_DATE = '2026-11-06';

function addMonthsDate(dateStr, m, extraDays) {
  const p = dateStr.slice(0, 10).split('-');
  return new Date(Date.UTC(+p[0], +p[1] - 1 + m, +p[2] + extraDays)).toISOString().slice(0, 10);
}
function orderKind(o) {
  if (o.kind) return o.kind;
  if (o.status === 'VOID_REFUND' || !(o.points > 0)) return 'NONE';
  if (o.is_upgrade) return 'LUMP';
  if (/年卡/.test(o.product)) return 'YEAR';
  return 'MONTH';
}
function orderStart(o) { return o.start || (o.created_at || '').slice(0, 10); }

function rawKind(o) {
  if (o.kind) return o.kind;
  if (o.is_upgrade) return 'LUMP';
  if (/年卡/.test(o.product)) return 'YEAR';
  return 'MONTH';
}

function orderLines(o, p) {
  o._recover = 0;
  o._refundShort = 0;
  const voided = o.status === 'VOID_REFUND';
  const kind = voided ? rawKind(o) : orderKind(o);
  if (kind === 'NONE') return [];
  if (kind === 'ORG') {
    const pool = round2(o.points || 0);
    const key = o.id + '#1';
    const settled = Math.min(round2(Math.max(o.settled_amount || 0, LINE_SETTLED[key] || 0)), pool);
    const remaining = Math.max(0, round2(pool - settled));
    return [{
      key, order_id: o.id, partner_id: p.id, partner_name: p.name, partner_status: p.status, unit: p.unit,
      kind, k: 1, n: 1, amt: pool, settled, remaining,
      unlock: '审核通过即可结算', state: remaining === 0 ? 'SETTLED' : 'ORG',
      source: o.org_name, customer: o.org_name, pay: o.pay_amount, rate: o.rate, order_total: pool,
      period: '合同期 ' + (o.months || 12) + ' 个月'
    }];
  }
  const n = kind === 'YEAR' ? 12 : 1;
  const total = voided ? Math.abs(o.points) : o.points, start = orderStart(o);
  const totalC = Math.round(total * 100);
  const baseC = Math.round(totalC / n);
  const lines = [];
  for (let k = 1; k <= n; k++) {
    const amt = (n === 1 ? totalC : (k < n ? baseC : totalC - baseC * (n - 1))) / 100;
    const unlock = kind === 'LUMP' ? o.unfreeze_at : addMonthsDate(start, k, GLOBAL_CONFIG.unfreeze_days);
    const key = o.id + '#' + k;
    const settled = voided ? 0 : Math.min(LINE_SETTLED[key] || 0, amt);
    const remaining = voided ? 0 : round2(amt - settled);
    let state;
    if (voided) state = 'REFUND';
    else if (remaining <= 0) state = 'SETTLED';
    else if (unlock <= REF_DATE) state = 'UNLOCKED';
    else state = 'FROZEN';
    lines.push({
      key, order_id: o.id, partner_id: p.id, partner_name: p.name, partner_status: p.status, unit: p.unit,
      kind, k, n, amt, settled, remaining, unlock, state,
      source: o.product, customer: o.customer_phone, pay: o.pay_amount, rate: o.rate, order_total: total,
      period: addMonthsDate(start, k - 1, 0) + ' ~ ' + addMonthsDate(start, k, -1)
    });
  }
  // 退款抵扣：仅在未结算前（FROZEN → UNLOCKED）自动抵扣，不设已发放待追回
  const refunded = (o.refunds || []).reduce((a, r) => a + r.amount, 0);
  if (refunded > 0 && total > 0) {
    const wantRecover = Math.max(0, round2(total - round2((o.pay_amount - refunded) * o.rate / 100)));
    let left = wantRecover;
    let actualApplied = 0;
    for (let i = lines.length - 1; i >= 0 && left > 0; i--) {
      const l = lines[i];
      if (l.state !== 'FROZEN') continue;
      const cut = Math.min(left, l.remaining);
      const cutC = Math.round(cut * 100) / 100;
      l.remaining = Math.round((l.remaining - cutC) * 100) / 100;
      l.cut = cutC;
      left = Math.round((left - cutC) * 100) / 100;
      actualApplied = round2(actualApplied + cutC);
      if (l.remaining <= 0) { l.remaining = 0; l.state = 'REFUND'; }
    }
    for (let i = lines.length - 1; i >= 0 && left > 0; i--) {
      const l = lines[i];
      if (l.state !== 'UNLOCKED') continue;
      const cut = Math.min(left, l.remaining);
      const cutC = Math.round(cut * 100) / 100;
      l.remaining = Math.round((l.remaining - cutC) * 100) / 100;
      l.cut = (l.cut || 0) + cutC;
      left = Math.round((left - cutC) * 100) / 100;
      actualApplied = round2(actualApplied + cutC);
      if (l.remaining <= 0) { l.remaining = 0; l.state = 'REFUND'; }
    }
    let short = 0;
    for (let i = lines.length - 1; i >= 0 && left > 0; i--) {
      const l = lines[i];
      if (l.state !== 'SETTLED') continue;
      const cut = Math.min(left, l.amt);
      l.short = Math.round(cut * 100) / 100;
      short = Math.round((short + l.short) * 100) / 100;
      left = Math.round((left - l.short) * 100) / 100;
      l.state = 'SHORT';
    }
    o._recover = actualApplied;
    o._refundShort = short;
  }
  return lines;
}

function partnerLines(p) {
  let all = [];
  p.orders.forEach(o => { all = all.concat(orderLines(o, p)); });
  return all;
}

function recalcPartner(p) {
  let w = 0, f = 0, s = 0;
  partnerLines(p).forEach(l => {
    s += l.settled;
    if (l.state === 'UNLOCKED') w += l.remaining;
    else if (l.state === 'FROZEN') f += l.remaining;
  });
  p.orders.forEach(o => {
    if (orderKind(o) === 'ORG') {
      const l = orderLines(o, p)[0];
      if (l && l.remaining > 0) f += l.remaining;
    }
  });
  p.points = { total: round2(w + f + s), withdrawable: round2(w), frozen: round2(f), settled: round2(s) };
}
function recalcAll() { PARTNERS.forEach(recalcPartner); }

function partnerSales(p, kind) {
  let gmv = 0;
  p.orders.forEach(o => {
    const isOrg = orderKind(o) === 'ORG';
    if (kind === 'user' && isOrg) return;
    if (kind === 'org' && !isOrg) return;
    const refunded = (o.refunds || []).reduce((a, r) => a + r.amount, 0);
    gmv += Math.max(0, (o.pay_amount || 0) - refunded);
  });
  return gmv;
}

// 按维度（个人订单 / 机构订单）汇总销售贡献给单位的佣金
function partnerTabPoints(p, kind) {
  let w = 0, f = 0, s = 0;
  p.orders.forEach(o => {
    const isOrg = orderKind(o) === 'ORG';
    if ((kind === 'org') !== isOrg) return;
    orderLines(o, p).forEach(l => {
      s += l.settled;
      if (kind === 'org') {
        if (l.state !== 'SETTLED') w += l.remaining;
      } else if (l.state === 'UNLOCKED') w += l.remaining;
      else if (l.state === 'FROZEN') f += l.remaining;
    });
  });
  return {
    total: round2(w + f + s), withdrawable: round2(w), frozen: round2(f), settled: round2(s)
  };
}

function seedOrgRequests() {
  ORG_REQUESTS.forEach(r => {
    if (r.status !== 'APPROVED' || !r.order_id) return;
    const p = PARTNERS.find(x => x.id === r.partner_id); if (!p) return;
    if (p.orders.some(o => o.id === r.order_id)) return;
    p.orders.unshift({
      id: r.order_id, customer_phone: '', org_name: r.org, contract_no: r.contract_no, kind: 'ORG',
      order_type: r.order_type || 'FIRST',
      product: '机构版年度合同', pay_amount: r.amount, rate: r.rate, points: round2(r.amount * r.rate / 100),
      status: 'ORG', unfreeze_at: '按结算释放', created_at: r.created_at, start: r.start, months: r.months,
      paid_out: 0, settled_amount: r.settled_amount || 0, received_amount: r.received || 0, remark: r.remark
    });
  });
}
seedOrgRequests();
recalcAll();

const KIND_LABEL = { MONTH: '月卡', YEAR: '年卡', ORG: '机构订单', LUMP: '升级补差' };
function kindBadge(k) {
  const cls = k === 'ORG' ? 'badge-blue' : (k === 'YEAR' ? 'badge-success' : 'badge-neutral');
  return `<span class="badge ${cls}" style="font-size:10.5px;">${KIND_LABEL[k] || k}</span>`;
}
function productName(o) {
  if (orderKind(o) === 'ORG') return '机构版年度合同';
  return o.product.replace(/\s*[（(][^）)]*[）)]\s*/g, '').trim();
}
function orderTypeOf(o) {
  if (o.order_type === 'FIRST' || o.order_type === 'RENEW') return o.order_type;
  if (o.is_upgrade) return 'RENEW';
  return isFirstPurchase(o) ? 'FIRST' : 'RENEW';
}
function isFirstPurchase(o) {
  if (!o.customer_phone) return false;
  let first = o;
  PARTNERS.forEach(p => p.orders.forEach(x => {
    if (x.customer_phone !== o.customer_phone) return;
    if (x.created_at < first.created_at) first = x;
  }));
  return first.id === o.id;
}
function productTags(o) {
  const ot = orderTypeOf(o);
  if (orderKind(o) === 'ORG') {
    return [{ t: ot === 'RENEW' ? '机构续单' : '机构首单', cls: ot === 'RENEW' ? 'badge-neutral' : 'badge-blue' }];
  }
  return ot === 'FIRST' ? [{ t: '首单', cls: 'badge-blue' }] : [{ t: '续单', cls: 'badge-neutral' }];
}
function productTagHtml(o, extra) {
  return productTags(o).map(x => `<span class="badge ${x.cls}" style="font-size:10.5px;">${x.t}</span>`).join(' ') + (extra || '');
}
function lineStateBadge(l, offsetDone) {
  if (l.state === 'SETTLED') return '<span class="badge badge-neutral">已结算</span>';
  if (l.state === 'UNLOCKED') return '<span class="badge badge-success">可结算</span>';
  if (l.state === 'FROZEN') return '<span class="badge badge-warning">冻结中</span>';
  if (l.state === 'REFUND') return '<span class="badge badge-danger">退款扣除</span>';
  if (l.state === 'SHORT') return offsetDone
    ? '<span class="badge badge-neutral">已结算</span>'
    : '<span class="badge badge-danger">已结超发·待追回</span>';
  return '';
}

function findOrder(orderId) {
  for (const p of PARTNERS) { const o = p.orders.find(x => x.id === orderId); if (o) return { p, o }; }
  return null;
}
function showOrderDetail(orderId) {
  const f = findOrder(orderId);
  if (f && orderKind(f.o) === 'ORG') { openOrgOrderDetail(orderId); return; }
  showOrderLines(orderId);
}
function showOrderLines(orderId) {
  const f = findOrder(orderId); if (!f) return;
  const { p, o } = f;
  const ls = orderLines(o, p);
  const sum = st => ls.filter(l => l.state === st).reduce((a, l) => a + l.remaining, 0);
  const settled = ls.reduce((a, l) => a + l.settled, 0);
  const earnOf = l => {
    if (l.state === 'REFUND') return 0.00;
    if (l.cut > 0) return l.remaining;
    return l.amt;
  };
  const totalAmt = round2(ls.reduce((a, l) => a + l.amt, 0));
  const totalEarn = round2(ls.reduce((a, l) => a + earnOf(l), 0));
  const totalCut = round2(totalAmt - totalEarn);
  const netPts = Math.max(0, round2(o.points - (o._recover || 0) - (o._refundShort || 0)));
  const refunded = (o.refunds || []).reduce((a, r) => a + r.amount, 0);
  const isOffsetDone = (o._refundShort || 0) > 0 && unitUnrecovered(p.unit) === 0 && (UNIT_OFFSETS[p.unit] || 0) > 0;
  const offsetSettle = isOffsetDone ? SETTLEMENT_HISTORY.find(s => (s.unit_name === p.unit) && s.offset > 0) : null;
  document.getElementById('drawer-root').innerHTML = `
    <div class="drawer-mask show" id="drawer-lines" onclick="if(event.target===this)closeDrawer('drawer-lines')">
      <div class="drawer-panel" style="width:880px; max-width:96vw;">
        <div class="drawer-header">
          <div><h3 style="font-size:15px; font-weight:600;">订单详情 · ${o.id}</h3>
            <div style="font-size:12px; color:var(--muted-foreground); margin-top:2px;">所属单位：${esc(p.unit)} · 销售：${esc(p.name)} · ${o.kind === 'ORG' ? o.org_name : o.product} · ${o.created_at || o.start}</div></div>
          <button class="btn-ghost" style="padding:4px;" onclick="closeDrawer('drawer-lines')">✕</button>
        </div>
        <div class="drawer-body">
          <div class="content-card" style="margin:0 0 12px; padding:12px 16px;">
            ${o.kind === 'ORG' ? `<div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:10px; margin-bottom:10px; border-bottom:1px solid var(--border);">
              <span style="font-size:12px; color:var(--muted-foreground);">合同编号</span><span class="code-badge">${o.contract_no}</span>
            </div>` : ''}
            <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:12px;">
              <div><div style="font-size:11.5px; color:var(--muted-foreground);">订单金额</div><strong class="num">¥${formatNum(o.pay_amount)}</strong>${refunded > 0 ? `<div style="font-size:10.5px; color:var(--muted-foreground); margin-top:2px;">已退 ¥${formatNum(refunded)}</div>` : ''}</div>
              <div><div style="font-size:11.5px; color:var(--muted-foreground);">单位分成比例</div><div><strong class="num">${o.rate}%</strong><span style="margin-left:6px;">${productTagHtml(o)}</span></div></div>
              <div><div style="font-size:11.5px; color:var(--muted-foreground);">本单佣金</div><div><strong class="num" style="color:${netPts > 0 ? '#15803D' : 'var(--muted-foreground)'};">¥${fmtC(netPts)}</strong></div></div>
            </div>
            ${refunded > 0 ? `<div style="margin-top:12px; padding-top:10px; border-top:1px solid var(--border); font-size:12px; color:var(--destructive);">
              <strong>${(o.refunds || []).map(r => r.date).filter(Boolean).join('、')}${(o.refunds || []).some(r => r.date) ? ' · ' : ''}${refunded >= o.pay_amount ? '已全额退款' : '部分退款'} ¥${formatNum(refunded)} · 剩余订单金额 ¥${formatNum(Math.max(0, o.pay_amount - refunded))}</strong>
              ${o._refundShort > 0 ? (isOffsetDone
                ? `<div style="margin-top:6px; padding:8px 10px; background:#F0FDF4; border:1px solid #BBF7D0; border-radius:6px; color:#166534;">该单原已打款结算 ¥${fmtC(settled)}，超发部分 <strong>¥${fmtC(o._refundShort)}</strong> 已在 <strong>${offsetSettle ? esc(offsetSettle.settle_id) + '（' + esc(offsetSettle.settle_time) + '）' : '后续月结'}</strong> 中全额追回抵扣完成。</div>`
                : `<div style="margin-top:6px; padding:8px 10px; background:#FEF2F2; border:1px solid #FECACA; border-radius:6px; color:#991B1B;">该单已打款结算 ¥${fmtC(settled)}，超发部分 <strong>¥${fmtC(o._refundShort)}</strong> 已计入【${esc(p.unit)}】单位「待追回」余额，将在后续月结打款时自动抵扣。</div>`)
              : ''}
            </div>` : ''}
          </div>
          <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:14px;">
            <div class="content-card" style="margin:0; padding:10px 14px;"><div style="font-size:11.5px; color:var(--muted-foreground);">可结算（已解冻未结算）</div><strong class="num" style="color:#15803D;">¥${fmtC(sum('UNLOCKED'))}</strong></div>
            <div class="content-card" style="margin:0; padding:10px 14px;"><div style="font-size:11.5px; color:var(--muted-foreground);">冻结中</div><strong class="num" style="color:#A16207;">¥${fmtC(sum('FROZEN'))}</strong></div>
            <div class="content-card" style="margin:0; padding:10px 14px;"><div style="font-size:11.5px; color:var(--muted-foreground);">已结算</div><strong class="num">¥${fmtC(settled)}</strong></div>
          </div>
          <div class="table-container"><table class="official-table">
            <thead><tr><th>期次</th><th>服务期间</th><th>解冻日</th><th>每期应得</th><th>状态</th></tr></thead>
            <tbody>${ls.map(l => `<tr><td>第 ${l.k}/${l.n} 期</td><td style="font-size:12px; color:var(--muted-foreground);">${l.period}</td><td>${l.unlock}</td><td class="num">¥${fmtC(earnOf(l))}</td><td>${lineStateBadge(l, isOffsetDone)}</td></tr>`).join('')}</tbody>
            <tfoot><tr>
              <td colspan="3" style="font-weight:600;">合计（${ls.length} 期）</td>
              <td class="num" style="font-weight:700;">¥${fmtC(totalEarn)}${totalCut > 0 ? `<div style="font-size:10.5px; color:var(--muted-foreground); margin-top:2px; font-weight:400;">原 ¥${fmtC(totalAmt)} · 未结算退单抵扣 ¥${fmtC(totalCut)}</div>` : ''}</td>
              <td></td>
            </tr></tfoot>
          </table></div>
        </div>
      </div>
    </div>`;
}

// ==========================================
// 按「单位」维度汇总待结算个人订单 & 核销结算单
// ==========================================
let SHEET = null;

function maskPhone(s) {
  const v = String(s == null ? '' : s).trim();
  return /^1\d{10}$/.test(v) ? v.slice(0, 3) + '****' + v.slice(7) : v;
}
function displayCustomerPhone(s) {
  return isUnitAdmin() ? maskPhone(s) : String(s == null ? '' : s);
}

function renderOffsetTraceCardHtml(opts) {
  const { title, rightText, descHtml, orders = [], closeDrawerId = '', marginBottom = '14px' } = opts || {};
  const hasOrders = orders.length > 0;
  return `
    <div style="background:#FEF2F2; border:1px solid #FECACA; border-radius:10px; padding:12px 14px; margin-bottom:${marginBottom};">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:${(hasOrders || descHtml) ? '8px' : '0'};">
        <strong style="font-size:12.5px; color:#991B1B;">${title}</strong>
        <span class="num" style="font-size:12.5px; font-weight:700; color:#991B1B;">${rightText}</span>
      </div>
      ${descHtml ? `<div style="font-size:12px; color:#991B1B; line-height:1.6; ${hasOrders ? 'margin-bottom:8px;' : ''}">${descHtml}</div>` : ''}
      ${hasOrders ? `
        <div style="display:flex; flex-direction:column; gap:6px;">
          ${orders.map(oo => `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; background:#fff; border:1px solid #FECACA; border-radius:8px; padding:7px 10px; font-size:12px; flex-wrap:wrap;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                ${findOrder(oo.order_id)
                  ? `<a href="javascript:void(0)" class="code-badge" style="text-decoration:none; color:#991B1B; border:1px solid #FECACA;" onclick="${closeDrawerId ? `closeDrawer('${esc(closeDrawerId)}'); ` : ''}showOrderLines('${esc(oo.order_id)}')">${esc(oo.order_id)}</a>`
                  : `<span class="code-badge" style="color:#991B1B; border:1px solid #FECACA;">${esc(oo.order_id)}</span>`}
                <span>${esc(oo.product || '-')} · 归属销售：<strong>${esc(oo.partner_name || '-')}</strong> · 退款日 ${esc(oo.refund_date || '-')}</span>
              </div>
              <strong class="num" style="color:var(--destructive);">-¥${fmtC(oo.amt)}</strong>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>`;
}

function unitOffsetSourceOrders(unitName) {
  const ps = PARTNERS.filter(p => p.unit === unitName);
  const items = [];
  ps.forEach(p => {
    partnerLines(p);
    p.orders.forEach(o => {
      if ((o._refundShort || 0) > 0) {
        const lastRefund = (o.refunds && o.refunds.length) ? o.refunds[o.refunds.length - 1].date : '';
        items.push({
          order_id: o.id || o.order_id,
          partner_id: p.id,
          partner_name: p.name,
          product: o.product || '-',
          refund_date: lastRefund || o.refund_date || '-',
          amt: round2(o._refundShort)
        });
      }
    });
  });
  items.sort((a, b) => (a.refund_date || '').localeCompare(b.refund_date || '') || a.order_id.localeCompare(b.order_id));
  let alreadyOffset = UNIT_OFFSETS[unitName] || 0;
  const remain = [];
  items.forEach(it => {
    if (alreadyOffset >= it.amt) {
      alreadyOffset = round2(alreadyOffset - it.amt);
    } else {
      const rem = round2(it.amt - alreadyOffset);
      alreadyOffset = 0;
      if (rem > 0) remain.push({ ...it, amt: rem });
    }
  });
  return remain;
}

function resolveSettleOffsetOrders(s) {
  if (!s || !(s.offset > 0)) return [];
  if (s.offset_orders && s.offset_orders.length) return s.offset_orders;
  const uName = s.unit_name || s.partner_name;
  const items = [];
  PARTNERS.filter(p => p.unit === uName).forEach(p => {
    partnerLines(p);
    p.orders.forEach(o => {
      if ((o._refundShort || 0) > 0) {
        const lastRefund = (o.refunds && o.refunds.length) ? o.refunds[o.refunds.length - 1].date : '';
        items.push({
          order_id: o.id || o.order_id,
          partner_name: p.name,
          product: o.product || '-',
          refund_date: lastRefund || o.refund_date || '-',
          amt: round2(o._refundShort)
        });
      }
    });
  });
  let rem = s.offset;
  const res = [];
  items.forEach(it => {
    if (rem <= 0) return;
    const take = Math.min(rem, it.amt);
    if (take > 0) {
      res.push({ ...it, amt: round2(take) });
      rem = round2(rem - take);
    }
  });
  return res;
}

function unitUnrecovered(unitName) {
  const ps = PARTNERS.filter(p => p.unit === unitName);
  let short = 0;
  ps.forEach(p => {
    partnerLines(p);
    p.orders.forEach(o => { short += (o._refundShort || 0); });
  });
  return Math.max(0, round2(short - (UNIT_OFFSETS[unitName] || 0)));
}

function unitPendingSummary() {
  return UNIT_LIST.map(u => {
    const ps = PARTNERS.filter(p => p.unit === u.name);
    let lines = [];
    ps.forEach(p => {
      partnerLines(p).forEach(l => {
        if (l.kind !== 'ORG' && l.state === 'UNLOCKED') {
          lines.push(l);
        }
      });
    });
    lines.sort((a, b) => a.order_id.localeCompare(b.order_id) || a.k - b.k);
    const withdrawable = round2(lines.reduce((a, l) => a + l.remaining, 0));
    const unrecovered = unitUnrecovered(u.name);
    const netPayable = Math.max(0, round2(withdrawable - unrecovered));
    const earliest = lines.length ? lines.map(l => l.unlock).sort()[0] : '-';
    const activeSalesCount = ps.filter(p => p.status === 'NORMAL').length;
    return {
      unit: u,
      salesCount: ps.length,
      activeSalesCount,
      withdrawable,
      unrecovered,
      netPayable,
      earliest,
      lines
    };
  }).filter(item => item.withdrawable > 0 || item.unrecovered > 0);
}

function unitCommissionStats(unitName) {
  const ps = PARTNERS.filter(p => p.unit === unitName);
  let userSettleable = 0, userFrozen = 0, userSettled = 0, orgRemain = 0, orgSettled = 0;
  ps.forEach(p => {
    partnerLines(p).forEach(l => {
      if (l.kind === 'ORG') {
        orgSettled += l.settled || 0;
        orgRemain += l.remaining || 0;
      } else {
        userSettled += l.settled || 0;
        if (l.state === 'UNLOCKED') userSettleable += l.remaining || 0;
        else if (l.state === 'FROZEN') userFrozen += l.remaining || 0;
      }
    });
  });
  return {
    userSettleable: round2(userSettleable),
    userSettled: round2(userSettled),
    orgRemain: round2(orgRemain),
    orgSettled: round2(orgSettled),
    totalSettleable: round2(userSettleable + orgRemain),
    frozen: round2(userFrozen),
    settled: round2(userSettled + orgSettled),
    unrecovered: unitUnrecovered(unitName)
  };
}

function openUnitSettleSheet(unitId, readOnly) {
  const u = unitOf(unitId); if (!u) return;
  const ps = PARTNERS.filter(p => p.unit === u.name);
  let lines = [];
  ps.forEach(p => {
    partnerLines(p).forEach(l => {
      if (l.kind !== 'ORG' && l.state === 'UNLOCKED') {
        lines.push(l);
      }
    });
  });
  lines.sort((a, b) => a.order_id.localeCompare(b.order_id) || a.k - b.k);
  const unrecovered = unitUnrecovered(u.name);
  const offsetSources = unrecovered > 0 ? unitOffsetSourceOrders(u.name) : [];
  if (!lines.length && unrecovered <= 0) { toast('该单位暂无已解冻可结算个人订单'); return; }
  SHEET = { unitId: u.id, unitName: u.name, adminAccount: u.admin_account, lines, unrecovered, checked: new Set(lines.map(l => l.key)), readOnly: !!readOnly, page: 1 };
  const autoVoucher = 'BCM' + REF_DATE.replace(/-/g, '') + Math.floor(1000 + Math.random() * 8999);
  const gross = round2(lines.reduce((a, l) => a + l.remaining, 0));
  const offset = Math.min(gross, unrecovered);
  const netPay = round2(gross - offset);
  const carryOver = round2(unrecovered - offset);
  document.getElementById('drawer-root').innerHTML = `
    <div class="drawer-mask show" id="drawer-settle" onclick="if(event.target===this)closeDrawer('drawer-settle')">
      <div class="drawer-panel" style="width:1060px; max-width:96vw;">
        <div class="drawer-header">
          <div style="display:flex; align-items:center; gap:8px;">
            <h3 style="font-size:15px; font-weight:600;">${readOnly ? '单位对账明细' : '单位月度结算核对单'} · ${esc(u.name)}</h3>
            <span class="badge badge-blue">首单 ${u.first_rate}% / 续单 ${u.renew_rate}%</span>
            ${unrecovered > 0 ? `<span class="badge badge-danger">待追回 ¥${fmtC(unrecovered)}</span>` : ''}
          </div>
          <button class="btn-ghost" style="padding:4px;" onclick="closeDrawer('drawer-settle')">✕</button>
        </div>
        <div class="drawer-body">
          <div style="font-size:12.5px; color:var(--muted-foreground); margin-bottom:12px;">
            结算主体：<strong>${esc(u.name)}</strong> · 单位负责人账号：<span class="num">${esc(u.admin_account)}</span> · 含旗下所有销售（含已离职销售的历史订单）已解冻佣金
          </div>
          ${unrecovered > 0 ? renderOffsetTraceCardHtml({
            title: `待追回扣款提示（本次抵扣 <span id="sheet-offset-banner">¥${fmtC(offset)}</span>${offsetSources.length ? ` · 关联退单 ${offsetSources.length} 笔` : ''}）`,
            rightText: `待追回 ¥${fmtC(unrecovered)}`,
            descHtml: carryOver > 0 ? `可结不足部分（¥${fmtC(carryOver)}）自动结转下期继续抵扣` : '',
            orders: offsetSources,
            closeDrawerId: 'drawer-settle',
            marginBottom: '12px'
          }) : ''}
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px; font-size:12.5px;">
            <span>当前已解冻待立理打款个人订单（共 ${lines.length} 条）</span>
            <span style="flex:1;"></span>
            ${readOnly ? '' : `<button class="btn btn-outline btn-sm" onclick="sheetSelectAll(true)">全选</button><button class="btn btn-outline btn-sm" onclick="sheetSelectAll(false)">清空</button>`}
          </div>
          <div id="sheet-table-wrap">${sheetTableHtml()}</div>
          ${readOnly ? `
            <div style="margin-top:14px; background:#FAFAFA; border:1px solid var(--border); border-radius:8px; padding:10px 14px; font-size:12.5px; color:var(--muted-foreground);">
              以上为本单位已过观察期可结算明细，统一由<strong>立理财务</strong>按月集中核对并打款至贵司对公账户。
            </div>
          ` : `
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:14px;">
              <div class="form-group"><label class="form-group-label">财务打款凭证流水单号 <span class="req">*</span></label><input class="form-input-full num" id="sheet-voucher" value="${autoVoucher}"></div>
              <div class="form-group"><label class="form-group-label">财务经办人</label><input class="form-input-full" id="sheet-op" value="财务王敏"></div>
            </div>
            <div class="form-group"><label class="form-group-label">打款备注说明</label><input class="form-input-full" id="sheet-rem" value="2026年11月度【${esc(u.name)}】推广服务费${offset > 0 ? '，已抵扣待追回 ¥' + fmtC(offset) : '，公对公转账付清'}"></div>
          `}
        </div>
        <div class="drawer-footer" style="justify-content:space-between;">
          <div style="font-size:13px;">
            ${unrecovered > 0
              ? `可结明细 <span id="sheet-gross" class="num" style="font-weight:600;">¥${fmtC(gross)}</span> − 本次追回抵扣 <span id="sheet-offset" class="num" style="color:var(--destructive); font-weight:600;">¥${fmtC(offset)}</span> = ${readOnly ? '预计实结' : '本次实结'} `
              : (readOnly ? '待立理结算合计 ' : '本次实结 ')}
            <strong id="sheet-total" class="num" style="font-size:20px; color:#15803D;">¥${fmtC(netPay)}</strong>
            <span id="sheet-count" style="color:var(--muted-foreground); font-size:12px;">（共 ${lines.length} 条明细）</span>
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-outline" onclick="closeDrawer('drawer-settle')">${readOnly ? '关闭' : '取消'}</button>
            ${readOnly ? '' : '<button class="btn btn-primary" onclick="confirmUnitSettleSheet()">确认结算并同步单位端</button>'}
          </div>
        </div>
      </div>
    </div>`;
}

function sheetTableHtml() {
  if (!SHEET) return '';
  const { lines, readOnly } = SHEET;
  const pageSize = 10;
  const totalCount = lines.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const curPage = Math.min(Math.max(1, Number(SHEET.page) || 1), totalPages);
  SHEET.page = curPage;
  const pageLines = lines.slice((curPage - 1) * pageSize, curPage * pageSize);
  const pagerHtml = totalPages > 1 ? `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; font-size:12.5px; color:var(--muted-foreground);">
      <span>第 <strong style="color:var(--foreground);">${curPage}</strong> / ${totalPages} 页（共 ${totalCount} 条，每页 ${pageSize} 条）</span>
      <div style="display:flex; gap:8px;">
        <button type="button" class="btn btn-outline btn-sm" ${curPage <= 1 ? 'disabled' : `onclick="gotoSheetPage(${curPage - 1})"`}>上一页</button>
        <button type="button" class="btn btn-outline btn-sm" ${curPage >= totalPages ? 'disabled' : `onclick="gotoSheetPage(${curPage + 1})"`}>下一页</button>
      </div>
    </div>` : '';
  return `<div class="table-container"><table class="official-table">
    <thead><tr>${readOnly ? '' : '<th style="width:36px;"></th>'}<th>商品名称</th><th>归属销售</th><th>订单号</th><th>客户</th><th>期次 / 服务期间</th><th>解冻日</th><th style="text-align:right;">本次可结算</th></tr></thead>
    <tbody>${pageLines.length ? pageLines.map(l => `
      <tr>
        ${readOnly ? '' : `<td><input type="checkbox" class="sheet-chk" data-key="${l.key}" ${SHEET.checked.has(l.key) ? 'checked' : ''} onchange="toggleSheetLine(this)"></td>`}
        <td>${kindBadge(l.kind)} ${esc(l.source)}</td>
        <td><strong>${esc(l.partner_name)}</strong>${l.partner_status === 'RESIGNED' ? ' <span class="badge badge-neutral" style="font-size:10px;">已离职</span>' : ''}</td>
        <td><span class="code-badge">${l.order_id}</span></td>
        <td class="num">${esc(displayCustomerPhone(l.customer)) || '-'}</td>
        <td>${l.n > 1 ? '第 ' + l.k + '/' + l.n + ' 期' : '一次性'}<div style="font-size:11.5px; color:var(--muted-foreground);">${l.period}</div></td>
        <td>${l.unlock}</td>
        <td class="num" style="text-align:right;"><strong>¥${fmtC(l.remaining)}</strong></td>
      </tr>`).join('') : '<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--muted-foreground);">暂无待结算个人订单明细</td></tr>'}</tbody>
  </table></div>${pagerHtml}`;
}

function gotoSheetPage(p) {
  if (!SHEET) return;
  SHEET.page = p;
  const wrap = document.getElementById('sheet-table-wrap');
  if (wrap) wrap.innerHTML = sheetTableHtml();
}

function updateSheetTotal() {
  const sel = SHEET.lines.filter(l => SHEET.checked.has(l.key));
  const gross = round2(sel.reduce((a, l) => a + l.remaining, 0));
  const offset = Math.min(gross, SHEET.unrecovered || 0);
  const netPay = round2(gross - offset);
  const grossEl = document.getElementById('sheet-gross');
  const offsetEl = document.getElementById('sheet-offset');
  const bannerEl = document.getElementById('sheet-offset-banner');
  if (grossEl) grossEl.textContent = '¥' + fmtC(gross);
  if (offsetEl) offsetEl.textContent = '¥' + fmtC(offset);
  if (bannerEl) bannerEl.textContent = '¥' + fmtC(offset);
  document.getElementById('sheet-total').textContent = '¥' + fmtC(netPay);
  document.getElementById('sheet-count').textContent = `（已选 ${sel.length}/${SHEET.lines.length} 条明细）`;
}
function toggleSheetLine(el) {
  if (el.checked) SHEET.checked.add(el.dataset.key); else SHEET.checked.delete(el.dataset.key);
  updateSheetTotal();
}
function sheetSelectAll(on) {
  if (!SHEET) return;
  SHEET.lines.forEach(l => {
    if (on) SHEET.checked.add(l.key); else SHEET.checked.delete(l.key);
  });
  const wrap = document.getElementById('sheet-table-wrap');
  if (wrap) wrap.innerHTML = sheetTableHtml();
  updateSheetTotal();
}

let SETTLE_PENDING = null;
let ORG_SETTLE_PENDING = null;

function confirmUnitSettleSheet() {
  const sel = SHEET.lines.filter(l => SHEET.checked.has(l.key));
  if (!sel.length) { toast('请至少勾选一条结算明细'); return; }
  const voucher = document.getElementById('sheet-voucher').value.trim();
  if (!voucher) { toast('请填写财务打款凭证流水号'); return; }
  const op = document.getElementById('sheet-op').value.trim() || '财务王敏';
  const rem = document.getElementById('sheet-rem').value.trim();
  const gross = round2(sel.reduce((a, l) => a + l.remaining, 0));
  const offset = Math.min(gross, SHEET.unrecovered || 0);
  const total = round2(gross - offset);
  const remainUnrecovered = round2((SHEET.unrecovered || 0) - offset);
  SETTLE_PENDING = { unitId: SHEET.unitId, unitName: SHEET.unitName, adminAccount: SHEET.adminAccount, sel, voucher, op, rem, gross, offset, total, remainUnrecovered };
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-mask show" id="modal-settle-confirm">
      <div class="modal-dialog" style="width:440px;">
        <div class="modal-dialog-header"><h3>确认结算给单位 · ${esc(SHEET.unitName)}</h3><button class="btn-ghost" style="padding:4px;" onclick="closeModal('modal-settle-confirm')">✕</button></div>
        <div class="modal-dialog-body">
          <div style="display:grid; gap:10px; font-size:13px;">
            <div style="display:flex; justify-content:space-between;"><span style="color:var(--muted-foreground);">结算单位主体</span><strong>${esc(SHEET.unitName)}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span style="color:var(--muted-foreground);">已选结算明细</span><span>${sel.length} 条（合计 ¥${fmtC(gross)}）</span></div>
            ${offset > 0 ? `<div style="display:flex; justify-content:space-between;"><span style="color:var(--destructive);">本次抵扣待追回</span><strong class="num" style="color:var(--destructive);">-¥${fmtC(offset)}</strong></div>` : ''}
            ${remainUnrecovered > 0 ? `<div style="display:flex; justify-content:space-between;"><span style="color:var(--muted-foreground);">结转下期继续抵扣</span><span class="num" style="color:var(--destructive);">¥${fmtC(remainUnrecovered)}</span></div>` : ''}
            <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border); padding-top:10px;"><span style="color:var(--muted-foreground);">本次实结打款金额</span><strong class="num" style="font-size:18px; color:#15803D;">¥${fmtC(total)}</strong></div>
          </div>
          <div style="margin-top:12px; font-size:12px; color:var(--muted-foreground);">确认后将标记为已结算，并实时同步至【${esc(SHEET.unitName)}】单位对账单，销售端不展示该打款与追回信息。</div>
        </div>
        <div class="modal-dialog-footer"><button class="btn btn-outline" onclick="closeModal('modal-settle-confirm')">取消</button><button class="btn btn-primary" onclick="executeUnitSettleSheet()">确认结算并同步</button></div>
      </div>
    </div>`;
}

function executeUnitSettleSheet() {
  const d = SETTLE_PENDING; if (!d) return;
  closeModal('modal-settle-confirm');
  SETTLE_PENDING = null;
  const { unitId, unitName, adminAccount, sel, voucher, op, rem, gross, offset, total } = d;
  const bNo = 'SETTLE-' + REF_DATE.slice(0, 7).replace('-', '') + '-' + Math.floor(100 + Math.random() * 899);
  const now = nowTime();
  sel.forEach(l => {
    LINE_SETTLED[l.key] = round2((LINE_SETTLED[l.key] || 0) + l.remaining);
    LINE_SETTLE_ID[l.key] = bNo;
  });
  const offsetOrders = [];
  if (offset > 0) {
    let remOffset = offset;
    unitOffsetSourceOrders(unitName).forEach(oo => {
      if (remOffset <= 0) return;
      const take = Math.min(remOffset, oo.amt);
      if (take > 0) {
        offsetOrders.push({ order_id: oo.order_id, partner_name: oo.partner_name, product: oo.product, refund_date: oo.refund_date, amt: round2(take) });
        remOffset = round2(remOffset - take);
      }
    });
    UNIT_OFFSETS[unitName] = round2((UNIT_OFFSETS[unitName] || 0) + offset);
  }
  const rec = {
    settle_id: bNo,
    unit_id: unitId,
    unit_name: unitName,
    admin_account: adminAccount,
    partner_id: unitId,
    partner_name: unitName,
    partner_phone: '',
    gross_points: gross,
    offset,
    offset_orders: offsetOrders,
    points: total,
    voucher,
    operator: op,
    settle_time: now,
    remark: rem,
    source: 'USER',
    lines: sel.map(l => ({ key: l.key, order_id: l.order_id, partner_id: l.partner_id, partner_name: l.partner_name, k: l.k, n: l.n, kind: l.kind, source: l.source, amt: l.remaining, unlock: l.unlock }))
  };
  SETTLEMENT_HISTORY.unshift(rec);
  const involvedIds = [...new Set(sel.map(l => l.partner_id))];
  involvedIds.forEach(pid => {
    const p = PARTNERS.find(x => x.id === pid);
    if (!p) return;
    const pSum = round2(sel.filter(l => l.partner_id === pid).reduce((a, l) => a + l.remaining, 0));
    p.settlements.unshift({ batch_no: bNo, points: pSum, voucher, operator: op, time: now, remark: rem });
    p.logs.unshift({ time: now, operator: op, action: '单位月度结算核销', before: '可结算', after: `随【${unitName}】核销 ¥${fmtC(pSum)}`, reason: `结算单 ${bNo}，凭证 ${voucher}` });
  });
  recalcAll();
  saveAdminStore();
  closeDrawer('drawer-settle');
  toast(`单位结算成功：【${unitName}】实结 ¥${fmtC(total)}${offset > 0 ? '（已抵扣待追回 ¥' + fmtC(offset) + '）' : ''}`);
  renderSettlementsView(document.getElementById('main-view-container'));
}

function openOrgOrderDetail(orderId) {
  const req = ORG_REQUESTS.find(x => x.order_id === orderId);
  if (req) { openOrgReviewDrawer(req.id); return; }
  toast('该机构订单为历史数据，请在合伙人详情中查看');
}

function exportSettleDetailCsv(settleId) {
  const s = SETTLEMENT_HISTORY.find(x => x.settle_id === settleId);
  if (!s) return;
  const csvCell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const rows = [];
  if (s.source === 'ORG') {
    rows.push(['结算单号', '结算单位', '打款凭证', '核销时间', '机构订单号', '机构名称', '发起销售', '本次到账回款(元)', '核定比例', '本次结算金额(元)']);
    rows.push([
      s.settle_id,
      s.unit_name || s.partner_name || '-',
      s.voucher || '-',
      s.settle_time || '-',
      s.org_order_id || '-',
      s.org_name || '-',
      s.partner_name || '-',
      fmtC(s.received || 0),
      s.rate != null ? s.rate + '%' : '-',
      fmtC(s.points || 0)
    ]);
  } else {
    const ls = s.lines || [];
    rows.push(['结算单号', '结算单位', '打款凭证', '核销时间', '来源订单', '商品名称', '归属销售', '期次', '解冻日', '结算金额(元)']);
    ls.forEach(l => {
      rows.push([
        s.settle_id,
        s.unit_name || s.partner_name || '-',
        s.voucher || '-',
        s.settle_time || '-',
        l.order_id || '-',
        l.source || '-',
        l.partner_name || '-',
        l.n > 1 ? `第 ${l.k}/${l.n} 期` : '一次性',
        l.unlock || '-',
        fmtC(l.amt || 0)
      ]);
    });
    rows.push(['', '', '', '', '', '', '', '', '明细合计', fmtC(s.gross_points != null ? s.gross_points : (s.points || 0))]);
    if (s.offset > 0) {
      resolveSettleOffsetOrders(s).forEach(oo => {
        rows.push(['追回抵扣', s.unit_name || s.partner_name || '-', s.voucher || '-', s.settle_time || '-', oo.order_id || '-', oo.product || '-', oo.partner_name || '-', '退款追回', oo.refund_date || '-', '-' + fmtC(oo.amt)]);
      });
      rows.push(['', '', '', '', '', '', '', '', '本次抵扣待追回', '-' + fmtC(s.offset)]);
    }
    rows.push(['', '', '', '', '', '', '', '', '实际打款合计', fmtC(s.points || 0)]);
  }
  const csv = '\uFEFF' + rows.map(r => r.map(csvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `结算明细_${s.settle_id}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`已导出结算明细：结算明细_${s.settle_id}.csv`);
}

function openSettleDetail(settleId, pageNo) {
  const s = SETTLEMENT_HISTORY.find(x => x.settle_id === settleId); if (!s) return;
  const ls = s.lines || [];
  const isOrg = s.source === 'ORG';
  const pageSize = 10;
  const totalCount = ls.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const curPage = Math.min(Math.max(1, Number(pageNo) || 1), totalPages);
  const pageLines = ls.slice((curPage - 1) * pageSize, curPage * pageSize);
  const grossAmt = s.gross_points != null ? s.gross_points : round2((s.points || 0) + (s.offset || 0));
  const offsetOrders = resolveSettleOffsetOrders(s);

  const topSummary = isOrg ? '' : `
    <div style="padding:12px 24px; background:#FAFAFA; border-bottom:1px solid var(--border); display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap; flex-shrink:0;">
      <div style="display:flex; align-items:center; gap:20px; flex-wrap:wrap;">
        <div>
          <div style="font-size:11px; color:var(--muted-foreground);">${s.offset > 0 ? '原应结明细合计' : '应结明细合计'}</div>
          <div class="num" style="font-size:15px; font-weight:600;">¥${fmtC(grossAmt)}</div>
        </div>
        ${s.offset > 0 ? `
          <div style="color:var(--muted-foreground); font-size:14px;">−</div>
          <div>
            <div style="font-size:11px; color:var(--destructive);">本次抵扣待追回</div>
            <div class="num" style="font-size:15px; font-weight:600; color:var(--destructive);">-¥${fmtC(s.offset)}</div>
          </div>
          <div style="color:var(--muted-foreground); font-size:14px;">=</div>
        ` : ''}
        <div>
          <div style="font-size:11px; color:var(--muted-foreground);">${s.offset > 0 ? '实际打款合计' : '打款合计'}</div>
          <div class="num" style="font-size:16px; font-weight:700; color:#15803D;">¥${fmtC(s.points)}</div>
        </div>
      </div>
      <div style="font-size:12px; color:var(--muted-foreground);">共 <strong class="num" style="color:var(--foreground);">${totalCount}</strong> 条订单明细</div>
    </div>`;

  const offsetTraceBlock = (!isOrg && s.offset > 0) ? renderOffsetTraceCardHtml({
    title: `追回抵扣关联订单${offsetOrders.length ? `（${offsetOrders.length} 笔）` : ''}`,
    rightText: `抵扣 -¥${fmtC(s.offset)}`,
    descHtml: offsetOrders.length ? '' : '历史已结退单产生的待追回余额抵扣',
    orders: offsetOrders,
    closeDrawerId: 'drawer-sd',
    marginBottom: '14px'
  }) : '';

  const pagerHtml = (!isOrg && totalPages > 1) ? `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; font-size:12.5px; color:var(--muted-foreground);">
      <span>第 <strong style="color:var(--foreground);">${curPage}</strong> / ${totalPages} 页（共 ${totalCount} 条，每页 ${pageSize} 条）</span>
      <div style="display:flex; gap:8px;">
        <button type="button" class="btn btn-outline btn-sm" ${curPage <= 1 ? 'disabled' : `onclick="openSettleDetail('${esc(s.settle_id)}', ${curPage - 1})"`}>上一页</button>
        <button type="button" class="btn btn-outline btn-sm" ${curPage >= totalPages ? 'disabled' : `onclick="openSettleDetail('${esc(s.settle_id)}', ${curPage + 1})"`}>下一页</button>
      </div>
    </div>` : '';

  const detailTable = isOrg
    ? `<div class="table-container"><table class="official-table">
        <thead><tr><th>机构订单</th><th>归属单位 / 销售</th><th>本次到账回款</th><th>核定比例</th><th style="text-align:right;">本次结算金额</th></tr></thead>
        <tbody><tr>
          <td><span class="badge badge-blue">机构订单</span> <span class="code-badge">${s.org_order_id || '-'}</span><div style="font-size:11.5px; color:var(--muted-foreground); margin-top:3px;">${esc(s.org_name || '-')}</div></td>
          <td><strong>${esc(s.unit_name || '-')}</strong><div style="font-size:11.5px; color:var(--muted-foreground);">销售：${esc(s.partner_name || '-')}</div></td>
          <td class="num">¥${fmtC(s.received || 0)}</td>
          <td class="num">${s.rate != null ? s.rate + '%' : '-'}</td>
          <td class="num" style="text-align:right; font-weight:700;">¥${fmtC(s.points || 0)}</td>
        </tr></tbody>
      </table></div>`
    : `${offsetTraceBlock}<div class="table-container"><table class="official-table">
        <thead><tr><th>来源订单</th><th>归属销售</th><th>期次</th><th>解冻日</th><th style="text-align:right;">结算金额</th></tr></thead>
        <tbody>${pageLines.map(l => `<tr><td>${kindBadge(l.kind)} <span class="code-badge">${l.order_id}</span><div style="font-size:11.5px; color:var(--muted-foreground);">${esc(l.source)}</div></td><td>${esc(l.partner_name || '-')}</td><td>${l.n > 1 ? '第 ' + l.k + '/' + l.n + ' 期' : '一次性'}</td><td>${l.unlock}</td><td class="num" style="text-align:right;">¥${fmtC(l.amt)}</td></tr>`).join('')}</tbody>
      </table></div>${pagerHtml}`;
  document.getElementById('drawer-root').innerHTML = `
    <div class="drawer-mask show" id="drawer-sd" onclick="if(event.target===this)closeDrawer('drawer-sd')">
      <div class="drawer-panel" style="width:720px; max-width:96vw;">
        <div class="drawer-header">
          <div><h3 style="font-size:15px; font-weight:600;">结算明细 · ${s.settle_id}</h3>
            <div style="font-size:12px; color:var(--muted-foreground); margin-top:2px;">结算单位：${esc(s.unit_name || s.partner_name)} · ${s.settle_time} · 凭证 ${s.voucher}</div></div>
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="exportSettleDetailCsv('${esc(s.settle_id)}')">下载明细</button>
            <button class="btn-ghost" style="padding:4px;" onclick="closeDrawer('drawer-sd')">✕</button>
          </div>
        </div>
        ${topSummary}
        <div class="drawer-body">
          ${detailTable}
        </div>
      </div>
    </div>`;
}

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

// ==========================================
// 机构订单审核（销售发起 → 立理运营判定首单/续单并核定比例 → 财务按回款结算给单位）
// ==========================================
const ORG_STATE_LABEL = { PENDING: '待审核', REJECTED: '已驳回', PENDING_SETTLE: '待结算', SETTLED: '已结算' };
const ORG_STATE_BADGE = { PENDING: 'badge-warning', REJECTED: 'badge-danger', PENDING_SETTLE: 'badge-blue', SETTLED: 'badge-success' };

function allOrgOrders() {
  const r = [];
  PARTNERS.forEach(p => p.orders.forEach(o => { if (o.kind === 'ORG') r.push({ p, o, lines: orderLines(o, p) }); }));
  return r.sort((a, b) => (b.o.start || '').localeCompare(a.o.start || ''));
}
function orgReqOrder(r) {
  const p = PARTNERS.find(x => x.id === r.partner_id);
  if (!p) return null;
  const o = p.orders.find(x => x.id === r.order_id);
  return o ? { p, o, lines: orderLines(o, p) } : null;
}
function orgReqState(r) {
  if (r.status === 'PENDING') return 'PENDING';
  if (r.status === 'REJECTED') return 'REJECTED';
  const x = orgReqOrder(r);
  if (!x) return 'PENDING_SETTLE';
  return orgRemainOf(x.o) === 0 ? 'SETTLED' : 'PENDING_SETTLE';
}
function orgSettledOf(o) {
  const pool = round2(o.points || 0);
  return Math.min(round2(Math.max(o.settled_amount || 0, LINE_SETTLED[o.id + '#1'] || 0)), pool);
}
function orgRemainOf(o) { return Math.max(0, round2((o.points || 0) - orgSettledOf(o))); }
function orgReceivedOf(o) { return round2(o.received_amount || 0); }
function orgReqRate(r) {
  if (r.rate != null) return r.rate;
  const x = orgReqOrder(r);
  return x ? x.o.rate : null;
}
function orgDocCount(r) { return r.imgs || 0; }

// 待审核申请的首单/续单建议：按该机构是否已有通过的机构订单推断
function suggestOrgOrderType(r) {
  const list = allOrgOrders().filter(x => (x.o.org_name || '') === r.org && x.o.id !== r.order_id);
  return { type: list.length ? 'RENEW' : 'FIRST', count: list.length };
}

function pickOrgOrderType(reqId, orderType) {
  const r = ORG_REQUESTS.find(x => x.id === reqId); if (!r) return;
  const p = PARTNERS.find(x => x.id === r.partner_id);
  const rt = p ? partnerRates(p) : { first: GLOBAL_CONFIG.default_first_rate, renew: GLOBAL_CONFIG.default_renew_rate };
  const fCard = document.getElementById('org-type-first');
  const rCard = document.getElementById('org-type-renew');
  if (fCard && rCard) {
    fCard.classList.toggle('selected', orderType === 'FIRST');
    rCard.classList.toggle('selected', orderType === 'RENEW');
    fCard.querySelector('input').checked = orderType === 'FIRST';
    rCard.querySelector('input').checked = orderType === 'RENEW';
  }
  const rateInput = document.getElementById('org-review-rate');
  if (rateInput) {
    rateInput.value = orderType === 'RENEW' ? rt.renew : rt.first;
  }
  refreshOrgReviewPool(reqId);
}

function openOrgReviewDrawer(reqId) {
  const r = ORG_REQUESTS.find(x => x.id === reqId); if (!r) return;
  const p = PARTNERS.find(x => x.id === r.partner_id);
  const uName = (p && p.unit) || r.unit || '—';
  const rt = p ? partnerRates(p) : { first: GLOBAL_CONFIG.default_first_rate, renew: GLOBAL_CONFIG.default_renew_rate };
  const st = orgReqState(r);
  const editable = st === 'PENDING';
  const suggest = suggestOrgOrderType(r);
  const curType = editable ? suggest.type : (r.order_type || 'FIRST');
  const rate = orgReqRate(r);
  const linkedOrder = orgReqOrder(r);
  const initRate = rate != null ? rate : (curType === 'RENEW' ? rt.renew : rt.first);
  const pool = round2(r.amount * initRate / 100);
  const settled = linkedOrder ? orgSettledOf(linkedOrder.o) : 0;
  const remain = Math.max(0, round2((linkedOrder ? linkedOrder.o.points : pool) - settled));
  const kv = (k, v) => `<div style="display:flex; justify-content:space-between; gap:14px; padding:9px 0; border-bottom:1px dashed var(--border); font-size:13px;"><span style="flex:none; color:var(--muted-foreground);">${k}</span><span style="text-align:right; font-weight:500;">${v}</span></div>`;
  const docs = Array.from({ length: r.imgs || 0 }, (_, i) => `
    <button type="button" class="org-doc-card" title="点击预览" onclick="previewOrgDoc('${r.id}', ${i})">
      <span class="org-doc-paper"><i></i><i></i><i></i><i></i><i style="width:58%"></i><span class="org-doc-stamp"></span></span>
      <span class="org-doc-zoom">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
      </span>
    </button>`).join('');

  document.getElementById('drawer-root').innerHTML = `
    <div class="drawer-mask show" id="drawer-org-review" onclick="if(event.target===this)closeDrawer('drawer-org-review')">
      <div class="drawer-panel" style="width:720px;">
        <div class="drawer-header">
          <div>
            <h3 style="font-size:15px; font-weight:600;">${editable ? '机构订单审核' : '机构订单详情'}</h3>
            <div style="font-size:11.5px; color:var(--muted-foreground); margin-top:3px;">申请单 ${r.id}</div>
          </div>
          <button class="btn-ghost" style="padding:4px;" onclick="closeDrawer('drawer-org-review')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="drawer-body">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:16px; padding:14px 16px; border:1px solid var(--border); border-radius:var(--radius-lg); background:#FAFAFA; margin-bottom:18px;">
            <div>
              <div style="font-size:11.5px; color:var(--muted-foreground);">当前状态</div>
              <div style="display:flex; align-items:center; gap:8px; margin-top:5px;">
                <span class="badge ${ORG_STATE_BADGE[st]}">${ORG_STATE_LABEL[st]}</span>
                <span style="font-size:12px; color:var(--muted-foreground);">由销售于 ${r.created_at} 发起</span>
              </div>
            </div>
            <div style="text-align:right; font-size:12px; color:var(--muted-foreground); line-height:1.7;">
              ${r.reviewed_at ? `审核人 ${r.reviewer}<br>审核于 ${r.reviewed_at}` : '等待立理运营审核'}
            </div>
          </div>

          ${st === 'REJECTED' ? `<div style="background:#FEF2F2; border:1px solid #FECACA; color:#B91C1C; border-radius:var(--radius-md); padding:10px 14px; font-size:12.5px; margin-bottom:18px;">驳回原因：${esc(r.reject_reason)}</div>` : ''}

          <div style="font-size:13px; font-weight:600; margin-bottom:4px;">申请信息</div>
          <div style="margin-bottom:20px;">
            ${kv('归属单位（结算主体）', `<strong>${esc(uName)}</strong> <span style="color:var(--muted-foreground); font-weight:400;">（单位默认 首单 ${rt.first}% / 续单 ${rt.renew}%）</span>`)}
            ${kv('发起销售', `${esc(r.partner_name)}`) }
            ${kv('机构名称', esc(r.org))}
            ${kv('合同编号', `<span class="code-badge">${esc(r.contract_no)}</span>`)}
            ${kv('合同金额', `<span class="num">¥${formatNum(r.amount)}</span>`)}
            ${kv('服务周期', `${r.start} · ${r.months} 个月`)}
            ${r.remark ? kv('销售备注', esc(r.remark)) : ''}
          </div>

          <div style="font-size:13px; font-weight:600; margin-bottom:10px;">合同扫描件 <span style="font-size:11.5px; font-weight:400; color:var(--muted-foreground);">（${r.imgs || 0} 张）</span></div>
          <div class="org-doc-grid" style="margin-bottom:22px;">${docs || '<div style="font-size:12.5px; color:var(--muted-foreground);">未上传合同扫描件</div>'}</div>

          ${editable ? `
          <div style="border:1px solid var(--border); border-radius:var(--radius-lg); padding:16px; margin-bottom:18px;">
            <div style="font-size:13px; font-weight:600; margin-bottom:10px;">1. 判定订单性质（首单 / 续单）</div>
            <div style="font-size:12px; color:var(--muted-foreground); background:#FAFAFA; border:1px dashed var(--border); border-radius:var(--radius-md); padding:8px 10px; margin-bottom:10px;">
              系统建议：<strong style="color:var(--foreground);">${suggest.type === 'RENEW' ? '机构续单' : '机构首单'}</strong>
              ${suggest.count ? `（该机构已有 ${suggest.count} 笔通过的机构订单，可手动调整）` : '（该机构暂无通过的机构订单，可手动调整）'}
            </div>
            <div class="choice-cards-grid" style="margin-bottom:14px;">
              <div class="choice-card-item ${curType === 'FIRST' ? 'selected' : ''}" id="org-type-first" onclick="pickOrgOrderType('${r.id}', 'FIRST')">
                <input type="radio" name="org_otype" value="FIRST" ${curType === 'FIRST' ? 'checked' : ''}>
                <span class="choice-title">机构首单（首次签单）</span>
              </div>
              <div class="choice-card-item ${curType === 'RENEW' ? 'selected' : ''}" id="org-type-renew" onclick="pickOrgOrderType('${r.id}', 'RENEW')">
                <input type="radio" name="org_otype" value="RENEW" ${curType === 'RENEW' ? 'checked' : ''}>
                <span class="choice-title">机构续单（续约签单）</span>
              </div>
            </div>
            <div style="font-size:13px; font-weight:600; margin-bottom:10px;">2. 核定分成比例（默认复用单位对应比例，支持微调）</div>
            <div style="display:flex; align-items:center; height:36px; border:1px solid var(--input); border-radius:var(--radius-md); background:#fff; padding:0 12px; gap:8px; max-width:200px;">
              <span style="flex:none; font-size:12px; color:var(--muted-foreground);">比例</span>
              <input class="num" type="number" step="1" min="0" max="100" id="org-review-rate" value="${initRate}" style="flex:1; min-width:0; height:100%; border:none; outline:none; background:transparent; font-family:inherit; font-size:13px; text-align:right;" oninput="refreshOrgReviewPool('${r.id}')">
              <span style="flex:none; font-size:12px; color:var(--muted-foreground);">%</span>
            </div>
            <div class="form-hint-note">切换「首单 / 续单」将自动带出单位对应比例，审核通过后锁定。</div>
            <div style="margin-top:14px; display:grid; grid-template-columns:repeat(2, 1fr); gap:10px;">
              <div class="content-card" style="margin:0; padding:10px 12px;"><div style="font-size:11.5px; color:var(--muted-foreground);">合同金额</div><strong class="num">¥${formatNum(r.amount)}</strong></div>
              <div class="content-card" style="margin:0; padding:10px 12px;"><div style="font-size:11.5px; color:var(--muted-foreground);">总佣金</div><strong class="num" id="org-review-pool">¥${fmtC(pool)}</strong></div>
            </div>
          </div>` : `
          <div style="font-size:13px; font-weight:600; margin-bottom:4px;">审核结果</div>
          <div style="margin-bottom:20px;">
            ${kv('订单性质', rate == null ? '<span class="badge badge-neutral">未判定</span>' : (curType === 'RENEW' ? '<span class="badge badge-neutral">机构续单</span>' : '<span class="badge badge-blue">机构首单</span>'))}
            ${kv('核定比例', rate != null ? rate + '%' : '-')}
            ${kv('总佣金（合同金额 × 比例）', `<span class="num">¥${fmtC(rate != null ? round2(r.amount * rate / 100) : 0)}</span>`)}
            ${kv('已结算佣金 / 总佣金', `<span class="num">¥${fmtC(settled)} / ¥${fmtC(linkedOrder ? linkedOrder.o.points : 0)}</span>`)}
            ${kv('待结算佣金', `<span class="num" style="color:#A16207;">¥${fmtC(remain)}</span>`)}
            ${kv('审核人', r.reviewer || '-')}
          </div>
          <div style="font-size:13px; font-weight:600; margin-bottom:10px;">结算记录</div>
          ${(() => {
            const recs = linkedOrder ? SETTLEMENT_HISTORY.filter(s => s.org_order_id === linkedOrder.o.id) : [];
            if (!recs.length) return `<div style="font-size:12.5px; color:var(--muted-foreground); border:1px dashed var(--border); border-radius:var(--radius-md); padding:16px; text-align:center;">该订单尚未结算。财务确认回款后，在「结算管理 · 待结算机构订单」中按订单填写结算金额。</div>`;
            return `<div class="table-container"><table class="official-table">
              <thead><tr><th>结算单号</th><th>结算金额</th><th>打款凭证</th><th>经办人</th><th>结算时间</th></tr></thead>
              <tbody>${recs.map(s => `<tr>
                  <td><span class="code-badge">${s.settle_id}</span></td>
                  <td class="num" style="color:#15803D; font-weight:600;">¥${fmtC(s.points)}</td>
                  <td><span class="code-badge">${esc(s.voucher)}</span></td>
                  <td>${esc(s.operator)}</td>
                  <td class="num" style="font-size:12px; color:var(--muted-foreground);">${s.settle_time}</td>
                </tr>`).join('')}</tbody></table></div>`;
          })()}`}
        </div>
        <div class="drawer-footer">
          <button class="btn btn-outline" onclick="closeDrawer('drawer-org-review')">${editable ? '取消' : '关闭'}</button>
          ${editable ? `<button class="btn btn-destructive" onclick="openOrgRejectModal('${r.id}')">驳回</button>
          <button class="btn btn-primary" onclick="confirmOrgApprove('${r.id}')">通过并生成订单</button>` : ''}
        </div>
      </div>
    </div>`;
}

function refreshOrgReviewPool(reqId) {
  const r = ORG_REQUESTS.find(x => x.id === reqId); if (!r) return;
  const el = document.getElementById('org-review-pool'); if (!el) return;
  const rate = parseFloat(document.getElementById('org-review-rate').value);
  el.textContent = (isNaN(rate) || rate < 0 || rate > 100) ? '—' : '¥' + fmtC(round2(r.amount * rate / 100));
}

function openOrgRejectModal(reqId) {
  const r = ORG_REQUESTS.find(x => x.id === reqId); if (!r) return;
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-mask show" id="modal-org-reject" onclick="if(event.target===this)closeModal('modal-org-reject')">
      <div class="modal-dialog" style="max-width:460px;">
        <div class="modal-dialog-header">
          <h3>驳回机构订单</h3>
          <button class="btn-ghost" style="padding:4px;" onclick="closeModal('modal-org-reject')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-dialog-body">
          <div style="display:flex; gap:12px; padding:12px 14px; background:#FAFAFA; border:1px solid var(--border); border-radius:var(--radius-md); margin-bottom:16px;">
            <div style="font-size:12px; color:var(--muted-foreground); flex:none; padding-top:1px;">申请单</div>
            <div style="min-width:0;">
              <div style="font-size:13px; font-weight:600;">${esc(r.org)}</div>
              <div style="font-size:11.5px; color:var(--muted-foreground); margin-top:2px;">${r.id} · 合同 ${esc(r.contract_no)} · ¥${formatNum(r.amount)}</div>
            </div>
          </div>
          <label class="form-group-label">驳回原因<span class="req">*</span></label>
          <textarea class="form-textarea-full" id="org-reject-reason" placeholder="如：合同盖章页缺失，请补充后重新提交"></textarea>
        </div>
        <div class="modal-dialog-footer">
          <button class="btn btn-outline" onclick="closeModal('modal-org-reject')">取消</button>
          <button class="btn btn-destructive" onclick="confirmOrgReject('${r.id}')">确认驳回</button>
        </div>
      </div>
    </div>`;
  const ta = document.getElementById('org-reject-reason');
  if (ta) ta.focus();
}

function previewOrgDoc(reqId, idx) {
  const r = ORG_REQUESTS.find(x => x.id === reqId); if (!r) return;
  const name = '合同扫描件 ' + (idx + 1) + (orgDocCount(r) ? ' / ' + orgDocCount(r) : '');
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-mask show" id="modal-org-doc" onclick="if(event.target===this)closeModal('modal-org-doc')">
      <div class="modal-dialog" style="max-width:560px;">
        <div class="modal-dialog-header">
          <h3>${name}</h3>
          <button class="btn-ghost" style="padding:4px;" onclick="closeModal('modal-org-doc')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-dialog-body" style="background:#F4F4F5;">
          <div class="org-paper">
            <div class="org-paper-title">技术推广服务合同</div>
            <div class="org-paper-sub">合同编号 ${esc(r.contract_no)}</div>
            <div class="org-paper-line" style="width:88%"></div>
            <div class="org-paper-line" style="width:76%"></div>
            <div class="org-paper-line" style="width:92%"></div>
            <div class="org-paper-line" style="width:64%"></div>
            <div class="org-paper-line" style="width:84%"></div>
            <div class="org-paper-line" style="width:72%"></div>
            <div style="font-size:11.5px; color:var(--muted-foreground); margin-top:18px;">甲方：${esc(r.org)}</div>
            <div style="font-size:11.5px; color:var(--muted-foreground); margin-top:4px;">乙方：立理（杭州）智能科技有限公司</div>
            <div class="org-paper-stamp">合同专用章</div>
          </div>
        </div>
        <div class="modal-dialog-footer">
          <button class="btn btn-outline" onclick="closeModal('modal-org-doc')">关闭</button>
        </div>
      </div>
    </div>`;
}

function confirmOrgApprove(reqId) {
  const r = ORG_REQUESTS.find(x => x.id === reqId); if (!r) return;
  const p = PARTNERS.find(x => x.id === r.partner_id);
  if (!p) { toast('归属销售不存在，无法生成订单'); return; }
  const rate = parseFloat(document.getElementById('org-review-rate').value);
  if (isNaN(rate) || rate < 0 || rate > 100) { toast('请填写 0~100 之间的核定分成比例'); return; }
  const typeEl = document.querySelector('input[name="org_otype"]:checked');
  const orderType = typeEl ? typeEl.value : 'FIRST';
  const pool = round2(r.amount * rate / 100);
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-mask show" id="modal-org-approve-confirm" onclick="if(event.target===this)closeModal('modal-org-approve-confirm')">
      <div class="modal-dialog" style="width:460px;">
        <div class="modal-dialog-header">
          <h3>确认通过 · ${esc(r.org)}</h3>
          <button class="btn-ghost" style="padding:4px;" onclick="closeModal('modal-org-approve-confirm')">✕</button>
        </div>
        <div class="modal-dialog-body">
          <div style="display:grid; gap:10px; font-size:13px;">
            <div style="display:flex; justify-content:space-between;"><span style="color:var(--muted-foreground);">结算单位</span><strong>${esc(p.unit)}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span style="color:var(--muted-foreground);">发起销售</span><span>${esc(p.name)}（${esc(p.phone)}）</span></div>
            <div style="display:flex; justify-content:space-between;"><span style="color:var(--muted-foreground);">订单性质</span><span>${orderType === 'RENEW' ? '机构续单' : '机构首单'}</span></div>
            <div style="display:flex; justify-content:space-between;"><span style="color:var(--muted-foreground);">合同金额</span><span class="num">¥${formatNum(r.amount)}</span></div>
            <div style="display:flex; justify-content:space-between;"><span style="color:var(--muted-foreground);">核定分成比例</span><span class="num">${rate}%</span></div>
            <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border); padding-top:10px;"><span style="color:var(--muted-foreground);">给单位总佣金</span><strong class="num" style="font-size:18px; color:#15803D;">¥${fmtC(pool)}</strong></div>
          </div>
          <div style="margin-top:12px; font-size:12px; color:var(--muted-foreground);">确认后将生成正式机构订单并同步至单位端与销售端（销售端隐藏比例与佣金）。</div>
        </div>
        <div class="modal-dialog-footer">
          <button class="btn btn-outline" onclick="closeModal('modal-org-approve-confirm')">取消</button>
          <button class="btn btn-primary" onclick="executeOrgApprove('${r.id}', ${rate}, '${orderType}')">确认通过并生成订单</button>
        </div>
      </div>
    </div>`;
}

function executeOrgApprove(reqId, rate, orderType) {
  const r = ORG_REQUESTS.find(x => x.id === reqId); if (!r) return;
  const p = PARTNERS.find(x => x.id === r.partner_id);
  if (!p) { toast('归属销售不存在，无法生成订单'); return; }
  closeModal('modal-org-approve-confirm');
  const now = nowTime();
  const orderId = 'ORG-' + r.start.replace(/-/g, '') + '-' + String(allOrgOrders().length + 1).padStart(3, '0');
  const pool = round2(r.amount * rate / 100);
  r.status = 'APPROVED';
  r.order_type = orderType || 'FIRST';
  r.rate = rate;
  r.reviewed_at = now;
  r.reviewer = '陈嘉禾';
  r.reject_reason = '';
  r.order_id = orderId;
  r.settled_amount = 0;
  p.orders.unshift({
    id: orderId, customer_phone: '', org_name: r.org, contract_no: r.contract_no, kind: 'ORG',
    order_type: r.order_type,
    product: '机构版年度合同', pay_amount: r.amount, rate, points: pool,
    status: 'ORG', unfreeze_at: '按结算释放', created_at: now, start: r.start, months: r.months,
    paid_out: 0, settled_amount: 0, received_amount: 0, remark: r.remark
  });
  p.flow.unshift({ time: now, order_id: orderId, type: '机构订单审核通过', points: '+¥' + fmtC(pool), status: `合同 ${r.contract_no}，给单位待结算 ¥${fmtC(pool)}` });
  p.logs.unshift({ time: now, operator: '陈嘉禾', action: '审核机构订单', before: r.id, after: `${r.org}（${r.order_type === 'RENEW' ? '续单' : '首单'}）· ¥${formatNum(r.amount)} × ${rate}%`, reason: `核定比例 ${rate}%，总佣金 ¥${fmtC(pool)}` });
  recalcAll();
  saveAdminStore();
  closeDrawer('drawer-org-review');
  toast(`审核通过：${r.org}（${r.order_type === 'RENEW' ? '续单' : '首单'}），核定 ${rate}%，总佣金 ¥${fmtC(pool)}`);
  renderOrdersView(document.getElementById('main-view-container'));
}

function confirmOrgReject(reqId) {
  const r = ORG_REQUESTS.find(x => x.id === reqId); if (!r) return;
  const ta = document.getElementById('org-reject-reason');
  const reason = ta ? ta.value.trim() : '';
  if (!reason) { toast('请填写驳回原因'); return; }
  const now = nowTime();
  r.status = 'REJECTED';
  r.reviewed_at = now;
  r.reviewer = '陈嘉禾';
  r.reject_reason = reason;
  const p = PARTNERS.find(x => x.id === r.partner_id);
  if (p) p.logs.unshift({ time: now, operator: '陈嘉禾', action: '驳回机构订单', before: r.id, after: r.org, reason });
  saveAdminStore();
  closeModal('modal-org-reject');
  closeDrawer('drawer-org-review');
  toast(`已驳回：${r.org}`);
  renderOrdersView(document.getElementById('main-view-container'));
}

// ==========================================
// 通用列表翻页与过滤状态
// ==========================================
let pageState = {};
function pageMeta(key, total) {
  const st = pageState[key] || (pageState[key] = { page: 1, size: 20 });
  const pages = Math.max(1, Math.ceil(total / st.size));
  if (st.page > pages) st.page = pages;
  return { st, pages, start: (st.page - 1) * st.size };
}
function pagedList(key, arr) {
  const m = pageMeta(key, arr.length);
  return arr.slice(m.start, m.start + m.st.size);
}
function resetPage(key) {
  if (pageState[key]) pageState[key].page = 1;
}
function goPage(key, page) {
  const st = pageState[key] || (pageState[key] = { page: 1, size: 20 });
  st.page = Math.max(1, page);
  renderActiveView();
}
function setPageSize(key, size) {
  pageState[key] = { page: 1, size: parseInt(size, 10) || 20 };
  renderActiveView();
}
function pagerBar(key, total) {
  const { st, pages } = pageMeta(key, total);
  return `
    <div class="table-pager">
      <div class="pager-total">共 ${total} 条 · 第 ${st.page}/${pages} 页</div>
      <div class="pager-actions">
        <select class="input-control pager-size" onchange="setPageSize('${key}', this.value)">
          <option value="20" ${st.size === 20 ? 'selected' : ''}>20 条/页</option>
          <option value="50" ${st.size === 50 ? 'selected' : ''}>50 条/页</option>
        </select>
        <button class="pager-arrow" ${st.page <= 1 ? 'disabled' : ''} onclick="goPage('${key}', ${st.page - 1})">‹ 上一页</button>
        <button class="pager-arrow" ${st.page >= pages ? 'disabled' : ''} onclick="goPage('${key}', ${st.page + 1})">下一页 ›</button>
      </div>
    </div>`;
}

let appStatusTab = 'PENDING';
let appKw = '';
let appFrom = '';
let appTo = '';
let appPickerOpen = false;
let appTmpFrom = '';
let appTmpTo = '';
let appCalMonth = '2026-11';

let listKw = '';
let listUnit = 'ALL';
let listStatus = 'ALL';

let settleSubTab = 'pending';
let settleKw = '';
let settleOrgKw = '';
let settleOrgUnit = 'ALL';

function settleRefocus(id) {
  renderSettlementsView(document.getElementById('main-view-container'));
  const el = document.getElementById(id);
  if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {} }
}

function settleFilterBar(kind) {
  const isOrg = kind === 'org';
  const kw = isOrg ? settleOrgKw : settleKw;
  return `<div class="filter-card" style="margin-bottom:16px;">
    <div class="filter-inputs-grid">
      <div class="filter-field" style="flex:1; min-width:240px;">
        <label class="field-label">搜索</label>
        <input class="input-control" id="${isOrg ? 'settle-org-kw' : 'settle-kw'}" value="${esc(kw)}"
          placeholder="${isOrg ? '机构名称 / 归属单位 / 发起销售' : '单位名称'}"
          oninput="${isOrg ? `settleOrgKw=this.value; settleRefocus('settle-org-kw')` : `settleKw=this.value; settleRefocus('settle-kw')`}">
      </div>
      ${isOrg ? `
      <div class="filter-field" style="min-width:160px;">
        <label class="field-label">归属单位</label>
        <select class="input-control" onchange="settleOrgUnit=this.value; renderSettlementsView(document.getElementById('main-view-container'))">
          <option value="ALL"${settleOrgUnit === 'ALL' ? ' selected' : ''}>全部单位</option>
          ${UNITS.map(u => `<option value="${esc(u)}"${settleOrgUnit === u ? ' selected' : ''}>${esc(u)}</option>`).join('')}
        </select>
      </div>` : ''}
      <button class="btn btn-outline" onclick="${isOrg ? `settleOrgKw=''; settleOrgUnit='ALL'; renderSettlementsView(document.getElementById('main-view-container'))` : `settleKw=''; renderSettlementsView(document.getElementById('main-view-container'))`}">重置</button>
    </div>
  </div>`;
}

// ==========================================
// 数据看板聚合
// ==========================================
let dashRange = { start: '2026-01-01', end: '2026-12-31' };
const DASH_TODAY = '2026-11-06';
function dashRangeBounds() {
  const s = dashRange.start || DASH_TODAY, e = dashRange.end || DASH_TODAY;
  const start = s <= e ? s : e, end = s <= e ? e : s;
  const full = /^\d{4}-01-01$/.test(start) && /^\d{4}-12-31$/.test(end) && start.slice(0, 4) === end.slice(0, 4);
  return { start, end, full, label: start + ' ~ ' + end };
}
function dashMetrics(list) {
  const b = dashRangeBounds();
  const inR = s => { const d = String(s || '').slice(0, 10); return d >= b.start && d <= b.end; };
  let userGmv = 0, orgGmv = 0, userFee = 0, orgFee = 0, cust = 0, paying = 0, orgDeals = 0;
  const cohortPhones = new Set(), paidPhones = new Set();
  list.forEach(p => {
    const cs = p.customers || [];
    if (cs.length) {
      cs.forEach(c => {
        if (!inR(c.reg_time)) return;
        cust++;
        if (c.phone) cohortPhones.add(String(c.phone));
      });
    } else if (b.full) {
      cust += (p.customers_count || 0);
    }
    (p.orders || []).filter(o => inR(o.created_at)).forEach(o => {
      const refunded = (o.refunds || []).reduce((a, r) => a + (r.amount || 0), 0);
      const net = Math.max(0, round2((o.pay_amount || 0) - refunded));
      const fee = Math.max(0, round2(net * (o.rate || 0) / 100));
      if (orderKind(o) === 'ORG') { orgGmv += net; orgFee += fee; if (net > 0) orgDeals++; }
      else {
        userGmv += net; userFee += fee;
        if (net > 0) { paying++; if (o.customer_phone) paidPhones.add(String(o.customer_phone)); }
      }
    });
  });
  // 签单客户数：区间内注册的客户中，已有成交订单的去重人数（保证 ≤ 客户总数）
  let payingCust = 0;
  if (cohortPhones.size) {
    cohortPhones.forEach(ph => { if (paidPhones.has(ph)) payingCust++; });
  } else {
    payingCust = Math.min(paying, cust);
  }
  userGmv = round2(userGmv); orgGmv = round2(orgGmv);
  userFee = round2(userFee); orgFee = round2(orgFee);
  return {
    gmv: round2(userGmv + orgGmv), userGmv, orgGmv,
    fee: round2(userFee + orgFee), userFee, orgFee,
    cust, paying, payingCust, orgDeals,
    userAov: paying > 0 ? round2(userGmv / paying) : 0,
    orgAov: orgDeals > 0 ? round2(orgGmv / orgDeals) : 0
  };
}

let orderSubTab = 'user';
let ordKw = '';
let ordStatus = 'ALL';
let orgStatusTab = 'PENDING';
let orgKw = '';

function ordIsRefunded(o) {
  return (o.refunds || []).length > 0 || o.status === 'VOID_REFUND';
}

function allUserOrders() {
  const r = [];
  PARTNERS.forEach(p => p.orders.forEach(o => { if (orderKind(o) !== 'ORG') r.push({ p, o, lines: orderLines(o, p) }); }));
  return r.sort((a, b) => (b.o.created_at || '').localeCompare(a.o.created_at || ''));
}

let settingsEditing = { rates: false, freeze: false };
let pendingSettings = null;
let unitEditing = -1;

// ==========================================
// 销售离职「整人一键交接」（立理运营后台兜底操作）
// ==========================================
function openHandoverModal(partnerId) {
  const p = PARTNERS.find(x => x.id === partnerId);
  if (!p) return;
  if (p.status === 'RESIGNED') { toast('该销售已完成离职交接'); return; }
  const peers = PARTNERS.filter(x => x.unit === p.unit && x.id !== p.id && x.status === 'NORMAL');
  if (!peers.length) {
    alert(`【${p.unit}】下暂无其他在职销售可接手，请先由单位负责人新增销售或分享邀请链接注册接手人。`);
    return;
  }
  const custCount = (p.customers || []).length;
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-mask show" id="modal-handover" onclick="if(event.target===this)closeModal('modal-handover')">
      <div class="modal-dialog" style="max-width:480px;">
        <div class="modal-dialog-header">
          <h3>销售离职一键交接 · ${esc(p.name)}</h3>
          <button class="btn-ghost" style="padding:4px;" onclick="closeModal('modal-handover')">✕</button>
        </div>
        <div class="modal-dialog-body">
          <div style="background:#FFFBEB; border:1px solid #FDE68A; border-radius:var(--radius-md); padding:10px 12px; font-size:12.5px; color:#92400E; line-height:1.65; margin-bottom:14px;">
            执行交接后将立即生效：<br>
            1. 原推荐码 <span class="code-badge">${p.code}</span> <strong>直接作废</strong>，账号标记为「已离职」；<br>
            2. 名下全部 <strong>${custCount} 位客户</strong> 整批转入接手销售名下；<br>
            3. 交接前已产生的历史/在途订单<strong>仍算在原销售名下</strong>，交接后客户新产生的续单归接手销售。
          </div>
          <div class="form-group">
            <label class="form-group-label">同单位接手销售（${esc(p.unit)}）<span class="req">*</span></label>
            <select class="form-input-full" id="in-handover-target">
              ${peers.map(x => `<option value="${x.id}">${esc(x.name)}（${x.phone} · 推荐码 ${x.code} · 当前 ${(x.customers || []).length} 客户）</option>`).join('')}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-group-label">交接备注</label>
            <input class="form-input-full" id="in-handover-note" placeholder="如：员工离职交接，客户整批迁移">
          </div>
        </div>
        <div class="modal-dialog-footer">
          <button class="btn btn-outline" onclick="closeModal('modal-handover')">取消</button>
          <button class="btn btn-primary" onclick="confirmHandover('${p.id}')">确认一键交接</button>
        </div>
      </div>
    </div>`;
}

function confirmHandover(partnerId) {
  const p = PARTNERS.find(x => x.id === partnerId); if (!p) return;
  const targetId = document.getElementById('in-handover-target').value;
  const target = PARTNERS.find(x => x.id === targetId);
  if (!target) { toast('请选择接手销售'); return; }
  const note = (document.getElementById('in-handover-note').value || '').trim() || '员工离职一键交接';
  const custCount = (p.customers || []).length;
  closeModal('modal-handover');
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-mask show" id="modal-handover-confirm" onclick="if(event.target===this)closeModal('modal-handover-confirm')">
      <div class="modal-dialog" style="max-width:440px;">
        <div class="modal-dialog-header">
          <h3 style="color:#B91C1C;">二次确认：执行离职交接</h3>
          <button class="btn-ghost" style="padding:4px;" onclick="closeModal('modal-handover-confirm')">✕</button>
        </div>
        <div class="modal-dialog-body" style="font-size:13px; line-height:1.7;">
          <p>请再次确认以下不可逆操作：</p>
          <div style="background:#FEF2F2; border:1px solid #FECACA; border-radius:var(--radius-md); padding:10px 12px; color:#991B1B; margin-top:8px;">
            <div>• 离职销售：<strong>${esc(p.name)}</strong>（原推荐码 <span class="code-badge">${p.code}</span> 将<strong>永久作废</strong>）</div>
            <div>• 接手销售：<strong>${esc(target.name)}</strong>（推荐码 ${target.code}）</div>
            <div>• 客户迁移：名下全部 <strong>${custCount} 位客户</strong>将转入接手销售名下</div>
          </div>
        </div>
        <div class="modal-dialog-footer">
          <button class="btn btn-outline" onclick="closeModal('modal-handover-confirm'); openHandoverModal('${p.id}')">返回修改</button>
          <button class="btn btn-destructive" id="btn-exec-handover" onclick="executeHandover('${p.id}', '${target.id}', '${esc(note)}')">确认执行交接</button>
        </div>
      </div>
    </div>`;
}

function executeHandover(partnerId, targetId, note) {
  const p = PARTNERS.find(x => x.id === partnerId); if (!p) return;
  const target = PARTNERS.find(x => x.id === targetId); if (!target) return;
  const now = nowTime();
  const moved = (p.customers || []).map(c => Object.assign({}, c, { transferred_from: p.name }));
  target.customers = moved.concat(target.customers || []);
  target.customers_count = target.customers.length;
  p.customers = [];
  p.customers_count = 0;
  p.status = 'RESIGNED';
  p.code_invalid = true;
  p.handover_to = target.id;
  p.handover_to_name = target.name;
  p.handover_time = now;
  p.freeze_reason = `已离职，名下 ${moved.length} 位客户已交接给 ${target.name}，原推荐码 ${p.code} 已作废`;
  p.logs.unshift({ time: now, operator: ADMIN_SESSION.name, action: '离职一键交接', before: `在职 · ${moved.length} 位客户`, after: `已离职 · 推荐码作废`, reason: `客户整批转交 ${target.name}（${target.code}），${note}` });
  target.logs.unshift({ time: now, operator: ADMIN_SESSION.name, action: '接收离职交接客户', before: `${target.customers.length - moved.length} 位客户`, after: `${target.customers.length} 位客户`, reason: `接收离职销售【${p.name}】转入的 ${moved.length} 位客户` });
  target.flow.unshift({ time: now, order_id: 'HANDOVER-' + p.code, type: '离职交接转入', points: '-', status: `接收【${p.name}】名下 ${moved.length} 位客户` });
  saveAdminStore();
  closeModal('modal-handover-confirm');
  toast(`已完成交接：【${p.name}】的 ${moved.length} 位客户已转入【${target.name}】，推荐码 ${p.code} 已作废`);
  renderActiveView();
}

function openEditProfileModal(partnerId) {
  const p = PARTNERS.find(x => x.id === partnerId); if (!p) return;
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-mask show" id="modal-edit-profile" onclick="if(event.target===this)closeModal('modal-edit-profile')">
      <div class="modal-dialog" style="max-width:440px;">
        <div class="modal-dialog-header">
          <h3>编辑销售资料 · ${esc(p.name)}</h3>
          <button class="btn-ghost" style="padding:4px;" onclick="closeModal('modal-edit-profile')">✕</button>
        </div>
        <div class="modal-dialog-body">
          <div class="form-group">
            <label class="form-group-label">真实姓名 <span class="req">*</span></label>
            <input class="form-input-full" id="in-ep-name" value="${esc(p.name)}">
          </div>
          <div class="form-group">
            <label class="form-group-label">微信号</label>
            <input class="form-input-full" id="in-ep-wx" value="${esc(p.wx || '')}">
          </div>
          <div class="form-group">
            <label class="form-group-label">手机号码（登录账号）</label>
            <input class="form-input-full num" id="in-ep-phone" value="${esc(p.phone)}" disabled>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-group-label">所属合作单位</label>
            <input class="form-input-full" id="in-ep-unit" value="${esc(p.unit)}" disabled>
            <div class="form-hint-note">登录手机号与所属合作单位不可修改；如需更换单位请在原单位走「离职交接」后重新入驻。</div>
          </div>
        </div>
        <div class="modal-dialog-footer">
          <button class="btn btn-outline" onclick="closeModal('modal-edit-profile')">取消</button>
          <button class="btn btn-primary" onclick="confirmEditProfile('${p.id}')">保存修改</button>
        </div>
      </div>
    </div>`;
}

function confirmEditProfile(partnerId) {
  const p = PARTNERS.find(x => x.id === partnerId); if (!p) return;
  const name = (document.getElementById('in-ep-name').value || '').trim();
  const wx = (document.getElementById('in-ep-wx').value || '').trim();
  if (name.length < 2) { alert('请输入至少 2 个字的姓名'); return; }
  p.name = name;
  p.wx = wx;
  p.logs = p.logs || [];
  p.logs.unshift({ time: nowTime(), operator: ADMIN_SESSION.name, action: '编辑销售资料', before: '—', after: `${name} · 微信 ${wx || '-'}`, reason: '修改姓名/微信号' });
  saveAdminStore();
  closeModal('modal-edit-profile');
  toast('已保存销售资料');
  renderActiveView();
}

// 冻结 / 解冻
function openFreezeModal(partnerId) {
  const p = PARTNERS.find(item => item.id === partnerId);
  if (!p) return;

  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-mask show" id="modal-freeze">
      <div class="modal-dialog">
        <div class="modal-dialog-header">
          <h3>冻结销售账号</h3>
          <button class="btn-ghost" style="padding:4px;" onclick="closeModal('modal-freeze')">✕</button>
        </div>
        <div class="modal-dialog-body">
          <div style="background: #FEFCE8; border: 1px solid #FEF08A; border-radius: var(--radius-md); padding: 10px 12px; font-size: 12.5px; color: #A16207; margin-bottom: 14px;">
            冻结后该销售<strong>立即无法登录前端</strong>，推荐码 (${p.code}) 同步失效；历史订单归属所属单位照常结算。
          </div>
        </div>
        <div class="modal-dialog-footer">
          <button class="btn btn-outline" onclick="closeModal('modal-freeze')">取消</button>
          <button class="btn btn-primary" onclick="confirmFreeze('${p.id}')">确认冻结</button>
        </div>
      </div>
    </div>`;
}

function confirmFreeze(partnerId) {
  const p = PARTNERS.find(item => item.id === partnerId);
  if (!p) return;
  const reason = '管理员手动冻结';

  p.status = 'FROZEN';
  p.code_invalid = true;
  p.freeze_reason = reason;
  p.logs.unshift({ time: nowTime(), operator: '陈嘉禾', action: '冻结账号', before: '正常', after: '已冻结', reason: reason });
  saveAdminStore();
  closeModal('modal-freeze');
  toast(`销售【${p.name}】已冻结`);
  renderActiveView();
}

function unfreezePartner(partnerId) {
  const p = PARTNERS.find(item => item.id === partnerId);
  if (!p) return;
  if (!confirm(`确认解冻销售【${p.name}】吗？`)) return;

  p.status = 'NORMAL';
  p.code_invalid = false;
  p.freeze_reason = '';
  p.logs.unshift({ time: nowTime(), operator: '陈嘉禾', action: '解冻账号', before: '已冻结', after: '正常', reason: '合规核实完毕恢复正常' });
  saveAdminStore();
  toast(`销售【${p.name}】已成功解冻`);
  renderActiveView();
}

// 兼容抽屉历史留痕用的 infoRow
function infoRow(label, value, mono) {
  return `<div style="display:flex; justify-content:space-between; gap:14px; padding:9px 0; border-bottom:1px dashed var(--border); font-size:13px;">
    <span style="flex:none; color:var(--muted-foreground);">${label}</span>
    <span style="text-align:right; font-weight:500;" class="${mono ? 'num' : ''}">${value}</span>
  </div>`;
}
function generateAdminUniqueCode() {
  const used = PARTNERS.map(p => p.code);
  let code = '';
  do { code = String(Math.floor(1000 + Math.random() * 8999)).replace(/4/g, '8'); } while (used.indexOf(code) >= 0);
  return code;
}

function openRejectModal(appId) {
  const app = APPLICATIONS.find(a => a.id === appId);
  if (!app) return;
  const uName = app.unit || app.org;
  if (isUnitAdmin() && adminUnitNames().indexOf(uName) < 0) { toast('无权操作其他单位申请'); return; }

  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-mask show" id="modal-reject" onclick="if(event.target===this)closeModal('modal-reject')">
      <div class="modal-dialog">
        <div class="modal-dialog-header">
          <h3>拒绝合伙人申请</h3>
          <button class="btn-ghost" style="padding:4px;" onclick="closeModal('modal-reject')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-dialog-body">
          <p style="font-size: 13px; color: var(--muted-foreground); margin-bottom: 14px;">
            正在拒绝 <strong>${esc(app.name)}</strong> (${esc(app.phone)}) 的申请。确认后该申请标记为「已拒绝」。
          </p>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-group-label">拒绝原因（选填）</label>
            <input class="form-input-full" id="in-reject-reason" placeholder="如：暂不符合合作单位入驻条件">
          </div>
        </div>
        <div class="modal-dialog-footer">
          <button class="btn btn-outline" onclick="closeModal('modal-reject')">取消</button>
          <button class="btn btn-destructive" onclick="confirmRejectPartner('${app.id}')">确认拒绝</button>
        </div>
      </div>
    </div>
  `;
}

function confirmRejectPartner(appId) {
  const app = APPLICATIONS.find(a => a.id === appId);
  if (!app) return;
  const uName = app.unit || app.org;
  if (isUnitAdmin() && adminUnitNames().indexOf(uName) < 0) { toast('无权操作其他单位申请'); return; }

  const reason = (document.getElementById('in-reject-reason') ? document.getElementById('in-reject-reason').value : '').trim();
  const opTime = nowTime();
  app.status = 'REJECTED';
  app.reject_time = opTime;
  app.reject_by = ADMIN_SESSION.name;
  app.reject_reason = reason || '未填写拒绝原因';
  app.logs = app.logs || [];
  app.logs.unshift({
    time: opTime,
    operator: ADMIN_SESSION.name,
    action: '拒绝申请',
    detail: reason || '操作人直接拒绝，未填写原因'
  });

  saveAdminStore();
  closeModal('modal-reject');
  toast(`已拒绝【${app.name}】的申请`);
  initAdminNav('nav-applications');
  renderActiveView();
}

function openAppDetailDrawer(appId) {
  const app = APPLICATIONS.find(a => a.id === appId);
  if (!app) return;
  const uName = app.unit || app.org;
  if (isUnitAdmin() && adminUnitNames().indexOf(uName) < 0) {
    toast('无权审核其他单位的申请');
    return;
  }
  const matchedP = PARTNERS.find(x => x.phone === app.phone);
  const unitOptions = isUnitAdmin() ? adminUnitNames() : UNITS;
  const defaultCode = generateAdminUniqueCode();

  const root = document.getElementById('drawer-root');
  root.innerHTML = `
    <div class="drawer-mask show" id="drawer-app" onclick="if(event.target===this)closeDrawer('drawer-app')">
      <div class="drawer-panel">
        <div class="drawer-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <h3 style="font-size: 15px; font-weight: 600;">${app.status === 'PENDING' ? '审核申请' : '申请档案详情'}</h3>
            ${app.status==='PENDING'?'<span class="badge badge-warning">待审核</span>':''}
            ${app.status==='APPROVED'?'<span class="badge badge-success">已通过</span>':''}
            ${app.status==='REJECTED'?'<span class="badge badge-danger">已拒绝</span>':''}
          </div>
          <button class="btn-ghost" style="padding:4px;" onclick="closeDrawer('drawer-app')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="drawer-body">
          <div style="font-size:13px; font-weight:600; margin-bottom:10px;">申请人填写信息</div>
          <div style="border:1px solid var(--border); border-radius:var(--radius-md); background:#FAFAFA; padding:2px 14px; margin-bottom:18px;">
            ${infoRow('申请人姓名', esc(app.name))}
            ${infoRow('申请手机号', esc(app.phone), true)}
            ${infoRow('所属单位', esc(uName))}
            ${infoRow('微信号', esc(app.wx || '—'))}
            ${infoRow('提交时间', esc(app.apply_time || '—'))}
          </div>

          ${app.status === 'PENDING' ? `
          <div style="font-size:13px; font-weight:600; margin-bottom:10px;">审核设置</div>
          <div class="form-group">
            <label class="form-group-label">归属单位 <span class="req">*</span></label>
            <select class="form-input-full" id="in-approve-unit" ${isUnitAdmin() ? 'disabled' : 'style="cursor: pointer;"'}>
              ${unitOptions.map(u => `<option value="${esc(u)}" ${u === uName ? 'selected' : ''}>${esc(u)}</option>`).join('')}
            </select>
            <div class="form-hint-note">合作分成比例随归属单位统一核算，确定后不可修改。</div>
          </div>

          <div class="form-group">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <label class="form-group-label" style="margin-bottom:0;">专属推荐码 (4位纯数字) <span class="req">*</span></label>
              <button type="button" class="btn btn-ghost btn-sm" style="height:22px; padding:0 6px;" onclick="document.getElementById('in-approve-code').value=generateAdminUniqueCode()">重新生成</button>
            </div>
            <input class="form-input-full num" type="text" maxlength="4" id="in-approve-code" value="${defaultCode}" readonly style="letter-spacing: 4px; font-weight: 700; text-align: center; font-size:16px; background:#FAFAFA; color:var(--muted-foreground); cursor:not-allowed;">
            <div class="form-hint-note">下单结算页输入或短链带入的 4 位唯一代码，确定后不可修改。</div>
          </div>
          ` : `
          <div style="font-size:13px; font-weight:600; margin-bottom:10px;">审核结果</div>
          <div style="border:1px solid var(--border); border-radius:var(--radius-md); background:#FAFAFA; padding:2px 14px; margin-bottom:18px;">
            ${app.status === 'APPROVED' ? `
              ${infoRow('归属单位', esc((matchedP || {}).unit || uName || '—'))}
              ${infoRow('专属推荐码', esc((matchedP || {}).code || '—'), true)}
              ${infoRow('审核人', esc(app.approve_by || '—'))}
              ${infoRow('审核时间', esc(app.approve_time || '—'))}
            ` : `
              ${infoRow('拒绝原因', esc(app.reject_reason || '—'))}
              ${infoRow('审核人', esc(app.reject_by || '—'))}
              ${infoRow('审核时间', esc(app.reject_time || '—'))}
            `}
          </div>
          `}

          ${app.status === 'REJECTED' && app.reject_reason ? `
            <div style="background: #FEF2F2; border: 1px solid #FECACA; border-radius: var(--radius-md); padding: 10px 12px; margin-bottom: 16px; font-size: 12.5px; color: #991B1B;">
              <strong>历史拒绝原因：</strong>${esc(app.reject_reason)}
            </div>
          ` : ''}
        </div>

        <div class="drawer-footer">
          <button class="btn btn-outline" onclick="closeDrawer('drawer-app')">取消</button>
          ${app.status === 'PENDING' ? `
            <button class="btn btn-destructive" onclick="closeDrawer('drawer-app');openRejectModal('${app.id}')">拒绝</button>
            <button class="btn btn-primary" onclick="confirmApprovePartner('${app.id}')">通过</button>
          ` : ''}
          ${app.status === 'REJECTED' ? `
            <button class="btn btn-primary" onclick="reopenRejectedApp('${app.id}')">重新审核</button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function reopenRejectedApp(appId) {
  const app = APPLICATIONS.find(a => a.id === appId);
  if (!app) return;
  app.status = 'PENDING';
  saveAdminStore();
  initAdminNav('nav-applications');
  openAppDetailDrawer(appId);
}

function confirmApprovePartner(appId) {
  const app = APPLICATIONS.find(a => a.id === appId);
  if (!app) return;
  const selUnitEl = document.getElementById('in-approve-unit');
  const unitName = isUnitAdmin() ? adminUnitName() : (selUnitEl ? selUnitEl.value : (app.unit || app.org));
  if (!unitName) { alert('请选择归属单位'); return; }
  const code = (document.getElementById('in-approve-code') ? document.getElementById('in-approve-code').value : '').trim();
  if (!/^\d{4}$/.test(code)) { alert('请输入 4 位纯数字推荐码'); return; }
  if (PARTNERS.some(p => p.code === code)) { alert('该推荐码已被占用，请点击「重新生成」'); return; }
  if (PARTNERS.some(p => p.phone === app.phone)) { alert('该手机号已存在合伙人档案'); return; }

  const opTime = nowTime();
  app.status = 'APPROVED';
  app.unit = unitName;
  app.org = unitName;
  app.approve_time = opTime;
  app.approve_by = ADMIN_SESSION.name;
  app.logs = app.logs || [];
  app.logs.unshift({ time: opTime, operator: ADMIN_SESSION.name, action: '审核通过', detail: `归属单位 ${unitName}，分配推荐码 ${code}` });

  PARTNERS.unshift({
    id: 'PT-' + code,
    name: app.name,
    unit: unitName,
    org: unitName,
    role: app.role || '合作销售',
    phone: app.phone,
    pwd: app.pwd || 'Test1234',
    wx: app.wx || '',
    code,
    customers_count: 0,
    paying_count: 0,
    points: { total: 0, withdrawable: 0, frozen: 0, settled: 0 },
    status: 'NORMAL',
    freeze_reason: '',
    join_time: opTime,
    orders: [], flow: [], settlements: [], customers: [],
    logs: [{ time: opTime, operator: ADMIN_SESSION.name, action: '申请审核通过建档', before: '待审核', after: `${unitName} · 推荐码 ${code}`, reason: '入驻申请审核通过' }]
  });

  saveAdminStore();
  closeDrawer('drawer-app');
  toast(`已通过【${app.name}】的申请，分配推荐码 ${code}`);
  initAdminNav('nav-applications');
  renderActiveView();
}

// 通用助手函数
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('show');
}
function closeDrawer(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('show');
}
function toast(msg) {
  const el = document.getElementById('app-toast');
  const txt = document.getElementById('toast-text');
  if (!el || !txt) return;
  txt.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}
function nowTime() {
  const d = new Date();
  const pad = n => n < 10 ? '0' + n : n;
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function formatNum(n) {
  if (n === null || n === undefined) return '0';
  const v = Math.round(n * 100) / 100;
  return v.toLocaleString(undefined, Number.isInteger(v) ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
function fmtC(n) {
  if (n === null || n === undefined) return '0.00';
  return round2(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function navigate(path) {
  var map = {
    dashboard: 'dashboard.html',
    applications: 'applications.html',
    list: 'partners.html',
    orders: 'orders.html',
    settlements: 'settlements.html',
    settings: 'settings.html'
  };
  if (path.startsWith('partner/')) {
    var parts = path.split('/');
    location.href = 'partner-detail.html?partnerId=' + parts[1] + (parts[2] ? '&tab=' + parts[2] : '');
    return;
  }
  var target = map[path] || (path + '.html');
  var curPage = location.pathname.split('/').pop() || '';
  if (curPage === target) {
    if (typeof renderCurrentPage === 'function') renderCurrentPage();
  } else {
    location.href = target;
  }
}

function renderActiveView() {
  if (typeof renderCurrentPage === 'function') {
    renderCurrentPage();
  }
}

function syncAdminSidebarIdentity() {
  const isU = isUnitAdmin();
  const avatar = document.querySelector('#app-sidebar .user-avatar-circle');
  const nameEl = document.querySelector('#app-sidebar .user-meta-name');
  const roleEl = document.querySelector('#app-sidebar .user-meta-role');
  const topAvatar = document.querySelector('#app-header .user-avatar-circle');
  const brandSub = document.querySelector('#app-sidebar .brand-sub');
  const navSettings = document.getElementById('nav-settings');
  if (avatar) avatar.textContent = isU ? adminUnitName().charAt(0) : (ADMIN_SESSION.name || '立').charAt(0);
  if (topAvatar) topAvatar.textContent = isU ? adminUnitName().charAt(0) : (ADMIN_SESSION.name || '立').charAt(0);
  if (nameEl) nameEl.textContent = isU ? adminUnitName() + '负责人' : (ADMIN_SESSION.name || '陈嘉禾');
  if (roleEl) roleEl.textContent = isU ? '仅查看本单位数据' : (isSuperAdmin() ? '超级管理员' : '平台成员 · 按板块授权');
  if (brandSub) brandSub.textContent = isU ? ('单位管理端 · ' + adminUnitNames().join('、')) : '分销管理系统（总后台）';
  if (navSettings) {
    const svg = navSettings.querySelector('svg');
    navSettings.innerHTML = (svg ? svg.outerHTML : '') + (isU ? '单位配置与链接' : '系统设置');
  }
}

function renderAdminDemoToolkit() {
  let host = document.getElementById('admin-demo-toolkit');
  if (!host) {
    host = document.createElement('div');
    host.id = 'admin-demo-toolkit';
    host.style.cssText = 'position:fixed; bottom:18px; right:18px; z-index:90; width:286px; background:#fff; border:1px solid #E4E4E7; border-radius:16px; padding:14px; box-shadow:0 16px 36px -12px rgba(9,9,11,0.18); font-size:12px; color:#09090B;';
    document.body.appendChild(host);
  }
  const isU = isUnitAdmin();
  const curUid = ADMIN_SESSION.unitId || '';
  const btnStyle = active => `width:100%; text-align:left; padding:8px 10px; border-radius:10px; border:1px solid ${active ? '#FF5C28' : '#E4E4E7'}; background:${active ? '#FFF5F0' : '#FAFAFA'}; cursor:pointer; margin-bottom:6px; display:flex; align-items:center; justify-content:space-between;`;
  host.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; padding-bottom:8px; margin-bottom:8px; border-bottom:1px solid #F4F4F5;">
      <strong style="font-size:12px;">后台视角切换（演示）</strong>
      <div style="display:flex; align-items:center; gap:6px;">
        <span style="font-size:10.5px; color:#71717A; background:#F4F4F5; padding:2px 7px; border-radius:999px;">权限隔离</span>
        <button type="button" onclick="document.getElementById('admin-demo-toolkit').remove()" aria-label="关闭演示助手" title="关闭" style="width:24px; height:24px; border:1px solid #E4E4E7; border-radius:7px; background:#fff; color:#71717A; font-size:16px; line-height:1; cursor:pointer;">&times;</button>
      </div>
    </div>
    <button type="button" onclick="switchAdminRole('PLATFORM')" style="${btnStyle(!isU)}">
      <div>
        <div style="font-weight:700; color:#09090B;">立理总后台（全平台）</div>
        <div style="font-size:11px; color:#71717A;">运营审核 / 财务按单位结算 / 15家单位</div>
      </div>
      ${!isU ? '<span style="width:7px; height:7px; border-radius:99px; background:#FF5C28;"></span>' : ''}
    </button>
    ${[unitOf('UNIT-001') || UNIT_LIST[0], unitOf('UNIT-003') || UNIT_LIST[2] || UNIT_LIST[1]].filter(Boolean).map(u => {
      const act = isU && curUid === u.id;
      return `<button type="button" onclick="switchAdminRole('UNIT','${u.id}')" style="${btnStyle(act)}">
        <div>
          <div style="font-weight:700; color:#09090B;">${esc(u.name)}（单位负责人）</div>
          <div style="font-size:11px; color:#71717A;">${u.admin_account} · 仅看本单位 + 团队交接</div>
        </div>
        ${act ? '<span style="width:7px; height:7px; border-radius:99px; background:#FF5C28;"></span>' : ''}
      </button>`;
    }).join('')}
    <button type="button" onclick="switchAdminMultiUnit(['UNIT-001','UNIT-003'])" style="${btnStyle(isU && adminUnitNames().length > 1)}">
      <div>
        <div style="font-weight:700; color:#09090B;">多单位负责人（演示）</div>
        <div style="font-size:11px; color:#71717A;">赤道银河 + 启点视界 · 标题旁切换单位</div>
      </div>
      ${isU && adminUnitNames().length > 1 ? '<span style="width:7px; height:7px; border-radius:99px; background:#FF5C28;"></span>' : ''}
    </button>
    <div style="padding-top:6px; border-top:1px solid #F4F4F5; display:flex; gap:6px;">
      <button type="button" onclick="location.href='../partner/promotion.html'" style="flex:1; padding:7px 8px; border-radius:999px; border:1px solid #E4E4E7; background:#fff; font-size:11.5px; font-weight:600; cursor:pointer;">进入销售端</button>
      <button type="button" onclick="location.href='../partner/login.html'" style="flex:1; padding:7px 8px; border-radius:999px; border:none; background:#09090B; color:#fff; font-size:11.5px; font-weight:600; cursor:pointer;">统一登录页</button>
      <button type="button" onclick="resetAllDemoData()" style="padding:7px 9px; border-radius:999px; border:1px solid #E4E4E7; background:#FAFAFA; color:#52525B; font-size:11.5px; font-weight:600; cursor:pointer;" title="重置本地演示缓存">重置</button>
    </div>
  `;
}

function initAdminNav(currentNavId) {
  const isU = isUnitAdmin();
  if (isUnitAdmin() && ['nav-orders', 'nav-settlements', 'nav-settings', 'nav-members'].indexOf(currentNavId) >= 0) {
    window.location.replace('partners.html');
    return;
  }
  if (!isU && currentNavId === 'nav-unit-orders') {
    window.location.replace('orders.html');
    return;
  }
  var membersNavEl = document.getElementById('nav-members');
  if (membersNavEl) membersNavEl.style.display = (isU || !memberCan('members')) ? 'none' : '';
  ['nav-orders', 'nav-settlements', 'nav-settings'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.style.display = isU ? 'none' : '';
  });
  var unitOrdersNav = document.getElementById('nav-unit-orders');
  if (unitOrdersNav) unitOrdersNav.style.display = isU ? '' : 'none';
  var gearBtn = document.querySelector('button[title="系统设置"]');
  if (gearBtn) gearBtn.style.display = isU ? 'none' : (memberCan('settings') ? '' : 'none');

  // 平台成员：按授权板块显示菜单，越权访问自动跳回首个有权限的页面
  if (!isU) {
    var navPermMap = {
      'nav-dashboard': 'dashboard', 'nav-applications': 'applications', 'nav-list': 'partners',
      'nav-orders': 'orders', 'nav-settlements': 'settlements', 'nav-settings': 'settings',
      'nav-members': 'members', 'nav-roles': 'roles', 'nav-menus': 'menus'
    };
    var perms = adminPerms();
    Object.keys(navPermMap).forEach(function(navId) {
      var el = document.getElementById(navId);
      if (el) el.style.display = perms.indexOf(navPermMap[navId]) >= 0 ? '' : 'none';
    });
    if (navPermMap[currentNavId] && perms.indexOf(navPermMap[currentNavId]) < 0) {
      window.location.replace(memberFirstPage(perms));
      return;
    }
  }
  applyAdminMenuCustomization();
  var appNav = document.getElementById('nav-applications');
  if (appNav) {
    var pendingCnt = scopedApplications().filter(function(a) { return a.status === 'PENDING'; }).length;
    var badge = appNav.querySelector('.nav-pending-badge');
    if (pendingCnt > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'nav-pending-badge';
        badge.style.cssText = 'margin-left:auto; padding:1px 7px; border-radius:999px; font-size:11px; font-weight:700; background:#FFF1E6; color:#FF5C28;';
        appNav.appendChild(badge);
      }
      badge.textContent = pendingCnt;
    } else if (badge) {
      badge.remove();
    }
  }
  document.querySelectorAll('.sidebar-menu-item').forEach(function(el) { el.classList.remove('active'); });
  var activeItem = document.getElementById(currentNavId);
  if (activeItem) activeItem.classList.add('active');
  syncAdminSidebarIdentity();
  renderAdminDemoToolkit();
}
