/*
 * KORA SHARED STORE (Supabase Real-Time + LocalStorage Fallback)
 * ----------------------------------------------------------------
 * 1. Run `supabase-schema.sql` in your Supabase SQL Editor.
 * 2. Paste your `SUPABASE_URL` and `SUPABASE_ANON_KEY` below to enable live multi-device sync.
 * 3. If left as placeholders, it automatically uses localStorage so you can test right away.
 */
window.KoraStore = (function () {
  const SUPABASE_URL = 'https://jprjjkqhmemqpguzzcov.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_P1CWyGPKYGlFOc12skE4xw__EU54PMv';

  const KEY = 'kora_separate_links_state_v1';
  const defaults = {
    siteActive: {
      lumora_store: true,
      tokkumaa_association: true,
      afoosha_tokkummaa: true
    },
    categories: [
      { id: 'HEALTH', label: 'Hospitals & Clinics' },
      { id: 'RENTAL', label: 'Property & House Rentals' },
      { id: 'SERVICE', label: 'Technicians & Brokers' },
      { id: 'FURNITURE', label: 'Furniture & Craft' },
      { id: 'BUY_SELL', label: 'Global Buy & Sell' }
    ],
    members: [
      { id: 1, name: 'Abebe Kebede', phone: '+251 911 234567', platform: 'afoosha_tokkummaa', lang: 'am', status: 'approved', isPro: false, contrib: 1200 },
      { id: 2, name: 'Chaltu Tadesse', phone: '+251 922 345678', platform: 'tokkumaa_association', lang: 'om', status: 'approved', isPro: false, contrib: 2500 },
      { id: 3, name: 'Dawit Mekonnen', phone: '+251 933 456789', platform: 'lumora_store', lang: 'en', status: 'approved', isPro: true, contrib: 0 },
      { id: 4, name: 'Hanna Girma', phone: '+251 944 567890', platform: 'afoosha_tokkummaa', lang: 'am', status: 'pending', isPro: false, contrib: 500 },
      { id: 5, name: 'Bikila Lemma', phone: '+251 955 678901', platform: 'tokkumaa_association', lang: 'om', status: 'pending', isPro: false, contrib: 2500 },
      { id: 6, name: 'Sara Alemu', phone: '+251 966 789012', platform: 'lumora_store', lang: 'en', status: 'approved', isPro: false, contrib: 0 }
    ],
    listings: [
      {
        id: 'l1', category: 'HEALTH', title: 'Addis Cardiac & Specialized Clinic (24/7)',
        price: '600 ETB', location: 'Addis Ababa, Bole', author: 'Dawit Mekonnen', isPro: true,
        desc: 'Diagnostic imaging, specialist consultations, and 24/7 care.',
        img: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'l2', category: 'RENTAL', title: 'Modern 3-Bedroom Apartment in Kazanchis',
        price: '55,000 ETB / mo', location: 'Addis Ababa', author: 'Sara Alemu', isPro: false,
        desc: 'Spacious apartment with backup power and parking.',
        img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80'
      }
    ]
  };

  function isSupabaseConfigured() {
    return (
      typeof SUPABASE_URL === 'string' &&
      SUPABASE_URL.startsWith('https://') &&
      !SUPABASE_URL.includes('YOUR_SUPABASE_PROJECT_URL') &&
      typeof SUPABASE_ANON_KEY === 'string' &&
      SUPABASE_ANON_KEY.length > 20 &&
      !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')
    );
  }

  function get() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(defaults));
    } catch (e) {
      return JSON.parse(JSON.stringify(defaults));
    }
  }

  function set(val) {
    localStorage.setItem(KEY, JSON.stringify(val));
    if (isSupabaseConfigured()) {
      syncToSupabase(val);
    }
  }

  async function syncToSupabase(stateObj) {
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/kora_system_state?on_conflict=id`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Prefer': 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify({ id: 'main', payload: stateObj, updated_at: new Date().toISOString() })
      });
    } catch (err) {
      console.warn('Supabase sync warning:', err);
    }
  }

  async function pullFromSupabase() {
    if (!isSupabaseConfigured()) return;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/kora_system_state?id=eq.main&select=payload`, {
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      });
      if (!res.ok) return;
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0 && rows[0].payload) {
        localStorage.setItem(KEY, JSON.stringify(rows[0].payload));
        if (typeof window.render === 'function') window.render();
      }
    } catch (err) {
      console.warn('Supabase pull warning:', err);
    }
  }

  if (!localStorage.getItem(KEY)) {
    localStorage.setItem(KEY, JSON.stringify(defaults));
  }

  if (isSupabaseConfigured()) {
    pullFromSupabase();
    setInterval(pullFromSupabase, 6000);
  }

  return { get, set, pullFromSupabase, isSupabaseConfigured };
})();
