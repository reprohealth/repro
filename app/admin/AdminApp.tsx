'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Portrait from '@/components/Portrait';
import { naira } from '@/lib/format';
import type { Person, PersonGroup } from '@/lib/people-types';

const DAILY_EMAIL_LIMIT = 100; // Resend free plan.

type Api = { success: boolean; message?: string; [k: string]: unknown };

async function api(path: string, init: RequestInit = {}): Promise<Api> {
  const res = await fetch(path, {
    ...init,
    headers: init.body instanceof FormData ? init.headers : { 'Content-Type': 'application/json', ...(init.headers || {}) },
  });
  const data = (await res.json().catch(() => ({ success: false, message: 'Unexpected response from server.' }))) as Api;
  if (res.status === 401) window.dispatchEvent(new Event('admin:signed-out'));
  return data;
}

const tabs = ['Overview', 'Newsletter', 'People', 'Subscribers', 'Donations'] as const;
type Tab = (typeof tabs)[number];

function AdminLogo() {
  return <Image src="/logo.png" width={340} height={142} alt="Repro Health & Wellness Foundation" unoptimized className="admin-logo" />;
}

export default function AdminApp({ initialEmail }: { initialEmail: string | null }) {
  const [email, setEmail] = useState<string | null>(initialEmail);
  const signedIn = email !== null;
  const setSignedIn = (v: false) => { if (!v) setEmail(null); };
  const [tab, setTab] = useState<Tab>('Overview');

  useEffect(() => {
    const out = () => setSignedIn(false);
    window.addEventListener('admin:signed-out', out);
    return () => window.removeEventListener('admin:signed-out', out);
  }, []);

  if (!signedIn) return <Login onDone={setEmail} />;

  return (
    <div className="admin admin-shell">
      <aside className="admin-side">
        <div className="admin-brand"><AdminLogo /><small>Admin · {email}</small></div>
        <div className="admin-tabs" role="tablist" aria-label="Admin sections">
          {tabs.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
        <div style={{ marginTop: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a href="/" className="btn btn-sm btn-ghost">View site</a>
          <button className="btn btn-sm btn-ghost"
            onClick={async () => { await fetch('/api/admin/login', { method: 'DELETE' }); setSignedIn(false); }}>
            Sign out
          </button>
        </div>
      </aside>
      <main className="admin-main">
        {tab === 'Overview' && <Overview go={setTab} />}
        {tab === 'Newsletter' && <Newsletter />}
        {tab === 'People' && <People />}
        {tab === 'Subscribers' && <Subscribers />}
        {tab === 'Donations' && <Donations />}
      </main>
    </div>
  );
}

/* ---------------- shared bits ---------------- */

function Notice({ status }: { status: { type: 'ok' | 'err' | 'info'; text: string } | null }) {
  return <div aria-live="polite">{status && <div className={`notice ${status.type}`} style={{ marginBlock: 12 }}>{status.text}</div>}</div>;
}

function useList<T>(path: string) {
  const [rows, setRows] = useState<T[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setRows(null);
    const d = await api(path);
    if (!d.success) { setError(d.message || 'Could not load.'); setRows([]); return; }
    setError('');
    setRows(d.data as T[]);
    setTotal(Number(d.total ?? (d.data as T[]).length));
  }, [path]);
  useEffect(() => { load(); }, [load]);
  return { rows, total, error, reload: load };
}

function Table({ head, children, empty, loading, colSpan }: { head: string[]; children: React.ReactNode; empty: boolean; loading: boolean; colSpan?: number }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {loading ? <tr><td colSpan={colSpan ?? head.length} className="muted">Loading…</td></tr>
            : empty ? <tr><td colSpan={colSpan ?? head.length} className="muted">Nothing here yet.</td></tr>
            : children}
        </tbody>
      </table>
    </div>
  );
}

const shortDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

/* ---------------- login ---------------- */

function Login({ onDone }: { onDone: (email: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError('');
    const fd = new FormData(e.currentTarget);
    const d = await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ email: fd.get('email'), password: fd.get('password') }) });
    setBusy(false);
    if (d.success) onDone(String(d.email || fd.get('email'))); else setError(d.message || 'Sign-in failed.');
  }
  return (
    <div className="admin admin-login">
      <form className="letter-card form-grid" onSubmit={submit}>
        <div>
          <AdminLogo />
          <h1 className="display-3" style={{ marginTop: 20 }}>Admin sign-in</h1>
        </div>
        <div className="field"><label htmlFor="a-user">Email</label><input id="a-user" className="input" type="email" name="email" autoComplete="username" required /></div>
        <div className="field"><label htmlFor="a-pass">Password</label><input id="a-pass" className="input" type="password" name="password" autoComplete="current-password" required /></div>
        {error && <div className="notice err" role="alert">{error}</div>}
        <button className="btn btn-block" disabled={busy}>{busy && <span className="spinner" />} Sign in</button>
        <p className="small muted" style={{ margin: 0 }}>Forgotten your password? Ask another admin to reset it in Supabase (Authentication → Users).</p>
      </form>
    </div>
  );
}

