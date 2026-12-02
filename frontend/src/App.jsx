import { useEffect, useMemo, useState } from 'react';
import Marketplace from './Marketplace.jsx';
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, Brain, CalendarDays,
  ChartNoAxesCombined, Check, ChevronDown, CircleHelp, Clock3, Download,
  GraduationCap, LayoutDashboard, LogOut, Menu, Plus, Settings2, ShieldCheck,
  Sparkles, Target, Users, Wallet, X, Zap
} from 'lucide-react';

const TOKEN_KEY = 'skilltracking-token-v2';
const levels = ['beginner', 'developing', 'proficient', 'advanced'];
const cx = (...parts) => parts.filter(Boolean).join(' ');
const dateLabel = value => value ? new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

async function api(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const response = await fetch('/api' + path, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(options.headers || {})
    }
  });
  const type = response.headers.get('content-type') || '';
  const data = type.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data;
}

function Brand({ light = false }) {
  return <div className={cx('brand', light && 'brand-light')}><span className="brand-mark"><GraduationCap size={19} /></span><span>SkillTracking</span></div>;
}

function Button({ children, variant = 'primary', className = '', ...props }) {
  return <button className={cx('btn', 'btn-' + variant, className)} {...props}>{children}</button>;
}

function Field({ label, ...props }) {
  return <label className="field"><span>{label}</span><input {...props} /></label>;
}

function Landing({ onAuth }) {
  return <div className="landing">
    <header className="marketing-nav wrap">
      <a href="#" className="brand-link"><Brand /></a>
      <nav><a href="#platform">Platform</a><a href="#process">How it works</a><a href="#about">About</a></nav>
      <div className="nav-cta"><Button variant="quiet" onClick={() => onAuth('login')}>Log in</Button><Button onClick={() => onAuth('register')}>Get started <ArrowRight size={16} /></Button></div>
    </header>
    <main>
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> A clearer path to better learning</div>
          <h1>Know your level.<br /><span>Grow with purpose.</span></h1>
          <p>Measure what students know, create level-based assessments and turn learning progress into something you can see.</p>
          <div className="hero-actions"><Button className="btn-lg" onClick={() => onAuth('register')}>Start learning <ArrowRight size={17} /></Button><a className="text-link" href="#platform">Explore the platform <ArrowDownRight size={16} /></a></div>
          <div className="hero-proof"><span><ShieldCheck size={15} /> Secure accounts</span><i /> <span><Users size={15} /> Student & tutor spaces</span></div>
        </div>
        <div className="hero-art" aria-label="Illustration of a learning progress dashboard">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="preview-window">
            <div className="preview-top"><div className="window-dots"><i /><i /><i /></div><span>Learning overview</span><span className="live-pill">● YOUR PROGRESS</span></div>
            <div className="preview-greeting"><div><small>MONDAY, YOUR NEXT STEP</small><h3>Keep building momentum.</h3></div><div className="avatar">S</div></div>
            <div className="preview-stats"><div><span>Skill areas</span><b>04</b><small>Core subjects</small></div><div><span>Learning level</span><b>↗</b><small>Always improving</small></div></div>
            <div className="preview-chart"><div className="chart-label"><b>Skill development</b><span>Illustrative preview</span></div><div className="chart-bars">{[34,48,43,67,56,78,72,92].map((h,i)=><i key={i} style={{height:h+'%'}} />)}</div><div className="chart-days"><span>W1</span><span>W2</span><span>W3</span><span>W4</span></div></div>
          </div>
          <div className="floating-note"><span className="note-icon"><Check size={17} /></span><div><b>Progress, made visible</b><small>Learn · Measure · Improve</small></div></div>
          <div className="floating-score"><Sparkles size={16} /><b>One step at a time</b></div>
        </div>
      </section>
      <section className="trust-row"><div className="wrap"><span>BUILT AROUND THE LEARNING JOURNEY</span><b>Measure</b><ArrowRight size={15}/><b>Assess</b><ArrowRight size={15}/><b>Understand</b><ArrowRight size={15}/><b>Improve</b></div></section>
      <section className="section wrap" id="platform">
        <div className="section-intro"><div className="eyebrow">ONE CONNECTED WORKSPACE</div><h2>Learning insights that<br /><span>lead to action.</span></h2><p>Bring assessment, feedback and progress into one simple experience for students and tutors.</p></div>
        <div className="feature-grid">
          <article className="feature-card"><span className="feature-icon blue"><Target /></span><small>01 / MEASURE</small><h3>Understand skill levels</h3><p>Start with a structured assessment to discover current understanding across a topic.</p></article>
          <article className="feature-card"><span className="feature-icon violet"><Brain /></span><small>02 / ASSESS</small><h3>Practise with purpose</h3><p>Generate a quiz from the available question bank and receive instant answer feedback.</p></article>
          <article className="feature-card"><span className="feature-icon green"><ChartNoAxesCombined /></span><small>03 / IMPROVE</small><h3>See your progress</h3><p>Review assessment history, topic performance and learning activities over time.</p></article>
          <article className="feature-card"><span className="feature-icon amber"><Users /></span><small>04 / SUPPORT</small><h3>Connect with a tutor</h3><p>Link a student account with a tutor and share progress for learning support.</p></article>
        </div>
      </section>
      <section className="process-section" id="process"><div className="wrap process-inner"><div><div className="eyebrow">A SIMPLE, REPEATABLE PROCESS</div><h2>Every next step<br />starts with insight.</h2><p>Make learning more intentional with a cycle students and tutors can follow.</p><Button onClick={() => onAuth('register')}>Create your workspace <ArrowRight size={16}/></Button></div><div className="process-list"><div><span>01</span><section><b>Create your account</b><small>Choose a student or tutor workspace.</small></section><Check /></div><div><span>02</span><section><b>Measure current understanding</b><small>Select a subject, topic and level.</small></section><Check /></div><div><span>03</span><section><b>Review the assessment</b><small>Understand scores and explanations.</small></section><Check /></div><div><span>04</span><section><b>Track the journey</b><small>Use progress insights to guide practice.</small></section><Check /></div></div></div></section>
    </main>
    <footer className="wrap marketing-footer" id="about"><Brand /><span>Student skill assessment & learning progress platform.</span><small>SkillTracking · Learn with direction</small></footer>
  </div>;
}

