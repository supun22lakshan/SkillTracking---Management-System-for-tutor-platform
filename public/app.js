const tutors = [
  {name:"Nimali Perera",subjects:["ICT","Programming"],level:"University",availability:["Evening"],experience:4,price:1800,qualification:"BSc in Information Technology",bio:"Supports students with programming fundamentals and practical ICT concepts."},
  {name:"Kasun Fernando",subjects:["Mathematics","Physics"],level:"School",availability:["Morning","Evening"],experience:6,price:2200,qualification:"BSc in Physical Science",bio:"Focuses on clear explanations and structured problem-solving practice."},
  {name:"Ayesha Silva",subjects:["Database Management","ICT"],level:"University",availability:["Morning"],experience:3,price:1500,qualification:"BSc in Computer Science",bio:"Introduces database concepts, SQL and information systems."}
];
const STORAGE_KEY = "skilltracking-demo-v1";
const levelScores = {Beginner:25,Developing:50,Proficient:75,Advanced:100};
const readState = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {assessments:[],lessons:[]}; }
  catch { return {assessments:[],lessons:[]}; }
};
let state = readState();
const el = id => document.getElementById(id);
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function saveState(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); renderProgress(); }
function renderTutors(){
  const subject = el("subject-filter").value.trim().toLowerCase();
  const level = el("level-filter").value;
  const availability = el("availability-filter").value;
  const price = Number(el("price-filter").value);
  const results = tutors.filter(t => (!subject || t.subjects.some(s=>s.toLowerCase().includes(subject))) && (!level || t.level===level) && (!availability || t.availability.includes(availability)) && (!el("price-filter").value || t.price<=price));
  el("tutor-count").textContent = results.length + (results.length===1 ? " tutor" : " tutors");
  el("tutor-list").innerHTML = results.length ? results.map(t=>`<article class="tutor-card"><h3>${escapeHtml(t.name)}</h3><p>${escapeHtml(t.bio)}</p><div class="tag-row">${t.subjects.map(s=>`<span class="tag">${escapeHtml(s)}</span>`).join("")}<span class="tag">${escapeHtml(t.level)}</span></div><p>${escapeHtml(t.qualification)} · ${t.experience} years' experience<br>Availability: ${t.availability.join(", ")}</p><div class="tutor-meta"><strong>Rs. ${t.price.toLocaleString()} / hour</strong><span>Sample profile</span></div></article>`).join("") : '<p class="empty-state">No sample tutors match these filters. Try changing your search.</p>';
}
function renderProgress(){
  const assessments=state.assessments||[], lessons=state.lessons||[];
  const average=assessments.length ? Math.round(assessments.reduce((sum,a)=>sum+(levelScores[a.level]||0),0)/assessments.length) : 0;
  el("topic-count").textContent=assessments.length;
  el("lesson-count").textContent=lessons.length;
  el("average-level").textContent=assessments.length ? average+"%" : "—";
  el("hero-score").textContent=assessments.length ? average+"%" : "—";
  el("hero-progress").style.width=average+"%";
  el("hero-topics").textContent=assessments.length+" topics assessed";
  el("assessment-list").innerHTML=assessments.length ? assessments.slice().reverse().map(a=>`<div class="assessment-item"><div><strong>${escapeHtml(a.topic)}</strong><p>${escapeHtml(a.note||"No note added")} · ${new Date(a.createdAt).toLocaleDateString()}</p></div><span class="level-badge">${escapeHtml(a.level)}</span></div>`).join("") : '<p class="empty-state">No assessments yet. Add your first skill check above.</p>';
}
el("filter-button").addEventListener("click",renderTutors);
["subject-filter","level-filter","availability-filter","price-filter"].forEach(id=>el(id).addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();renderTutors();}}));
el("assessment-form").addEventListener("submit",e=>{
  e.preventDefault();
  const topic=el("topic-input").value.trim(), level=el("level-input").value, note=el("note-input").value.trim();
  if(!topic||!level)return;
  state.assessments.push({topic,level,note,createdAt:new Date().toISOString()});
  saveState(); e.target.reset(); el("assessment-message").textContent="Assessment saved in this browser.";
});
el("lesson-form").addEventListener("submit",e=>{
  e.preventDefault(); const name=el("lesson-input").value.trim(); if(!name)return;
  state.lessons.push({name,createdAt:new Date().toISOString()}); saveState(); e.target.reset(); el("lesson-message").textContent="Activity added to your demo tracker.";
});
el("reset-demo").addEventListener("click",()=>{
  if(!window.confirm("Clear all assessment and activity data saved in this browser?"))return;
  state={assessments:[],lessons:[]}; saveState(); el("assessment-message").textContent=""; el("lesson-message").textContent="";
});
renderTutors(); renderProgress();