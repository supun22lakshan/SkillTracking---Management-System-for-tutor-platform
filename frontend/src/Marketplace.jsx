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

export default function Marketplace({ user, section = 'browse' }) {
  const isTutor = user.role === 'tutor';
  const [filters, setFilters] = useState({ subject:'', level:'', day:'', minPrice:'', maxPrice:'' });
  const [tutors, setTutors] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState(null);
  const [earnings, setEarnings] = useState({ completedClasses:0, total:0 });
  const [selected, setSelected] = useState(null);
  const [bookingForm, setBookingForm] = useState({ day:'', time:'', date:'', durationMinutes:60 });
  const [profileForm, setProfileForm] = useState({ headline:'', bio:'', subjects:'', teachingLevels:['School level'], hourlyRate:'', location:'', photoUrl:'', availability:[] });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');

  const loadDirectory = async () => {
    const params = new URLSearchParams(Object.entries(filters).filter(([,v])=>v));
    const data = await request('/tutors?' + params.toString());
    setTutors(data.tutors || []);
  };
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
    else loadDirectory().catch(e=>setError(e.message));
  }, [isTutor]);
  useEffect(() => {
    if (!isTutor) loadDirectory().catch(e=>setError(e.message));
  }, [filters]);

  const visibleTutors = useMemo(() => tutors.filter(t => !query || (t.name+' '+(t.profile?.headline||'')+' '+(t.profile?.subjects||[]).join(' ')).toLowerCase().includes(query.toLowerCase())), [tutors,query]);
  const updateProfile = (key,value) => setProfileForm(current=>({...current,[key]:value}));
  const toggleLevel = value => updateProfile('teachingLevels', profileForm.teachingLevels.includes(value) ? profileForm.teachingLevels.filter(x=>x!==value) : [...profileForm.teachingLevels,value]);
  const addAvailability = () => updateProfile('availability',[...profileForm.availability,{day:'Monday',start:'09:00',end:'10:00'}]);
  const changeAvailability = (index,key,value) => updateProfile('availability',profileForm.availability.map((slot,i)=>i===index?{...slot,[key]:value}:slot));
  const removeAvailability = index => updateProfile('availability',profileForm.availability.filter((_,i)=>i!==index));

  async function saveProfile(e) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const payload = {...profileForm, subjects:profileForm.subjects.split(',').map(x=>x.trim()).filter(Boolean), hourlyRate:Number(profileForm.hourlyRate)};
      const data = await request('/tutor/profile',{method:'PUT',body:JSON.stringify(payload)});
      setProfile(data.profile); setProfileForm({...data.profile,subjects:data.profile.subjects.join(', ')});
      setNotice('Your tutor profile has been saved.');
    } catch(e) { setError(e.message); } finally { setBusy(false); }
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
    try { await request('/bookings/'+id,{method:'PATCH',body:JSON.stringify({status})}); await loadTutorData(); setNotice('Class booking updated.'); }
    catch(e) { setError(e.message); } finally { setBusy(false); }
  }

  if (isTutor && section !== 'browse') return <div className="market-page">
    <div className="market-heading"><div><span className="market-kicker">TUTOR STUDIO</span><h2>{section === 'classes' ? 'Classes & earnings' : 'Your tutor profile'}</h2><p>Manage your teaching presence and keep track of your classes.</p></div><div className="market-heading-icon"><GraduationCap/></div></div>
    {error && <div className="market-alert error">{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
    {notice && <div className="market-alert success"><Check size={15}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
    {section === 'profile' ? <>
      <div className="market-stat-row"><div><span>Profile visibility</span><b>{profile?.isPublished?'Published':'Draft'}</b><small>{profile?.isPublished?'Students can discover your profile.':'Complete your profile and publish it.'}</small></div><button className="market-primary" disabled={!profile || busy} onClick={togglePublish}>{profile?.isPublished?'Unpublish profile':'Publish profile'}</button></div>
      <form className="market-panel tutor-profile-form" onSubmit={saveProfile}>
        <div className="market-panel-title"><div><h3>Professional introduction</h3><p>Help students understand what you teach and how you can support them.</p></div><span className="market-icon"><GraduationCap/></span></div>
        <label>Professional headline<input value={profileForm.headline} onChange={e=>updateProfile('headline',e.target.value)} placeholder="e.g. Mathematics tutor for O/L and A/L students" required maxLength="100"/></label>
        <label>About your teaching<textarea value={profileForm.bio} onChange={e=>updateProfile('bio',e.target.value)} placeholder="Share your experience, teaching approach and qualifications." rows="4" required maxLength="1200"/></label>
        <div className="market-form-grid"><label>Subjects (comma separated)<input value={profileForm.subjects} onChange={e=>updateProfile('subjects',e.target.value)} placeholder="Mathematics, Physics, ICT" required/></label><label>Hourly rate (LKR)<input type="number" min="1" max="100000" value={profileForm.hourlyRate} onChange={e=>updateProfile('hourlyRate',e.target.value)} placeholder="2500" required/></label><label>Location<input value={profileForm.location} onChange={e=>updateProfile('location',e.target.value)} placeholder="Colombo"/></label><label>Profile photo URL (optional)<input value={profileForm.photoUrl} onChange={e=>updateProfile('photoUrl',e.target.value)} placeholder="https://..."/></label></div>
        <fieldset className="market-levels"><legend>Teaching levels</legend>{levels.map(level=><label key={level}><input type="checkbox" checked={profileForm.teachingLevels.includes(level)} onChange={()=>toggleLevel(level)}/>{level}</label>)}</fieldset>
        <div className="market-panel-title availability-title"><div><h3>Weekly availability</h3><p>Add the times when students can request a class.</p></div><button type="button" className="market-secondary" onClick={addAvailability}>+ Add time</button></div>
        {profileForm.availability.map((slot,i)=><div className="availability-row" key={i}><select value={slot.day} onChange={e=>changeAvailability(i,'day',e.target.value)}>{days.map(d=><option key={d}>{d}</option>)}</select><input type="time" value={slot.start} onChange={e=>changeAvailability(i,'start',e.target.value)}/><span>to</span><input type="time" value={slot.end} onChange={e=>changeAvailability(i,'end',e.target.value)}/><button type="button" onClick={()=>removeAvailability(i)} aria-label="Remove time"><X size={16}/></button></div>)}
        <div className="market-form-actions"><button className="market-primary" disabled={busy}>{busy?'Saving…':'Save tutor profile'}</button></div>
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
        <label>Min. rate (LKR)<input type="number" min="0" value={filters.minPrice} onChange={e=>setFilters(f=>({...f,minPrice:e.target.value}))} placeholder="0"/></label>
        <label>Max. rate (LKR)<input type="number" min="0" value={filters.maxPrice} onChange={e=>setFilters(f=>({...f,maxPrice:e.target.value}))} placeholder="No limit"/></label>
      </div>
    </section>
    <div className="market-results-head"><div><b>{visibleTutors.length} tutors found</b><span>Profiles published by tutors</span></div><span><Star size={14}/> Review profile details before booking</span></div>
    <div className="tutor-card-grid">{visibleTutors.map(t=><article className="tutor-card" key={t.id}>
      <div className="tutor-card-cover"><span className="tutor-level-chip">{t.profile.teachingLevels?.join(' · ')}</span><div className="tutor-avatar">{t.profile.photoUrl?<img src={t.profile.photoUrl} alt={t.name}/>:initials(t.name)}</div></div>
      <div className="tutor-card-body"><span className="tutor-subjects">{t.profile.subjects.join(' · ')}</span><h3>{t.name}</h3><p className="tutor-headline">{t.profile.headline}</p><p className="tutor-bio">{t.profile.bio}</p><div className="tutor-meta"><span><MapPin size={13}/>{t.profile.location||'Online'}</span><span><Clock3 size={13}/>{t.profile.availability?.map(a=>a.day.slice(0,3)).filter((v,i,a)=>a.indexOf(v)===i).join(', ')||'Schedule available'}</span></div><div className="tutor-card-footer"><div><small>Hourly rate</small><b>{money(t.profile.hourlyRate)}</b></div><button onClick={()=>{setSelected(t);setBookingForm({day:'',time:'',date:'',durationMinutes:60});}}>View & request <ArrowRight size={15}/></button></div></div>
    </article>)}</div>
    {!visibleTutors.length && <div className="market-empty"><Search/><b>No tutors match these filters</b><span>Try a different subject, level, day or price range.</span></div>}
    {selected && <div className="market-modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setSelected(null)}><section className="market-modal"><button className="market-modal-close" onClick={()=>setSelected(null)}><X/></button><div className="tutor-modal-avatar">{initials(selected.name)}</div><span className="market-kicker">TUTOR PROFILE</span><h2>{selected.name}</h2><h3>{selected.profile.headline}</h3><p>{selected.profile.bio}</p><div className="modal-subjects">{selected.profile.subjects.map(s=><span key={s}>{s}</span>)}</div><div className="modal-availability"><b>Available times</b>{selected.profile.availability.map((a,i)=><span key={i}>{a.day} · {a.start}–{a.end}</span>)}</div><form onSubmit={bookTutor}><b>Request a class</b><label>Preferred date<input type="date" min={new Date().toISOString().slice(0,10)} value={bookingForm.date} onChange={e=>setBookingForm(f=>({...f,date:e.target.value,day:days[new Date(e.target.value+'T12:00:00').getDay()===0?6:new Date(e.target.value+'T12:00:00').getDay()-1]}))} required/></label><label>Preferred start time<input type="time" value={bookingForm.time} onChange={e=>setBookingForm(f=>({...f,time:e.target.value}))} required/></label><label>Duration<select value={bookingForm.durationMinutes} onChange={e=>setBookingForm(f=>({...f,durationMinutes:e.target.value}))}><option value="30">30 minutes</option><option value="60">1 hour</option><option value="90">1.5 hours</option><option value="120">2 hours</option></select></label><div className="booking-estimate">Estimated class fee <b>{money(selected.profile.hourlyRate*Number(bookingForm.durationMinutes)/60)}</b></div><button className="market-primary" disabled={busy}>{busy?'Sending request…':'Send booking request'}</button></form></section></div>}
  </div>;
}
