// Move through a link only. This page never asks for a token or reads original-site data.
import {validPage} from './core.js'
const legacy='https://maxwelllee.github.io/hola-spanish/'
const url=()=>{
 const current=validPage(new URLSearchParams(location.hash.slice(1)).get('page'))
 return legacy+(current?'#page='+current:'')
}
const container=document.createElement('div')
container.id='companion'
const link=document.createElement('a')
link.id='pet-toggle'
link.className='pet-toggle'
link.target='_blank'
link.rel='noopener noreferrer'
link.href=url()
link.style.cssText='text-decoration:none;color:inherit'
link.setAttribute('aria-label','在原站同一页打开西语教材，再点 Luna 对话（新窗口）')
link.title='在原站打开同一页，再点 Luna 对话'
link.innerHTML='<img src="assets/luna-v2.png" width="1024" height="1536" alt=""><span>去原站找 Luna ↗</span><b aria-hidden="true" style="position:absolute;left:0;bottom:0;background:#fff9e8;border:1px solid #dedbc6;border-radius:12px;font-size:11px;font-weight:600;padding:4px 7px;white-space:nowrap">原站 ↗</b>'
function update(){link.href=url()}
for(const ev of ['click','pointerdown','focus','contextmenu','auxclick'])link.addEventListener(ev,update)
container.appendChild(link)
document.body.appendChild(container)
const ask=document.getElementById('ask-ai')
if(ask){
 ask.textContent='原站问 Luna ↗'
 ask.title='仅打开原站同一页，所选文字不会发送'
}
window.addEventListener('hola:explain',()=>{update();link.click()})
window.addEventListener('hashchange',update)
window.addEventListener('load',update)
