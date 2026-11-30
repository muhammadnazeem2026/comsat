// CampusSathi frontend connected to Express API
const API_BASE = localStorage.getItem('campussathi_api') || ((location.port === '5000' || location.port === '') ? `${location.origin}/api` : 'http://localhost:5000/api');
const token = () => localStorage.getItem('campussathi_token');
const authUser = () => { try { return JSON.parse(localStorage.getItem('campussathi_user') || 'null'); } catch { return null; } };
async function api(path, options={}) {
  const headers = { ...(options.headers || {}) };
  if (token()) headers.Authorization = `Bearer ${token()}`;
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
function message(el, text, isError=false) { if(el) { el.textContent=text; el.style.color=isError?'#b42318':''; } }
function requireLogin(msgEl) { if(!token()) { message(msgEl, 'Please login first to use this feature.', true); return false; } return true; }
const pages = [["index.html","Dashboard","⌂"],["past-papers.html","Past Papers","▤"],["lost-id.html","Lost ID Recovery","▣"],["gpa-calculator.html","GPA Calculator","▦"],["canteen.html","Canteen Crowd","☕"],["teachers.html","Teacher Finder","♙"],["print-queue.html","Print Queue","▣"],["profile.html","My Profile","◉"],["notifications.html","Notifications","♧"],["login.html","Login / Signup","⇥"]];
const currentFile=location.pathname.split('/').pop()||'index.html'; const currentPage=pages.find(([file])=>file===currentFile)||pages[0];
const content=document.querySelector('.page-content');
document.title=`${currentPage[1]} | CampusSathi`;
if(content){document.body.insertAdjacentHTML('afterbegin',`<header class="brand-banner"><div class="brand-mark" aria-hidden="true">⌂</div><div><p class="brand-title">Campus<span>Sathi</span></p><p class="brand-subtitle">Your Campus Companion</p></div><div class="brand-divider"></div><div class="university-seal" aria-hidden="true">◉</div><div class="university-name">COMSATS University Islamabad,<br>Sahiwal Campus</div><div class="brand-motto">Study Smart · Stay Updated · Get Things Done</div></header><div class="app-shell"><aside class="sidebar"><div class="sidebar-label">CampusSathi menu</div><nav class="nav-list">${pages.map(([file,label,icon])=>`<a class="nav-link${file===currentFile?' active':''}" href="${file}"><span class="nav-icon">${icon}</span>${label}</a>`).join('')}</nav><div class="sidebar-foot">COMSATS Sahiwal Campus<br>Made for campus life</div></aside><div class="workspace"><div class="topbar"><div class="breadcrumb">CampusSathi / <strong>${currentPage[1]}</strong></div><div class="top-actions"><input class="search-box" type="search" placeholder="Search this page..." aria-label="Search this page"><a class="icon-button" href="notifications.html" aria-label="Notifications">♧</a><a class="avatar-small" href="profile.html" aria-label="Open profile">${(authUser()?.name||'ST').slice(0,2).toUpperCase()}</a></div></div>${content.outerHTML}<footer class="site-footer">CampusSathi · Your Campus Companion · COMSATS Sahiwal</footer></div></div>`); content.remove();}
const pageSearch=document.querySelector('.search-box'); pageSearch?.addEventListener('input',()=>{const q=pageSearch.value.trim().toLowerCase();document.querySelectorAll('.page-content .list-row,.page-content .teacher-card,.page-content .quick-link,.page-content .notification-item,.page-content .paper-card').forEach(el=>el.hidden=q&&!el.textContent.toLowerCase().includes(q));});
// Login and registration
let authMode='login'; document.querySelectorAll('[data-auth-mode]').forEach(btn=>btn.addEventListener('click',()=>{authMode=btn.dataset.authMode; const isSignup=authMode==='signup'; document.querySelector('#auth-title').textContent=isSignup?'Create your account':'Welcome back'; document.querySelector('#auth-submit').textContent=isSignup?'Create Account':'Login'; document.querySelector('#auth-name').hidden=!isSignup; document.querySelector('#auth-feedback').textContent='';}));
const authForm=document.querySelector('#auth-form'); authForm?.addEventListener('submit',async e=>{e.preventDefault();const feedback=document.querySelector('#auth-feedback');try{const identifier=document.querySelector('#auth-email').value.trim(),password=document.querySelector('#auth-password').value;const payload=authMode==='signup'?{name:document.querySelector('#signup-name').value.trim(),identifier,password}:{identifier,password};const data=await api(`/auth/${authMode}`,{method:'POST',body:JSON.stringify(payload)});localStorage.setItem('campussathi_token',data.token);localStorage.setItem('campussathi_user',JSON.stringify(data.user));message(feedback,`${authMode==='signup'?'Account created':'Logged in'} successfully. Redirecting...`);setTimeout(()=>location.href='index.html',500);}catch(err){message(feedback,err.message,true);}});
document.querySelector('#forgot-password')?.addEventListener('click',e=>{e.preventDefault();message(document.querySelector('#auth-feedback'),'Password reset is not configured yet.');});
// Profile
const profileForm=document.querySelector('#profile-form'); async function loadProfile(){if(!profileForm||!token())return;try{const {profile}=await api('/profile');document.querySelector('#profile-name').value=profile.name||'';document.querySelector('#profile-roll').value=profile.rollNumber||'';document.querySelector('#profile-department').value=profile.department||'';const sem=document.querySelector('#profile-semester');if(profile.semester&&![...sem.options].some(o=>o.text===profile.semester)){sem.add(new Option(profile.semester,profile.semester));}if(profile.semester)sem.value=profile.semester;document.querySelector('#profile-display-name').textContent=profile.name;}catch(e){message(document.querySelector('#profile-feedback'),e.message,true);}}
profileForm?.addEventListener('submit',async e=>{e.preventDefault();const fb=document.querySelector('#profile-feedback');if(!requireLogin(fb))return;try{const data=await api('/profile',{method:'PATCH',body:JSON.stringify({name:document.querySelector('#profile-name').value,department:document.querySelector('#profile-department').value,semester:document.querySelector('#profile-semester').value})});message(fb,'Profile updated successfully.');document.querySelector('#profile-display-name').textContent=data.profile.name;}catch(err){message(fb,err.message,true);}});loadProfile();
// Teacher search backed by database
const teacherSearch=document.querySelector('#teacher-search');if(teacherSearch){const area=document.querySelector('.grid.grid-2[style*="margin-top:18px"]');const loadTeachers=async()=>{try{const q=new URLSearchParams({search:teacherSearch.value,department:document.querySelector('#department-filter').value});const {teachers}=await api(`/teachers?${q}`);area.innerHTML=teachers.length?teachers.map(t=>`<article class="teacher-card" data-department="${t.department}"><div class="teacher-avatar">${t.name.split(/\s+/).map(x=>x[0]).slice(0,2).join('')}</div><div style="flex:1"><h3>${t.name}</h3><p>${t.department}${t.office?` · Office ${t.office}`:''}</p>${t.officeHours?`<p>Office hours: ${t.officeHours}</p>`:''}</div><span class="pill">${t.availability||'By appointment'}</span></article>`).join(''):'<p class="muted">No teachers found in the database.</p>';}catch(err){area.innerHTML=`<p class="muted">${err.message}</p>`;}};teacherSearch.addEventListener('input',loadTeachers);document.querySelector('#department-filter').addEventListener('change',loadTeachers);loadTeachers();}
// Past papers: backend search and upload UI
const paperSearchBtn=document.querySelector('#paper-search');if(paperSearchBtn){const cards=document.querySelector('#paper-list');const feedback=document.querySelector('#paper-feedback');cards.innerHTML='<p class="muted" id="paper-feedback">Search database materials below.</p>';paperSearchBtn.addEventListener('click',async()=>{const params=new URLSearchParams({subject:document.querySelector('#paper-subject').value,department:document.querySelector('#paper-department').value,semester:document.querySelector('#paper-semester').value,type:document.querySelector('#paper-type').value});try{const {papers}=await api(`/papers?${params}`);cards.innerHTML=`<p class="muted" id="paper-feedback">${papers.length} materials returned from database.</p>`+papers.map(p=>`<article class="card paper-card"><div class="stat-icon">📄</div><h2>${p.title}</h2><p>${p.type} · ${p.yearOrTerm||''} · ${p.semester}</p><div class="button-row"><span class="pill blue">${p.department}</span><a class="button small" href="${API_BASE}/papers/${p._id}/download">Download</a></div></article>`).join('');}catch(err){message(document.querySelector('#paper-feedback'),err.message,true);}});const uploadForm=document.createElement('form');uploadForm.className='card';uploadForm.innerHTML='<h2>Upload study material</h2><div class="form-grid"><div class="field"><label>Title</label><input name="title" required></div><div class="field"><label>Department</label><input name="department" required placeholder="Computer Science"></div><div class="field"><label>Semester</label><input name="semester" required placeholder="Semester 3"></div><div class="field"><label>Type</label><select name="type"><option>Past paper</option><option>Lecture notes</option></select></div><div class="field"><label>Year / Term</label><input name="yearOrTerm" placeholder="Fall 2024"></div><div class="field"><label>File (PDF/DOC/DOCX)</label><input name="file" type="file" accept=".pdf,.doc,.docx" required></div></div><button class="button" style="margin-top:12px">Upload material</button><p class="muted" data-output></p>';cards.after(uploadForm);uploadForm.addEventListener('submit',async e=>{e.preventDefault();const out=uploadForm.querySelector('[data-output]');if(!requireLogin(out))return;try{const fd=new FormData(uploadForm);await api('/papers',{method:'POST',body:fd});message(out,'Material uploaded.');paperSearchBtn.click();}catch(err){message(out,err.message,true);}});}
// Lost ID report
const lostForm=document.querySelector('#id-upload')?.closest('label')?.parentElement?.querySelector('form')||document.querySelector('#id-upload')?.closest('main')?.querySelector('form');if(lostForm){lostForm.addEventListener('submit',async e=>{e.preventDefault();const out=lostForm.querySelector('[data-output]');if(!requireLogin(out))return;try{const fd=new FormData();fd.append('studentName',document.querySelector('#id-name').value);fd.append('rollNumber',document.querySelector('#id-roll').value);fd.append('description','Lost ID report from CampusSathi frontend');fd.append('reportType','lost');const image=document.querySelector('#id-upload').files[0];if(image)fd.append('image',image);await api('/lost-ids',{method:'POST',body:fd});message(out,'Report submitted to backend.');}catch(err){message(out,err.message,true);}});}
// Print queue submission with file upload
const printForm=document.querySelector('#print-form');printForm?.addEventListener('submit',async e=>{e.preventDefault();const status=document.querySelector('#print-status');if(!requireLogin(status))return;try{const fd=new FormData();fd.append('file',document.querySelector('#print-file').files[0]);fd.append('printType',document.querySelector('#print-type').value);fd.append('copies',document.querySelector('#print-copies').value);fd.append('pages',document.querySelector('#print-pages').value);fd.append('location',document.querySelector('#print-location').value);const {job}=await api('/print-queue',{method:'POST',body:fd});document.querySelector('#print-token').textContent=job.token;document.querySelector('#print-position').textContent=job.queuePosition;document.querySelector('#print-ticket').hidden=false;message(status,`Uploaded and queued: ${job.fileName}`);}catch(err){message(status,err.message,true);}});
// Canteen crowds (requires login to submit a new level)
const crowdBtn = document.querySelector('#update-crowd');
if (crowdBtn) {
  let current = 'Normal';
  async function fetchCrowd() {
    try {
      const { locations } = await api('/canteen');
      locations.forEach(item => {
        if (item.location === 'Main Canteen') {
          current = item.level;
          document.querySelector('#crowd-level').textContent = current;
          document.querySelector('#crowd-updated').textContent = 'Updated: ' + (item.updatedAt ? new Date(item.updatedAt).toLocaleString() : '—');
        } else {
          const heading = [...document.querySelectorAll('.card h2')].find(h => h.textContent === item.location);
          const value = heading?.parentElement.querySelector('.stat-value');
          if (value) value.textContent = item.level;
        }
      });
    } catch { document.querySelector('#crowd-updated').textContent = 'Unable to load crowd status.'; }
  }
  fetchCrowd();
  crowdBtn.addEventListener('click', async () => {
    const status = document.querySelector('#crowd-updated');
    if (!requireLogin(status)) return;
    const levels = ['Quiet', 'Normal', 'Busy'];
    current = levels[(levels.indexOf(current) + 1) % levels.length];
    try { await api('/canteen/Main%20Canteen', { method: 'PUT', body: JSON.stringify({ level: current }) }); document.querySelector('#crowd-level').textContent = current; message(status, 'Status saved to server.'); }
    catch (err) { message(status, err.message, true); }
  });
}

// Notifications API
const markAll = document.querySelector('#mark-all-read');
if (markAll) {
  const status = document.querySelector('#notification-status');
  async function loadNotifications() {
    if (!token()) { message(status, 'Login to view your notifications.'); return; }
    try {
      const { notifications, unread } = await api('/notifications');
      status.textContent = `You have ${unread} unread update(s).`;
      const container = document.querySelector('.notification-item')?.parentElement || document.querySelector('section.card');
      container.innerHTML = notifications.map(n => `<article class="notification-item ${n.read ? 'read' : ''}"><span class="notification-symbol">ℹ️</span><div><h3>${n.title}</h3><p>${n.message}</p><small>${new Date(n.createdAt).toLocaleString()}</small><button class="button small secondary mark-read" data-id="${n._id}" ${n.read ? 'disabled' : ''}>Mark read</button></div></article>`).join('') || '<p>No notifications found.</p>';
      container.querySelectorAll('.mark-read').forEach(button => button.addEventListener('click', async () => {
        try { await api(`/notifications/${button.dataset.id}/read`, { method: 'PATCH' }); loadNotifications(); }
        catch (err) { message(status, err.message, true); }
      }));
    } catch (err) { message(status, err.message, true); }
  }
  markAll.addEventListener('click', async () => {
    if (!requireLogin(status)) return;
    try { await api('/notifications/read-all', { method: 'PATCH' }); loadNotifications(); }
    catch (err) { message(status, err.message, true); }
  });
  loadNotifications();
}

// Dashboard summary
if(currentFile==='index.html'&&token()){api('/dashboard').then(({stats})=>{const vals=document.querySelectorAll('.stat-value');if(vals[0])vals[0].textContent=stats.papers;if(vals[1])vals[1].textContent=stats.attendancePercentage==null?'—':`${stats.attendancePercentage}%`;if(vals[2])vals[2].textContent=stats.unreadNotifications; if(vals[3])vals[3].textContent=stats.printJobsInQueue+stats.lostIdReports;}).catch(()=>{});}
// GPA is calculated by API (still works without login)
const gpaForm=document.querySelector('#gpa-form');gpaForm?.addEventListener('submit',async e=>{e.preventDefault();const courseRows=document.querySelectorAll('.subject-row');const courses=[...courseRows].filter(r=>r.querySelector('input[type=number]')?.value).map(r=>({credits:Number(r.querySelector('input[type=number]').value),gradePoints:Number(r.querySelector('select').value)}));try{const {gpa,totalCredits}=await api('/attendance/calculate-gpa',{method:'POST',body:JSON.stringify({courses})});document.querySelector('#gpa-result').textContent=gpa.toFixed(2);document.querySelector('#gpa-message').textContent=`Calculated via server for ${totalCredits} credit hours.`;}catch(err){message(document.querySelector('#gpa-message'),err.message,true);}});
// Attendance percentage display
const attendanceForm=document.querySelector('#attendance-form');attendanceForm?.addEventListener('submit',e=>{const out=attendanceForm.querySelector('[data-output]');const held=Number(document.querySelector('#held').value),attended=Number(document.querySelector('#attended').value);if(held<=0||attended<0||attended>held){e.preventDefault();message(out,'Enter valid class counts.',true);return;}message(out,`Attendance: ${(attended/held*100).toFixed(1)}%.`);});
