import { MOCK_DEPARTMENTS, MOCK_ROLES, MOCK_USERS, MOCK_CATEGORIES, MOCK_CATEGORY_TREE, MOCK_LOCATIONS, buildLocationTree } from './mockDataCore';
import { MOCK_ITEMS, MOCK_ASSETS, MOCK_VENDORS, MOCK_ORDERS, MOCK_AUDITS, MOCK_LEDGER } from './mockDataAssets';

const STORAGE_KEY = 'storage_mgmt_auth_session';
const DEPT_KEY = 'storage_mgmt_active_dept_id';

let liveAssets = [...MOCK_ASSETS];
let liveItems = [...MOCK_ITEMS];
let liveOrders = [...MOCK_ORDERS];
let liveAudits = [...MOCK_AUDITS];
let liveLocations = [...MOCK_LOCATIONS];
let liveCategories = [...MOCK_CATEGORIES];
let liveLedger = [...MOCK_LEDGER];

export function installMockInterceptor() {
  if (typeof window === 'undefined') return;

  try {
    if (!localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          access_token: 'mock_demo_access_token',
          refresh_token: 'mock_demo_refresh_token',
          user: MOCK_USERS[0],
          remember: true,
        })
      );
    }
    if (!localStorage.getItem(DEPT_KEY)) {
      localStorage.setItem(DEPT_KEY, 'dept-infra');
    }
  } catch {
    // Ignore storage issues
  }

  const originalFetch = window.fetch;
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

    if (!urlStr.includes('/api/')) {
      return originalFetch(input, init);
    }

    const method = (init?.method || 'GET').toUpperCase();
    let bodyData: any = {};
    if (init?.body && typeof init.body === 'string') {
      try { bodyData = JSON.parse(init.body); } catch { /* ignore non-json */ }
    }

    let payload: unknown = { success: true };

    if (urlStr.includes('/api/v1/auth/status')) {
      payload = { is_setup_completed: true };
    } else if (urlStr.includes('/api/v1/auth/refresh') || urlStr.includes('/api/v1/auth/login')) {
      payload = { access_token: 'mock_demo_token', refresh_token: 'mock_refresh', user: MOCK_USERS[0] };
    } else if (urlStr.includes('/api/v1/auth/me')) {
      payload = MOCK_USERS[0];
    } else if (urlStr.includes('/api/v1/departments/my')) {
      payload = [
        { id: 'ud-1', user_id: 'usr-admin-1', department_id: 'dept-infra', role: 'manager', is_primary: true },
        { id: 'ud-2', user_id: 'usr-admin-1', department_id: 'dept-net', role: 'manager', is_primary: false },
        { id: 'ud-3', user_id: 'usr-admin-1', department_id: 'dept-sec', role: 'manager', is_primary: false }
      ];
    } else if (urlStr.includes('/api/v1/departments')) {
      payload = MOCK_DEPARTMENTS;
    } else if (urlStr.includes('/api/v1/locations/tree')) {
      payload = buildLocationTree(liveLocations);
    } else if (urlStr.includes('/api/v1/locations')) {
      payload = liveLocations;
    } else if (urlStr.includes('/api/v1/categories')) {
      payload = urlStr.includes('flat=false') ? MOCK_CATEGORY_TREE : liveCategories;
    } else if (urlStr.includes('/api/v1/items')) {
      if (method === 'POST') {
        const newItem = { ...bodyData, id: `item-dyn-${Date.now()}`, total_on_hand: bodyData.total_on_hand || 1, created_at: new Date().toISOString() };
        liveItems = [newItem, ...liveItems];
        payload = newItem;
      } else {
        payload = liveItems;
      }
    } else if (urlStr.includes('/api/v1/assets')) {
      if (method === 'POST') {
        if (urlStr.includes('/mount')) {
          const id = urlStr.split('/assets/')[1].split('/')[0];
          liveAssets = liveAssets.map(a => a.id === id ? { ...a, location_id: bodyData.rack_location_id, rack_unit_start: bodyData.rack_unit_start, status: 'deployed' } : a);
          payload = liveAssets.find(a => a.id === id) || { success: true };
        } else if (urlStr.includes('/relocate')) {
          const id = urlStr.split('/assets/')[1].split('/')[0];
          liveAssets = liveAssets.map(a => a.id === id ? { ...a, location_id: bodyData.dest_location_id || bodyData.location_id } : a);
          payload = liveAssets.find(a => a.id === id) || { success: true };
        } else {
          const newAsset = { ...bodyData, id: `ast-dyn-${Date.now()}`, asset_tag: bodyData.asset_tag || `TAG-DEMO-${Date.now().toString().slice(-4)}`, status: bodyData.status || 'in_stock', created_at: new Date().toISOString() };
          liveAssets = [newAsset, ...liveAssets];
          payload = newAsset;
        }
      } else if (method === 'DELETE') {
        const id = urlStr.split('/assets/')[1]?.split('?')[0];
        liveAssets = liveAssets.filter(a => a.id !== id);
        payload = { message: 'Asset deleted (Session in-memory)' };
      } else {
        payload = liveAssets;
      }
    } else if (urlStr.includes('/api/v1/orders')) {
      if (method === 'POST') {
        const newOrder = { ...bodyData, id: `po-dyn-${Date.now()}`, order_number: `PO-DEMO-${Date.now().toString().slice(-4)}`, status: 'draft', created_at: new Date().toISOString() };
        liveOrders = [newOrder, ...liveOrders];
        payload = newOrder;
      } else {
        payload = liveOrders;
      }
    } else if (urlStr.includes('/api/v1/vendors')) {
      payload = MOCK_VENDORS;
    } else if (urlStr.includes('/api/v1/audits')) {
      payload = liveAudits;
    } else if (urlStr.includes('/api/v1/users/permissions-catalog')) {
      payload = [{ group: 'assets', label: 'Tài Sản', permissions: [{ id: 'assets:view', label: 'Xem tài sản' }] }];
    } else if (urlStr.includes('/api/v1/users')) {
      payload = MOCK_USERS;
    } else if (urlStr.includes('/api/v1/roles')) {
      payload = MOCK_ROLES;
    } else if (urlStr.includes('/api/v1/ledger')) {
      payload = liveLedger;
    } else if (urlStr.includes('/api/v1/sync/')) {
      payload = { changes: [], timestamp: new Date().toISOString() };
    } else if (urlStr.includes('/api/v1/system/numbering-rules')) {
      payload = [];
    } else if (method !== 'GET') {
      payload = { success: true, message: 'Đã cập nhật vào bộ nhớ tạm (In-memory session)' };
    }

    return new Response(JSON.stringify({ data: payload }), {
      status: 200,
      statusText: 'OK',
      headers: { 'Content-Type': 'application/json' },
    });
  };

  injectReturnBar();
}

function injectReturnBar() {
  if (document.getElementById('portfolio-return-bar')) return;
  const bar = document.createElement('div');
  bar.id = 'portfolio-return-bar';
  bar.style.cssText = `
    position: fixed;
    bottom: 16px;
    right: 16px;
    z-index: 99999;
    display: flex;
    align-items: center;
    gap: 10px;
    background: rgba(15, 23, 42, 0.92);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(16, 185, 129, 0.4);
    padding: 8px 14px;
    border-radius: 9999px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.6);
    font-family: ui-sans-serif, system-ui, sans-serif;
    font-size: 12px;
  `;

  bar.innerHTML = `
    <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:#10b981; box-shadow:0 0 8px #10b981;"></span>
    <span style="color:#94a3b8; font-weight:500;">Offline Single-File Demo (100% In-Memory)</span>
    <span style="color:#475569;">|</span>
    <a href="../../index.html#projects" style="color:#34d399; font-weight:600; text-decoration:none; display:flex; align-items:center; gap:4px;">
      <span>&larr; Portfolio JunMystery</span>
    </a>
  `;
  document.body.appendChild(bar);
}
