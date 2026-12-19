import { useEffect, useMemo, useState } from 'react';
import { api, getToken } from './api';
import { Check, Circle, Clock3, LayoutDashboard, ListTodo, LogOut, Plus, Search, Settings, Trash2, Pencil, X, CalendarDays, Flag, UserRound, ChevronDown, Menu, CheckCircle2, AlertCircle } from 'lucide-react';

const emptyForm = { title: '', description: '', priority: 'Medium', dueAt: '' };
const dateLabel = value => value ? new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'No due date';
const isOverdue = task => !task.completed && task.dueAt && new Date(task.dueAt) < new Date();
const initials = name => (name || 'U').split(' ').map(x => x[0]).slice(0,2).join('').toUpperCase();

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name:'', email:'', password:'' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async e => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const data = await api(`/auth/${mode === 'login' ? 'login' : 'register'}`, { method:'POST', body:JSON.stringify(form) });
      localStorage.setItem('getfly_token', data.token); onAuth(data.user);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  return <div className="auth-shell"><div className="auth-art"><div className="brand brand-light"><span className="brand-mark">d.</span><span>daylist</span></div><div className="art-copy"><span className="eyebrow">MAKE SPACE FOR WHAT MATTERS</span><h1>Small steps.<br/>Big progress.</h1><p>Your day, thoughtfully organized. Keep every task in focus and make time for the work that matters.</p><div className="art-note"><CheckCircle2 size={18}/> A little progress every day adds up.</div></div><div className="art-orb orb-one"/><div className="art-orb orb-two"/></div><div className="auth-panel"><div className="auth-card"><div className="brand"><span className="brand-mark">d.</span><span>daylist</span></div><span className="eyebrow muted">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</span><h2>{mode === 'login' ? 'Sign in to your space' : 'Create your account'}</h2><p className="subtle">{mode === 'login' ? 'Pick up right where you left off.' : 'A clearer day starts with a free account.'}</p><form onSubmit={submit} className="form-stack">{mode === 'register' && <label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Alex Morgan"/></label>}<label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input required minLength="8" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/></label>{error && <div className="alert"><AlertCircle size={16}/>{error}</div>}<button className="primary full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}<span>→</span></button></form><p className="switch-auth">{mode === 'login' ? "Don't have an account?" : 'Already have an account?'} <button onClick={()=>{setMode(mode==='login'?'register':'login');setError('')}}>{mode==='login'?'Create one':'Sign in'}</button></p><p className="tiny center">Your tasks are private to your account.</p></div></div></div>;
}

function TaskModal({ task, onClose, onSave }) {
  const [form,setForm] = useState(task ? {...task,dueAt:task.dueAt ? new Date(task.dueAt).toISOString().slice(0,16) : ''} : emptyForm);
  const [error,setError] = useState('');
  const submit = async e => { e.preventDefault(); try { await onSave({...form,dueAt:form.dueAt ? new Date(form.dueAt).toISOString() : null}); onClose(); } catch(err) { setError(err.message); } };
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal"><div className="modal-head"><div><span className="eyebrow muted">{task?'UPDATE TASK':'NEW TASK'}</span><h2>{task?'Edit task':'Add a task'}</h2></div><button className="icon-btn" onClick={onClose}><X/></button></div><form className="form-stack" onSubmit={submit}><label>Task title<input autoFocus required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="What needs to get done?"/></label><label>Description <span className="optional">Optional</span><textarea rows="3" maxLength="2000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Add a few details…"/></label><div className="two-fields"><label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Due date & time<input type="datetime-local" value={form.dueAt} onChange={e=>setForm({...form,dueAt:e.target.value})}/></label></div>{error&&<div className="alert">{error}</div>}<div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button className="primary">{task?'Save changes':'Create task'} <span>→</span></button></div></form></div></div>;
}

