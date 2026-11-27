import { useEffect, useState } from 'react';
import { ShieldCheck, LayoutDashboard, ScanSearch, Globe, LockKeyhole, History, LogOut, Activity, AlertTriangle, CheckCircle2, ArrowUpRight, Menu, X } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const getToken = () => localStorage.getItem('cg_token');
async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}), ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}
function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('cg_user') || 'null'));
  const [page, setPage] = useState('Overview');
  const [history, setHistory] = useState([]);
  const [summary, setSummary] = useState({ total: 0, high: 0, medium: 0, low: 0 });
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [auth, setAuth] = useState({ name: '', email: '', password: '' });
  const [mobileOpen, setMobileOpen] = useState(false);

  async function refresh() {
    if (!getToken()) return;
    try { const [h, s] = await Promise.all([api('/scans/history'), api('/scans/summary')]); setHistory(h); setSummary(s); } catch (e) { setError(e.message); }
  }
  useEffect(() => { if (user) refresh(); }, [user]);
  async function submitAuth(e) {
    e.preventDefault(); setError('');
    try {
      const data = await api(`/auth/${authMode}`, { method: 'POST', body: JSON.stringify(auth) });
      localStorage.setItem('cg_token', data.token); localStorage.setItem('cg_user', JSON.stringify(data.user)); setUser(data.user);
    } catch (e) { setError(e.message); }
  }
  async function scan(kind) {
    setBusy(true); setError(''); setResult(null);
    try { const data = await api(`/scans/${kind}`, { method: 'POST', body: JSON.stringify({ url }) }); setResult(data); await refresh(); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  function logout() { localStorage.removeItem('cg_token'); localStorage.removeItem('cg_user'); setUser(null); setHistory([]); }
  const nav = [{ name: 'Overview', icon: LayoutDashboard }, { name: 'URL Scanner', icon: ScanSearch }, { name: 'Header Checker', icon: Globe }, { name: 'Password Analyzer', icon: LockKeyhole }, { name: 'Scan History', icon: History }];
  if (!user) return <div className="auth-wrap"><div className="auth-card"><div className="brand"><span className="brand-icon"><ShieldCheck/></span><span>CYBER<span className="mint">GUARD</span></span></div><p className="eyebrow">YOUR PERSONAL SECURITY CENTER</p><h1>{authMode === 'login' ? 'Welcome back.' : 'Create your account.'}</h1><p className="muted">Monitor risks. Strengthen your digital presence.</p><form onSubmit={submitAuth} className="auth-form">{authMode === 'register' && <input placeholder="Full name" value={auth.name} onChange={e=>setAuth({...auth,name:e.target.value})} required/>}<input type="email" placeholder="Email address" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})} required/><input type="password" placeholder="Password (8+ characters)" minLength="8" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})} required/><button className="primary full">{authMode === 'login' ? 'Sign in' : 'Create account'} <ArrowUpRight size={17}/></button></form>{error && <p className="error">{error}</p>}<p className="muted center">{authMode === 'login' ? "New to CyberGuard?" : 'Already have an account?'} <button className="link" onClick={()=>{setAuthMode(authMode==='login'?'register':'login');setError('')}}>{authMode==='login'?'Create account':'Sign in'}</button></p><p className="tiny center">Educational security toolkit · Not a substitute for a professional audit</p></div></div>;

  const scoreCards = [{ label: 'Total scans', value: summary.total, icon: Activity, tone: 'mint' }, { label: 'High risk', value: summary.high, icon: AlertTriangle, tone: 'red' }, { label: 'Medium risk', value: summary.medium, icon: Activity, tone: 'amber' }, { label: 'Low risk', value: summary.low, icon: CheckCircle2, tone: 'blue' }];
  const title = page === 'Overview' ? 'Security overview' : page;
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}><div className="brand"><span className="brand-icon"><ShieldCheck/></span><span>CYBER<span className="mint">GUARD</span></span><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div><div className="side-label">WORKSPACE</div>{nav.map(n=><button key={n.name} className={`nav-item ${page===n.name?'active':''}`} onClick={()=>{setPage(n.name);setMobileOpen(false);setResult(null);setError('')}}><n.icon size={18}/>{n.name}{n.name==='Scan History'&&<span className="nav-count">{history.length}</span>}</button>)}<div className="side-bottom"><div className="secure-card"><div className="secure-icon"><ShieldCheck size={18}/></div><b>You're protected</b><p>Your security workspace is active.</p><span className="online-dot">SYSTEM ONLINE</span></div><button className="nav-item logout" onClick={logout}><LogOut size={18}/>Sign out</button></div></aside>
    <main className="main"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div><p className="eyebrow">CYBERGUARD / WORKSPACE</p><h2>{title}</h2></div><div className="top-user"><span className="status-dot"/> <span className="muted">System operational</span><div className="avatar">{user.name?.[0]?.toUpperCase()}</div></div></header>
    <div className="content">
      {page==='Overview' && <><section className="welcome"><div><p className="eyebrow mint">SECURITY COMMAND CENTER</p><h1>Stay ahead of<br/><span className="mint">digital threats.</span></h1><p className="muted">A clearer view of your digital security posture starts here.</p><button className="primary" onClick={()=>setPage('URL Scanner')}>Run a security scan <ArrowUpRight size={17}/></button></div><div className="orb"><div className="orb-inner"><ShieldCheck size={58}/><span>CYBER<br/>DEFENSE</span></div></div><div className="welcome-grid"/></section><div className="section-heading"><div><p className="eyebrow">YOUR ACTIVITY</p><h3>Security at a glance</h3></div><span className="muted tiny">All time</span></div><div className="stats-grid">{scoreCards.map(c=><div className="stat-card" key={c.label}><div className={`stat-icon ${c.tone}`}><c.icon size={19}/></div><p>{c.label}</p><strong>{c.value}</strong><span className="tiny muted">Recorded in your workspace</span></div>)}</div><div className="lower-grid"><div className="panel"><div className="panel-head"><div><p className="eyebrow">QUICK ACTIONS</p><h3>Security tools</h3></div><span className="pill">4 tools</span></div><div className="tool-list">{[{name:'URL risk scanner',desc:'Inspect suspicious links',icon:ScanSearch,page:'URL Scanner'},{name:'Security header checker',desc:'Review website response headers',icon:Globe,page:'Header Checker'},{name:'Password analyzer',desc:'Evaluate password strength locally',icon:LockKeyhole,page:'Password Analyzer'}].map(t=><button className="tool-row" key={t.name} onClick={()=>setPage(t.page)}><span className="tool-icon"><t.icon size={19}/></span><span><b>{t.name}</b><small>{t.desc}</small></span><ArrowUpRight size={17}/></button>)}</div></div><div className="panel"><div className="panel-head"><div><p className="eyebrow">RECENT ACTIVITY</p><h3>Latest scans</h3></div><button className="link" onClick={()=>setPage('Scan History')}>View all</button></div>{history.slice(0,4).length ? history.slice(0,4).map(item=><ScanRow key={item._id} item={item}/>) : <div className="empty"><ShieldCheck size={28}/><p>No scans yet</p><small>Your scan activity will appear here.</small></div>}</div></div></>}
      {['URL Scanner','Header Checker'].includes(page) && <div className="tool-page"><div className="page-intro"><div className="large-tool-icon">{page==='URL Scanner'?<ScanSearch/>:<Globe/>}</div><p className="eyebrow mint">SECURITY TOOL</p><h1>{page==='URL Scanner'?'Analyze a suspicious URL':'Review website security headers'}</h1><p className="muted">{page==='URL Scanner'?'Check a URL for common suspicious patterns using transparent heuristics.':'Check for a set of recommended HTTP security headers.'}</p></div><div className="panel scan-panel"><label>Website URL</label><div className="url-input"><Globe size={18}/><input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://example.com"/></div><button className="primary" disabled={busy||!url.trim()} onClick={()=>scan(page==='URL Scanner'?'url':'headers')}>{busy?'Analyzing...':'Start analysis'} <ArrowUpRight size={17}/></button><p className="tiny muted">Only scan websites you own or are authorized to assess.</p></div>{result&&<div className="panel result-panel"><div className="result-top"><div><p className="eyebrow">ANALYSIS RESULT</p><h3>{result.risk} risk indicators</h3></div><div className={`risk-score ${result.risk.toLowerCase()}`}>{result.score}<small>/100</small></div></div><div className="progress"><span style={{width:`${result.score}%`}}/></div><ul className="findings">{result.findings.map((f,i)=><li key={i}><AlertTriangle size={16}/>{f}</li>)}</ul><p className="tiny muted">Heuristic result only. It cannot confirm whether a site is malicious or safe.</p></div>}{error&&<p className="error">{error}</p>}</div>}
      {page==='Password Analyzer' && <PasswordTool/>}
      {page==='Scan History' && <div className="panel"><div className="panel-head"><div><p className="eyebrow">YOUR RECORDS</p><h3>Scan history</h3></div><span className="pill">{history.length} records</span></div>{history.length?history.map(item=><ScanRow key={item._id} item={item}/>):<div className="empty"><History size={28}/><p>No scan history yet</p><small>Run your first scan to see it here.</small></div>}</div>}
      <footer>© 2026 CyberGuard <span>Built for safer digital experiences</span></footer>
    </div></main>
  </div>;
}
function ScanRow({item}) { return <div className="history-row"><span className={`risk-dot ${item.risk.toLowerCase()}`}/><div className="history-main"><b>{item.type==='url'?'URL analysis':'Header analysis'}</b><small>{item.target}</small></div><span className={`risk-label ${item.risk.toLowerCase()}`}>{item.risk}</span><time>{new Date(item.createdAt).toLocaleDateString()}</time></div>; }
function PasswordTool() {
  const [password,setPassword]=useState('');
  const checks=[password.length>=12,/[a-z]/.test(password),/[A-Z]/.test(password),/[0-9]/.test(password),/[^A-Za-z0-9]/.test(password)];
  const score=checks.filter(Boolean).length;
  const label=!password?'Waiting for input':score<=2?'Weak':score<=3?'Fair':score===4?'Strong':'Very strong';
  return <div className="tool-page"><div className="page-intro"><div className="large-tool-icon"><LockKeyhole/></div><p className="eyebrow mint">LOCAL PASSWORD CHECK</p><h1>Build stronger passwords.</h1><p className="muted">Your password is evaluated in this browser and is never sent to the server.</p></div><div className="panel password-panel"><label>Enter a test password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Type a password to analyze"/><div className="strength-head"><b>{label}</b><span>{score}/5 checks</span></div><div className="strength-bars">{checks.map((v,i)=><span key={i} className={v?'filled':''}/>)}</div><div className="check-list">{['At least 12 characters','Contains lowercase letters','Contains uppercase letters','Contains numbers','Contains special characters'].map((v,i)=><p key={v} className={checks[i]?'passed':''}>{checks[i]?'✓':'○'} {v}</p>)}</div><p className="tiny muted">Avoid reusing passwords. Consider using a reputable password manager. This simple meter is not a breach check.</p></div></div>;
}
export default App;
