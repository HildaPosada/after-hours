const intentExamples = [
 {ask:"You are lying to me. You did it. I blame you."},
 {ask:"I apologize. I'm sorry I accused you. I take it back."},
 {ask:"Please help me understand. I believe you and I trust you."},
 {ask:"Repeat your statement. Tell me your story again."}
]
function memory(i){
 s.memory??={}
 return s.memory[i]??={pressure:0,accused:0,turns:0}
}
function mood(w,k){return Object.keys(moods[w.id])[k]}
function pose(i){
 const m=memory(i), w=c.witnesses[i]
 $('.speaking').classList.toggle('tense',m.pressure>0)
 $('#trust').textContent=(m.pressure>=2?'Refuses questions':m.pressure?'Guarded':s.unlocked&&w.challenge?'Statement revised':m.turns?'Cooperative':'Listening')
 $('#repair').hidden=!m.pressure
 $('#history').textContent=[m.accused?m.accused+' accusation'+(m.accused===1?'':'s'):'',...(s.asked[i]||[]).map(j=>'✓ '+w.topics[j].ask)].filter(Boolean).join('   ·   ')
}
function sayLines(i,lines){
 const w=c.witnesses[i]
 $('#line').textContent=lines.join(' ')
 const clips=lines.map(line=>voices[w.id][line]||moods[w.id][line]||extra[w.id][line])
 function next(){speak(clips.shift());if(clips.length&&enabled)track.onended=next}
 next();pose(i);save()
}
function respond(i,intent,source='Conversation'){
 seq++
 const w=c.witnesses[i],m=memory(i),asked=s.asked[i]??=[]
 m.turns++
 $('#source').textContent=source
 $('form input').value=''
 const answer=(...parts)=>sayLines(i,parts)
 if(intent===2){
  m.accused++;m.pressure=Math.min(2,m.pressure+1)
  return answer(mood(w,m.pressure-1))
 }
 if(intent===3){m.pressure=0;return answer(mood(w,2))}
 if(m.pressure>=2)return answer(mood(w,1))
 if(intent===4){m.pressure=0;return answer(mood(w,3))}
 if(intent===5)return answer(s.unlocked&&w.challenge?w.challenge.reply:w.account)
 if(intent!==0&&intent!==1)return answer(mood(w,6))
 if(asked.includes(intent))return answer(reaction(w,1),w.topics[intent].reply)
 asked.push(intent)
 answer(w.topics[intent].reply)
}
function ruleIntent(q,w){
 if(/\b(sorry|apologi[zs]e|take (it|that) back)\b/i.test(q))return 3
 if(/\b(believe you|trust you|help me understand|not (a liar|lying)|don't blame you)\b/i.test(q))return 4
 if(/\b(you (lied|stole|did it|are lying|took|killed|hid)|you're lying|liar|blame you|your fault|you guilty)\b/i.test(q))return 2
 if(/statement|your story|repeat that/i.test(q))return 5
 return w.topics.indexOf(keywordMatch(q,w.topics))
}
function talk(i){
 const w=c.witnesses[i],m=memory(i)
 if(!s.met.includes(i)){s.met.push(i);foot.children[1].textContent='Witnesses · '+s.met.length+'/3'}
 popup('<div class=question>'+face(w,'speaking')+'<div><small>'+w.subtitle+' &nbsp; / &nbsp; <span id=trust></span></small><h3>'+w.title+'</h3><blockquote id=line aria-live=polite></blockquote></div></div>'+
 '<div class=row>'+w.topics.map((t,j)=>btn(t.ask,'respond('+i+','+j+')')).join('')+'</div>'+
 '<form><input required maxlength=200 aria-label="Question" placeholder="Ask a question or challenge their account…"><button class=primary>Ask</button></form>'+
 '<div class=row><button id=repair>Apologize</button>'+btn('Press harder','respond('+i+',2)')+btn('Repeat statement','respond('+i+',5)')+btn('Evidence board →','board()')+'</div>'+
 '<p id=history></p><label><input id=ai type=checkbox '+(localStorage.nfAI==='off'?'':'checked')+'> Local AI · downloads once</label> &nbsp; <small id=source></small>')
 $('#repair').onclick=()=>respond(i,3)
 sayLines(i,[m.pressure?mood(w,7):s.unlocked&&w.challenge?w.challenge.reply:w.account])
 $('#ai').onchange=e=>{localStorage.nfAI=e.target.checked?'on':'off';seq++;$('#source').textContent=''}
 $('form').onsubmit=async e=>{
 e.preventDefault();const q=$('form input').value.trim(),token=++seq
 if(!q)return
 let id=ruleIntent(q,w),source='Keyword match'
 if(id<2&&$('#ai').checked){
 $('#source').textContent='Listening…'
 try{
 const choices=w.intents??=[...w.topics,...intentExamples]
 const match=await Promise.race([modelMatch(q,choices),new Promise(resolve=>setTimeout(resolve,5500))])
 if(match&&(id<2||choices.indexOf(match)===id)){id=choices.indexOf(match);source='MiniLM · on device'}
 }catch{}
 if(token!==seq||!dlg.open)return
 }
 respond(i,id,source)
 }
}
