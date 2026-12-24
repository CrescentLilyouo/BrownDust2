const raidLink='<a class="notice" href="#raid"><strong>'+ic('swords')+'公會戰回顧 · S17</strong><i></i><b>亞克・帕爾拉斯｜T1～T15 全回合站位與 SP 試算</b><time>12/23 22:59 止</time>'+ic('chevron-right')+'</a>'
const raidTeam=['Refithea','Diana','Helena','Granadair','Glacia','Nekyndalia','Dalvi']
const baseTurns=[
 ['先發召喚，保住首輪','Diana_3 Refithea_3 Helena_1 Diana_1 Granadair_1 Glacia Nekyndalia Dalvi ET','魔法革新者是先發。頂尖偶像先回費兼減傷，確認黛安娜的十字光環覆蓋雙主攻。'],
 ['掛標記，避開消除增益','Refithea_2 Diana Granadair Helena_2 ET Glacia_3 Nekyndalia_1 Dalvi','T3 起王有一次全身風屬性脆弱 100%，持續 8 回合，被命中的隊員會掉增益。看紅格保護達非和黛安娜。天守留鏈，致命之眼標記弱點。'],
 ['木乃伊試傷害','Helena_1 Refithea_1 Granadair_1 Diana Glacia ET Dalvi Nekyndalia_2','確認標記還在才用殘破木乃伊。若已接近半血，木乃伊改普攻，避免提前狂暴。達非繼續普攻。'],
 ['存 SP，等護盾判定','Refithea_2 Helena_2 Diana Granadair ET Glacia_2 Nekyndalia Dalvi','T7 起的一次性條件技會讓帶持續傷害的部位獲得 20 回合、90% 屏障。這輪先不用暑假或明月，等王判定完。'],
 ['第一次暑假','Helena_1 Refithea_2 Diana_1 Granadair_1 ET Glacia_3 Nekyndalia_1 Dalvi_2','確認護盾條件技已消耗才開暑假，否則先普攻。重新掛標記，暑假四段打同一弱點，目標是本輪後仍高於半血。'],
 ['召喚蘭斯洛特，壓到半血','Lake Refithea_2 Granadair_1 Diana ET Glacia_2 Nekyndalia_2 Helena_3 Dalvi','充能滿才叫蘭斯洛特。先回費、重置冷卻。葛洛堤女王若仍在冷卻就改普攻。木乃伊壓血，客棧暖陽後緊接達非普攻，保留增強到 T15。理想落點為 31～50%。'],
 ['處理機雷，補第二輪出血','Break Refithea_1 Helena_2 Granadair_2 Diana ET Glacia_3 Nekyndalia_1 Dalvi_2','看到機雷預約才用制動。貪婪之星補爆傷，B 級偶像補魔法力和致命率，淨化巫女增傷。重新標記，暑假再次覆蓋原弱點。若已能擊殺且不追超殺，直接收掉。'],
 ['木乃伊先打，詭計戀人最後','Rush Helena_1 Refithea_2 Granadair_1 Diana ET Glacia_2 Nekyndalia_2+2 Dalvi_3+2','蘭斯洛特九連擊起手。確認弱點同時有標記與出血，木乃伊開二階，最後用詭計戀人二階結算。SP 不夠先關木乃伊爆發，再把糾察隊改普攻。']
]
const raidNames={ET:'增幅器 ET001',Lake:'蘭斯洛特・回復與重置',Break:'蘭斯洛特・制動',Rush:'蘭斯洛特・九連擊'}
function raidStep(k){
 const [i,b]=k.split('+'),v=by[i]
 if(v){const sp=+v.lv[5].SP-v.pot.filter(p=>/SP消耗量?減少1/.test(p[1])).length+v.burst.slice(0,Number(b)||0).reduce((s,a)=>s+a[1],0)
 return {id:i,name:v.name+'・'+v.title+(b?' 爆發'+b:''),sp,gain:({Helena_1:6,Refithea_1:5})[i]||0}}
 if(raidNames[i])return {name:raidNames[i],sp:i==='ET'?1:0,gain:i==='Lake'?25:0}
 return {name:group(i)[0].name+'・普攻',sp:0,gain:1}
}
let solo=true, interruptMine=false, turns, raidActions
const fireLevels=[2,1,1,2]
function buildSchedule(){
 turns=baseTurns.map(row=>row.slice())
 if(solo){
  const boost=(id,index)=>id+(fireLevels[index]?'+'+fireLevels[index]:'')
  turns[4]=['第一次暑假 · 王留在半血以上',baseTurns[4][1].replace('Glacia_3',boost('Glacia_3',0)).replace('Nekyndalia_1',boost('Nekyndalia_1',1)),'確認護盾判定已過才上出血。天守延長連鎖並提高保留量，致命之眼強化連鎖傷害。讓兩人對準同一弱點。']
  turns[5][2]='確認蘭斯洛特充滿再回費、重置。女王仍在冷卻就改普攻。客棧暖陽後緊接達非普攻，讓增傷留到收尾。目標剩 31～50%。'
  turns[6]=[interruptMine?'制動取消機雷':'爭取自然制動',(interruptMine?'Break ':'')+baseTurns[6][1].replace('Nekyndalia_1',boost('Nekyndalia_1',2)),'先看機雷預約。能在引爆前壓到 30% 以下就爭取 3 回合制動與 200% 脆弱。若已預約且傷害不足，先改用蘭斯洛特制動。暑假補在原弱點。']
  turns[7][1]=baseTurns[7][1].replace('Nekyndalia_2+2',boost('Nekyndalia_2',3))
  turns[7][2]='先確認目標有標記、出血，雙主攻都在光環內。木乃伊先疊連鎖，詭計戀人最後引爆。若木乃伊會提前擊殺，先降低它的爆發階段。'
 }
 raidActions=turns.map(t=>t[1].split(' ').map(raidStep))
}
buildSchedule()
function chooseRaid(value){
 if(solo===value)return
 solo=value
 manualSP={}
 raid()
}
function raidHint(){
 const read=t=>{const v=document.getElementById('boss'+t).value;return v===''?null:Number(v)}
 const a=read(9),b=read(11),c=read(13)
 const hint=[a,b,c].some(n=>n!==null&&(n<0||n>100))?'請輸入 0 到 100 的剩餘血量。':
 c!==null?c===0?'已擊殺。想留給達非收尾，可先減少前段爆發。':c<=30?'確認王已進入制動並出現脆弱，再接 T15。若沒有，優先檢查機雷預約。':'若機雷仍在預約且尚未制動，下次在 T13 先用蘭斯洛特制動。':
 b!==null?b>50?'尚未狂暴。檢查 T9 標記與 T11 木乃伊命中格，下一場再考慮延後召喚。':'查看水壓機雷預約。能在機雷前壓到 30% 以下就爭取自然制動，否則提早制動。':
 a!==null?a<=50?'狂暴提早了。先處理機雷，下次可把 T5 木乃伊換普攻。':'血線符合預期。確認蘭斯洛特已充滿，準備 T11。':'輸入最近一次王的剩餘血量，查看下一步。'
 document.getElementById('raidHint').textContent=hint
}
let regen=5,manualSP={},amp=true
function raidPlan(){
 let bank=15
 return raidActions.map((moves,j)=>{
 const start=manualSP[j]??bank;let sp=start,short='',out=0
 const path=moves.filter(a=>amp||a.id!=='Diana_3'&&a.name!==raidNames.ET).map(a=>{
 if(sp<a.sp&&!short)short=a.name
 out+=a.sp;sp=Math.min(30,sp-a.sp+a.gain);return {...a,left:sp}})
 bank=Math.max(0,Math.min(30,sp+regen))
 return {start,sp,short,out,path}
 })
}
const raidPiece=['Refithea','Diana','Helena','Granadair','Glacia','Nekyndalia','Dalvi','ET']
const raidLabels=['芮彼','黛安娜','海倫娜','葛拉','克蕾','涅肯','達非','增幅器']
const raidBase=[11,12,16,8,2,7,17,13]
const raidShift=[10,11,15,7,1,6,16,12]
const raidNotes=[
 '讓克蕾西亞在前，兩位主攻分站黛安娜前後。增幅器以實際召喚位置為準。',
 '示範整組向左移一列避開消除增益。若左側亮紅格，改向右移或留在原位。',
 '回到弱點所在列。先確認涅肯的木乃伊範圍有碰到標記。',
 '先避開致命紅格，達非保持普攻，等王完成護盾判定。',
 '讓致命之眼的直線穿過弱點，再確認暑假的九宮格也打到同一格。',
 '木乃伊對準標記，達非留在雙光環內。暖陽指定看行動順序，不用和海倫娜相鄰。',
 '確認天守、標記和暑假都涵蓋原弱點。若換列，連同光環中心一起調整。',
 '確認詭計戀人的落點有出血，木乃伊同時命中標記。收尾前再確認兩位主攻都有增益。'
]
const raidSlots=Array.from({length:8},(_,i)=>[...(i===1?raidShift:raidBase)])
let pickedCell=null
function raidBoard(j){
 const pos=raidSlots[j],prev=raidSlots[j-1],col=n=>n%5,row=n=>Math.floor(n/5)
 const cellName=n=>'ABCDE'[col(n)]+(row(n)+1)
 const warn=[]
 for(const k of [5,6]){
  if(row(pos[k])!==row(pos[1])&&col(pos[k])!==col(pos[1]))warn.push(raidLabels[k]+'離開黛安娜十字')
  if(Math.max(Math.abs(row(pos[k])-row(pos[0])),Math.abs(col(pos[k])-col(pos[0])))>1)warn.push(raidLabels[k]+'離開芮彼九宮格')
 }
 const moves=pos.flatMap((n,k)=>prev&&prev[k]!==n&&(amp||k!==7)?[raidLabels[k]+' '+cellName(prev[k])+'→'+cellName(n)]:[])
 const cells=Array.from({length:25},(_,n)=>{
  const k=pos.indexOf(n),who=raidPiece[k],active=pickedCell===25*j+n
  const id=who&&who!=='ET'&&(raidActions[j].find(a=>a.id&&by[a.id].ch===who)?.id||who+'_1')
  const unit=k<0||(!amp&&k===7)?'':raidLabels[k]
  const moved=unit&&prev&&prev[k]!==n
  return '<button type="button" aria-pressed="'+active+'" aria-label="'+cellName(n)+' '+(unit||'空格')+'" onclick="swapRaid('+j+','+n+')" style="position:relative;display:grid;place-items:center;padding:0;min-width:0;min-height:0;aspect-ratio:1;width:100%;overflow:hidden;border-radius:6px;background:'+(active?'#976629':unit?'#263956':'#111d30')+';border:1px solid '+(active?'white':moved?'var(--gold)':'var(--line)')+'">'+(unit?(id?'<img src="p/'+id+'.webp" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">':'ET')+'<span style="position:absolute;bottom:0;left:0;right:0;background:#091326df;color:white;font-size:11px;line-height:16px">'+unit+'</span>':'<small style="font-size:11px">'+cellName(n)+'</small>')+'</button>'
 }).join('')
 return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,275px),1fr));gap:18px;align-items:center;margin:16px 0">
 <div style="width:100%;max-width:365px;margin:auto;text-align:center"><div class="gold">▲ 敵方 · 前排 1</div><div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:8px 0">${cells}</div><small>後排 5　·　左至右 A–E</small></div>
 <div><h4>T${2*j+1} 站位建議</h4><p>${raidNotes[j]}</p><p class="gold">${j?moves.join('、')||'沿用上一輪站位':'起手配置 · 假設弱點在中列'}</p>
 <p aria-live="polite">${warn.join('、')||'雙主攻都在十字與九宮格內'}</p>
 <small>點兩格交換，可移到空格。金框表示本輪換位。僅檢查範圍，未模擬紅格或增益時間。</small>
 <div class="flow spacer">${j?'<button onclick="setRaidBoard('+j+',true)">沿用上一輪</button>':''}<button onclick="setRaidBoard(${j},false)">還原本輪</button></div></div></div>`
}
const raidDefenseNotes=[
 ['首輪承傷','確認兩位主攻能活過第一擊。若有人倒下，重排 T1，先讓主攻離開紅格。'],
 ['檢查消除增益','查看達非和黛安娜身上的增益。若被消除，回頭調整 T3 位置，下一次出手前確認光環。'],
 ['預備護盾判定','核對王身上有沒有持續傷害。T7 先保留暑假，不要提早掛出血。'],
 ['確認護盾狀態','確認一次性條件技已消耗，預定弱點沒有 90% 屏障，再進 T9 疊出血。'],
 ['確認半血與充能','檢查蘭斯洛特充能和狂暴狀態。若已經預約機雷，下一輪先處理機雷。'],
 ['確認水壓機雷','看王的預約圖示和剩餘血量。若機雷前無法壓到 30% 以下，T13 優先考慮制動。'],
 ['確認制動與出血','若王已制動，這輪可能不會攻擊。確認弱點的出血、標記和脆弱是否仍在，再接 T15。']
]
const raidRed=raidDefenseNotes.map(()=>new Set())
function defenseGrid(j){
 const red=raidRed[j],pos=raidSlots[j],t=j*2+2
 const units=pos.map((n,k)=>amp||k!==7?raidLabels[k]:'')
 const hit=units.filter((u,k)=>u&&red.has(pos[k]))
 const grid=Array.from({length:25},(_,n)=>{
  const k=pos.indexOf(n),unit=units[k],key='ABCDE'[n%5]+(Math.floor(n/5)+1)
  const portrait=unit&&k!==7?pic(raidPiece[k]+'_1','defPortrait'):''
  return `<button type="button" aria-label="${key} ${unit||'空格'}" aria-pressed="${red.has(n)}" onclick="markRaidRed(${j},${n})">${portrait}<span>${unit||key}</span></button>`
 }).join('')
 return `<div class="defLayout"><div style="width:100%;max-width:365px;margin:auto;text-align:center"><div class="gold">▲ 敵方 · 前排 1</div><div class="defGrid">${grid}</div><small>後排 5　·　左至右 A–E</small></div>
 <div><h4>沿用 T${t-1} 結束時的站位</h4><p>${raidDefenseNotes[j][1]}</p>
 <p aria-live="polite" class="gold">${red.size?'紅格內角色 · '+(hit.join('、')||'無'):'尚未標記攻擊範圍'}</p>
 <small>照遊戲預覽點選紅格，再點取消。紅格由你標記，王的實際目標依戰況而定。</small>
 <div class="flow spacer"><button onclick="markRaidRed(${j},-1)">清空紅格</button><button onclick="document.getElementById('formation${j}').scrollIntoView({block:'center'})">調整 T${t-1} 站位</button><button onclick="document.getElementById('formation${j+1}').scrollIntoView({block:'center'})">前往 T${t+1}</button></div></div></div>`
}
function markRaidRed(j,n){
 const red=raidRed[j]
 if(n<0)red.clear()
 else if(red.has(n))red.delete(n)
 else red.add(n)
 document.getElementById('defense'+j).innerHTML=defenseGrid(j)
}
function defensePanel(j){
 return j>=7?'':`<section class="panel"><h3><span style="color:#ffa69b">T${2*j+2}　敵方</span>　${raidDefenseNotes[j][0]}</h3><div id="defense${j}">${defenseGrid(j)}</div></section>`
}
function refreshRaidBoard(j){
 const def=document.getElementById('defense'+j)
 if(j<7&&def)def.innerHTML=defenseGrid(j)
 const box=document.getElementById('formation'+j)
 if(box)box.innerHTML=raidBoard(j)
}
function setRaidBoard(j,copy){
 const old=pickedCell
 pickedCell=null
 raidSlots[j]=[...(copy?raidSlots[j-1]:j===1?raidShift:raidBase)]
 if(old!==null)refreshRaidBoard(Math.floor(old/25))
 refreshRaidBoard(j)
 if(j<7)refreshRaidBoard(j+1)
}
function swapRaid(j,n){
 const old=pickedCell
 if(old===null||Math.floor(old/25)!==j){
  pickedCell=j*25+n
  if(old!==null)refreshRaidBoard(Math.floor(old/25))
 }else{
  const a=raidSlots[j],x=a.indexOf(old%25),y=a.indexOf(n)
  if(x>=0)a[x]=n
  if(y>=0)a[y]=old%25
  pickedCell=null
  if(j<7)refreshRaidBoard(j+1)
 }
 refreshRaidBoard(j)
}

function raidCalc(){
 pickedCell=null
 buildSchedule()
 const plan=raidPlan()
 const summary=document.getElementById('raidSummary')
 if(summary)summary.innerHTML=plan.map((r,i)=>'<button onclick="document.getElementById(&quot;turn'+i+'&quot;).scrollIntoView({block:&quot;center&quot;})">T'+(i*2+1)+'　'+(r.short?'缺 SP':r.start+' → '+r.sp)+'</button>').join('')

 $('#raidTurns').innerHTML=plan.map(({start,sp,short,out,path},j)=>'<section class="panel" id="turn'+j+'"><h3><span class="gold">T'+(2*j+1)+'</span>　'+turns[j][0]+'</h3><p>'+turns[j][2]+'</p><div id="formation'+j+'">'+raidBoard(j)+'</div><div class="flow spacer"><label>起手 SP　<input type="number" min="0" max="30" value="'+start+'" onchange="manualSP['+j+']=Math.min(30,Math.max(0,Math.floor(+this.value)));raidCalc()"></label><small>總耗 '+out+'　·　'+(short?'缺 SP，先檢查 '+short:'行動後剩 '+sp+' SP')+(manualSP[j]!=null?'　手動值':'')+'</small></div><ol>'+path.map(a=>'<li><div class="row between"><span>'+a.name+'</span><small>'+(a.sp?'−'+a.sp:'0')+(a.gain?' ＋'+a.gain:'')+'　餘 '+a.left+'</small></div></li>').join('')+'</ol></section>'+defensePanel(j)).join('')
}
function raid(){
 buildSchedule()
 const needed=uniq(raidActions.flat().map(a=>a.id).filter(Boolean))
 const lineup=raidTeam.map(c=>'<div class="flow switch">'+needed.filter(i=>by[i].ch===c).map(i=>btn(pic(i)+by[i].name+'・'+by[i].title+(has(by[i])?' +'+level(by[i]):''),"detail('"+i+"')",has(by[i])?'active':'')).join('')+'</div>').join('')
 const codes=[['GR8VMKBDUV','出頭鳥丶 · 15T 雙輸出','達非、殘破木乃伊二階爆發，芮彼泰雅三階，其他輔助要求高。'],['GR348CLK9E','月下小城 · 15T 高配','木乃伊三階爆發，適合雙主攻高練度。'],['GRCGHXQMKX','元太 · 19T 單達非','可借達非，需雙服裝 +5、專裝和高練輔助。不可直接將上述雙輸出軸拖至 19T。']].map(([code,n,t])=>'<h4>'+n+'</h4><p>'+t+'</p>'+btn(ic('copy')+code,"copyCode('"+code+"')",'copy')).join('')
 const sources=[['繁中公告與已知問題',dburl+'game-news'],['GameKee · 水會戰配裝與戰術碼','https://www.gamekee.com/zsca2/740879.html'],['GameWith · 當期王機制與提爾站位參考','https://gamewith.jp/browndust2/540554'],['GameKee · 公會戰基本規則','https://www.gamekee.com/zsca2/635230.html'],['BD2DB · 技能數據',dburl+'costumes'],['BD2 Guide · SP 設定範例','https://browndust2meta.com/guides/guild-raid/'],['Gacha.gg · SP 基準','https://www.gacha.gg/brown-dust-2/mechanics']].map(link).join('')
 main.innerHTML=title('水屬性亞克・帕爾拉斯','已結束 · 第 17 季公會聯合戰　2026/12/17 至 12/23 22:59（台灣）')+`
 <div class="stack raid"><section class="panel"><p class="sub">12/24 核對｜第 17 季已結束。以下保留完整站位、SP 與兩套舊季操作，請勿套用到本週的光魔獸。下一季首領與時程待公告。</p><div class="flow spacer"><a href="#events" class="btn">本週活動</a><a href="#arena" class="btn">黃金競技場 S56</a>${link(['B 站 · 12 月公會戰 15T 參考','https://www.bilibili.com/video/BV1NvUWz7Eri/'])}</div><h3>Lv.15 風魔法雙輸出 · 15T</h3>
 <div class="flow spacer"><button class="${solo?'primary':''}" aria-pressed="${solo}" onclick="chooseRaid(true)">不借角改良版</button><button class="${solo?'':'primary'}" aria-pressed="${!solo}" onclick="chooseRaid(false)">原版試排</button></div>
 <p class="gold">${solo?'T9 天守二階與致命之眼一階，T13 依血線決定是否制動。':'T9 保留 SP，T13 預排蘭斯洛特制動。'}</p><p>以達非收尾、涅肯達莉亞打標記。目標是 T11 進半血、T13 處理機雷、T15 結算出血。以下為本站推演，尚未在遊戲內驗證，沒有對應的匯入碼。請先在能存活的難度試跑。</p>
 <div class="flow spacer"><button class="primary" onclick="$('#raidTurns').scrollIntoView()">站位與出手順序</button><button onclick="$('#raidCodes').scrollIntoView()">社群戰術碼</button></div><h4>七人服裝檢查</h4><p class="sub">點服裝可查技能、登記持有。以 +5、減費、縮冷卻及範圍潛能全開推算。未登記不代表沒有。</p>
 ${lineup}
 <p>${solo?"全程使用自己的七人，先保留現有裝備。好感度提供的致命率不用調整。":"借角優先補缺少的主攻服裝組。"}先確認達非有暑假與詭計戀人，涅肯達莉亞有致命之眼和殘破木乃伊。兩人收尾服裝預算各含二階爆發。社群參考配置為物防 90%。物防較低時，先避紅格並確認芮彼減傷光環覆蓋主攻，克蕾西亞優先承傷。</p></section>
 <style>