/* ---------------- overview ---------------- */

type OverviewData = { active_subscribers: number; donation_count: number; amount_raised: number; emails_sent_today: number };

function Overview({ go }: { go: (t: Tab) => void }) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/api/admin/overview').then((d) => (d.success ? setData(d.data as OverviewData) : setError(d.message || 'Could not load.'))); }, []);
  return (
    <>
      <h1>Overview</h1>
      {error && <div className="notice err">{error}</div>}
      <div className="stat-grid">
        <div className="stat"><span>Raised</span><b>{data ? naira(data.amount_raised) : '—'}</b></div>
        <div className="stat"><span>Gifts</span><b>{data?.donation_count ?? '—'}</b></div>
        <div className="stat"><span>Subscribers</span><b>{data?.active_subscribers ?? '—'}</b></div>
        <div className="stat"><span>Emails today</span><b>{data ? `${data.emails_sent_today}/${DAILY_EMAIL_LIMIT}` : '—'}</b></div>
      </div>
      <h2>Quick actions</h2>
      <div className="row-actions">
        <button className="btn" onClick={() => go('Newsletter')}>Write a newsletter</button>
        <button className="btn btn-ghost" onClick={() => go('People')}>Add a board member</button>
        <button className="btn btn-ghost" onClick={() => go('Donations')}>See donations</button>
      </div>
    </>
  );
}

/* ---------------- newsletter ---------------- */

type Campaign = { id: string; subject: string; status: string; total_sent: number; total_failed: number; is_public: boolean; sent_at: string | null; created_at: string };
type Log = { subscriber_email: string; status: string; error_message: string | null; sent_at: string };

const starter = `<p>Here is what has been happening at the foundation this month.</p>

<h2>A headline</h2>
<p>A short paragraph. Keep it warm and specific.</p>

<p><a href="https://example.org/donate">Support the next family →</a></p>

<p>With gratitude,<br>The Repro Health team</p>`;

