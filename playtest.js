const testing=location.search==='?playtest'
const progress=testing?sessionStorage:localStorage
if(testing){
 for(const k of ['dcLast','dc-0','dc-1','dc-2','dc-3'])progress.removeItem(k)
 const t=Date.now()
 const finish=document.createElement('button')
 finish.textContent='Finish test'
 finish.onclick=()=>{
 popup('<h3>How did it go?</h3><p>Feedback stays on this device. Please leave out names and contact details.</p><label>What changed your mind, or where did you get stuck?<textarea maxlength="500" rows="4" style="display:block;width:100%;font:17px Georgia"></textarea></label><label>Would you play another case?<select><option>Yes</option><option>Maybe</option><option>No</option></select></label><button id=submitTest>Save on this device</button>')
 $('#submitTest').onclick=()=>{
 const data=JSON.parse(localStorage.nightFeedback||'[]')
 data.push({seconds:Math.round((Date.now()-t)/1000),case:c?.title,challenged:!!s?.unlocked,result:s?.end||'unfinished',hints:s?.hints,repeat:dlg.querySelector('select').value,feedback:dlg.querySelector('textarea').value})
 localStorage.nightFeedback=JSON.stringify(data)
 dlg.innerHTML='<h3>Thank you.</h3><button onclick="location.reload()">Next player</button>'
 }
 }
 document.querySelector('header').append(finish)
}
