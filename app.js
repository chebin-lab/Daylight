'use strict'
const $ = selector => document.querySelector(selector)
const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
const check=icon('M5 12l4 4L19 6')
$('#prev').innerHTML=icon('M15 6l-6 6 6 6')
$('#next').innerHTML=icon('M9 6l6 6-6 6')
$('#settings').innerHTML=icon('M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0')
$('#add').insertAdjacentHTML('afterbegin',icon('M12 4v16M4 12h16'))
$('.paper h2').insertAdjacentHTML('beforeend',icon('M4 16L17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM15 5l4 4'))

const key=date=>date.toLocaleDateString('sv-SE')
let selected=new Date(), day, editing
let data={days:{},dark:matchMedia('(prefers-color-scheme: dark)').matches,accent:'Ember'}
let readable=false
try{
  const saved=localStorage.getItem('daylight')
  if(saved) data=JSON.parse(saved)
  else {
    const old=JSON.parse(localStorage.getItem('dailyPlannerData'))
    data.days[key(selected)]=old ? {tasks:old.tasks||[],notes:old.notes||''} : {
      notes:'', tasks:[['Morning walk','09:00'],['Coffee with friends','11:30'],['Return library books','14:00'],['Movie night','19:30']].map(([text,time],i)=>({text,time,completed:i===0,example:true}))
    }
  }
  readable=true
}catch{
  $('#error').textContent='Could not load your planner. Changes will stay in this tab only.'
}
function save(){
  if(!readable)return
  try{
    localStorage.setItem('daylight',JSON.stringify(data))
    $('#error').textContent=''
  }catch{
    $('#error').textContent='Changes could not be saved. Check available browser storage.'
  }
}
const accents={Ember:'#bb5025',Pine:'#30715e',Lake:'#36659e',Iris:'#765197',Berry:'#ab405c'}
function appearance(){
  document.documentElement.classList.toggle('dark',data.dark)
  document.documentElement.style.setProperty('--accent',accents[data.accent])
  $('meta[name=theme-color]').content=data.dark?'#1c2124':'#faf9f5'
  $('#theme').innerHTML=icon(data.dark?'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0':'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z')
  for(const b of $('#colors').children)b.innerHTML=b.title===data.accent?check:''
  landscape()
  save()
}
for(const [name,color] of Object.entries(accents)){
  const button=document.createElement('button')
  button.style.background=color
  button.title=name
  button.onclick=()=>{data.accent=name;appearance()}
  $('#colors').append(button)
}
$('#theme').onclick=()=>{data.dark=!data.dark;appearance()}
$('#settings').onclick=()=>$('#preferences').showModal()
for(const b of document.querySelectorAll('.close'))b.onclick=()=>b.closest('dialog').close()

function offset(n){
  const date=new Date(selected)
  date.setDate(date.getDate()+n)
  return date
}
$('#prev').onclick=()=>select(offset(-7))
$('#next').onclick=()=>select(offset(7))
$('#date').onclick=()=>select(new Date())
function select(date){
  selected=date
  day=data.days[key(date)]??={tasks:[],notes:''}
  const today=key(date)===key(new Date())
  $('h1').textContent=today?'Today':date.toLocaleDateString('en-US',{weekday:'short'})
  $('#date').textContent=date.toLocaleDateString('en-US',{weekday:today?'long':undefined,month:'long',day:'numeric'})+(today?'':' · Today ↩')
  $('#date').title='Return to today'
  $('textarea').value=day.notes
  render()
}
function render(){
  $('#week').replaceChildren()
  for(let i=0;i<7;i++){
    const d=offset(i-selected.getDay())
    const b=document.createElement('button')
    b.innerHTML='<small>'+d.toLocaleDateString('en-US',{weekday:'short'})+'</small>'+d.getDate()
    b.setAttribute('aria-pressed',key(d)===key(selected))
    b.setAttribute('aria-label',d.toDateString())
    b.toggleAttribute('data-busy',!!data.days[key(d)]?.tasks.some(t=>!t.completed))
    b.onclick=()=>select(d)
    $('#week').append(b)
  }
  const list=$('ul')
  list.replaceChildren()
  if(!day.tasks.length)list.innerHTML='<li class="empty">Nothing planned yet. Enjoy the open space.</li>'
  $('#clear').hidden=!day.tasks.some(t=>t.example)
  for(const task of day.tasks){
    const row=document.createElement('li')
    row.classList.toggle('done',!!task.completed)
    row.innerHTML='<button class="check"><span>'+(task.completed?check:'')+'</span></button><button class="edit"></button><button class="more">'+icon('M5 12h.5m6 0h.5m6 0h.5')+'</button>'
    const [toggle,edit,more]=row.children
    toggle.setAttribute('aria-label','Complete '+task.text)
    toggle.setAttribute('aria-pressed',!!task.completed)
    toggle.onclick=()=>{task.completed=!task.completed;save();render()}
    edit.textContent=task.text
    if(task.time){
      const time=document.createElement('time')
      time.textContent=new Date('2000-01-01T'+task.time).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
      edit.append(time)
    }
    more.setAttribute('aria-label','Edit '+task.text)
    edit.onclick=more.onclick=()=>openTask(task)
    list.append(row)
  }
}
$('textarea').oninput=e=>{day.notes=e.target.value;save()}
$('#clear').onclick=()=>{day.tasks=day.tasks.filter(t=>!t.example);save();render()}
const editor=$('#editor')
function openTask(task){
  editing=task
  $('#editor h2').textContent=task?'Edit task':'New task'
  $('#task').value=task?.text||''
  $('#time').value=task?.time||''
  $('#remove').hidden=!task
  editor.showModal()
}
$('#add').onclick=()=>openTask()
function finish(){
  editor.close()
  save()
  render()
}
$('form').onsubmit=e=>{
  e.preventDefault()
  const text=$('#task').value.trim()
  if(!text)return $('#task').focus()
  const task=editing||{completed:false}
  Object.assign(task,{text,time:$('#time').value,example:false})
  if(!editing)day.tasks.push(task)
  day.tasks.sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'))
  finish()
}
$('#remove').onclick=()=>{
  day.tasks=day.tasks.filter(t=>t!==editing)
  finish()
}
select(selected)
appearance()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{
  $('#error').textContent='Offline mode unavailable. Reconnect and reload to try again.'
})

