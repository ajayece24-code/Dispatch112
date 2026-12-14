export function start(m) {
  return {time:0, fleet:Array(m.units).fill(0), calls:m.calls.map(c=>({...c})), feed:['Monsoon alert • Sector 04 online']}
}
export const pending=(s)=>s.calls.filter(c=>!c.result && c.at<=s.time)
export function act(prev,id,action){
  const s=structuredClone(prev), c=pending(s).find(x=>x.id===id)
  const cost={ask:10,verify:20,hold:10,dispatch:10,dismiss:10}[action]
  const unit=s.fleet.findIndex(t=>t<=s.time)
  if(!c||!cost||c[action]||action==='dispatch'&&unit<0)return prev
  if(action==='dispatch'){
    s.fleet[unit]=s.time+50
    c.response=s.time-c.at
    c.result=c.people?'Rescued':'Wasted trip'
    c.unit=unit+1
  }else if(action==='dismiss')c.result=c.people?'Missed':'Cleared'
  else if(action!=='hold')c[action]=true
  s.time+=cost
  s.feed.unshift(c.place+' / '+({ask:'Caller replied',verify:'Report received',hold:'On hold',dispatch:'Unit 0'+c.unit+' sent',dismiss:'Closed'})[action])
  for(const x of pending(s))if(x.until<=s.time){
    x.result=x.people?'Missed':'Expired'
    s.feed.unshift(x.place+' / Window closed')
  }
  if(!pending(s).length){
    const next=s.calls.find(x=>!x.result)
    if(next)s.time=next.at
  }
  return s
}
export function stats(s){
  const count=r=>s.calls.filter(c=>c.result===r).length
  const saved=s.calls.reduce((n,c)=>n+(c.result==='Rescued'?c.people:0),0)
  const sent=s.calls.filter(c=>c.unit)
  const verified=s.calls.filter(c=>c.verify&&['Rescued','Cleared'].includes(c.result)).length
  const missed=count('Missed'), waste=count('Wasted trip')
  return {saved,missed,waste,verified,average:sent.length?Math.round(sent.reduce((n,c)=>n+c.response,0)/sent.length):null,
    score:saved*100+verified*15+count('Cleared')*25-missed*100-waste*50}
}