function Newsletter() {
  const [subject, setSubject] = useState('');
  const [preview, setPreview] = useState('');
  const [body, setBody] = useState(starter);
  const [isPublic, setIsPublic] = useState(true);
  const [testTo, setTestTo] = useState('');
  const [busy, setBusy] = useState<'' | 'test' | 'send'>('');
  const [status, setStatus] = useState<{ type: 'ok' | 'err' | 'info'; text: string } | null>(null);
  const [stats, setStats] = useState<OverviewData | null>(null);
  const campaigns = useList<Campaign>('/api/admin/campaigns');
  const [logs, setLogs] = useState<{ id: string; rows: Log[] } | null>(null);

  useEffect(() => { api('/api/admin/overview').then((d) => d.success && setStats(d.data as OverviewData)); }, []);
  const remaining = stats ? DAILY_EMAIL_LIMIT - stats.emails_sent_today : null;

  async function send(test: boolean) {
    if (!test && !confirm(`Send "${subject}" to ${stats?.active_subscribers ?? 'all'} active subscribers? This cannot be undone.`)) return;
    setBusy(test ? 'test' : 'send'); setStatus(null);
    const d = await api('/api/admin/newsletter/send', {
      method: 'POST',
      body: JSON.stringify({ subject, preview_text: preview, body_html: body, is_public: isPublic, ...(test ? { test_email: testTo } : {}) }),
    });
    setBusy('');
    setStatus({ type: d.success ? 'ok' : 'err', text: d.message || (d.success ? 'Done.' : 'Failed.') });
    if (d.success && !test) { setSubject(''); setPreview(''); setBody(starter); campaigns.reload(); }
  }

  async function togglePublic(c: Campaign) {
    const d = await api(`/api/admin/campaigns/${c.id}`, { method: 'PATCH', body: JSON.stringify({ is_public: !c.is_public }) });
    if (d.success) campaigns.reload();
  }

  async function showLogs(id: string) {
    if (logs?.id === id) { setLogs(null); return; }
    const d = await api(`/api/admin/campaigns/${id}`);
    if (d.success) setLogs({ id, rows: d.data as Log[] });
  }

  const previewDoc = `<!doctype html><html><head><style>body{margin:0;padding:24px;background:#f6f4ec;font:16px/1.6 Helvetica,Arial,sans-serif;color:#2b2420}.card{max-width:600px;margin:auto;background:#fff;border:1px solid #e9dfd3}.top{padding:18px 28px;border-bottom:4px solid #f2a33a}.top img{height:60px;width:auto;display:block}.body{padding:28px}h1,h2{font-family:Georgia,serif;font-weight:normal;color:#1f1a17}a{color:#2d5135}</style></head><body><div class="card"><div class="top"><img src="/logo.png" alt=""></div><div class="body"><h1>${subject.replace(/</g, '&lt;') || 'Your subject line'}</h1>${body}</div></div></body></html>`;

  return (
    <>
      <h1>Newsletter</h1>
      {remaining !== null && stats && stats.active_subscribers > remaining && (
        <div className="notice info" style={{ marginBottom: 16 }}>
          You have {stats.active_subscribers} subscribers but {remaining} emails left today on the free Resend plan. Extra sends will fail. Consider upgrading Resend, or send tomorrow.
        </div>
      )}
      <div style={{ display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))' }}>
        <div className="panel form-grid">
          <div className="field"><label htmlFor="n-subj">Subject</label><input id="n-subj" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} placeholder="e.g. Our first grant round is open" /></div>
          <div className="field"><label htmlFor="n-prev">Preview text <span className="opt">(shown in inbox after the subject)</span></label><input id="n-prev" className="input" value={preview} onChange={(e) => setPreview(e.target.value)} maxLength={200} /></div>
          <div className="field">
            <label htmlFor="n-body">Body (HTML: &lt;p&gt;, &lt;h2&gt;, &lt;a&gt;, &lt;ul&gt;, &lt;img&gt;)</label>
            <textarea id="n-body" className="textarea" style={{ minHeight: 320, fontFamily: 'ui-monospace, monospace', fontSize: 14 }} value={body} onChange={(e) => setBody(e.target.value)} />
            <span className="small muted">A greeting with the subscriber&rsquo;s name and an unsubscribe link are added automatically.</span>
          </div>
          <label className="check"><input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} /><span>Publish in the public archive at /newsletter</span></label>
          <div className="inline-form" style={{ marginTop: 0 }}>
            <input className="input" type="email" placeholder="Send a test to…" value={testTo} onChange={(e) => setTestTo(e.target.value)} />
            <button className="btn btn-ghost" disabled={!!busy || !testTo || !subject} onClick={() => send(true)}>{busy === 'test' && <span className="spinner" />} Send test</button>
          </div>
          <Notice status={status} />
          <button className="btn" disabled={!!busy || subject.length < 3 || body.length < 20} onClick={() => send(false)}>
            {busy === 'send' && <span className="spinner" />} Send to {stats?.active_subscribers ?? ''} subscribers
          </button>
        </div>
        <div>
          <p className="label" style={{ margin: '0 0 8px' }}>Preview</p>
          <iframe className="preview-frame" title="Email preview" sandbox="" srcDoc={previewDoc} style={{ minHeight: 640 }} />
        </div>
      </div>

      <h2>Sent letters</h2>
      <Table head={['Subject', 'Status', 'Sent', 'Failed', 'Date', 'Archive', '']} loading={!campaigns.rows} empty={!campaigns.rows?.length}>
        {campaigns.rows?.map((c) => (
          <tr key={c.id}>
            <td>{c.subject}</td>
            <td><span className={`badge ${c.status}`}>{c.status}</span></td>
            <td>{c.total_sent}</td>
            <td>{c.total_failed}</td>
            <td>{shortDate(c.sent_at)}</td>
            <td><button className="btn btn-sm btn-ghost" onClick={() => togglePublic(c)}>{c.is_public ? 'Public' : 'Hidden'}</button></td>
            <td><button className="btn btn-sm btn-ghost" onClick={() => showLogs(c.id)}>{logs?.id === c.id ? 'Hide log' : 'Log'}</button></td>
          </tr>
        ))}
      </Table>
      {logs && (
        <>
          <h2>Delivery log</h2>
          <Table head={['Email', 'Status', 'Error', 'Time']} loading={false} empty={!logs.rows.length}>
            {logs.rows.map((l, i) => (
              <tr key={i}><td>{l.subscriber_email}</td><td><span className={`badge ${l.status}`}>{l.status}</span></td><td>{l.error_message || '—'}</td><td>{new Date(l.sent_at).toLocaleString()}</td></tr>
            ))}
          </Table>
        </>
      )}
    </>
  );
}