function AuthModal({ mode, setMode, onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const update = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const data = await api('/auth/' + mode, { method: 'POST', body: JSON.stringify(form) });
      localStorage.setItem(TOKEN_KEY, data.token); onSuccess(data.user);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><section className="auth-modal">
    <button className="modal-x" onClick={onClose} aria-label="Close"><X size={19}/></button><Brand />
    <div className="eyebrow auth-eyebrow">WELCOME TO YOUR LEARNING SPACE</div><h2>{mode === 'register' ? 'Create your account' : 'Welcome back'}</h2><p>{mode === 'register' ? 'Set up your workspace and get started.' : 'Sign in to continue your learning journey.'}</p>
    <form onSubmit={submit}>
      {mode === 'register' && <><Field label="Full name" name="name" placeholder="Your name" value={form.name} onChange={update} minLength="2" required /><div className="field"><span>Workspace type</span><select name="role" value={form.role} onChange={update}><option value="student">Student</option><option value="tutor">Tutor</option></select></div></>}
      <Field label="Email address" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={update} required />
      <Field label="Password" type="password" name="password" placeholder="At least 8 characters" value={form.password} onChange={update} minLength="8" required />
      {error && <div className="form-error">{error}</div>}
      <Button className="btn-wide" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'} <ArrowRight size={16}/></Button>
    </form>
    <div className="auth-switch">{mode === 'register' ? 'Already have an account?' : 'New to SkillTracking?'} <button onClick={() => { setError(''); setMode(mode === 'register' ? 'login' : 'register'); }}>{mode === 'register' ? 'Log in' : 'Create an account'}</button></div>
    <small className="auth-note"><ShieldCheck size={13}/> Your account is protected with encrypted password storage.</small>
  </section></div>;
}

function Metric({ icon: Icon, label, value, hint, tone = 'blue' }) {
  return <article className="metric-card"><div className={'metric-icon ' + tone}><Icon size={18}/></div><span>{label}</span><strong>{value}</strong><small>{hint}</small></article>;
}

function AppShell({ user, onLogout }) {
  const [view, setView] = useState('overview');
  const [mobileNav, setMobileNav] = useState(false);
  const [progress, setProgress] = useState(null);
  const [students, setStudents] = useState([]);
  const [tutorProfile, setTutorProfile] = useState(null);
  const [tutorCode, setTutorCode] = useState(user.tutorCode || '');
  const [catalog, setCatalog] = useState({ subjects: [], topics: [], levels });
  const [quiz, setQuiz] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [activityForm, setActivityForm] = useState({ title: '', subject: 'General', minutes: 30 });
  const [assessmentForm, setAssessmentForm] = useState({ subject: '', topic: '', level: 'beginner', count: 5 });
  const [answers, setAnswers] = useState({});

  const isStudent = user.role === 'student';
  const topics = useMemo(() => catalog.topics.filter(t => !assessmentForm.subject || catalog.subjects.includes(assessmentForm.subject) && (assessmentForm.subject === 'ICT' ? t === 'Computer Fundamentals' : assessmentForm.subject === 'Programming' ? t === 'Programming Logic' : assessmentForm.subject === 'Database' ? t === 'Database Fundamentals' : assessmentForm.subject === 'Mathematics' ? t === 'Algebra' : true)), [catalog, assessmentForm.subject]);

  useEffect(() => { loadOverview(); api('/catalog').then(setCatalog).catch(() => {}); }, []);
  useEffect(() => {
    if (view === 'progress') loadProgress();
    if (view === 'tutor') loadTutor();
    if (view === 'overview' && !isStudent) {
      loadTutor();
      api('/tutor/profile').then(data => setTutorProfile(data.profile || null)).catch(e => setError(e.message));
    }
  }, [view, isStudent]);

  async function loadOverview() {
    if (isStudent) { try { setProgress(await api('/progress')); } catch (e) { setError(e.message); } }
    else {
      loadTutor();
      api('/tutor/profile').then(data => setTutorProfile(data.profile || null)).catch(e => setError(e.message));
    }
  }
  async function loadProgress() { setLoading(true); try { setProgress(await api('/progress')); } catch (e) { setError(e.message); } finally { setLoading(false); } }
  async function loadTutor() { try { const d = await api('/tutor/students'); setStudents(d.students || []); } catch (e) { setError(e.message); } }

  async function generateQuiz(e) {
    e.preventDefault(); setError(''); setNotice(''); setLoading(true); setResult(null); setAnswers({});
    try { const d = await api('/assessments/generate', { method: 'POST', body: JSON.stringify(assessmentForm) }); setQuiz(d.assessment); }
    catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  async function submitQuiz(e) {
    e.preventDefault(); setError(''); setLoading(true);
    const payload = quiz.questions.map(q => ({ questionId: q.id, selectedIndex: Number(answers[q.id]) }));
    try { const d = await api('/assessments/submit', { method: 'POST', body: JSON.stringify({ subject: quiz.subject, topic: quiz.topic, targetLevel: quiz.targetLevel, answers: payload }) }); setResult(d); setQuiz(null); await loadProgress(); setNotice('Your assessment result has been saved.'); }
    catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  async function addActivity(e) {
    e.preventDefault(); setError(''); setNotice('');
    try { await api('/activities', { method: 'POST', body: JSON.stringify(activityForm) }); setActivityForm({ title: '', subject: 'General', minutes: 30 }); await loadProgress(); setNotice('Learning activity added.'); }
    catch (e) { setError(e.message); }
  }
  async function createTutorCode() {
    setError(''); try { const d = await api('/tutor/code', { method: 'POST', body: '{}' }); setTutorCode(d.tutorCode); setNotice('Your tutor code is ready to share.'); }
    catch (e) { setError(e.message); }
  }
  async function linkTutor(e) {
    e.preventDefault(); setError(''); const form = e.currentTarget; const data = new FormData(form);
    try { const d = await api('/student/link-tutor', { method: 'POST', body: JSON.stringify({ tutorCode: data.get('tutorCode') }) }); setNotice(d.message); form.reset(); }
    catch (e) { setError(e.message); }
  }
  async function downloadCsv() {
    try { const response = await fetch('/api/export/results', { headers: { Authorization: 'Bearer ' + localStorage.getItem(TOKEN_KEY) } }); if (!response.ok) throw new Error('Could not export results.'); const blob = await response.blob(); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'skilltracking-results.csv'; a.click(); URL.revokeObjectURL(url); }
    catch (e) { setError(e.message); }
  }
  function navigate(next) { setView(next); setQuiz(null); setResult(null); setError(''); setNotice(''); setMobileNav(false); }

  const navItems = isStudent ? [
    ['overview', 'Overview', LayoutDashboard], ['tutors', 'Find a tutor', Users], ['bookings', 'My classes', CalendarDays], ['assessment', 'Skill assessment', Brain], ['progress', 'My progress', ChartNoAxesCombined], ['profile', 'My profile', Settings2]
  ] : [['overview', 'Overview', LayoutDashboard], ['tutor', 'My students', Users], ['tutorProfile', 'Tutor profile', GraduationCap], ['classes', 'Classes & earnings', Wallet]];
  const summary = progress?.summary || { attempts: 0, activities: 0, average: 0, overallLevel: 'beginner' };

  return <div className="app-layout">
    <aside className={cx('sidebar', mobileNav && 'sidebar-open')}><div className="sidebar-head"><Brand/><button className="mobile-close" onClick={() => setMobileNav(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE</div><div className="nav-list">{navItems.map(([id,label,Icon])=><button key={id} onClick={() => navigate(id)} className={cx('side-link', view === id && 'side-active')}><Icon size={18}/><span>{label}</span>{view === id && <i/>}</button>)}</div>
      <div className="sidebar-bottom"><div className="help-card"><span><CircleHelp size={17}/></span><b>Keep learning</b><small>Small steps create lasting progress.</small></div><div className="profile-row"><div className="profile-avatar">{user.name.charAt(0).toUpperCase()}</div><div className="profile-info"><b>{user.name}</b><small>{user.role} workspace</small></div><button title="Sign out" onClick={onLogout}><LogOut size={17}/></button></div></div>
    </aside>
    {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close menu"/>}
    <main className="app-main"><header className="app-topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{navItems.find(n => n[0] === view)?.[1] || 'Overview'}</b></div><div className="topbar-right"><span className="secure-label"><ShieldCheck size={14}/> Secure workspace</span><div className="top-avatar">{user.name.charAt(0).toUpperCase()}</div></div></header>
      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow">{isStudent ? 'YOUR LEARNING SPACE' : 'TUTOR WORKSPACE'}</div><h1>{view === 'overview' ? 'Welcome back, ' + user.name.split(' ')[0] : view === 'assessment' ? 'Skill assessment' : view === 'progress' ? 'My learning progress' : view === 'tutors' ? 'Find a tutor' : view === 'bookings' ? 'My classes' : view === 'profile' ? 'My profile' : view === 'tutorProfile' ? 'Tutor profile' : view === 'classes' ? 'Classes & earnings' : 'Student overview'}</h1><p>{view === 'overview' ? isStudent ? 'A little progress each day adds up to big results.' : 'Support your students with a clearer view of their learning.' : view === 'assessment' ? 'Choose a topic and assess your current understanding.' : view === 'progress' ? 'Review your assessment history and learning activity.' : view === 'tutors' ? 'Find a tutor for your subject and study level.' : view === 'bookings' ? 'Review and manage your class requests.' : view === 'profile' ? 'Manage your account information.' : view === 'tutorProfile' ? 'Present your teaching experience and availability.' : view === 'classes' ? 'Manage bookings and review your completed-class earnings.' : 'See the students who have connected to your tutor code.'}</p></div><div className="date-chip"><Clock3 size={15}/>{new Date().toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})}</div></div>
        {notice && <div className="notice"><Check size={16}/>{notice}<button onClick={() => setNotice('')}><X size={15}/></button></div>}
        {error && <div className="alert-error">{error}<button onClick={() => setError('')}><X size={15}/></button></div>}
        {view === 'overview' && <>{isStudent ? <><div className="welcome-banner"><div><span className="banner-tag"><Sparkles size={13}/> YOUR JOURNEY, YOUR PACE</span><h2>Make your next step<br/>a meaningful one.</h2><p>Start with an assessment, then use your results to guide what you learn next.</p><div className="banner-actions"><Button variant="white" onClick={() => navigate('assessment')}>Take an assessment <ArrowRight size={16}/></Button><Button className="banner-secondary-action" onClick={() => navigate('tutors')}>Explore tutors <Users size={16}/></Button></div></div><div className="banner-art"><div className="banner-circle"><GraduationCap size={74}/></div><div className="banner-float"><Zap size={16}/><span><b>Keep going</b><small>Every attempt counts</small></span></div></div></div>
          <div className="metrics-grid"><Metric icon={BookOpen} label="Assessments completed" value={summary.attempts} hint="Your completed quizzes" tone="blue"/><Metric icon={Activity} label="Learning activities" value={summary.activities} hint="Practice sessions logged" tone="green"/><Metric icon={Target} label="Average score" value={summary.average + '%'} hint={'Current level: ' + summary.overallLevel} tone="violet"/></div>
          <div className="content-grid"><section className="panel"><div className="panel-heading"><div><h3>Recommended next steps</h3><p>Keep your learning moving forward.</p></div><Sparkles size={18}/></div><button className="action-row" onClick={() => navigate('assessment')}><span className="action-icon blue"><Brain/></span><span><b>Take a skill assessment</b><small>Check your understanding of a topic</small></span><ArrowRight/></button><button className="action-row" onClick={() => navigate('progress')}><span className="action-icon green"><ChartNoAxesCombined/></span><span><b>Review your progress</b><small>See your results and learning history</small></span><ArrowRight/></button></section>
          <section className="panel"><div className="panel-heading"><div><h3>Connect with a tutor</h3><p>Have a tutor code? Link your account.</p></div><Users size={18}/></div><form className="inline-form" onSubmit={linkTutor}><input name="tutorCode" placeholder="Enter tutor code" required/><Button>Link account</Button></form><small className="muted-note">Your assessment progress can then be viewed by your linked tutor.</small></section></div>
        </> : <><div className="welcome-banner tutor-banner"><div><span className="banner-tag"><Users size={13}/> TEACHING WORKSPACE</span><h2>Guide progress<br/>with better insight.</h2><p>Connect with students and review their assessment outcomes in one place.</p><Button variant="white" onClick={createTutorCode}>Generate tutor code <ArrowRight size={16}/></Button></div><div className="banner-art"><div className="banner-circle"><Users size={70}/></div></div></div><div className="metrics-grid"><Metric icon={Users} label="Linked students" value={students.length} hint="Students in your workspace" tone="blue"/><Metric icon={ChartNoAxesCombined} label="Assessment records" value={students.reduce((n,s)=>n+s.attempts.length,0)} hint="Shared student attempts" tone="violet"/><Metric icon={ShieldCheck} label="Workspace status" value="Active" hint="Tutor account ready" tone="green"/></div><section className="panel tutor-code-panel"><div><h3>Your tutor connection code</h3><p>Share this code with students so they can link their learning progress to your workspace.</p></div><div className="code-area">{tutorCode ? <code>{tutorCode}</code> : <span>Not generated yet</span>}<Button variant="soft" onClick={createTutorCode}>{tutorCode ? 'Refresh code' : 'Generate code'}</Button></div></section><section className="panel tutor-profile-prompt"><div className="tutor-prompt-photo" aria-hidden="true"/><div className="tutor-prompt-copy"><span className="eyebrow">YOUR PUBLIC TEACHING PROFILE</span><h3>{tutorProfile?.headline || 'Build your tutor profile'}</h3><p>{tutorProfile?.isPublished ? 'Your profile is published and students can discover your teaching services.' : 'Add your subjects, teaching levels, availability and a profile photo so students can discover and request classes with you.'}</p><span className={'profile-state '+(tutorProfile?.isPublished?'published':'draft')}>{tutorProfile?.isPublished?'Published':'Not published yet'}</span></div><Button onClick={()=>navigate('tutorProfile')}>Manage tutor profile <ArrowRight size={16}/></Button></section></>}</>}
        {(view === 'tutors' || view === 'bookings' || view === 'profile' || view === 'tutorProfile' || view === 'classes') && <Marketplace user={user} section={view === 'tutorProfile' ? 'profile' : view} />}
        {view === 'assessment' && <section className="panel assessment-panel"><div className="panel-heading"><div><h3>Build your assessment</h3><p>Choose a subject, topic and level to begin.</p></div><span className="panel-icon"><Brain/></span></div>{!quiz && !result && <form className="assessment-form" onSubmit={generateQuiz}><label className="field"><span>Subject</span><select required value={assessmentForm.subject} onChange={e => setAssessmentForm(f => ({...f,subject:e.target.value,topic:''}))}><option value="">Choose a subject</option>{catalog.subjects.map(s=><option key={s}>{s}</option>)}</select></label><label className="field"><span>Topic</span><select required value={assessmentForm.topic} onChange={e => setAssessmentForm(f => ({...f,topic:e.target.value}))}><option value="">Choose a topic</option>{topics.map(t=><option key={t}>{t}</option>)}</select></label><label className="field"><span>Target skill level</span><select value={assessmentForm.level} onChange={e => setAssessmentForm(f => ({...f,level:e.target.value}))}>{levels.map(l=><option key={l} value={l}>{l.charAt(0).toUpperCase()+l.slice(1)}</option>)}</select></label><label className="field"><span>Number of questions</span><select value={assessmentForm.count} onChange={e => setAssessmentForm(f => ({...f,count:Number(e.target.value)}))}>{[3,5,8,10].map(n=><option key={n} value={n}>{n} questions</option>)}</select></label><div className="assessment-info"><CircleHelp size={16}/><span>The current question bank contains sample questions. Assessment content can be expanded and reviewed as the platform develops.</span></div><Button disabled={loading || !assessmentForm.subject || !assessmentForm.topic}>{loading ? 'Preparing assessment…' : 'Generate assessment'} <ArrowRight size={16}/></Button></form>}
          {quiz && <form onSubmit={submitQuiz} className="quiz-form"><div className="quiz-topline"><span>{quiz.subject} / {quiz.topic}</span><b>{quiz.questions.length} QUESTIONS</b></div><h2>Show what you know.</h2>{quiz.questions.map((q,i)=><fieldset className="question-card" key={q.id}><legend><span>QUESTION {String(i+1).padStart(2,'0')}</span>{q.prompt}</legend><div className="answer-grid">{q.options.map((option,j)=><label className={cx('answer-option',String(answers[q.id])===String(j)&&'answer-selected')} key={j}><input type="radio" name={q.id} value={j} required checked={String(answers[q.id]??'')===String(j)} onChange={e=>setAnswers(a=>({...a,[q.id]:e.target.value}))}/><span className="answer-letter">{String.fromCharCode(65+j)}</span>{option}</label>)}</div></fieldset>)}<div className="quiz-actions"><Button type="button" variant="quiet" onClick={()=>setQuiz(null)}>Cancel</Button><Button disabled={loading}>{loading?'Submitting…':'Submit answers'} <ArrowRight size={16}/></Button></div></form>}
          {result && <div className="result-view"><div className="result-circle"><b>{result.result.percentage}<small>%</small></b><span>YOUR SCORE</span></div><h2>{result.result.achievedLevel.charAt(0).toUpperCase()+result.result.achievedLevel.slice(1)} level</h2><p>{result.result.feedback}</p><div className="result-mini"><span><b>{result.result.score}/{result.result.total}</b> Correct answers</span><span><b>{dateLabel(result.result.completedAt)}</b> Completed</span></div><h3>Answer review</h3>{result.review.map((r,i)=><div className="review-row" key={i}><span className={r.correct?'review-ok':'review-no'}>{r.correct?<Check size={15}/>:<X size={15}/>}</span><div><b>{r.prompt}</b><small>Your answer: {r.selectedIndex>=0?r.options[r.selectedIndex]:'Not answered'} · Correct: {r.options[r.correctIndex]}</small><p>{r.explanation}</p></div></div>)}<Button onClick={()=>{setResult(null);setView('assessment')}}>Take another assessment <ArrowRight size={16}/></Button></div>}
        </section>}
        {view === 'progress' && <><div className="metrics-grid"><Metric icon={BookOpen} label="Assessments" value={summary.attempts} hint="Completed assessments"/><Metric icon={Activity} label="Activities" value={summary.activities} hint="Learning sessions" tone="green"/><Metric icon={Target} label="Average score" value={summary.average+'%'} hint={summary.overallLevel+' level'} tone="violet"/></div><div className="content-grid"><section className="panel"><div className="panel-heading"><div><h3>Topic performance</h3><p>Best and latest assessment scores.</p></div><ChartNoAxesCombined size={18}/></div>{progress?.topics?.length ? progress.topics.map(t=><div className="performance-row" key={t.topic}><div><b>{t.topic}</b><small>{t.attempts} assessment(s) · Best {t.best}%</small></div><div className="progress-track"><i style={{width:t.best+'%'}}/></div><strong>{t.latest}%</strong></div>) : <div className="empty-state"><BookOpen/><b>No assessment data yet</b><span>Complete an assessment to see your topic performance.</span></div>}</section><section className="panel"><div className="panel-heading"><div><h3>Log a learning activity</h3><p>Record independent practice or study.</p></div><Plus size={18}/></div><form className="activity-form" onSubmit={addActivity}><Field label="Activity name" placeholder="e.g. Practised database queries" value={activityForm.title} onChange={e=>setActivityForm(f=>({...f,title:e.target.value}))} required minLength="2"/><label className="field"><span>Subject</span><input value={activityForm.subject} onChange={e=>setActivityForm(f=>({...f,subject:e.target.value}))}/></label><label className="field"><span>Minutes</span><input type="number" min="1" max="600" value={activityForm.minutes} onChange={e=>setActivityForm(f=>({...f,minutes:Number(e.target.value)}))}/></label><Button><Plus size={15}/> Add activity</Button></form></section></div><section className="panel history-panel"><div className="panel-heading"><div><h3>Recent assessment history</h3><p>Your latest completed assessments.</p></div><Button variant="soft" onClick={downloadCsv}><Download size={15}/> Export CSV</Button></div>{progress?.attempts?.length ? <div className="table-wrap"><table><thead><tr><th>Subject</th><th>Topic</th><th>Score</th><th>Level</th><th>Date</th></tr></thead><tbody>{progress.attempts.map(a=><tr key={a._id}><td>{a.subject}</td><td>{a.topic}</td><td><b>{a.score}/{a.total} ({a.percentage}%)</b></td><td><span className="level-tag">{a.achievedLevel}</span></td><td>{dateLabel(a.completedAt)}</td></tr>)}</tbody></table></div> : <div className="empty-state"><Clock3/><b>Your history starts here</b><span>Completed assessments will appear here.</span></div>}</section></>}
        {view === 'tutor' && <section className="panel"><div className="panel-heading"><div><h3>Connected students</h3><p>Students who have linked their accounts with your tutor code.</p></div><Users size={18}/></div><div className="code-area tutor-code-inline"><div><small>YOUR TUTOR CODE</small><code>{tutorCode || 'Generate a code first'}</code></div><Button onClick={createTutorCode}>{tutorCode?'Get code':'Generate code'}</Button></div>{students.length ? students.map(s=><article className="student-card" key={s.id}><div className="student-avatar">{s.name.charAt(0)}</div><div className="student-info"><b>{s.name}</b><small>{s.email}</small><span>{s.educationLevel || 'Education level not set'} · {s.attempts.length} assessment(s) · Skill level: {s.attempts[0]?.achievedLevel || 'Not assessed'}</span></div><div className="student-results">{s.attempts.slice(0,3).map((a,i)=><div key={i}><b>{a.percentage}%</b><small>{a.topic}</small></div>)}</div></article>) : <div className="empty-state"><Users/><b>No linked students yet</b><span>Share your tutor code with a student to get started.</span></div>}</section>}
        <div className="page-foot"><span>SkillTracking · Learning with direction</span><span><ShieldCheck size={13}/> Secure session</span></div>
      </div>
    </main>
  </div>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('');
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { setChecking(false); return; }
    api('/auth/me').then(d => setUser(d.user)).catch(() => localStorage.removeItem(TOKEN_KEY)).finally(() => setChecking(false));
  }, []);
  function logout() { localStorage.removeItem(TOKEN_KEY); setUser(null); }
  if (checking) return <div className="loading-screen"><Brand/><div className="loading-spinner"/><span>Preparing your workspace…</span></div>;
  return user ? <AppShell user={user} onLogout={logout}/> : <><Landing onAuth={setAuthMode}/>{authMode && <AuthModal mode={authMode} setMode={setAuthMode} onClose={()=>setAuthMode('')} onSuccess={setUser}/>}</>;
}