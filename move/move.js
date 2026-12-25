// Both ends insist on the right HTTPS origin, expected window, exact project and a user gesture.
// No remote I/O. No cookie, password, endpoint, API credential or other app's storage is copied.
(()=>{
'use strict'
if(self!==top)return
const legacy='https://maxwelllee.github.io',portal=legacy+'/byliyuan-move/'
const receiver=location.hostname.split('.')[0],origin=location.origin,sender=origin===legacy
const app=sender?location.hash.slice(1):receiver
const types={
 fit:['初练','档案、训练、饮食、跟练、收藏和答题记录'],
 lab:['万象实验室','直线运动实验记录、教程进度和显示偏好'],
 roam:['认知漫游','每天的答题进度'],
 hola:['慢慢学西语','阅读、单词、任务和偏好设置'],
 dream:['入梦悬城','章节、选择和故事进度'],
 go:['落子无悔','对局、未完棋局、学习进度和设置']
}
const allowed=Object.hasOwn(types,app)
const dest='https://'+app+'.byliyuan.com'
const $=id=>document.getElementById(id)
const status=s=>{$('status').textContent=s}
const el=(tag,str,parent,cls='')=>{const e=document.createElement(tag);e.textContent=str;e.className=cls;parent.append(e);return e}
const body=s=>el('p',s,$('body'))
const action=(text,callback,primary=true,parent=$('actions'))=>{
 const b=el('button',text,parent,primary?'primary pill':'pill');b.type='button';b.onclick=callback;return b
}
function link(str,url,primary=false,parent=$('actions')){
 const a=el('a',str,parent,primary?'primary pill':'pill');a.href=url
 return a
}
function reset(title){
 for(const id of ['body','actions','manual','choices'])$(id).replaceChildren()
 $('title').textContent=title;status('')
}
function group(k){
 if(typeof k!=='string'||k.length>130)return ''
 if(app==='fit'&&k.startsWith('firstset.pages.v4.')){
  const f=k.slice('firstset.pages.v4.'.length)
  if(/^(?:account|profile\.[fm]|safety\.[fm])$/.test(f))return '档案与训练状态'
  if(/^(?:history|studioLog)\.[fm]$/.test(f)||/^studioAt\.[fm]\.[A-Za-z0-9_.-]+$/.test(f))return '训练与跟练记录'
  if(/^mealLog\.(?:[fm]|guest)$/.test(f))return '饮食记录'
  if(/^(?:saved|quiz3|quizSeen|quizWrong)$/.test(f))return '收藏与答题'
  if(/^(?:coachSex|coachMuted|classMuted|model)$/.test(f)||/^(?:position|reference)\.[a-zA-Z0-9_-]+$/.test(f))return '教学偏好'
 }
 if(app==='lab'&&k==='physics-motion-lab-v1')return '运动实验和笔记'
 if(app==='lab'&&['wanxiang.playCovers','physics-lab:circuit-mobile-tutorial-v1','physics-lab-quality','galaxy-background-music'].includes(k))return '教程与显示设置'
 if(app==='roam'&&/^roam:v1:\d{4}-\d\d-\d\d$/.test(k))return '每日答题'
 if(app==='hola'&&k==='hola-study-v1')return '西语学习进度'
 if(app==='dream'&&k==='rmxc-save-v2')return '故事存档'
 if(app==='go'&&/^lzwh\.(settings|progress|games|current)\.v1$/.test(k))return k==='lzwh.settings.v1'?'围棋设置':'对局与进度'
 return ''
}
function validValue(k,v){
 if(typeof v!=='string'||v.length>5200000)return false
 if(app==='lab'&&k!=='physics-motion-lab-v1')return /^[\w.-]{1,32}$/.test(v)
 try{
  const data=JSON.parse(v,(key,item)=>{
   if(/^(?:__proto__|prototype|constructor|password|token|accessToken|apiKey|secret|authorization|access|endpoint)$/i.test(key))throw Error('private')
   if(typeof item==='string'&&/<\s*(?:script|img|svg|iframe|a\b|object|embed)|\bon(?:error|load|click)\s*=|javascript\s*:/i.test(item))throw Error('markup')
   return item
  })
  if(app==='hola')return data&&typeof data==='object'&&!Array.isArray(data)&&Object.keys(data).every(k=>/^(?:page|view|size|speed|voice|read|days|words|tasks)$/.test(k))
  if(app==='dream')return data&&Number.isSafeInteger(data.c)
  if(app!=='fit')return typeof data==='object'
  return true
 }catch{return false}
}
function payload(rows){return {kind:'ByLiyuan-local-v1',app,rows}}
function check(data){
 if(!data||data.kind!=='ByLiyuan-local-v1'||data.app!==app||!Array.isArray(data.rows)||data.rows.length>4500)throw Error('Not an export for this project')
 let total=0
 const keys=new Set()
 for(const pair of data.rows){
  if(!Array.isArray(pair)||pair.length!==2)throw Error('Wrong data structure')
  const [k,v]=pair
  if(!group(k)||!validValue(k,v)||keys.has(k)||(total+=v.length)>5300000)throw Error('Unsupported data field')
  keys.add(k)
 }
 return data.rows
}
function list(){
 const rows=[]
 for(let i=0;i<localStorage.length;i++){
  const k=localStorage.key(i)
  if(group(k))rows.push([k,localStorage.getItem(k)])
 }
 return check(payload(rows))
}
function categories(rows){return [...new Set(rows.map(([k])=>group(k)))].join('、')}
function warning(){
 if(app==='hola')body('学习口令和自定义服务地址不会复制。请在新站的学习伙伴设置中重新连接。')
 if(app==='fit')body('只复制你选择的记录。离线模型请在新站重新保存。')
}
function manual(title){
 const wrap=el('details','',$('manual'));el('summary',title,wrap);return wrap
}
function backup(rows,title){
 const blob=new Blob([JSON.stringify(payload(rows))],{type:'application/json'})
 const url=URL.createObjectURL(blob)
 const a=document.createElement('a');a.download='byliyuan-'+app+'-'+title+'.json';a.href=url
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),18000)
}
function showSource(){
 reset('从原站复制记录')
 body('你正在原网址中查看本机记录。只有点下确认，才会把所选数据交给同一浏览器中的 '+app+'.byliyuan.com。')
 warning()
 let rows
 try{rows=list()}catch{
  status('无法安全读取。请在原来保存进度的浏览器里重试，并允许网站存储。旧记录未修改。');return
 }
 if(!rows.length){
  body('这里还没有找到可迁移的记录。请确认使用了原先的手机和浏览器，且当前不是无痕窗口。')
  link('前往新站',dest+'/',true);return
 }
 const pick=summary(rows)
 const selected=()=>rows.filter(([k])=>pick.get(group(k)).checked)
 if(window.opener){
  action('将所选记录发给新站',()=>{
   const data=selected()
   if(!data.length)return status('请至少选择一项。')
   if(!window.opener||window.opener.closed)return status('请回到新站重新开始。')
   window.opener.postMessage(payload(data),dest)
   status('正在等待新站核对…')
  })
  addEventListener('message',event=>{
   if(event.origin!==dest||event.source!==window.opener||event.data?.kind!=='ByLiyuan-received-v1'||event.data?.app!==app)return
   status('新站已收到。请返回新站核对后保存。')
   window.close()
  })
 }else{link('在新站接收',dest+'/move/',true)}
 const m=manual('没有打开新窗口？用文件转移')
 el('p','文件中包含个人记录，没有加密。请保存在自己的设备中，不要分享。导入完成后可自行移除备份文件。',m)
 action('下载已选记录',()=>{const data=selected();if(data.length)backup(data,'records');else status('请至少选择一项。')},false,m)
}
function summary(rows,conflict=new Set()){
 const pick=new Map()
 const names=new Set(rows.map(([k])=>group(k)))
 for(const category of names){
  const label=el('label','',$('choices'))
  const mark=el('input','',label);mark.type='checkbox';mark.checked=!conflict.has(category)
  el('b',category,label)
  const count=rows.filter(([k])=>group(k)===category).length
  el('small',conflict.has(category)?'已有记录 · 勾选替换':count+' 项',label)
  pick.set(category,mark)
 }
 return pick
}
function restore(before){
 for(const [k,v] of before){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}
}
function receive(data){
 const rows=check(data)
 const old=new Map(rows.map(([k])=>[k,localStorage.getItem(k)]))
 const changes=rows.filter(([k,v])=>old.get(k)!==v)
 reset('确认要保存的记录')
 if(!changes.length){
  body('新站已包含相同的记录，无需重复导入。');link('进入项目','/',true);action('重新选择',start,false);return
 }
 const conflicts=new Set(changes.filter(([k])=>old.get(k)!==null).map(([k])=>group(k)))
 body(conflicts.size?'新旧数据不同的类别已默认取消勾选。只在确认需要用原站记录替换时再选中。':'勾选希望带到新站的内容，原来的记录会保留。')
 const pick=summary(changes,conflicts)
 action('保存所选记录',()=>{
  const items=changes.filter(([k])=>pick.get(group(k)).checked)
  if(!items.length)return status('请选中一类记录，或返回取消。')
  const prev=items.map(([k])=>[k,old.get(k)])
  let written=0
  try{
   if(prev.some(([k,v])=>localStorage.getItem(k)!==v))return status('另一页面刚刚修改了进度。请关闭其他页面，重新核对。')
   if(prev.some(([,v])=>v!==null)&&!confirm('将替换已勾选类别中的同名记录。本页关闭前可撤销。继续吗？'))return
   for(const [k,v] of items){localStorage.setItem(k,v);written++}
   if(items.some(([k,v])=>localStorage.getItem(k)!==v))throw Error('Storage full')
  }catch{
   try{restore(prev.slice(0,written))}catch{return status('浏览器拒绝了写入。请核对新站，旧站数据仍保留。')}
   return status('保存失败，已还原本次写入。请检查浏览器存储权限和剩余空间。')
  }
  reset('记录已带到新站')
  body(categories(items)+'已保存到当前浏览器。关闭本页前可以撤销。')
  link('打开'+types[app][0],'/',true)
  action('撤销这次写入',()=>{
   try{
    if(items.some(([k,v])=>localStorage.getItem(k)!==v))return status('记录在导入后已更新，为保留新进度，未执行撤销。')
    restore(prev);start();status('已撤销，记录恢复到导入前。')
   }catch{status('浏览器未能恢复记录，请先检查存储权限。')}
  },false)
 })
 action('取消',start,false)
 if(conflicts.size)action('备份新站原有记录',()=>{const existed=list();if(existed.length)backup(existed,'backup')},false,manual('需要保留两份？备份当前数据。文件仅供个人使用。'))
}
let popup=null
function start(){
 reset('带回我的进度')
 body('请用之前保存记录的浏览器打开原站。选择要带过来的内容，回到这里核对，再点保存。')
 warning()
 action('打开原站选择记录',()=>{
  popup=open(portal+'#'+app,'_blank')
  status(popup?'请在原站窗口选择要复制的内容。':'浏览器拦截了窗口，请允许弹窗或使用文件转移。')
 })
 link('先用新站','/')
 const m=manual('换设备或无法弹窗？从文件导入')
 el('p','在旧设备打开原站，逐项选择并下载记录。通过你信任的方式传给自己的新设备，再选择文件。请只打开自己导出的文件。',m)
 const a=link('原站导出页',portal+'#'+app,false,m);a.target='_blank';a.rel='noopener noreferrer'
 const f=el('input','',m);f.type='file';f.accept='.json,application/json';f.hidden=true
 action('选择本机文件',()=>f.click(),false,m)
 f.onchange=async()=>{
  try{
   const file=f.files[0]
   if(!file)return
   if(file.size>16*1024*1024)throw Error('Size')
   receive(JSON.parse(await file.text()))
  }catch{status('文件不属于本项目，或格式不受支持。没有写入数据。')}
  finally{f.value=''}
 }
}
if(!allowed||(!sender&&origin!==dest)){
 reset('选择一个项目')
 body('在对应新站打开迁移页，再从原站选择你的记录。')
 for(const [key,[name]] of Object.entries(types))link(name,'https://'+key+'.byliyuan.com/move/')
 return
}
$('app').textContent=types[app][0]
document.title=types[app][0]+' · 带回我的进度'
if(sender)showSource()
else{
 addEventListener('message',event=>{
  if(!popup||event.source!==popup||event.origin!==legacy)return
  try{
   receive(event.data)
   popup.postMessage({kind:'ByLiyuan-received-v1',app},legacy)
   popup=null
  }catch{status('无法核对本次记录。请确认打开的是同一个项目。')}
 })
 start()
}
})()