.defLayout{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,275px),1fr));gap:18px;align-items:center;margin:16px 0}
.defGrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:8px 0}
.defGrid button{display:grid;place-items:center;position:relative;aspect-ratio:1;width:100%;min-width:0;min-height:0;overflow:hidden;padding:0;background:#111d30;color:#a6b8d0;font-size:11px;border-radius:6px}
.defGrid .defPortrait{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.defGrid img+span{position:absolute;bottom:0;left:0;right:0;color:white;line-height:16px;background:#091326df}
.defGrid button[aria-pressed=true]{border:2px solid #ff8579;background:#842b36;color:white}
.defGrid button[aria-pressed=true] img{opacity:.58}
</style>
<section class="panel"><h3>T1～T15 全回合站位 · 5 × 5</h3><p>奇數回合可調整我方位置，偶數回合自動沿用前一輪配置，可對照遊戲手動標記敵方紅格。預設弱點在中列、範圍潛能全開。全套為本站試排，換位和紅格僅在本頁暫存。</p>
 <div class="flow spacer">${Array.from({length:15},(_,i)=>`<button style="color:${i%2?'#ffa69b':'var(--gold)'}" onclick="document.getElementById('${i%2?'defense':'formation'}${Math.floor(i/2)}').scrollIntoView({block:'center'})">T${i+1} ${i%2?'敵':'我'}</button>`).join('')}</div></section>
 ${solo?`<section class="panel"><h3>血線判斷 · 王剩餘 HP</h3>
 <div class="flow spacer">${[9,11,13].map(t=>'<label>T'+t+' <input type="number" min="0" max="100" step="any" id="boss'+t+'" placeholder="剩餘" oninput="raidHint()"> %</label>').join('')}</div>
 <p class="gold" id="raidHint" aria-live="polite">輸入最近一次王的剩餘血量，查看下一步。</p>
 <label><input type="checkbox" ${interruptMine?'checked':''} onchange="interruptMine=this.checked;raidCalc()"> T13 改用蘭斯洛特制動</label>
 <h4>爆發階段</h4><div class="flow spacer">${['T9 天守','T9 致命之眼','T13 致命之眼','T15 木乃伊'].map((n,i)=>'<label>'+n+' <select onchange="fireLevels['+i+']=+this.value;raidCalc()">'+Array.from({length:i===0||i===3?3:2},(_,j)=>'<option value="'+j+'" '+(fireLevels[i]===j?'selected':'')+'>'+['不開','一階','二階'][j]+'</option>').join('')+'</select></label>').join('')}</div>
 <p class="sub">SP 不夠時先降 T9 天守，再取消兩次致命之眼的爆發，最後降木乃伊。保留詭計戀人二階。切換版本會清除血量與手動 SP。</p></section>`:''}
 <section class="panel"><h3>SP 試算</h3><p>開局 15，上限 30。按順序扣技能與爆發，再計普攻、頂尖偶像、貪婪之星及蘭斯洛特回復。暫不計水上精靈減費、女王持續回費、敵方效果。兩次我方行動間的自然回復請依關卡設定選擇。若畫面不同，直接改該回合起手值。</p>
 <div class="flow spacer"><label>每輪回復 <select onchange="regen=+this.value;raidCalc()">${[5,6,0].map(x=>'<option '+(regen===x?'selected':'')+'>'+x+'</option>').join('')}</select></label><label><input type="checkbox" ${amp?'checked':''} onchange="amp=this.checked;raidCalc()"> 計入魔法革新者與增幅器</label><button onclick="manualSP={};raidCalc()">清除手動值</button></div>
 <p class="sub">蘭斯洛特需充滿才能用。湖之加護暫按回復 25 計，若行動順序或技能等級不同請修正。增幅器若被打掉，後續略過該動。遇到 SP 異常請從頭重打，勿利用回合回溯減費。</p><h4>起手 → 結束 SP · 點選回合跳轉</h4><div id="raidSummary" class="flow spacer"></div></section>
 <div class="stack" id="raidTurns"></div>
 <section class="panel prose"><h3>沒對上血線時怎麼改</h3>
 <h4>T7 後還沒看到護盾判定</h4><p>先不打出血。確認條件技已消耗，再讓暑假出手。若拖後兩回合，整套收尾也先往後移。</p>
 <h4>王提前或延後進入 50%</h4><p>水壓招式預約機雷後，下一次我方行動就是處理窗口。若能在機雷前壓到 30% 以下，依本期攻略可觸發 3 回合制動與 200% 脆弱，否則讓蘭斯洛特制動取消預約。兩者別當成會疊加。若要改打 17T，下一場可試著將 T9～15 整段延後兩回合，重新確認黛安娜光環、風屬性脆弱與出血持續時間。T19 起有即死風險。</p>
 <h4>T15 詭計戀人沒傷害</h4><p>先點選被打的部位看出血層數。出血和標記是兩種狀態，連鎖高也不能替代出血。沒有出血就先用可用的暑假補，或讓木乃伊收尾。別在收尾前先用詭計戀人清掉出血。</p></section>
 <section class="panel prose" id="raidCodes"><h3>GameKee 社群實戰碼 · 獨立打法</h3><p>以下為 Lv.15 原作者配置，與上面的自排軸不同。匯入後按原作者站位與順序打，先比對爆發和潛能。</p>${codes}<h4>資料核對</h4>${sources}</section></div>`
 raidCalc()
}
addEventListener('hashchange',route);route();if(fail)toast('本機儲存無法使用，請匯出備份')