/* ---------------- people ---------------- */

const emptyPerson = { full_name: '', role: '', person_group: 'board' as PersonGroup, bio: '', photo_url: '', linkedin_url: '', sort_order: 100, is_published: true };
type Draft = typeof emptyPerson & { id?: string };

function People() {
  const list = useList<Person>('/api/admin/people');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err' | 'info'; text: string } | null>(null);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  function edit(p?: Person) {
    setStatus(null);
    setDraft(p ? { id: p.id, full_name: p.full_name, role: p.role, person_group: p.person_group, bio: p.bio || '', photo_url: p.photo_url || '', linkedin_url: p.linkedin_url || '', sort_order: p.sort_order, is_published: p.is_published } : { ...emptyPerson });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function upload(file: File) {
    setUploading(true); setStatus(null);
    const fd = new FormData(); fd.append('file', file);
    const d = await api('/api/admin/people/photo', { method: 'POST', body: fd });
    setUploading(false);
    if (d.success) set('photo_url', d.url as string); else setStatus({ type: 'err', text: d.message || 'Upload failed.' });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true); setStatus(null);
    const { id, ...row } = draft;
    const d = await api(id ? `/api/admin/people/${id}` : '/api/admin/people', { method: id ? 'PUT' : 'POST', body: JSON.stringify(row) });
    setBusy(false);
    if (d.success) { setDraft(null); setStatus({ type: 'ok', text: 'Saved. The Our People page is updated.' }); list.reload(); }
    else setStatus({ type: 'err', text: d.message || 'Could not save.' });
  }

  async function remove(p: Person) {
    if (!confirm(`Remove ${p.full_name} from the site? This deletes their profile.`)) return;
    const d = await api(`/api/admin/people/${p.id}`, { method: 'DELETE' });
    if (d.success) list.reload(); else setStatus({ type: 'err', text: d.message || 'Could not delete.' });
  }

  return (
    <>
      <div className="toolbar"><h1 style={{ margin: 0 }}>People</h1>{!draft && <button className="btn" onClick={() => edit()}>Add person</button>}</div>
      <p className="muted" style={{ marginTop: 0 }}>Everyone listed here appears on <a className="text-link" href="/our-people" target="_blank">/our-people</a>. Lower order numbers show first.</p>
      <Notice status={status} />

      {draft && (
        <form className="panel form-grid" onSubmit={save} style={{ marginBottom: 28 }}>
          <h2 style={{ margin: 0 }}>{draft.id ? `Edit ${draft.full_name}` : 'New person'}</h2>
          <div className="form-grid two">
            <div className="field"><label htmlFor="p-name">Full name</label><input id="p-name" className="input" required value={draft.full_name} onChange={(e) => set('full_name', e.target.value)} /></div>
            <div className="field"><label htmlFor="p-role">Role / title</label><input id="p-role" className="input" required value={draft.role} onChange={(e) => set('role', e.target.value)} placeholder="e.g. Trustee, Medical Advisor" /></div>
            <div className="field">
              <label htmlFor="p-group">Section</label>
              <select id="p-group" className="select input" value={draft.person_group} onChange={(e) => set('person_group', e.target.value as PersonGroup)}>
                <option value="founder">Founder (featured)</option><option value="board">Board of Trustees</option><option value="team">Team</option><option value="advisor">Advisors</option>
              </select>
            </div>
            <div className="field"><label htmlFor="p-order">Order</label><input id="p-order" className="input" type="number" value={draft.sort_order} onChange={(e) => set('sort_order', Number(e.target.value))} /></div>
          </div>
          <div className="field"><label htmlFor="p-bio">Bio <span className="opt">(blank line between paragraphs)</span></label><textarea id="p-bio" className="textarea" value={draft.bio} onChange={(e) => set('bio', e.target.value)} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '96px 1fr', gap: 16, alignItems: 'center' }}>
            <Portrait name={draft.full_name || '?'} src={draft.photo_url || null} />
            <div className="form-grid">
              <div className="field">
                <label htmlFor="p-photo">Photo <span className="opt">(JPG/PNG/WebP, under 2 MB)</span></label>
                <input id="p-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
                {uploading && <span className="small muted">Uploading…</span>}
              </div>
              {draft.photo_url && <button type="button" className="btn btn-sm btn-ghost" style={{ justifySelf: 'start' }} onClick={() => set('photo_url', '')}>Remove photo</button>}
            </div>
          </div>
          <div className="field"><label htmlFor="p-li">LinkedIn URL <span className="opt">(optional)</span></label><input id="p-li" className="input" type="url" value={draft.linkedin_url} onChange={(e) => set('linkedin_url', e.target.value)} placeholder="https://www.linkedin.com/in/…" /></div>
          <label className="check"><input type="checkbox" checked={draft.is_published} onChange={(e) => set('is_published', e.target.checked)} /><span>Show on the website</span></label>
          <div className="row-actions">
            <button className="btn" disabled={busy || uploading}>{busy && <span className="spinner" />} Save</button>
            <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="panel">
        {!list.rows ? <p className="muted">Loading…</p> : !list.rows.length ? <p className="muted">No one yet. Add the founder first.</p> : list.rows.map((p) => (
          <div key={p.id} className="person-row">
            <Portrait name={p.full_name} src={p.photo_url} />
            <div>
              <b>{p.full_name}</b> {!p.is_published && <span className="badge">Hidden</span>}
              <div className="small muted">{p.role} · {p.person_group} · order {p.sort_order}</div>
            </div>
            <div className="row-actions">
              <button className="btn btn-sm btn-ghost" onClick={() => edit(p)}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={() => remove(p)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------------- lists ---------------- */

type Subscriber = { id: string; email: string; name: string | null; is_active: boolean; source: string | null; subscribed_at: string };

function Subscribers() {
  const [filter, setFilter] = useState('active');
  const list = useList<Subscriber>(`/api/admin/subscribers?limit=100&filter=${filter}`);
  return (
    <>
      <div className="toolbar">
        <h1 style={{ margin: 0 }}>Subscribers <span className="muted" style={{ fontSize: '1rem' }}>{list.rows ? `(${list.total})` : ''}</span></h1>
        <div className="row-actions">
          <select className="select input" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter">
            <option value="active">Active</option><option value="inactive">Unsubscribed</option><option value="">All</option>
          </select>
          <a className="btn btn-sm btn-ghost" href={`/api/admin/subscribers?format=csv&filter=${filter}`}>Export CSV</a>
        </div>
      </div>
      {list.error && <div className="notice err">{list.error}</div>}
      <Table head={['Email', 'Name', 'Status', 'Source', 'Joined']} loading={!list.rows} empty={!list.rows?.length}>
        {list.rows?.map((s) => (
          <tr key={s.id}><td>{s.email}</td><td>{s.name || '—'}</td><td><span className={`badge ${s.is_active ? 'active' : 'inactive'}`}>{s.is_active ? 'Active' : 'Unsubscribed'}</span></td><td>{s.source || '—'}</td><td>{shortDate(s.subscribed_at)}</td></tr>
        ))}
      </Table>
    </>
  );
}

type Donation = { id: string; donor_name: string | null; donor_email: string | null; amount_naira: number; status: string; payment_purpose: string; paystack_reference: string; created_at: string };

function Donations() {
  const list = useList<Donation>('/api/admin/donations?limit=100');
  return (
    <>
      <h1>Donations <span className="muted" style={{ fontSize: '1rem' }}>{list.rows ? `(${list.total})` : ''}</span></h1>
      {list.error && <div className="notice err">{list.error}</div>}
      <Table head={['Donor', 'Email', 'Amount', 'Toward', 'Status', 'Date', 'Reference']} loading={!list.rows} empty={!list.rows?.length}>
        {list.rows?.map((d) => (
          <tr key={d.id}>
            <td>{d.donor_name || 'Anonymous'}</td><td>{d.donor_email || '—'}</td><td><b>{naira(d.amount_naira)}</b></td><td>{d.payment_purpose}</td>
            <td><span className={`badge ${d.status}`}>{d.status}</span></td><td>{shortDate(d.created_at)}</td><td className="small muted">{d.paystack_reference}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
