const key='liveroom_bookings_v1';
let bookings=JSON.parse(localStorage.getItem(key)||'[]');
let selected=new Date();
selected.setHours(0, 0, 0, 0);
let month=new Date(selected.getFullYear(), selected.getMonth(), 1);
let chosenSlot=null;
let chosenEnd=null;
const $=s=>document.querySelector(s), fmtDate=d=>new Intl.DateTimeFormat('th-TH', {
  day:'numeric', month:'short', year:'numeric'
}
).format(d), dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, slots=Array.from( {
  length:22
}
, (_, i)=> {
  let m=600+i*30;return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`
}
);
$('#todayLabel').textContent='◷　'+fmtDate(new Date());
function save() {
  localStorage.setItem(key, JSON.stringify(bookings))
}
function getBookingDateBounds(){
  let min=new Date();
  min.setHours(0, 0, 0, 0);
  let max=new Date(min);
  max.setDate(max.getDate()+7);
  return {min,max,minKey:dateKey(min),maxKey:dateKey(max)}
}
function renderCalendar() {
  let bounds=getBookingDateBounds();
  let y=month.getFullYear(),
  m=month.getMonth();
  $('#monthLabel').textContent=new Intl.DateTimeFormat('th-TH', {
    month:'long', year:'numeric'
  }
  ).format(month);
  $('#prev').disabled=new Date(y,m-1,1)<new Date(bounds.min.getFullYear(),bounds.min.getMonth(),1);
  $('#next').disabled=new Date(y,m+1,1)>new Date(bounds.max.getFullYear(),bounds.max.getMonth(),1);
  let first=new Date(y, m, 1).getDay(),
  last=new Date(y, m+1, 0).getDate(),
  prevDays=new Date(y, m, 0).getDate(),
  cells=[];
  for(let i=0;i<42;i++) {
    let n=i-first+1,
    d;
    if(n<1)d=new Date(y, m-1, prevDays+n);
    else if(n>last)d=new Date(y, m+1, n-last);
    else d=new Date(y, m, n);
    cells.push( {
      d, inm:n>0&&n<=last
    }
    )
  }
  $('#days').innerHTML=cells.map(( {
    d, inm
  }
  )=> {
    let k=dateKey(d), cnt=bookings.filter(b=>b.date===k&&!b.cancelled).length, available=k>=bounds.minKey&&k<=bounds.maxKey, cls=['day', inm?'':'out', !available?'disabled':'', k===dateKey(selected)?'selected':'', k===dateKey(new Date())?'today':''].join(' ');return `<div class="${cls}" data-date="${k}" ${available?'':'aria-disabled="true"'}>${d.getDate()}${cnt?`<span class="dots">${Array.from({length:Math.min(cnt,3)},(_,i)=>`<i class="dot ${i===1?'coral':''}"></i>`).join('')}</span>`:''}</div>`
  }
  ).join('');
  document.querySelectorAll('.day:not(.disabled)').forEach(el=>el.onclick=()=> {
    let [y, m, d]=el.dataset.date.split('-').map(Number);selected=new Date(y, m-1, d);month=new Date(y, m-1, 1);chosenSlot=null;render()
  }
  )
}
function renderSlots() {
  let dayBooks=bookings.filter(b=>b.date===dateKey(selected)&&!b.cancelled);
  $('#selectedLabel').textContent=new Intl.DateTimeFormat('th-TH', {
    weekday:'long', day:'numeric', month:'long'
  }
  ).format(selected);
  $('#capacityLabel').textContent=`จองแล้ว ${dayBooks.length}/2 ทีม`;
  let busyRange=(a, z)=>dayBooks.some(x=> {
    let [xh, xm]=x.time.split(':').map(Number), xs=xh*60+xm, [eh, em]=(x.endTime||x.time).split(':').map(Number), xe=eh*60+em;if(xe===xs)xe=xs+30;return a<xe&&z>xs
  }
  );
  let starts=slots.filter(t=> {
    let [h, m]=t.split(':').map(Number);return h*60+m<1260
  }
  );
  let isPast=t=>new Date(dateKey(selected)+'T'+t+':00')<=new Date();
  let availableStarts=starts.filter(t=> {
    let [h, m]=t.split(':').map(Number), a=h*60+m;return !busyRange(a, a+30)&&!isPast(t)
  }
  );
  chosenSlot=availableStarts.includes(chosenSlot)?chosenSlot:(availableStarts[0]||starts[0]||'10:00');
  $('#startTime').innerHTML=starts.map(t=> {
    let [h, m]=t.split(':').map(Number), a=h*60+m, busy=busyRange(a, a+30), past=isPast(t);return `<option value="${t}" ${busy||past?'disabled':''}>${t}${past?' · หมดเวลา':busy?' · ไม่ว่าง':''}</option>`
  }
  ).join('');
  $('#startTime').value=chosenSlot;
  let [h,
  m]=chosenSlot.split(':').map(Number),
  sm=h*60+m,
  ends=Array.from( {
    length:22
  }
  , (_, i)=> {
    let v=630+i*30;return String(Math.floor(v/60)).padStart(2, '0')+':'+String(v%60).padStart(2, '0')
  }
  ).filter(t=> {
    let [eh, em]=t.split(':').map(Number), delta=eh*60+em-sm;return delta>=30&&delta<=120&&eh*60+em<=1260
  }
  );
  let freeEnds=ends.filter(t=> {
    let [eh, em]=t.split(':').map(Number);return !busyRange(sm, eh*60+em)&&!isPast(t)
  }
  );
  $('#endTime').innerHTML=ends.map(t=> {
    let [eh, em]=t.split(':').map(Number), busy=busyRange(sm, eh*60+em), past=isPast(t);return `<option value="${t}" ${busy||past?'disabled':''}>${t}${past?' · หมดเวลา':busy?' · ไม่ว่าง':''}</option>`
  }
  ).join('');
  chosenEnd=freeEnds.includes(chosenEnd)?chosenEnd:(freeEnds[0]||ends[0]);
  $('#endTime').value=chosenEnd||'';
  $('#rangeSummary').textContent=chosenEnd?`ช่วงเวลาที่เลือก　${chosenSlot} – ${chosenEnd} น.`:'ไม่มีช่วงเวลาที่เลือก';
  let availabilityTimes=slots;
  $('#availability').innerHTML=availabilityTimes.map(t=> {
    let [th, tm]=t.split(':').map(Number), a=th*60+tm, z=a+30, busy=dayBooks.some(x=> {
      let [xh, xm]=x.time.split(':').map(Number), xs=xh*60+xm, [eh, em]=(x.endTime||x.time).split(':').map(Number), xe=eh*60+em;if(xe===xs)xe=xs+30;return a<xe&&z>xs
    }
    ), past=isPast(t);return `<div class="avail-cell ${past?'past':busy?'busy':''}">${t}<br>${past?'หมดเวลา':busy?'ไม่ว่าง':'ว่าง'}</div>`
  }
  ).join('');
  $('#startTime').onchange=()=> {
    chosenSlot=$('#startTime').value;
    chosenEnd=null;
    renderSlots()
  }
  ;
  $('#endTime').onchange=()=> {
    chosenEnd=$('#endTime').value;
    renderSlots()
  }
}
function renderList() {
  let list=[...bookings].sort((a, b)=>Number(b.id)-Number(a.id)).slice(0, 5);
  let activeCount=bookings.filter(b=>!b.cancelled).length;
  $('#bookingCount').textContent=`${activeCount} รายการใช้งาน`;
  $('#bookingList').innerHTML=list.length?list.map(b=>`<div class="booking ${b.cancelled?'cancelled':''}"><div class="bookdate">${new Intl.DateTimeFormat('th-TH',{day:'numeric',month:'short'}).format(new Date(b.date+'T00:00:00'))}</div><div class="bookmeta"><b>${b.team} · ${b.time}–${b.endTime||b.time}</b><span>${b.name}${b.checkedIn?' · เช็คอินแล้ว':''}${b.cancelled?' · ยกเลิกแล้ว':''}</span>${b.cancelled?`<span class="cancel-note">หมายเหตุ: ${b.cancelReason||'ไม่ได้ระบุ'}</span>`:''}</div><div class="booking-actions">${!b.cancelled&&profile&&(b.email||'').toLowerCase()===profile.email.toLowerCase()?`<button class="badge checkBtn" data-id="${b.id}" ${b.checkedIn?'disabled':''}>${b.checkedIn?'เช็คอินแล้ว':'เช็คอิน'}</button><button class="cancelBtn" data-cancel-id="${b.id}">ยกเลิก</button>`:''}</div></div>`).join(''):'<div class="empty">ยังไม่มีรายการจอง<br>เลือกวันและเวลาที่ต้องการได้เลย</div>';
  document.querySelectorAll('.checkBtn:not(:disabled)').forEach(x=>x.onclick=()=>openCheckin(x.dataset.id));
  document.querySelectorAll('.cancelBtn').forEach(x=>x.onclick=()=>openCancel(x.dataset.cancelId))
}
let cancelId=null;
function openCancel(id) {
  let b=bookings.find(x=>x.id===id);
  if(!b||b.cancelled)return;
  if(!profile||(b.email||'').toLowerCase()!==profile.email.toLowerCase()) {
    toast('รายการนี้ยกเลิกได้เฉพาะผู้จอง');
    return
  }
  cancelId=id;
  $('#cancelInfo').textContent=`${b.team} · ${fmtDate(new Date(b.date+'T00:00:00'))} เวลา ${b.time}–${b.endTime||b.time}`;
  $('#cancelReason').value='';
  $('#cancelModal').classList.add('show')
}
$('#closeCancel').onclick=()=>$('#cancelModal').classList.remove('show');
$('#cancelModal').onclick=e=> {
  if(e.target.id==='cancelModal')$('#cancelModal').classList.remove('show')
}
;
$('#confirmCancel').onclick=()=> {
  let b=bookings.find(x=>x.id===cancelId);
  if(!b||!profile||(b.email||'').toLowerCase()!==profile.email.toLowerCase()) {
    toast('รายการนี้ยกเลิกได้เฉพาะผู้จอง');
    return
  }
  let reason=$('#cancelReason').value.trim();
  if(!b||!reason) {
    toast('กรุณาระบุหมายเหตุการยกเลิก');
    return
  }
  b.cancelled=true;
  b.cancelReason=reason;
  b.cancelledAt=new Date().toISOString();
  save();
  $('#cancelModal').classList.remove('show');
  render();
  toast('ยกเลิกการจองแล้ว และบันทึกหมายเหตุเรียบร้อย')
}
;
function render() {
  renderCalendar();
  renderSlots();
  renderList();
  updateUserStatus();
  renderMyBookings()
}
$('#prev').onclick=()=> {
  month=new Date(month.getFullYear(), month.getMonth()-1, 1);
  renderCalendar()
}
;
$('#next').onclick=()=> {
  month=new Date(month.getFullYear(), month.getMonth()+1, 1);
  renderCalendar()
}
;
function toast(t) {
  $('#toast').textContent=t;
  $('#toast').classList.add('show');
  setTimeout(()=>$('#toast').classList.remove('show'), 3200)
}
$('#bookingForm').onsubmit=e=> {
  e.preventDefault();
  let dateBounds=getBookingDateBounds();
  let selectedKey=dateKey(selected);
  if(selectedKey<dateBounds.minKey||selectedKey>dateBounds.maxKey) {
    toast('เลือกจองได้ตั้งแต่วันนี้ล่วงหน้าไม่เกิน 7 วัน');
    return
  }
  if(!chosenSlot||!chosenEnd) {
    toast('กรุณาเลือกเวลาเริ่มและเวลาสิ้นสุด');
    return
  }
  if($('#email').value.toLowerCase().endsWith('@gmail.com')===false) {
    toast('กรุณาใช้ Gmail ที่ลงท้ายด้วย @gmail.com');
    return
  }
  if(new Date(dateKey(selected)+'T'+chosenSlot+':00')<=new Date()) {
    toast('ช่วงเวลานี้ผ่านไปแล้ว ไม่สามารถจองย้อนหลังได้');
    return
  }
  let dayBooks=bookings.filter(b=>b.date===dateKey(selected));
  if(dayBooks.length>=2) {
    toast('วันนี้มีทีมจองครบ 2 ทีมแล้ว');
    return
  }
  let [sh,
  sm]=chosenSlot.split(':').map(Number),
  [eh,
  em]=chosenEnd.split(':').map(Number),
  startMin=sh*60+sm,
  endMin=eh*60+em;
  let overlap=dayBooks.some(x=> {
    let [xh, xm]=x.time.split(':').map(Number), xs=xh*60+xm, [xh2, xm2]=(x.endTime||x.time).split(':').map(Number), xe=xh2*60+xm2;return startMin<xe&&endMin>xs
  }
  );
  if(overlap) {
    toast('ช่วงเวลาซ้อนกับรายการจองอื่น กรุณาเลือกเวลาใหม่');
    return
  }
  if(endMin-startMin>120||endMin<=startMin) {
    toast('จองได้ครั้งละไม่เกิน 2 ชั่วโมง');
    return
  }
  if(document.querySelector('input[name="borrowEquipment"]:checked').value==='yes'&&!document.querySelector('.equipmentCheck:checked')) {
    toast('กรุณาเลือกอุปกรณ์ที่ต้องการยืม');
    return
  }
  let b= {
    id:Date.now().toString(),
    name:$('#fullName').value.trim(),
    email:$('#email').value.trim(),
    position:$('#position').value.trim(),
    team:$('#team').value==='อื่นๆ'?$('#teamOther').value.trim():$('#team').value,
    helper:$('#helper').value.trim(),
    borrowEquipment:document.querySelector('input[name="borrowEquipment"]:checked').value==='yes',
    equipment:[...document.querySelectorAll('.equipmentCheck:checked')].map(x=>x.value),
    returnPhoto:'',
    date:dateKey(selected),
    time:chosenSlot,
    endTime:chosenEnd,
    checkedIn:false
  }
  ;
  bookings.push(b);
  save();
  render();
  $('#bookingForm').reset();
  updateEquipmentFields();
  if(profile)applyProfile(profile);
  chosenSlot=null;
  renderSlots();
  toast(`จองสำเร็จ · ${b.team} ${fmtDate(selected)} เวลา ${b.time}–${b.endTime} — ส่งรายละเอียดไปที่ ${b.email}`)
}
;
let checkId=null;
function openCheckin(id) {
  let b=bookings.find(x=>x.id===id);
  if(!b||!profile||(b.email||'').toLowerCase()!==profile.email.toLowerCase()) {
    toast('รายการนี้เช็คอินได้เฉพาะผู้จอง');
    return
  }
  checkId=id;
  $('#checkinInfo').textContent=`${b.team} · ${fmtDate(new Date(b.date+'T00:00:00'))} เวลา ${b.time}–${b.endTime||b.time} — ถ่ายรูปในห้องเพื่อยืนยันตัวตน`;
  $('#photo').value='';
  $('#photoPreview').style.display='none';
  $('#checkinBtn').disabled=true;
  $('#checkinModal').classList.add('show')
}
$('#closeModal').onclick=()=>$('#checkinModal').classList.remove('show');
$('#checkinModal').onclick=e=> {
  if(e.target.id==='checkinModal')$('#checkinModal').classList.remove('show')
}
;
$('#photo').onchange=()=> {
  let f=$('#photo').files[0];
  if(f) {
    $('#photoPreview').src=URL.createObjectURL(f);
    $('#photoPreview').style.display='block';
    $('#checkinBtn').disabled=false
  }
}
;
$('#checkinBtn').onclick=()=> {
  let b=bookings.find(x=>x.id===checkId);
  if(!b||!profile||(b.email||'').toLowerCase()!==profile.email.toLowerCase()) {
    toast('รายการนี้เช็คอินได้เฉพาะผู้จอง');
    return
  }
  let start=new Date(`${b.date}T${b.time}:00`),
  now=new Date(),
  diff=(now-start)/60000;
  if(diff>15) {
    toast('เลยเวลาเช็คอิน 15 นาทีแล้ว การใช้งานช่วงนี้ไม่สำเร็จ');
    b.failed=true
  }
  else if(diff<0) {
    toast('ยังไม่ถึงเวลาเริ่มจอง เช็คอินได้เมื่อถึงเวลา');
    return
  }
  else {
    b.checkedIn=true;
    b.checkinAt=now.toISOString();
    toast('เช็คอินสำเร็จ บันทึกรูปและเวลาแล้ว')
  }
  save();
  $('#checkinModal').classList.remove('show');
  render()
}
;
let users=JSON.parse(localStorage.getItem('liveroom_users')||'[]');
let sessionEmail=localStorage.getItem('liveroom_session');
let profile=users.find(u=>u.email===sessionEmail)||null;
let legacyProfile=JSON.parse(localStorage.getItem('liveroom_profile')||'null');
if(!profile&&legacyProfile) {
  $('#signupName').value=legacyProfile.name||'';
  $('#signupEmail').value=legacyProfile.email||'';
  $('#signupPosition').value=legacyProfile.position||''
}
function applyProfile(p) {
  if(!p)return;
  profile=p;
  $('#fullName').value=p.name;
  $('#email').value=p.email;
  $('#position').value=p.position;
  $('#team').disabled=false;
  $('#team').value='';
  $('#team').dispatchEvent(new Event('change'));
  $('#helper').value='';
  ['fullName',
  'email',
  'position'].forEach(id=>$('#'+id).readOnly=true);
  $('#userName').textContent=p.name;
  $('#userAvatar').textContent=p.name.trim()[0]||'U';
  $('#registration').classList.add('hidden')
}
function setAuthMode(mode) {
  let sign=mode==='signup';
  $('#signupForm').hidden=!sign;
  $('#loginForm').hidden=sign;
  $('#signupTab').classList.toggle('active', sign);
  $('#loginTab').classList.toggle('active', !sign);
  $('#authTitle').textContent=sign?'สมัครสมาชิก':'Login เข้าใช้ระบบ';
  $('#authSubtitle').textContent=sign?'สร้างบัญชีด้วยชื่อ User, Gmail และตำแหน่ง':'เข้าสู่ระบบด้วย Gmail ที่สมัครไว้'
}
function updateUserStatus() {
  if(!profile)return;
  let mine=bookings.filter(b=>!b.cancelled&&(b.email||'').toLowerCase()===profile.email.toLowerCase());
  let dayCount=bookings.filter(b=>b.date===dateKey(selected)&&!b.cancelled).length;
  $('#userStatus').textContent=`สถานะ: ${mine.length?'จองห้องแล้ว':'ยังไม่มีการจอง'} · คุณจอง ${mine.length} ครั้ง · สิทธิทีมในวันที่เลือกเหลือ ${Math.max(0,2-dayCount)} ครั้ง`
}
function downloadBanner() {
  let link=document.createElement('a');
  link.href='./Banner/tiktok%20banner2.png';
  link.download='SUPNOVA-Live-Banner.png';
  document.body.appendChild(link);
  link.click();
  link.remove()
}
function updateEquipmentFields() {
  let borrow=document.querySelector('input[name="borrowEquipment"]:checked');
  $('#equipmentOptions').hidden=!borrow||borrow.value!=='yes'
}
document.querySelectorAll('input[name="borrowEquipment"]').forEach(x=>x.onchange=updateEquipmentFields);
function attachReturnPhoto(id, file) {
  let b=bookings.find(x=>x.id===id);
  if(!b||!profile||(b.email||'').toLowerCase()!==profile.email.toLowerCase()) {
    toast('แนบรูปได้เฉพาะผู้จอง');
    return
  }
  let url=URL.createObjectURL(file),
  img=new Image();
  img.onload=()=> {
    let scale=Math.min(1, 1200/Math.max(img.naturalWidth, img.naturalHeight)),
    canvas=document.createElement('canvas');
    canvas.width=Math.round(img.naturalWidth*scale);
    canvas.height=Math.round(img.naturalHeight*scale);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    try {
      b.returnPhoto=canvas.toDataURL('image/jpeg', .72);
      save();
      render();
      toast('แนบรูปการคืนอุปกรณ์แล้ว')
    }
    catch(e) {
      toast('บันทึกรูปไม่สำเร็จ กรุณาเลือกรูปขนาดเล็กลง')
    }
    URL.revokeObjectURL(url)
  }
  ;
  img.onerror=()=> {
    URL.revokeObjectURL(url);
    toast('เปิดรูปไม่สำเร็จ กรุณาเลือกรูปใหม่')
  }
  ;
  img.src=url
}
let overviewScope='month';
function renderOverview() {
  let today=dateKey(new Date());
  if(!$('#overviewMonth').value)$('#overviewMonth').value=today.slice(0, 7);
  if(!$('#overviewWeek').value)$('#overviewWeek').value=today;
  let from,
  to;
  if(overviewScope==='month') {
    let [y,
    m]=$('#overviewMonth').value.split('-').map(Number);
    from=`${String(y).padStart(4,'0')}-${String(m).padStart(2,'0')}-01`;
    to=dateKey(new Date(y, m, 0))
  }
  else {
    let d=new Date($('#overviewWeek').value+'T00:00:00'),
    monday=new Date(d);
    monday.setDate(d.getDate()-((d.getDay()+6)%7));
    let sunday=new Date(monday);
    sunday.setDate(monday.getDate()+6);
    from=dateKey(monday);
    to=dateKey(sunday)
  }
  let items=overviewScope==='all'?[...bookings]:bookings.filter(b=>b.date>=from&&b.date<=to),
  active=items.filter(b=>!b.cancelled),
  used=active.filter(b=>b.checkedIn),
  usersByEmail=new Map();
  used.forEach(b=> {
    let k=(b.email||b.name).toLowerCase();if(!usersByEmail.has(k))usersByEmail.set(k, {
      name:b.name, email:b.email, teams:new Set(), count:0, periods:[]
    }
    );let u=usersByEmail.get(k);u.teams.add(b.team);u.count++;u.periods.push(`${fmtDate(new Date(b.date+'T00:00:00'))} ${b.time}–${b.endTime||b.time}`)
  }
  );
  let hours=used.reduce((sum, b)=> {
    let [sh, sm]=b.time.split(':').map(Number), [eh, em]=(b.endTime||b.time).split(':').map(Number), delta=eh*60+em-(sh*60+sm);return sum+(delta>0?delta:30)/60
  }
  , 0);
  $('#kpiUses').textContent=used.length;
  $('#kpiUsers').textContent=usersByEmail.size;
  $('#kpiHours').textContent=Number(hours.toFixed(1));
  $('#kpiBookings').textContent=active.length;
  $('#overviewUsers').innerHTML=usersByEmail.size?[...usersByEmail.values()].sort((a, b)=>b.count-a.count).map(u=>`<tr><td><strong>${u.name}</strong><br>${u.email}</td><td>${[...u.teams].join(', ')}</td><td>${u.count} ครั้ง</td><td>${u.periods.join('<br>')}</td></tr>`).join(''):'<tr><td colspan="4" class="dashEmpty">ยังไม่มีข้อมูลการใช้ห้องสำเร็จในช่วงนี้</td></tr>';
  let sorted=[...items].sort((a, b)=>(a.date+a.time).localeCompare(b.date+b.time));
  $('#overviewDetails').innerHTML=sorted.length?sorted.map(b=> {
    let status=b.cancelled?'ยกเลิก':b.checkedIn?'ใช้ห้องแล้ว':b.failed?'ไม่เช็คอิน':'รอเช็คอิน';return `<tr><td>${fmtDate(new Date(b.date+'T00:00:00'))}</td><td><strong>${b.time}–${b.endTime||b.time}</strong></td><td>${b.name}<br>${b.email}</td><td>${b.team}</td><td>${b.helper||'—'}</td><td>${status}</td></tr>`
  }
  ).join(''):'<tr><td colspan="6" class="dashEmpty">ไม่มีรายการจองในช่วงนี้</td></tr>'
}
function setOverviewScope(scope) {
  overviewScope=scope;
  document.querySelectorAll('.scopeBtn').forEach(b=>b.classList.toggle('active', b.dataset.scope===scope));
  $('#monthFilterLabel').hidden=scope!=='month';
  $('#weekFilterLabel').hidden=scope!=='week';
  renderOverview()
}
document.querySelectorAll('.scopeBtn').forEach(b=>b.onclick=()=>setOverviewScope(b.dataset.scope));
document.querySelectorAll('.passwordToggle').forEach(btn=>btn.onclick=()=> {
  let input=document.getElementById(btn.dataset.target), visible=input.type==='password';input.type=visible?'text':'password';btn.textContent=visible?'ซ่อน':'แสดง';btn.setAttribute('aria-label', visible?'ซ่อนรหัสผ่าน':'แสดงรหัสผ่าน');btn.setAttribute('aria-pressed', String(visible))
}
);
$('#overviewMonth').onchange=renderOverview;
$('#overviewWeek').onchange=renderOverview;
function renderMyBookings() {
  if(!profile)return;
  let mine=bookings.filter(b=>(b.email||'').toLowerCase()===profile.email.toLowerCase()).sort((a, b)=>(b.date+b.time).localeCompare(a.date+a.time));
  $('#historyCount').textContent=`${mine.length} รายการ`;
  $('#myHistoryList').innerHTML=mine.length?mine.map(b=> {
    let status=b.cancelled?'ยกเลิกการจอง':b.failed?'เช็คอินไม่ทัน':b.checkedIn?'เช็คอินแล้ว':'รอเช็คอิน';return `<article class="history-item"><div class="history-row"><div><h3>${b.team} · ${fmtDate(new Date(b.date+'T00:00:00'))} · ${b.time}–${b.endTime||b.time}</h3><div class="history-status ${b.cancelled?'cancelled':''}">${status}</div>${b.borrowEquipment?`<div class="returnEquip">ยืม: ${(b.equipment||[]).join(', ')} · ${b.returnPhoto?'แนบรูปคืนแล้ว':'รอแนบรูปคืน'}</div>`:''}${b.cancelled?`<div class="history-note">หมายเหตุยกเลิก: ${b.cancelReason||'ไม่ได้ระบุ'}</div>`:''}</div>${!b.cancelled?`<div class="history-actions"><button class="badge checkBtn" data-id="${b.id}" ${b.checkedIn||b.failed?'disabled':''}>${b.checkedIn?'เช็คอินแล้ว':b.failed?'เช็คอินไม่ทัน':'เช็คอิน'}</button><button class="cancelBtn" data-cancel-id="${b.id}">ยกเลิก</button>${b.borrowEquipment?`<button class="returnBtn" data-return-id="${b.id}">${b.returnPhoto?'เปลี่ยนรูปการคืน':'แนบรูปการคืน'}</button><input type="file" accept="image/*" capture="environment" class="returnPhotoInput" data-id="${b.id}" hidden>${b.returnPhoto?`<a class="returnPhotoLink" href="${b.returnPhoto}" target="_blank" rel="noopener">ดูรูป</a>`:''}`:''}</div>`:''}</div></article>`
  }
  ).join(''):'<div class="empty">ยังไม่มีประวัติการจอง</div>';
  document.querySelectorAll('#myHistoryList .checkBtn:not(:disabled)').forEach(x=>x.onclick=()=>openCheckin(x.dataset.id));
  document.querySelectorAll('#myHistoryList .cancelBtn').forEach(x=>x.onclick=()=>openCancel(x.dataset.cancelId));
  document.querySelectorAll('#myHistoryList .returnBtn').forEach(x=>x.onclick=()=>document.querySelector('#myHistoryList .returnPhotoInput[data-id="'+x.dataset.returnId+'"]').click());
  document.querySelectorAll('#myHistoryList .returnPhotoInput').forEach(x=>x.onchange=()=> {
    let f=x.files[0];if(f)attachReturnPhoto(x.dataset.id, f)
  }
  )
}
function showAuth() {
  profile=null;
  $('#registration').classList.remove('hidden');
  setAuthMode(users.length?'login':'signup')
}
$('#signupTab').onclick=()=>setAuthMode('signup');
$('#loginTab').onclick=()=>setAuthMode('login');
$('#signupForm').onsubmit=e=> {
  e.preventDefault();
  let email=$('#signupEmail').value.trim().toLowerCase();
  if(!email.endsWith('@gmail.com')) {
    toast('กรุณาใช้ Gmail ที่ลงท้ายด้วย @gmail.com');
    return
  }
  if(users.some(u=>u.email===email)) {
    toast('อีเมลนี้สมัครไว้แล้ว กรุณา Login');
    setAuthMode('login');
    $('#loginEmail').value=email;
    return
  }
  let account= {
    name:$('#signupName').value.trim(),
    email,
    position:$('#signupPosition').value.trim(),
    password:$('#signupPassword').value
  }
  ;
  users.push(account);
  localStorage.setItem('liveroom_users', JSON.stringify(users));
  localStorage.setItem('liveroom_session', email);
  applyProfile(account);
  render()
}
;
$('#loginForm').onsubmit=e=> {
  e.preventDefault();
  let email=$('#loginEmail').value.trim().toLowerCase(),
  pass=$('#loginPassword').value;
  let account=users.find(u=>u.email===email&&u.password===pass);
  if(!account) {
    toast('Gmail หรือรหัสผ่านไม่ถูกต้อง');
    return
  }
  localStorage.setItem('liveroom_session', email);
  applyProfile(account);
  render()
}
;
$('#switchUser').onclick=()=> {
  localStorage.removeItem('liveroom_session');
  $('#loginForm').reset();
  $('#signupForm').reset();
  showAuth()
}
;
document.querySelectorAll('.nav[data-page]').forEach(nav=>nav.onclick=()=> {
  document.querySelectorAll('.nav[data-page]').forEach(n=>n.classList.remove('active'));nav.classList.add('active');let page=nav.dataset.page;$('#bookingPage').hidden=page!=='booking';$('#myBookingsView').hidden=page!=='history';$('#overviewView').hidden=page!=='overview';$('#helpView').hidden=page!=='help';$('#crumb').textContent=page==='history'?'การจองของฉัน':page==='overview'?'ภาพรวม':page==='help'?'คู่มือการใช้งาน':'จองห้อง Live SUPNOVA';if(page==='history')renderMyBookings();if(page==='overview')renderOverview()
}
);
$('#team').onchange=()=> {
  let other=$('#team').value==='อื่นๆ';
  $('#teamOtherField').hidden=!other;
  $('#teamOther').required=other;
  if(!other)$('#teamOther').value=''
}
;
if(profile)applyProfile(profile);
else setAuthMode(users.length?'login':'signup');
render();
