import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowDown, ArrowRight, BookOpen, Check, CheckCircle2, ChevronDown, Circle, Code2, Command, Flame, LayoutDashboard, ListTodo, Menu, Plus, Sparkles, Target, Trash2, X } from 'lucide-react';

type Task = { id: string; title: string; done: boolean; priority: 'High' | 'Medium' | 'Low'; category: string };
type AssistantMode = 'tasks' | 'study' | 'summary' | 'developer';
const initialTasks: Task[] = [
  { id: 'a1', title: 'Review project proposal', done: false, priority: 'High', category: 'Work' },
  { id: 'a2', title: 'Read chapter 4 — cognitive science', done: false, priority: 'Medium', category: 'Study' },
  { id: 'a3', title: 'Reply to design feedback', done: true, priority: 'Low', category: 'Work' },
  { id: 'a4', title: 'Plan the week ahead', done: false, priority: 'Medium', category: 'Personal' },
];
const modes: { id: AssistantMode; label: string; icon: typeof ListTodo; description: string; placeholder: string; action: string }[] = [
  { id: 'tasks', label: 'Task planner', icon: ListTodo, description: 'Turn a goal into a clear plan.', placeholder: 'What would you like to accomplish?', action: 'Build my plan' },
  { id: 'study', label: 'Study planner', icon: BookOpen, description: 'Make a focused study session.', placeholder: 'What subject or exam are you preparing for?', action: 'Plan my study' },
  { id: 'summary', label: 'Notes summary', icon: Sparkles, description: 'Find the signal in your notes.', placeholder: 'Paste your notes here…', action: 'Summarize notes' },
  { id: 'developer', label: 'Dev assistant', icon: Code2, description: 'Understand code and concepts.', placeholder: 'Paste code or ask a programming question…', action: 'Explain this' },
];
const dayGreeting = () => { const hour = new Date().getHours(); return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'; };

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => { try { return JSON.parse(localStorage.getItem('ff-tasks') || 'null') || initialTasks; } catch { return initialTasks; } });
  const [mode, setMode] = useState<AssistantMode>('tasks');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [provider, setProvider] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [newTask, setNewTask] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [activeNav, setActiveNav] = useState('Overview');
  useEffect(() => { localStorage.setItem('ff-tasks', JSON.stringify(tasks)); }, [tasks]);
  const completed = tasks.filter(t => t.done).length;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const selectedMode = useMemo(() => modes.find(m => m.id === mode)!, [mode]);

  const addTask = (event: React.FormEvent) => { event.preventDefault(); if (!newTask.trim()) return; setTasks(prev => [{ id: crypto.randomUUID(), title: newTask.trim(), done: false, priority: 'Medium', category: 'Personal' }, ...prev]); setNewTask(''); setShowAdd(false); };
  const toggleTask = (id: string) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const removeTask = (id: string) => setTasks(prev => prev.filter(t => t.id !== id));
  const runAssistant = async (event: React.FormEvent) => {
    event.preventDefault(); if (!prompt.trim() || loading) return;
    setLoading(true); setError(''); setResult('');
    try {
      const response = await fetch('/api/assist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode, prompt }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Something went wrong.');
      setResult(data.result); setProvider(data.provider);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not reach the assistant.'); }
    finally { setLoading(false); }
  };

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={19} /></div><span>focusforge<span className="brand-ai">.ai</span></span><button className="mobile-close icon-button" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list">{[{ name: 'Overview', icon: LayoutDashboard }, { name: 'My tasks', icon: ListTodo }, { name: 'Study space', icon: BookOpen }, { name: 'Developer tools', icon: Code2 }, { name: 'Insights', icon: Activity }].map(item => <button key={item.name} className={`nav-item ${activeNav === item.name ? 'active' : ''}`} onClick={() => { setActiveNav(item.name); setMobileNav(false); }}><item.icon size={17}/><span>{item.name}</span>{item.name === 'My tasks' && <span className="nav-count">{tasks.filter(t => !t.done).length}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="focus-card"><div className="focus-icon"><Flame size={17}/></div><div><strong>Keep your momentum</strong><span>One step at a time.</span></div><ArrowRight size={15}/></div><div className="user-profile"><div className="avatar">F</div><div className="user-info"><strong>Your workspace</strong><span>Personal plan</span></div><ChevronDown size={16} className="muted-icon"/></div></div>
    </aside>
    {mobileNav && <button className="nav-backdrop" onClick={() => setMobileNav(false)} aria-label="Close menu"/>}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{activeNav}</strong></div><div className="top-actions"><div className="date-chip"><span className="live-dot"/>{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div><div className="top-avatar">F</div></div></header>
      <div className="content-wrap">
        <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR PERSONAL PRODUCTIVITY SPACE</div><h1>{dayGreeting()}, let's make<br className="desktop-break"/> today <span>count.</span></h1><p>A little progress each day adds up to big results.</p></div><div className="today-pill"><div className="today-icon"><Target size={19}/></div><div><span>TODAY'S FOCUS</span><strong>{tasks.filter(t => !t.done).length} things to do</strong></div></div></section>
        <section className="stats-grid"><div className="stat-card"><div className="stat-head"><span>Tasks completed</span><div className="stat-icon green"><CheckCircle2 size={17}/></div></div><div className="stat-value">{completed}<span>/{tasks.length}</span></div><div className="stat-foot"><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }}/></div><span>{progress}% done</span></div></div><div className="stat-card"><div className="stat-head"><span>Focus streak</span><div className="stat-icon orange"><Flame size={17}/></div></div><div className="stat-value">{completed > 0 ? '1' : '0'}<span> day</span></div><div className="stat-caption">Show up for yourself today</div></div><div className="stat-card"><div className="stat-head"><span>Focus sessions</span><div className="stat-icon violet"><Activity size={17}/></div></div><div className="stat-value">{completed}<span> this week</span></div><div className="stat-caption">Every focused moment matters</div></div></section>
        <section className="workspace-grid">
          <div className="panel assistant-panel"><div className="panel-heading"><div><div className="section-kicker"><span className="sparkle-small"><Sparkles size={13}/></span> YOUR AI WORKSPACE</div><h2>What can I help with?</h2><p>Thoughtful tools for your next step.</p></div><div className="ai-badge"><span className="live-dot"/>{provider === 'gemini' ? 'GEMINI AI' : 'AI ASSISTANT'}</div></div>
            <div className="tool-tabs">{modes.map(m => <button key={m.id} onClick={() => { setMode(m.id); setResult(''); setError(''); }} className={`tool-tab ${mode === m.id ? 'selected' : ''}`}><m.icon size={16}/><span>{m.label}</span></button>)}</div>
            <div className="tool-intro"><div className="tool-icon"><selectedMode.icon size={18}/></div><div><strong>{selectedMode.label}</strong><span>{selectedMode.description}</span></div></div>
            <form onSubmit={runAssistant}><label className="sr-only" htmlFor="assistant-input">{selectedMode.placeholder}</label><textarea id="assistant-input" value={prompt} onChange={e => setPrompt(e.target.value)} placeholder={selectedMode.placeholder} rows={mode === 'summary' || mode === 'developer' ? 5 : 3}/><div className="form-footer"><span>{prompt.length.toLocaleString()} characters</span><button className="primary-button" disabled={!prompt.trim() || loading}>{loading ? <><span className="spinner"/> Thinking…</> : <><Sparkles size={15}/>{selectedMode.action}<ArrowRight size={15}/></>}</button></div></form>
            {error && <div className="error-box" role="alert">{error}</div>}{result && <div className="result-box"><div className="result-title"><Sparkles size={15}/> Your {selectedMode.label.toLowerCase()} <button onClick={() => { navigator.clipboard?.writeText(result); }} className="copy-button">Copy</button></div><div className="result-text">{result}</div></div>}
          </div>
          <div className="panel tasks-panel"><div className="tasks-header"><div><div className="section-kicker">STAY ON TRACK</div><h2>Today's tasks</h2></div><button className="add-button" onClick={() => setShowAdd(v => !v)} aria-label="Add task"><Plus size={18}/></button></div>
            {showAdd && <form className="add-task-form" onSubmit={addTask}><input autoFocus value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="What needs doing?" aria-label="New task title"/><button type="submit" disabled={!newTask.trim()} aria-label="Save task"><Check size={17}/></button></form>}
            <div className="task-list">{tasks.length === 0 && <div className="empty-tasks">No tasks yet. Add one small step to get started.</div>}{tasks.map(task => <div className={`task-row ${task.done ? 'task-done' : ''}`} key={task.id}><button className="task-check" onClick={() => toggleTask(task.id)} aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}>{task.done ? <CheckCircle2 size={19}/> : <Circle size={19}/>}</button><div className="task-copy"><span className="task-title">{task.title}</span><div className="task-meta"><span className={`priority-dot ${task.priority.toLowerCase()}`}/><span>{task.priority}</span><span className="meta-divider">·</span><span>{task.category}</span></div></div><button onClick={() => removeTask(task.id)} className="delete-task icon-button" aria-label={`Delete ${task.title}`}><Trash2 size={15}/></button></div>)}</div>
            <div className="tasks-footer"><span>{tasks.filter(t => !t.done).length} remaining</span><button onClick={() => setTasks(prev => prev.filter(t => !t.done))}>Clear completed <ArrowRight size={14}/></button></div>
          </div>
        </section>
        <section className="bottom-row"><div className="quote-card"><div className="quote-mark">“</div><div><p>Great things are done by a series of small things brought together.</p><span>— Vincent van Gogh</span></div><div className="quote-spark"><Sparkles size={20}/></div></div><div className="keyboard-hint"><Command size={14}/><span>Your workspace saves automatically on this device.</span></div></section>
        <footer className="app-footer"><span>FOCUSFORGE AI</span><span>Build your focus. Find your flow.</span></footer>
      </div>
    </main>
  </div>;
}
