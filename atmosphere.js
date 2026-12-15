const calm=matchMedia('(prefers-reduced-motion: reduce)')
const dust=document.querySelector('#dust'),brush=dust.getContext('2d')
let motes=Array.from({length:65},()=>[Math.random(),Math.random(),Math.random()*6])
function air(t){
 if(!calm.matches&&!document.hidden){
 if(dust.width!==innerWidth||dust.height!==innerHeight){dust.width=innerWidth;dust.height=innerHeight}
 brush.clearRect(0,0,innerWidth,innerHeight)
 for(const [x,y,a] of motes){
 brush.fillStyle='rgba(255,206,124,'+(.23+.19*Math.sin(t*.001+a))+')'
 brush.beginPath();brush.arc(x*innerWidth+Math.cos(a+t*.0004)*26,((y+1-(t*.000013)%1)%1)*innerHeight,.45+a*.15,0,Math.PI*2);brush.fill()
 }
 }
 requestAnimationFrame(air)
}
requestAnimationFrame(air)
addEventListener('pointermove',e=>{
 if(dlg.open)return
 stage.style.setProperty('--px',(0.5-e.clientX/innerWidth)*22+'px')
 stage.style.setProperty('--py',(0.5-e.clientY/innerHeight)*12+'px')
})
let pin
addEventListener('dragstart',e=>{
 if(!e.target.matches('.board .paper'))return
 pin=e.target.getBoundingClientRect()
 const trail=document.createElementNS('http://www.w3.org/2000/svg','svg')
 trail.id='thread';trail.innerHTML='<line stroke="#ff6349" stroke-width="3"/>'
 document.body.append(trail)
})
addEventListener('dragover',e=>{
 if(!pin)return
 const line=$('#thread line')
 for(const [k,v] of Object.entries({x1:pin.right,y1:pin.y+pin.height/2,x2:e.clientX,y2:e.clientY}))line.setAttribute(k,v)
 document.querySelectorAll('.board button').forEach(b=>b.classList.toggle('dragtarget',b===e.target.closest('button')&&b.id.startsWith('w')))
})
function clearThread(){pin=null;$('#thread')?.remove();$('.dragtarget')?.classList.remove('dragtarget')}
addEventListener('dragend',clearThread);addEventListener('drop',clearThread)
