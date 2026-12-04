import fs from 'fs';
import * as FE from '../worker_pipeline/fetchEvent.js';
const dir='_verify/kvpages/';
const get=page=>{const p=dir+page.replaceAll('/','__')+'.json'; return fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')).html:null;};
const oldEvent=JSON.parse(fs.readFileSync('_verify/kv_event_now.json','utf8'));
const now=new Date('2026-12-04T04:15:00Z');
const falconsHtml=get('Team Falcons'), portalHtml=get('Liquipedia:Matches');
const CONFIG=FE.buildConfig({oldEvents:oldEvent.events,falconsHtml,portalHtml,rejectSet:new Set(),now});
const events=[];
for(const cfg of CONFIG){
  const sid=FE.slug(cfg.page);
  const entry=get(cfg.page);
  if(!entry){ console.log('NO CACHE',cfg.page); continue;}
  let ev=FE.buildEvent(cfg,entry,cfg._base||null,now);
  ev.id=ev.id||sid;
  events.push(ev);
  console.log('BUILT',sid,'schedule',ev.schedule.length,'|',ev.schedule.slice(0,2).map(m=>m.a+' vs '+m.b).join(' ; '));
}
// 补回未抓到的历史事件
const used=new Set(events.map(e=>e.id));
for(const e of oldEvent.events){ if(used.has(e.id))continue; events.push(e); used.add(e.id); }
// 保持原顺序：next/upcoming 在前，其余按原顺序
events.sort((a,b)=>{
  const ta=a.tag==='next'?0:1,tb=b.tag==='next'?0:1;
  if(ta!==tb)return ta-tb;
  return (a.start||'9999')<(b.start||'9999')?-1:1;
});
const featured=events.find(e=>e.status==='live')||events.find(e=>e.status==='upcoming')||events[0];
const data={updated:new Date().toISOString(),featured,events,source_note:oldEvent.source_note};
fs.writeFileSync('_verify/event_fixed.json',JSON.stringify(data,null,1));
console.log('TOTAL',events.length,'featured',featured.id,'date_text',JSON.stringify(featured.date_text));
