/* Liquipedia 2026-12 改版回归：Upcoming Matches 改为 match-ticker-card，
   必须解析出真实对阵，不能再退化成 TBD vs TBD。 */
import fs from 'fs';
import * as PE from '../worker_pipeline/parseEvent.js';
import * as FE from '../worker_pipeline/fetchEvent.js';
const h=fs.readFileSync('_verify/cached_singapore.html','utf8');
let fail=0;const ck=(c,m)=>{if(!c){console.log('  ✗ FAIL:',m);fail++}else console.log('  ✓',m)};
const up=PE.parseUpcoming(h,16);
console.log('parseUpcoming ->',up.length,'场');
for(const m of up) console.log('  ',new Date(m.ts*1000).toISOString(),m.a.name,'vs',m.b.name,'|',m.bo,'|',m.stage);
ck(up.length>=5,'至少解析出 5 场 upcoming');
ck(up.some(m=>/falcon/i.test(m.a.name+' '+m.b.name)),'必须含 Falcons 的真实对阵');
ck(!up.every(m=>m.a.name==='TBD'&&m.b.name==='TBD'),'不得全是 TBD vs TBD');
// 完整 buildEvent
const old=JSON.parse(fs.readFileSync('_verify/dec_event.json','utf8'));
const ev=FE.buildEvent({page:'PGL/2026/Singapore',zh:false,tag:'next',tier:'S-Tier',name:'PGL Major Singapore 2026',short:'PGL Major Singapore 2026'},h,old.events[0],new Date('2026-12-04T04:06:00Z'));
ck(ev.schedule.length>=5,'buildEvent schedule 至少 5 场');
ck(ev.schedule.some(m=>/falcon/i.test(m.a+' '+m.b)),'buildEvent schedule 含 Falcons 对阵');
ck(!/</.test(ev.date_text||''),'date_text 不含 HTML 标签残留');
// 旧格式仍兼容
const legacy='<div class="match-info"><span class="timer-object" data-timestamp="1796000000"></span>'
 +'<div class="match-info-stage">Group A</div>'
 +'<div class="match-info-opponent-row"><a href="/counterstrike/Team_Falcons" title="Team Falcons"></a></div>'
 +'<div class="match-info-opponent-row"><a href="/counterstrike/Vitality" title="Vitality"></a></div></div>';
const lu=PE.upcomingGeneric(legacy,'Bo3',5);
ck(lu.length===1&&lu[0].a.name==='Falcons'&&lu[0].b.name==='Vitality','旧 match-info 格式仍可解析');
console.log(fail?`\nREGRESSION FAILED (${fail})`:'\nALL PASS');
process.exit(fail?1:0);