function App() {
  const [user,setUser] = useState(null);
  const [tasks,setTasks] = useState([]);
  const [loading,setLoading] = useState(true);
  const [view,setView] = useState('all');
  const [query,setQuery] = useState('');
  const [priority,setPriority] = useState('All priorities');
  const [modal,setModal] = useState(null);
  const [toast,setToast] = useState('');
  const [profileName,setProfileName] = useState('');
  const [currentPassword,setCurrentPassword] = useState('');
  const [newPassword,setNewPassword] = useState('');
  const [mobileNav,setMobileNav] = useState(false);

  useEffect(()=>{ (async()=>{ if(!getToken()){setLoading(false);return;} try { const d=await api('/auth/me');setUser(d.user); } catch {localStorage.removeItem('getfly_token');} finally {setLoading(false);} })(); },[]);
  useEffect(()=>{ if(user){setProfileName(user.name);loadTasks();} },[user]);
  const loadTasks = async()=>{const d=await api('/tasks');setTasks(d.tasks);};
  const notify = msg=>{setToast(msg);setTimeout(()=>setToast(''),2600);};
  const logout=()=>{localStorage.removeItem('getfly_token');setUser(null);setTasks([]);};
  const saveTask=async data=>{if(data._id) await api(`/tasks/${data._id}`,{method:'PUT',body:JSON.stringify(data)});else await api('/tasks',{method:'POST',body:JSON.stringify(data)});await loadTasks();notify(data._id?'Task updated':'Task created');};
  const toggle=async task=>{await api(`/tasks/${task._id}/toggle`,{method:'PATCH'});await loadTasks();};
  const remove=async task=>{if(!window.confirm(`Delete "${task.title}"?`))return;await api(`/tasks/${task._id}`,{method:'DELETE'});await loadTasks();notify('Task deleted');};
  const counts=useMemo(()=>({all:tasks.length,pending:tasks.filter(t=>!t.completed).length,completed:tasks.filter(t=>t.completed).length,overdue:tasks.filter(isOverdue).length,upcoming:tasks.filter(t=>!t.completed&&t.dueAt&&!isOverdue(t)).length}),[tasks]);
  const filtered=useMemo(()=>tasks.filter(t=>{
    const matchText=(t.title+' '+t.description).toLowerCase().includes(query.toLowerCase());
    const matchPriority=priority==='All priorities'||t.priority===priority;
    const matchView=view==='all'||(view==='pending'&&!t.completed)||(view==='completed'&&t.completed)||(view==='overdue'&&isOverdue(t))||(view==='upcoming'&&!t.completed&&t.dueAt&&!isOverdue(t));
    return matchText&&matchPriority&&matchView;
  }),[tasks,query,priority,view]);
  const saveProfile=async e=>{e.preventDefault();try{const d=await api('/profile',{method:'PUT',body:JSON.stringify({name:profileName})});setUser(d.user);notify('Profile updated');}catch(err){notify(err.message);}};
  const changePassword=async e=>{e.preventDefault();try{const d=await api('/profile/password',{method:'PUT',body:JSON.stringify({currentPassword,newPassword})});setCurrentPassword('');setNewPassword('');notify(d.message);}catch(err){notify(err.message);}};
  if(loading)return <div className="loading-screen">Loading your workspace…</div>;
  if(!user)return <AuthScreen onAuth={setUser}/>;
  const navItems=[['all','All tasks',LayoutDashboard,counts.all],['pending','Pending',Circle,counts.pending],['upcoming','Upcoming',CalendarDays,counts.upcoming],['overdue','Overdue',AlertCircle,counts.overdue],['completed','Completed',CheckCircle2,counts.completed]];
  const pageTitle=view==='profile'?'Your profile':navItems.find(n=>n[0]===view)?.[1]||'All tasks';
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'mobile-open':''}`}><div className="brand"><span className="brand-mark">d.</span><span>daylist</span></div><div className="workspace-label">WORKSPACE</div><div className="side-nav">{navItems.map(([id,label,Icon,count])=><button key={id} className={`nav-link ${view===id?'active':''}`} onClick={()=>{setView(id);setMobileNav(false)}}><Icon size={18}/><span>{label}</span><b>{count}</b></button>)}</div><div className="sidebar-bottom"><div className="side-tip"><div className="tip-icon">✦</div><strong>Make today count</strong><p>One focused task at a time is enough.</p></div><button className={`nav-link ${view==='profile'?'active':''}`} onClick={()=>{setView('profile');setMobileNav(false)}}><Settings size={18}/><span>Settings & profile</span></button><button className="nav-link logout" onClick={logout}><LogOut size={18}/><span>Log out</span></button></div></aside>
    <main className="main-area"><header className="topbar"><button className="mobile-menu icon-btn" onClick={()=>setMobileNav(!mobileNav)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{pageTitle}</b></div><div className="top-user"><div className="avatar">{initials(user.name)}</div><div><strong>{user.name}</strong><small>Personal workspace</small></div><ChevronDown size={15}/></div></header>
      <div className="content">
      {view==='profile'?<><div className="page-intro"><div><span className="eyebrow muted">ACCOUNT SETTINGS</span><h1>Your profile</h1><p>Manage your personal details and account security.</p></div></div><div className="settings-grid"><section className="panel"><div className="panel-title"><UserRound/><div><h3>Personal details</h3><p>Update the name associated with your account.</p></div></div><form className="form-stack settings-form" onSubmit={saveProfile}><label>Full name<input value={profileName} onChange={e=>setProfileName(e.target.value)} required maxLength="80"/></label><label>Email address<input value={user.email} disabled/></label><button className="primary">Save profile</button></form></section><section className="panel"><div className="panel-title"><Settings/><div><h3>Change password</h3><p>Choose a password with at least 8 characters.</p></div></div><form className="form-stack settings-form" onSubmit={changePassword}><label>Current password<input type="password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} required/></label><label>New password<input type="password" minLength="8" value={newPassword} onChange={e=>setNewPassword(e.target.value)} required/></label><button className="primary">Update password</button></form></section></div></>:<>
      <div className="welcome-row"><div><span className="eyebrow muted">{new Date().toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'}).toUpperCase()}</span><h1>{view==='all'?`Good day, ${user.name.split(' ')[0]}.`:pageTitle+'.'}</h1><p>{view==='all'?'A clear mind starts with a clear list. Here’s your day at a glance.':`Keep track of your ${pageTitle.toLowerCase()} and stay on top of your day.`}</p></div><button className="primary add-task" onClick={()=>setModal({})}><Plus size={18}/> Add task</button></div>
      <div className="stats-grid"><div className="stat-card"><div className="stat-top"><span>Total tasks</span><span className="stat-icon purple"><ListTodo/></span></div><strong>{counts.all}</strong><small>Across your workspace</small></div><div className="stat-card"><div className="stat-top"><span>In progress</span><span className="stat-icon blue"><Clock3/></span></div><strong>{counts.pending}</strong><small>Waiting to be completed</small></div><div className="stat-card"><div className="stat-top"><span>Completed</span><span className="stat-icon green"><Check/></span></div><strong>{counts.completed}</strong><small>Nice work — keep going</small></div><div className="stat-card"><div className="stat-top"><span>Overdue</span><span className="stat-icon orange"><AlertCircle/></span></div><strong>{counts.overdue}</strong><small>Need your attention</small></div></div>
      <section className="task-section"><div className="section-heading"><div><h2>{pageTitle}</h2><p>{filtered.length} {filtered.length===1?'task':'tasks'} found</p></div><div className="filters"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tasks…"/></div><select value={priority} onChange={e=>setPriority(e.target.value)}><option>All priorities</option><option>High</option><option>Medium</option><option>Low</option></select></div></div>
      {filtered.length===0?<div className="empty-state"><div className="empty-icon"><ListTodo size={26}/></div><h3>{tasks.length===0?'Your list is a blank canvas':'No matching tasks'}</h3><p>{tasks.length===0?'Add your first task and make a little progress today.':'Try changing your search or filters.'}</p>{tasks.length===0&&<button className="primary" onClick={()=>setModal({})}><Plus size={17}/> Create your first task</button>}</div>:<div className="task-list">{filtered.map(task=><article className={`task-card ${task.completed?'is-complete':''}`} key={task._id}><button className={`check-task ${task.completed?'checked':''}`} title={task.completed?'Reopen task':'Mark complete'} onClick={()=>toggle(task)}>{task.completed?<Check size={15}/>:<span/>}</button><div className="task-main"><div className="task-title-row"><h3>{task.title}</h3><span className={`priority priority-${task.priority.toLowerCase()}`}><i/>{task.priority}</span></div>{task.description&&<p>{task.description}</p>}<div className="task-meta"><span className={isOverdue(task)?'due overdue-text':''}><CalendarDays size={14}/>{dateLabel(task.dueAt)}</span>{isOverdue(task)&&<span className="overdue-tag">Overdue</span>}</div></div><div className="task-actions"><button className="icon-btn" title="Edit task" onClick={()=>setModal(task)}><Pencil size={16}/></button><button className="icon-btn delete-btn" title="Delete task" onClick={()=>remove(task)}><Trash2 size={16}/></button></div></article>)}</div>}</section>
      </>}
      <footer className="footer">Made for a more focused day <span>·</span> GetFly Technologies Internship Assignment</footer></div></main>
    {modal&&<TaskModal task={modal._id?modal:null} onClose={()=>setModal(null)} onSave={saveTask}/>}
    {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>;
}
export default App;
