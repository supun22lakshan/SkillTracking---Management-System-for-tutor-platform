import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Check, Clock3, GraduationCap, MapPin, Search, Star, Users, Wallet, X } from 'lucide-react';
import './Marketplace.css';

const tokenKey = 'skilltracking-token-v2';
async function request(path, options = {}) {
  const token = localStorage.getItem(tokenKey);
  const response = await fetch('/api' + path, {
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Unable to complete this request.');
  return data;
}
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const levels = ['School level','University level',"Master's level"];
const money = value => 'LKR ' + Number(value || 0).toLocaleString('en-LK');
const initials = name => String(name || 'Tutor').split(' ').map(part => part[0]).join('').slice(0,2).toUpperCase();
const tutorCoverImages = [
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=85'
];
const colomboToday = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const colomboMinutesNow = () => {
  const parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Colombo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
  return Number(parts.find(p=>p.type==='hour')?.value)*60 + Number(parts.find(p=>p.type==='minute')?.value);
};
const availableStartTimes = (availability = [], date, duration) => {
  if (!date) return [];
  const [year, month, dayOfMonth] = date.split('-').map(Number);
  const weekdayIndex = new Date(Date.UTC(year, month - 1, dayOfMonth)).getUTCDay();
  const weekday = days[weekdayIndex === 0 ? 6 : weekdayIndex - 1];
  const toMinutes = value => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
  const toTime = value => String(Math.floor(value / 60)).padStart(2, '0') + ':' + String(value % 60).padStart(2, '0');
  const today = colomboToday();
  const earliest = date === today ? colomboMinutesNow() + 1 : 0;
  return [...new Set(availability.filter(slot => slot.day === weekday).flatMap(slot => {
    const start = Math.max(toMinutes(slot.start), earliest), end = toMinutes(slot.end), result = [];
    const firstSlot = Math.ceil(start / 30) * 30;
    for (let minute = firstSlot; minute + Number(duration) <= end; minute += 30) result.push(toTime(minute));
    return result;
  }))].sort();
};

export default function Marketplace({ user, section = 'browse' }) {
  const isTutor = user.role === 'tutor';
  const [filters, setFilters] = useState({ subject:'', level:'', day:'', time:'', minPrice:'', maxPrice:'' });
  const [tutors, setTutors] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState(null);
  const [studentProfile, setStudentProfile] = useState({name:'',phone:'',location:'',bio:'',educationLevel:''});
  const [deletePassword, setDeletePassword] = useState('');
  const [earnings, setEarnings] = useState({ completedClasses:0, total:0 });
  const [selected, setSelected] = useState(null);
  const [bookingForm, setBookingForm] = useState({ day:'', time:'', date:'', durationMinutes:60 });
  const [profileForm, setProfileForm] = useState({ headline:'', bio:'', subjects:'', teachingLevels:['School level'], hourlyRate:'', location:'', photoUrl:'', availability:[] });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [showOwnPreview, setShowOwnPreview] = useState(false);

  const loadDirectory = async () => {
    const params = new URLSearchParams(Object.entries(filters).filter(([,v])=>v));
    const data = await request('/tutors?' + params.toString());
    setTutors(data.tutors || []);
  };
  const loadStudentBookings = async () => { const data=await request('/bookings'); setBookings(data.bookings||[]); };
  const loadStudentProfile = async () => { const data=await request('/profile'); setStudentProfile({name:data.profile.name||'',phone:data.profile.phone||'',location:data.profile.location||'',bio:data.profile.bio||'',educationLevel:data.profile.educationLevel||''}); };
  const loadTutorData = async () => {
    const [p,b,e] = await Promise.all([request('/tutor/profile'),request('/bookings'),request('/tutor/earnings')]);
    setProfile(p.profile || null);
    if (p.profile) setProfileForm({...p.profile, subjects:(p.profile.subjects||[]).join(', ')});
    setBookings(b.bookings || []);
    setEarnings(e.earnings || {completedClasses:0,total:0});
  };
  useEffect(() => {
    setError(''); setNotice('');
    if (isTutor) loadTutorData().catch(e=>setError(e.message));
    else if (section === 'bookings') loadStudentBookings().catch(e=>setError(e.message));
    else if (section === 'profile') loadStudentProfile().catch(e=>setError(e.message));
    else loadDirectory().catch(e=>setError(e.message));
  }, [isTutor, section]);
  useEffect(() => {
    if (!isTutor && !['profile','bookings'].includes(section)) loadDirectory().catch(e=>setError(e.message));
  }, [filters,section]);

  const visibleTutors = useMemo(() => tutors.filter(t => !query || (t.name+' '+(t.profile?.headline||'')+' '+(t.profile?.subjects||[]).join(' ')).toLowerCase().includes(query.toLowerCase())), [tutors,query]);
  const bookableTimes = selected ? availableStartTimes(selected.profile?.availability || [], bookingForm.date, bookingForm.durationMinutes) : [];
  const profileCompletion = profile ? [
    Boolean(profile.headline), Boolean(profile.bio), Boolean(profile.subjects?.length),
    Boolean(profile.teachingLevels?.length), Boolean(profile.hourlyRate), Boolean(profile.availability?.length)
  ].filter(Boolean).length : 0;
  const profileCompletionPercent = Math.round(profileCompletion / 6 * 100);
  const updateProfile = (key,value) => setProfileForm(current=>({...current,[key]:value}));
  const toggleLevel = value => updateProfile('teachingLevels', profileForm.teachingLevels.includes(value) ? profileForm.teachingLevels.filter(x=>x!==value) : [...profileForm.teachingLevels,value]);
  const addAvailability = () => { if(profileForm.availability.length<30) updateProfile('availability',[...profileForm.availability,{day:'Monday',start:'09:00',end:'10:00'}]); else setError('You can add up to 30 weekly availability windows.'); };
  const changeAvailability = (index,key,value) => updateProfile('availability',profileForm.availability.map((slot,i)=>i===index?{...slot,[key]:value}:slot));
  const removeAvailability = index => updateProfile('availability',profileForm.availability.filter((_,i)=>i!==index));

  async function saveStudentProfile(e) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try { const data=await request('/profile',{method:'PUT',body:JSON.stringify(studentProfile)}); setStudentProfile(current=>({...current,...data.profile})); setNotice('Your profile has been updated.'); }
    catch(e) { setError(e.message); } finally { setBusy(false); }
  }
  async function closeAccount() {
    if (!deletePassword || !window.confirm('Close your SkillTracking account permanently? This cannot be undone.')) return;
    setBusy(true); setError('');
    try { await request('/profile',{method:'DELETE',body:JSON.stringify({password:deletePassword})}); localStorage.removeItem(tokenKey); window.location.reload(); }
    catch(e) { setError(e.message); } finally { setBusy(false); }
  }
  async function saveProfile(e) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const payload = {...profileForm, subjects:profileForm.subjects.split(',').map(x=>x.trim()).filter(Boolean), hourlyRate:Number(profileForm.hourlyRate)};
      const data = await request('/tutor/profile',{method:'PUT',body:JSON.stringify(payload)});
      setProfile(data.profile); setProfileForm({...data.profile,subjects:data.profile.subjects.join(', ')});
      setNotice('Your tutor profile has been saved.');
    } catch(e) { setError(e.message); } finally { setBusy(false); }
  }
  async function deleteTutorProfile() {
    if (!window.confirm('Remove your public tutor profile? Your booking history will remain.')) return;
    setBusy(true); setError(''); setNotice('');
    try { await request('/tutor/profile',{method:'DELETE'}); setProfile(null); setProfileForm({headline:'',bio:'',subjects:'',teachingLevels:[],hourlyRate:'',location:'',photoUrl:'',availability:[]}); setNotice('Your tutor profile has been removed from the directory.'); }
    catch(e) { setError(e.message); } finally { setBusy(false); }
  }
  async function togglePublish() {
    setBusy(true); setError(''); setNotice('');
    try {
      const data = await request('/tutor/profile/publish',{method:'PATCH',body:JSON.stringify({isPublished:!profile?.isPublished})});
      setProfile(data.profile); setNotice(data.profile.isPublished?'Your profile is now visible to students.':'Your profile is hidden from search.');
    } catch(e) { setError(e.message); } finally { setBusy(false); }
  }
  async function bookTutor(e) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await request('/bookings',{method:'POST',body:JSON.stringify({tutorId:selected.id,subject:selected.profile.subjects[0],scheduledAt:new Date(bookingForm.date+'T'+bookingForm.time).toISOString(),durationMinutes:Number(bookingForm.durationMinutes)})});
      setSelected(null); setNotice('Your class request has been sent to the tutor.');
    } catch(e) { setError(e.message); } finally { setBusy(false); }
  }
  async function updateBooking(id,status) {
    setBusy(true); setError(''); setNotice('');
    try { await request('/bookings/'+id,{method:'PATCH',body:JSON.stringify({status})}); if(isTutor) await loadTutorData(); else await loadStudentBookings(); setNotice('Class booking updated.'); }
    catch(e) { setError(e.message); } finally { setBusy(false); }
  }

  if (!isTutor && section === 'profile') return <div className="market-page">
    <div className="market-heading"><div><span className="market-kicker">STUDENT ACCOUNT</span><h2>Manage your profile.</h2><p>Keep your learning information up to date.</p></div><div className="market-heading-icon"><GraduationCap/></div></div>
    {error && <div className="market-alert error">{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
    {notice && <div className="market-alert success">{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
    <form className="market-panel tutor-profile-form" onSubmit={saveStudentProfile}>
      <div className="market-panel-title"><div><h3>Personal information</h3><p>This page edits your own student account only. Tutor profiles can only be managed by their tutor account owner.</p></div><span className="market-icon"><ShieldCheck/></span></div>
      <div className="market-form-grid"><label>Full name<input value={studentProfile.name} onChange={e=>setStudentProfile(p=>({...p,name:e.target.value}))} required minLength="2"/></label><label>Email address<input value={user.email} disabled/></label><label>Phone number<input value={studentProfile.phone} onChange={e=>setStudentProfile(p=>({...p,phone:e.target.value}))} placeholder="Optional"/></label><label>Location<input value={studentProfile.location} onChange={e=>setStudentProfile(p=>({...p,location:e.target.value}))} placeholder="City or district"/></label><label>Education level<input value={studentProfile.educationLevel} onChange={e=>setStudentProfile(p=>({...p,educationLevel:e.target.value}))} placeholder="School / University / Master's"/></label></div>
      <label>Learning goals<textarea rows="4" value={studentProfile.bio} onChange={e=>setStudentProfile(p=>({...p,bio:e.target.value}))} placeholder="Tell tutors what you are currently learning and what support you need."/></label>
      <div className="market-form-actions"><button className="market-primary" disabled={busy}>{busy?'Saving…':'Save profile'}</button></div>
    </form>
    <section className="market-panel"><div className="market-panel-title"><div><h3>Close account</h3><p>This permanently removes your account and associated learning records and class bookings.</p></div></div><label className="danger-confirm">Current password<input type="password" value={deletePassword} onChange={e=>setDeletePassword(e.target.value)} placeholder="Enter password to confirm"/></label><button className="market-danger" onClick={closeAccount} disabled={busy||!deletePassword}>Permanently close account</button></section>
  </div>;

  if (!isTutor && section === 'bookings') return <div className="market-page">
    <div className="market-heading"><div><span className="market-kicker">YOUR LEARNING SCHEDULE</span><h2>My class requests.</h2><p>Keep track of tutor requests and upcoming classes.</p></div><div className="market-heading-icon"><CalendarDays/></div></div>
    {error && <div className="market-alert error">{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
    {notice && <div className="market-alert success">{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
    <section className="market-panel"><div className="market-panel-title"><div><h3>Bookings</h3><p>Requests remain pending until the tutor responds.</p></div></div>
      {bookings.length ? bookings.map(b=><article className="booking-row" key={b.id}><div className="booking-avatar">{initials(b.tutorName)}</div><div className="booking-details"><b>{b.tutorName}</b><span>{b.subject} · {new Date(b.scheduledAt).toLocaleString()}</span><small>{b.durationMinutes} minutes · {money(b.agreedRate)}</small></div><span className={'booking-status '+b.status}>{b.status}</span>{['pending','accepted'].includes(b.status)&&<div className="booking-actions"><button className="text-danger" onClick={()=>updateBooking(b.id,'cancelled')} disabled={busy}>Cancel request</button></div>}</article>) : <div className="market-empty"><CalendarDays/><b>No class requests yet</b><span>Find a tutor and send a class request to see it here.</span></div>}
    </section>
  </div>;

  if (isTutor && section !== 'browse') return <div className="market-page">
    <div className="market-heading"><div><span className="market-kicker">TUTOR STUDIO</span><h2>{section === 'classes' ? 'Classes & earnings' : 'Your tutor profile'}</h2><p>Manage your teaching presence and keep track of your classes.</p></div><div className="market-heading-icon"><GraduationCap/></div></div>
    {error && <div className="market-alert error">{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
    {notice && <div className="market-alert success"><Check size={15}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
    {section === 'profile' ? <>
      <div className="market-stat-row profile-status-card"><div><span>Profile visibility</span><b>{profile?.isPublished?'Published':'Private draft'}</b><small>Only this tutor account can edit or publish this profile.</small><div className="profile-completion"><span style={{width:profileCompletionPercent+'%'}}/></div><small>{profileCompletionPercent}% profile completed</small></div><div className="profile-status-actions"><button type="button" className="market-secondary" disabled={!profile?.headline} onClick={()=>setShowOwnPreview(v=>!v)}>{showOwnPreview?'Hide preview':'Preview public profile'}</button><button className="market-primary" disabled={!profile || busy} onClick={togglePublish}>{profile?.isPublished?'Unpublish profile':'Publish profile'}</button></div></div>
      {showOwnPreview && <section className="own-profile-preview"><div className="own-preview-cover" style={{backgroundImage:`linear-gradient(110deg,#172d4f99,#3157bd55),url("${profile?.photoUrl || tutorCoverImages[0]}")`}}/><div className="own-preview-content"><div className="own-preview-avatar">{profile?.photoUrl?<img src={profile.photoUrl} alt="Your tutor profile"/>:initials(user.name)}</div><span className="market-kicker">STUDENT VIEW PREVIEW</span><h3>{user.name}</h3><b>{profile?.headline || 'Your professional headline will appear here'}</b><p>{profile?.bio || 'Add a short introduction to help students understand your teaching approach.'}</p><div className="modal-subjects">{(profile?.subjects || []).map(subject=><span key={subject}>{subject}</span>)}</div><div className="own-preview-footer"><span>{profile?.location || 'Location not added'}</span><strong>{money(profile?.hourlyRate)} / hour</strong></div></div></section>}
      <form className="market-panel tutor-profile-form" onSubmit={saveProfile}>
        <div className="market-panel-title"><div><h3>Professional introduction</h3><p>Help students understand what you teach and how you can support them.</p></div><span className="market-icon"><GraduationCap/></span></div>
        <label>Professional headline<input value={profileForm.headline} onChange={e=>updateProfile('headline',e.target.value)} placeholder="e.g. Mathematics tutor for O/L and A/L students" required maxLength="100"/></label>
        <label>About your teaching<textarea value={profileForm.bio} onChange={e=>updateProfile('bio',e.target.value)} placeholder="Share your experience, teaching approach and qualifications." rows="4" required maxLength="1200"/></label>
        <div className="market-form-grid"><label>Subjects (comma separated)<input value={profileForm.subjects} onChange={e=>updateProfile('subjects',e.target.value)} placeholder="Mathematics, Physics, ICT" required/></label><label>Hourly rate (LKR)<input type="number" min="1" max="100000" value={profileForm.hourlyRate} onChange={e=>updateProfile('hourlyRate',e.target.value)} placeholder="2500" required/></label><label>Location<input value={profileForm.location} onChange={e=>updateProfile('location',e.target.value)} placeholder="Colombo"/></label><label>Profile photo URL<input type="url" value={profileForm.photoUrl} onChange={e=>updateProfile('photoUrl',e.target.value)} placeholder="Paste a public image URL"/></label></div>
        <div className="tutor-photo-preview">{profileForm.photoUrl ? <img src={profileForm.photoUrl} alt="Tutor profile preview" onError={e=>{e.currentTarget.src=tutorCoverImages[0];}}/> : <div className="tutor-photo-placeholder"><GraduationCap size={24}/></div>}<div><b>Public profile photo</b><span>This image appears on your tutor card when your profile is published.</span></div></div>
        <fieldset className="market-levels"><legend>Teaching levels</legend>{levels.map(level=><label key={level}><input type="checkbox" checked={profileForm.teachingLevels.includes(level)} onChange={()=>toggleLevel(level)}/>{level}</label>)}</fieldset>
        <div className="market-panel-title availability-title"><div><h3>Weekly availability</h3><p>Add the times when students can request a class.</p></div><button type="button" className="market-secondary" onClick={addAvailability}>+ Add time</button></div>
        {profileForm.availability.map((slot,i)=><div className="availability-row" key={i}><select value={slot.day} onChange={e=>changeAvailability(i,'day',e.target.value)}>{days.map(d=><option key={d}>{d}</option>)}</select><input type="time" value={slot.start} onChange={e=>changeAvailability(i,'start',e.target.value)}/><span>to</span><input type="time" value={slot.end} onChange={e=>changeAvailability(i,'end',e.target.value)}/><button type="button" onClick={()=>removeAvailability(i)} aria-label="Remove time"><X size={16}/></button></div>)}
        <div className="market-form-actions"><button type="button" className="market-danger" onClick={deleteTutorProfile} disabled={busy}>Remove tutor profile</button><button className="market-primary" disabled={busy}>{busy?'Saving…':'Save tutor profile'}</button></div>
      </form>
    </> : <>
      <div className="market-earnings-grid"><article><span><Wallet size={17}/> Estimated earnings</span><b>{money(earnings.total)}</b><small>From completed classes only</small></article><article><span><CalendarDays size={17}/> Completed classes</span><b>{earnings.completedClasses}</b><small>Recorded in SkillTracking</small></article><article><span><Users size={17}/> Total requests</span><b>{bookings.length}</b><small>All class booking requests</small></article></div>
      <section className="market-panel"><div className="market-panel-title"><div><h3>Class requests & schedule</h3><p>Accept requests and mark a class completed after it takes place.</p></div></div>
        {bookings.length ? bookings.map(b=><article className="booking-row" key={b.id}><div className="booking-avatar">{initials(b.studentName)}</div><div className="booking-details"><b>{b.studentName}</b><span>{b.subject} · {new Date(b.scheduledAt).toLocaleString()}</span><small>{b.durationMinutes} minutes · {money(b.agreedRate)}</small></div><span className={'booking-status '+b.status}>{b.status}</span><div className="booking-actions">{b.status==='pending'&&<button onClick={()=>updateBooking(b.id,'accepted')} disabled={busy}>Accept</button>}{b.status==='accepted'&&<button onClick={()=>updateBooking(b.id,'completed')} disabled={busy}>Mark completed</button>}{['pending','accepted'].includes(b.status)&&<button className="text-danger" onClick={()=>updateBooking(b.id,'cancelled')} disabled={busy}>Cancel</button>}</div></article>) : <div className="market-empty"><CalendarDays/><b>No class requests yet</b><span>Published tutor profiles can receive booking requests from students.</span></div>}
      </section>
      <p className="market-disclaimer">Earnings are estimates calculated from completed class records. This page does not collect or transfer money.</p>
    </>}
  </div>;

  return <div className="market-page">
    <div className="market-heading"><div><span className="market-kicker">FIND YOUR LEARNING PARTNER</span><h2>Discover a tutor who fits your goals.</h2><p>Explore tutors by subject, study level, availability and hourly rate.</p></div><div className="market-heading-icon"><Users/></div></div>
    {error && <div className="market-alert error">{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
    {notice && <div className="market-alert success">{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
    <section className="market-filter-panel">
      <div className="market-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tutors, subjects or expertise"/></div>
      <div className="market-filter-grid">
        <label>Subject<input value={filters.subject} onChange={e=>setFilters(f=>({...f,subject:e.target.value}))} placeholder="e.g. Mathematics"/></label>
        <label>Study level<select value={filters.level} onChange={e=>setFilters(f=>({...f,level:e.target.value}))}><option value="">All levels</option>{levels.map(l=><option key={l}>{l}</option>)}</select></label>
        <label>Available day<select value={filters.day} onChange={e=>setFilters(f=>({...f,day:e.target.value}))}><option value="">Any day</option>{days.map(d=><option key={d}>{d}</option>)}</select></label>
        <label>Available at<input type="time" value={filters.time} onChange={e=>setFilters(f=>({...f,time:e.target.value}))}/></label>
        <label>Min. rate (LKR)<input type="number" min="0" value={filters.minPrice} onChange={e=>setFilters(f=>({...f,minPrice:e.target.value}))} placeholder="0"/></label>
        <label>Max. rate (LKR)<input type="number" min="0" value={filters.maxPrice} onChange={e=>setFilters(f=>({...f,maxPrice:e.target.value}))} placeholder="No limit"/></label>
      </div>
    </section>
    <div className="market-results-head"><div><b>{visibleTutors.length} tutors found</b><span>Profiles published by tutors</span></div><span><Star size={14}/> Review profile details before booking</span></div>
    <div className="tutor-card-grid">{visibleTutors.map((t,index)=><article className="tutor-card" key={t.id}>
      <div className="tutor-card-cover" style={{backgroundImage:`linear-gradient(110deg,#172d4f99,#3157bd55),url("${t.profile.photoUrl || tutorCoverImages[index % tutorCoverImages.length]}")`}}><span className="tutor-level-chip">{t.profile.teachingLevels?.join(' · ')}</span><div className="tutor-avatar">{t.profile.photoUrl?<img src={t.profile.photoUrl} alt={t.name} onError={e=>{e.currentTarget.src=tutorCoverImages[0];}}/>:initials(t.name)}</div></div>
      <div className="tutor-card-body"><span className="tutor-subjects">{t.profile.subjects.join(' · ')}</span><h3>{t.name}</h3><p className="tutor-headline">{t.profile.headline}</p><p className="tutor-bio">{t.profile.bio}</p><div className="tutor-meta"><span><MapPin size={13}/>{t.profile.location||'Online'}</span><span><Clock3 size={13}/>{t.profile.availability?.map(a=>a.day.slice(0,3)).filter((v,i,a)=>a.indexOf(v)===i).join(', ')||'Schedule available'}</span></div><div className="tutor-card-footer"><div><small>Hourly rate</small><b>{money(t.profile.hourlyRate)}</b></div><button onClick={()=>{setSelected(t);setBookingForm({day:'',time:'',date:'',durationMinutes:60});}}>View & request <ArrowRight size={15}/></button></div></div>
    </article>)}</div>
    {!visibleTutors.length && <div className="market-empty"><Search/><b>No tutors match these filters</b><span>Try a different subject, level, day or price range.</span></div>}
    {selected && <div className="market-modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setSelected(null)}><section className="market-modal"><button className="market-modal-close" onClick={()=>setSelected(null)}><X/></button><div className="tutor-modal-avatar">{selected.profile.photoUrl?<img src={selected.profile.photoUrl} alt={selected.name} onError={e=>{e.currentTarget.src=tutorCoverImages[0];}}/>:initials(selected.name)}</div><span className="market-kicker">TUTOR PROFILE</span><h2>{selected.name}</h2><h3>{selected.profile.headline}</h3><p>{selected.profile.bio}</p><div className="modal-subjects">{selected.profile.subjects.map(s=><span key={s}>{s}</span>)}</div><div className="modal-availability"><b>Available times</b>{selected.profile.availability.map((a,i)=><span key={i}>{a.day} · {a.start}–{a.end}</span>)}</div><form onSubmit={bookTutor}><b>Request a class</b><label>Preferred date<input type="date" min={colomboToday()} value={bookingForm.date} onChange={e=>setBookingForm(f=>({...f,date:e.target.value,time:'',day:days[new Date(e.target.value+'T12:00:00').getDay()===0?6:new Date(e.target.value+'T12:00:00').getDay()-1]}))} required/></label><label>Available start time<select value={bookingForm.time} onChange={e=>setBookingForm(f=>({...f,time:e.target.value}))} required disabled={!bookingForm.date || !bookableTimes.length}><option value="">Choose an available time</option>{bookableTimes.map(time=><option key={time} value={time}>{time}</option>)}</select></label>{bookingForm.date && !bookableTimes.length && <p className="booking-slot-note">No available slots match this date and class duration. Please choose another date or duration.</p>}<label>Duration<select value={bookingForm.durationMinutes} onChange={e=>setBookingForm(f=>({...f,durationMinutes:e.target.value,time:''}))}><option value="30">30 minutes</option><option value="60">1 hour</option><option value="90">1.5 hours</option><option value="120">2 hours</option></select></label><div className="booking-estimate">Estimated class fee <b>{money(selected.profile.hourlyRate*Number(bookingForm.durationMinutes)/60)}</b></div><button className="market-primary" disabled={busy}>{busy?'Sending request…':'Send booking request'}</button></form></section></div>}
  </div>;
}
