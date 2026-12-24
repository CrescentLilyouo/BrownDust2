const $=s=>document.querySelector(s),main=$('#main'),dlg=$('#modal'),inside=$('#inside')
const ic=(n,d=18)=>`<svg width="${d}" height="${d}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`
const by=Object.fromEntries(DB.map(b=>[b.id,b])),all=[...new Set(DB.map(b=>b.ch))],els={火:'fire',水:'water',風:'wind',光:'light',暗:'dark'}
const el=v=>`<img class="el" src="e/${els[v]}.webp" alt="${v}屬性">`,pic=(i,cls='mini')=>`<img class="${cls}" src="p/${i}.webp" alt="${by[i].name} · ${by[i].title}" loading="lazy">`,escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=([name,url])=>`<a class="link" target="_blank" rel="noopener noreferrer" href="${url}">${ic(url.includes('bilibili')?'square-play':'link')}${name}</a>`,uniq=a=>[...new Set(a)],group=ch=>DB.filter(v=>v.ch===ch)
const opt=(values,current)=>values.map(v=>`<option ${v===current?'selected':''}>${v}</option>`).join(''), btn=(text,action,cls='')=>`<button type="button" class="${cls}" onclick="${action}">${text}</button>`,iconBtn=(icon,label,action,cls='')=>`<button type="button" title="${label}" aria-label="${label}" class="${cls}" onclick="${action}">${ic(icon,19)}</button>`
const title=(name,sub='',end='')=>`<div class="title"><div class="row"><h2>${name}</h2><span class="count">${sub}</span></div>${end}</div>`
const search=(label,action,value='')=>`<label class="search">${ic('search',19)}<input type="search" aria-label="${label}" placeholder="${label}" value="${escapeText(value)}" oninput="${action}"></label>`
const KEY='bd2-journal-v1',blank=()=>({lv:{},fav:[],memo:{},squads:[[],[],[]],check:{}});let data=blank(),fail=false,timer
try{data={...data,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{fail=true}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));fail=false}catch{fail=true;toast('瀏覽器無法儲存，請先匯出備份')}}
const has=b=>data.lv[b.id]!=null,fav=b=>data.fav.includes(b.id),level=b=>data.lv[b.id]??0
const defaults=()=>({q:'',element:'全部',star:'稀有度',type:'攻擊類型',tag:'技能效果',show:'所有服裝',mode:'角色',sort:'推薦順序',more:false,list:false})
let f=defaults(),mine='已持有',category='全部',page='',slot=0,template=0,editor=-1,guideQ='',savedScroll=0
const ordered=[...feat.map(i=>by[i]),...DB.filter(b=>!feat.includes(b.id))]
function route(){
 dlg.close();let [loc,sub]=location.hash.slice(1).split('/');page=loc==='arena'||loc==='raid'||Object.hasOwn(navs,loc)?loc:'atlas'
 $('nav').innerHTML=Object.entries(navs).slice(0,-1).map(([key,[i,t]])=>`<a class="${page===key?'active':''}" href="#${key}">${ic(i,19)}${t}</a>`).join('')
 $('.my').innerHTML=ic('backpack',19)+'我的收藏';$('.my').classList.toggle('active',page==='mine')
 if(page==='guides'){category=sub==='start'?'新手':sub==='equip'?'裝備':'全部';guideQ=''}
 if(page==='atlas'||page==='mine'){f=defaults();if(page==='mine'){f.mode='服裝';mine='已持有'}atlas()}else ({arena:arena56,raid, guides:guides,teams:teams,events:calendar,resources:resources})[page]()
 scrollTo(0,0);if(page==='guides'&&sub==='start')article(2)
}
const banner=`<section class="hero"><div class="deco"></div><div><div class="over">BROWN DUST II</div><h1>棕色塵埃 2 <span>攻略站</span></h1><div class="row"><a class="btn primary" href="#guides/start">${ic('book-open',19)}新手入門</a><a class="btn ghost" href="#teams">${ic('swords',19)}隊伍編成</a></div></div></section><a class="notice" href="#events"><strong>${ic('megaphone',18)}活動快訊</strong><i></i><b>3.5 週年活動整理　｜　聖誕主宰斐傑、奇蹟紫羅蘭帕萊特登場</b><time>2026.12.17</time>${ic('chevron-right')}</a>`
function select(k,vals){return `<select aria-label="${vals[0]}" onchange="changeF('${k}',this.value)">${opt(vals,f[k])}</select>`}
function changeF(k,v){f[k]=v;atlas()}
function atlas(){
 const own=page==='mine',listed=DB.filter(has)
 main.innerHTML=(own?"":arenaNotice)+(own?title('我的收藏','',`<div class="row">${btn(ic('download')+'匯出','backup()')}${btn(ic('upload')+'匯入',"$('#file').click()")}<input type="file" id="file" accept=".json" hidden onchange="restore(this)"></div>`)+`<div class="panel flow between"><div><h3>${uniq(listed.map(b=>b.ch)).length} / 88 位角色　·　${listed.length} / 194 件服裝</h3><p class="sub">紀錄存在本機瀏覽器。換裝置或清除資料前請先匯出。</p></div><div class="row">${['已持有','已收藏','未持有','全部'].map(t=>btn(t,`mine='${t}';atlas()`,mine===t?'active':'')).join('')}</div></div>`:banner+raidLink)+
 title(own?'服裝紀錄':'角色圖鑑','',search('搜尋角色、服裝或技能…','f.q=this.value;cards()',f.q))+
 `<div class="filters"><div class="elements">${['全部',...Object.keys(els)].map(v=>btn((v==='全部'?'':el(v))+v,`changeF('element','${v}')`,f.element===v?'active':'')).join('')}</div>
 <div class="row">${select('star',['稀有度','5 星','4 星','3 星'])}${select('type',['攻擊類型','物理','魔法'])}${btn(ic('sliders-horizontal')+'篩選',`changeF('more',!f.more)`,f.more||f.tag!=='技能效果'||f.show!=='所有服裝'||f.mode==='服裝'&&!own?'active':'')}<i class="divider"></i>${iconBtn('layout-grid','網格檢視',`changeF('list',false)`,'square '+(!f.list?'active':''))}${iconBtn('list','列表檢視',`changeF('list',true)`,'square '+(f.list?'active':''))}</div></div>
 ${f.more?`<div class="panel flow spacer tight">${own?'':`依${select('mode',['角色','服裝'])}顯示`}${select('tag',['技能效果',...uniq(DB.flatMap(b=>b.tags))])}${own?'':select('show',['所有服裝','已持有','未持有','已收藏'])}${select('sort',['推薦順序','圖鑑順序','稀有度由高至低','SP 由低至高','強化由高至低'])}${btn('清除篩選','resetF()','plain gold')}</div>`:''}<div id="cards" class="grid ${f.list?'viewlist':''}"></div>`
 cards()
}
function resetF(){f=defaults();if(page==='mine')f.mode='服裝';atlas()}
function matches(b,q){return q.trim().toLowerCase().split(/\s+/).every(word=>[b.name,b.title,b.skill,b.ch,b.aka,...b.tags,...b.effects,GEAR[b.weapon].name].join(' ').toLowerCase().includes(word))}
function cards(){
 const s=page==='mine'?mine:f.show
 let a=(f.sort==='圖鑑順序'?DB:ordered).filter(b=>matches(b,f.q)&&(f.element==='全部'||b.el===f.element)&&(f.star==='稀有度'||b.stars===parseInt(f.star))&&(f.type==='攻擊類型'||b.type===f.type)&&(f.tag==='技能效果'||b.tags.includes(f.tag))&&(s==='已持有'?has(b):s==='未持有'?!has(b):s==='已收藏'?fav(b):true))
 if(f.sort.startsWith('稀有'))a.sort((a,b)=>b.stars-a.stars)
 if(f.sort.startsWith('SP'))a.sort((a,b)=>a.lv[level(a)].SP-b.lv[level(b)].SP)
 if(f.sort.startsWith('強化'))a.sort((a,b)=>(data.lv[b.id]??-1)-(data.lv[a.id]??-1))
 const ch=uniq(a.map(b=>b.ch));document.querySelectorAll('.title .count')[page==='mine'?1:0].textContent=`${ch.length} 位角色　·　${a.length} 件服裝`
 const grouped=f.mode==='角色'&&!f.q.trim()&&f.tag==='技能效果'&&f.show==='所有服裝';if(grouped)a=ch.map(h=>a.find(b=>b.ch===h))
 $('#cards').innerHTML=a.map(b=>`<div class="card" data-el="${b.el}"><button class="open" onclick="detail('${b.id}')" aria-label="查看${b.name} ${b.title}"><div class="art">${pic(b.id,'portrait')}<div class="badge">${el(b.el)}</div>${has(b)?`<small class="owned">+${level(b)}</small>`:''}</div><div class="caption"><div class="stars">${'★'.repeat(b.stars)}</div><strong>${b.name}</strong><small>${ic(b.type==='物理'?'sword':'wand-sparkles',15)}${b.type}<i>｜</i>${grouped?group(b.ch).length+' 件服裝':b.title}</small></div></button>${iconBtn('bookmark',(fav(b)?'取消收藏':'收藏')+b.title+'・'+b.name,`toggle('${b.id}')`,'fav '+(fav(b)?'on':''))}</div>`).join('')||`<div class="empty">${page==='mine'&&mine!=='全部'&&!f.q?'打開角色圖鑑，選擇服裝後標記持有等級或加入收藏。<a href="#atlas" class="btn spacer">前往角色圖鑑</a>':'找不到符合條件的服裝。'+btn('清除篩選','resetF()')}</div>`
}
function toggle(i){data.fav=data.fav.includes(i)?data.fav.filter(k=>k!==i):[...data.fav,i];save();if($('#cards'))cards();toast(data.fav.includes(i)?'已收藏 '+by[i].title:'已取消收藏')}
function modal(html,wide=false){inside.innerHTML=iconBtn('x','關閉','dlg.close()','close square')+html;dlg.classList.toggle('wide',wide);if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
function gearRow(id){let w=GEAR[id];return `<div class="gear"><img src="w/${id}.webp" alt=""><div><strong>${w.name}</strong> · ${w.slot}<div class="sub">${w.extra?'專屬加成　'+w.extra+'　｜　':''}${w.main.join(' ＋ ')}</div></div></div>`}
function build(b){
 let self=b.effects.join(''),heal=b.tags.includes('回復生命'),hp=self.includes('自身最大生命力')||self.includes('各自自身最大生命力'),simple=b.tags.includes('固定傷害')||b.tags.includes('純粹傷害'),support=b.tags.includes('輔助')&&!b.tags.some(x=>x.endsWith('傷害')),atk=b.type==='物理',stat=atk?'攻擊力':'魔法力',enemy=self.includes('敵人最大生命力')||self.includes('目標最大生命力')
 let hint=support?'主要任務是讓全隊吃到增益，先確保能活到第二輪。依敵方傷害類型換防具。':hp?'技能有自身生命力倍率，先提高生命，再確認是否需要補雙防或致命傷害。':enemy?'技能有敵方生命倍率，優先查看技能上限，再決定要不要投入面板。':simple?'固定或純粹傷害優先堆技能吃的數值，這部分傷害不吃暴擊。':'以'+stat+'和致命傷害為起點。把隊伍增益算進去，暴擊不穩時將部分詞條換成致命率。'
 if(b.id==='Valze_2'||b.id==='Valze_1')hint='出血以魔法力為基礎。先提高魔法力，再依直擊與持續傷害佔比比較致命傷害裝，並確認能撐過疊加血氣的回合。';let gear=support||hp?['不死黃金盔甲','業火長袍','魅惑之眼']:[atk?simple?'雷霆槌子':'惡龍的魔劍':simple?'毀滅者之眼':'旅行之神的摯友',atk?'神王的銀臂':'背叛的束縛',simple?'不屈的甲冑':'毒蛇之手']
 return `<h4>UR 專用裝備</h4>${gearRow(b.weapon)}<h4>配裝建議</h4><p>${hint}${heal?' 回復量另看技能指定的能力值。':''}</p><p class="sub">以下為可製作的替代或搭配選項。同部位擇一，依對手物理或魔法傷害選防具。</p>${(b.ch==='Valze'?['毀滅者之眼','背叛的束縛','毒蛇之手']:gear).map(name=>gearRow(Object.keys(GEAR).find(k=>GEAR[k].name===name))).join('')}<h4>角色滿級基礎值</h4><p>${stat} ${b.stats.atk}　生命 ${b.stats.hp}　防禦 ${b.stats.def}%　魔抗 ${b.stats.mr}%　致命率 ${b.stats.cr}%　致命傷害 ${b.stats.cdmg}%</p>`
}
function own(i,l){if(l<0)delete data.lv[i];else data.lv[i]=l;save();if($('#cards'))atlas();if(page==='teams')teams();if(page==='raid')raid();detail(i,l<0?0:l,currentTab);toast(l<0?'已改為未持有':'已記錄 '+by[i].title+' +'+l)}
let currentTab=0
function detail(i,l=level(by[i]),tab=0){
 let b=by[i],v=b.lv[l],pieces=group(b.ch),fmt=t=>String(t).replace(/\{(\w+)\}/g,(_,key)=>v[key]??'—'),down=b.lv.findIndex((x,j)=>j>0&&+x.SP<+b.lv[j-1].SP),range=b.pot.find(p=>p[0]==='Range')
 currentTab=tab
 const view=[()=>`<div class="row between"><h3>${b.skill}</h3><span class="gold">${v.SP} SP　·　CD ${v.CD}　·　${fmt(b.chain)} 連鎖</span></div>
 <div class="flow spacer levels">${b.lv.map((_,j)=>btn('+'+j,`detail('${i}',${j})`,j===l?'active':'')).join('')}</div>
 <div class="range"><div><small>${b.target} · 基礎範圍</small><img src="r/${b.area}.webp" alt="基礎技能範圍"></div><div>${b.effects.map(t=>`<p>${fmt(t)}</p>`).join('')}</div></div>
 <p class="sub">預覽 +${l}，未計潛能及爆發。${down>0?'強化到 +'+down+' 時，SP 由 '+b.lv[down-1].SP+' 降至 '+b.lv[down].SP+'。':'強化未降低基本 SP 消耗。'}</p>
 <div class="flow spacer">${b.tags.map(t=>`<span class="chip">${t}</span>`).join('')}</div>
 ${notes[i]?`<h4>實戰筆記</h4><p>${notes[i]}</p>`:''}`,()=>{
 let stat=a=>a.map(y=>y.join(' +')).join('　')||'無'
 return `<h4>技能潛能</h4><p>${b.pot.map(([k,d])=>k==='Range'?'擴大技能範圍':d).join('　／　')||'未收錄'}</p>${range?`<div class="range"><div>初始<img src="r/${b.area}.webp" alt="初始"></div><div>解鎖後<img src="r/${range[1]}.webp" alt="解鎖後"></div></div>`:''}<h4>爆發強化</h4>${b.burst.map(([j,c,t])=>`<p>Lv.${j}　${c??'—'} SP　${t}</p>`).join('')||'<p>這件服裝沒有收錄爆發資料。</p>'}<h4>永久能力值</h4><p>${stat(b.perma)}</p><h4>羈絆能力值</h4><p>${stat(b.bond)}</p>`
 },()=>build(b),()=>`<h4>我的養成筆記</h4><textarea rows="5" placeholder="記下潛能、裝備或下次抽取目標…" oninput="data.memo['${i}']=this.value;save()">${escapeText(data.memo[i]||'')}</textarea><small>輸入時自動儲存在此瀏覽器。</small>`]
 modal(`<div class="head" data-el="${b.el}">${pic(i,'face')}<div><div class="stars">${'★'.repeat(b.stars)}</div><h2>${b.name}</h2><div class="row">${el(b.el)}${b.el} · ${b.type}　${b.title}</div></div></div>
 <div class="flow switch">${pieces.slice().reverse().map(o=>btn(pic(o.id)+o.title+(has(o)?' +'+level(o):''),`detail('${o.id}',${level(o)},${tab})`,o.id===i?'active':'')).join('')}</div>
 <div class="row between spacer"><label>我的持有　<select aria-label="服裝持有強化等級" onchange="own('${i}',this.selectedIndex-1)">${opt(['未持有','+0','+1','+2','+3','+4','+5'],has(b)?'+'+level(b):'未持有')}</select></label>
 <div class="row">${btn(ic('bookmark')+(fav(b)?'已收藏':'收藏'),`toggle('${i}');detail('${i}',${l},${tab})`,fav(b)?'active':'')}${btn(ic('plus')+'加入隊伍',`addFrom('${i}')`,'primary')}</div></div>
 <div class="tabs unders">${['服裝技能','潛能與爆發','推薦裝備','筆記'].map((t,j)=>btn(t,`detail('${i}',${l},${j})`,j===tab?'active':'')).join('')}</div><div class="prose">${view[tab]()}</div>
 <div class="spacer">${link(['BD2DB · '+b.name+' 完整資料',dburl+'characters/'+b.ch+'?costume='+i.split('_')[1]])}</div>`)
}
const slots=()=>data.squads[slot]
function lineup(a,edit){return `<div class="slots">${Array.from({length:5},(_,j)=>{
 const i=a[j],b=by[i];return b?`<div data-el="${b.el}"><button class="member" onclick="detail('${i}')">${pic(i,'face')}<small>第 ${j+1} 動 · ${b.lv[level(b)].SP} SP</small><strong>${b.name}</strong><span>${b.title}</span><small class="${has(b)?'gold':''}">${has(b)?'已持有 +'+level(b):'未登記持有'}</small></button>${edit?`<div class="row controls">${j?iconBtn('chevron-left','提前出手',`move(${j},-1)`,'plain'):''}${iconBtn('pencil','替換隊員',`picker(${j})`,'plain')}${iconBtn('trash-2','移除隊員',`slots().splice(${j},1);save();teams()`,'plain')}${j<a.length-1?iconBtn('chevron-right','延後出手',`move(${j},1)`,'plain'):''}</div>`:''}</div>`:edit?btn(ic('plus',23)+'加入隊員',`picker(${a.length})`,'emptySlot'):''
 }).join('')}</div>`}
function move(j,d){let a=slots();[a[j],a[j+d]]=[a[j+d],a[j]];save();teams()}
function teams(){
 const a=slots(),p=profiles[template],r=p[2].split(' '),sp=a.reduce((s,i)=>s+Number(by[i].lv[level(by[i])].SP),0),other=data.squads.filter((_,k)=>k!==slot).flat().map(i=>by[i].ch),same=a.filter(i=>other.includes(by[i].ch))
 main.innerHTML=arenaNotice+raidLink+title('隊伍編成','最多保存三隊，依出手順序排列')+`<div class="row between spacer"><div class="row">${['第一隊','第二隊','第三隊'].map((t,i)=>btn(t,`slot=${i};teams()`,i===slot?'active':'')).join('')}</div>${btn(ic('sparkles')+'依持有推薦','autoTeam()','primary')}</div>${lineup(a,true)}
 <div class="panel spacer"><div class="row between"><b>技能合計　<span class="gold">${sp} SP</span></b><span class="sub">已持有 ${a.filter(i=>has(by[i])).length} / ${a.length}　·　${a.filter(i=>by[i].type==='物理').length} 物理　${a.filter(i=>by[i].type==='魔法').length} 魔法</span></div>
 <p class="sub">以持有等級估算，未持有按 +0。這是五人各放一次的基礎消耗，未計回復、普攻、潛能與爆發。</p>
 ${same.length?`<p class="gold">其他隊也有 ${same.map(i=>by[i].name).join('、')}，多隊同場前請檢查重複限制。</p>`:''}</div>
 ${title('配隊範例','套用後可替換隊員或調整順序')}<div class="tabs">${profiles.map(([t],j)=>btn(t,`template=${j};teams()`,template===j?'active':'')).join('')}</div>
 <div class="panel stack"><div class="row between"><h3>${p[0]} · ${p[1]}</h3>${btn('套用到第 '+(slot+1)+' 隊',`applyTeam('${p[2]}')`,'primary')}</div>${lineup(r,false)}<div><h4>出手與站位</h4><p>${p[3]}</p><h4>遇到卡關</h4><p>${p[4]}</p></div>${template===4?btn('查看光魔獸戰術碼','article(0)'):''}</div>`
}
function applyTeam(s){if(slots().length&&slots().join(' ')!==s&&!confirm('要替換第 '+(slot+1)+' 隊原有的配置嗎？'))return;data.squads[slot]=s.split(' ');save();dlg.close();teams();scrollTo(0,0)}
function autoTeam(){
 let suggested=profiles.map((p,j)=>({p,j,match:p[2].split(' ').filter(i=>has(by[i])).length})).sort((a,b)=>b.match-a.match)
 let pool=DB.filter(has)
 if(!pool.length){modal('<h2>先記錄持有服裝</h2><p class="spacer">點開角色並設定持有等級，即可依現有服裝推薦隊伍。</p><a href="#atlas" class="btn primary">前往角色圖鑑</a>');return}
 function pick(type){
 let arr=[],mag=type==='魔法',tag=mag?'魔法力增益':'攻擊力增益',vul=mag?'魔法脆弱':'物理脆弱',red=mag?'魔法抵抗減益':'防禦力減益'
 let can=b=>!arr.some(x=>x.ch===b.ch),best=(check,score)=>{let b=pool.filter(b=>can(b)&&check(b)).sort((a,b)=>score(b)-score(a))[0];if(b)arr.push(b)}
 const val=b=>level(b)*1.2+b.stars-(+b.lv[level(b)].SP)*0.4,includes=(b,k)=>b.tags.includes(k),dmg=b=>b.type===type&&b.tags.some(k=>k.endsWith('傷害'))&&b.target!=='自己'
 best(b=>dmg(b),val)
 if(!arr.length)return []
 const carry=arr.pop()
 pool=DB.filter(b=>has(b)&&b.ch!==carry.ch)
 best(b=>includes(b,tag)&&includes(b,'輔助'),b=>val(b)+(includes(b,'致命率增益')?6:0))
 best(b=>includes(b,vul)||includes(b,red)||includes(b,'通用脆弱'),val)
 best(b=>includes(b,'增加SP')||includes(b,'連鎖強化')||includes(b,'回復生命')||includes(b,'致命傷害增益'),val)
 while(arr.length<4){let n=arr.length;best(dmg,val);if(arr.length===n)break}
 arr.push(carry);pool=DB.filter(has);return arr.map(b=>b.id)
 }
 let listed=['物理','魔法'].map(t=>[t,pick(t)]).filter(([t,a])=>a.length)
 modal(`<h2>依持有服裝推薦</h2><p class="spacer">按強化等級、星數與 SP 選主攻，再找同類型增益、減益和支援。缺少合適隊員時保留空位，請依敵人屬性與站位調整。</p>
 ${listed.map(([t,a])=>`<div class="panel spacer"><h3>${t} · ${a.length} 人</h3><p>${a.map(i=>by[i].name+'（'+by[i].title+'）').join('、')}</p>${btn('套用已持有成員',`applyTeam('${a.join(' ')}')`,'primary spacer')}</div>`).join('')||'<p>目前缺少可擔任主攻的服裝。</p>'}
 <h4>最接近的配隊範例</h4>${suggested.slice(0,3).map(({p,j,match})=>btn(p[0]+'　已持有 '+match+' / 5',`template=${j};dlg.close();teams();$('.tabs').scrollIntoView()`,'spacer')).join('')}`)
}
function addFrom(i){modal(`<h2>加入哪一隊？</h2><p class="spacer">${by[i].name} · ${by[i].title}　同一角色會切換服裝。</p>${data.squads.map((a,k)=>btn('第 '+(k+1)+' 隊　'+a.length+' / 5',`join('${i}',${k},-1)`,'spacer')).join('')}`)}
function join(i,k,j){let a=data.squads[k],pos=a.findIndex(id=>by[id].ch===by[i].ch)
 if(pos!==-1&&j!==-1&&j!==pos){alert('同一角色只能出場一次，請在原位置更換服裝。');return}
 if(pos!==-1)a[pos]=i;else if(j>=0)a[j]=i;else if(a.length<5)a.push(i);else{alert('這隊已有五人，請到隊伍編成替換。');return}
 slot=k;save();dlg.close();if(page==='teams')teams();toast('已更新第 '+(k+1)+' 隊')}
function picker(j){editor=j;modal(`<h2>選擇服裝</h2><div class="flow spacer">${search('角色、服裝或技能','choices()', '')}<label><input type="checkbox" id="only" onchange="choices()"> 只看持有</label></div><div class="choices"></div>`);choices()}
function choices(){let a=ordered.filter(b=>matches(b,$('#inside input').value)&&(!$('#only').checked||has(b))&&!slots().some((i,j)=>j!==editor&&by[i].ch===b.ch));$('.choices').innerHTML=a.map(b=>btn(pic(b.id)+`<span>${b.name}<small class="block">${b.title}　${has(b)?'+'+level(b):''}</small></span>`,`join('${b.id}',slot,editor)`)).join('')||'沒有符合條件的服裝。'}
const guidePics=['Valze_2','Palette_2','Justia_2','Diana_1','Helena_2','Layla_1','Fred_1','Rou_1','SacredJustia_2','Celia_3','Dalvi_1','Refithea_2','Granhildr_2','Liatris_1','Eclipse_1','Gray_1']
function guides(){
 main.innerHTML=arenaNotice+raidLink+title('攻略筆記','16 篇攻略',search('搜尋攻略與關鍵字','guideQ=this.value;guideCards()',guideQ))+`<div class="tabs">${['全部',...uniq(GUIDES.map(g=>g.category))].map(t=>btn(t,`category='${t}';guideQ='';guides()`,category===t?'active':'')).join('')}</div><div class="articles"></div>`;guideCards()
}
function guideCards(){$('.articles').innerHTML=GUIDES.map((g,j)=>(category==='全部'||g.category===category)&&JSON.stringify(g).toLowerCase().includes(guideQ.toLowerCase().trim())?`<button class="article" onclick="article(${j})" data-el="${by[guidePics[j]].el}">${pic(guidePics[j],'thumb')}<span class="gold">${g.category}</span><h3>${g.title}</h3><p>${g.summary}</p><small>${g.sections.length} 個重點　·　${g.links.length} 筆參考</small></button>`:'').join('')||'<div class="empty">這個分類找不到相符的筆記。</div>'}
function article(j){let g=GUIDES[j];modal(`<div class="gold">${ic('book-open')}　${g.category} 攻略</div><h2 class="spacer">${g.title}</h2><div class="panel">${g.summary}</div><div class="prose">${g.sections.map(([h,t])=>{let code=h.match(/FH[A-Z0-9]{8}/)?.[0];return `<h4>${h}</h4><p>${t}</p>${code?btn(ic('copy')+'複製戰術碼',`copyCode('${code}')`,'copy'):''}`}).join('')}<h4>參考資料與延伸觀看</h4>${g.links.map(link).join('')}</div>${[2,9,10,12].includes(j)?'<a class="btn primary spacer" href="#teams">前往隊伍編成</a>':''}`)}
async function copyCode(code){try{await navigator.clipboard.writeText(code);toast('已複製 '+code)}catch{prompt('複製戰術碼',code)}}
function calendar(){
 let today=new Date(Date.now()+28800000).toISOString().slice(0,16),date=s=>(s.startsWith('01')?'2027-':'2026-')+s
 let a=events.map(([kind,name,start,end,time,i,t,url,j])=>{let e=date(end),s=date(start),exact=time.includes(':'),status=today<s+'T08:00'?'即將開始':exact?today>e+'T'+time?'已結束':'進行中':today.slice(0,10)>e?'已結束':today.startsWith(e)?'今日截止':'進行中'
 return {status,html:`<section class="panel event" data-el="${by[i].el}">${pic(i,'face')}<div><div class="row"><span class="chip">${kind}</span><b class="gold">${status}</b></div><h3>${name}</h3><small>${s.replaceAll('-','/')} ～ ${e.replaceAll('-','/')} ${time||'維護前'}</small><p>${t}</p><div class="row">${kind.includes('服裝')||kind.includes('復刻')?btn('查看服裝',`detail('${i}')`):''}${j!==undefined?btn('攻略筆記',`article(${j})`):''}${link(['查閱來源',url])}</div></div></section>`}})
 main.innerHTML=arenaNotice+raidLink+title('活動日曆','台灣時間 · 資料整理至 2026/12/20')+`<div class="flow spacer">${link(['繁中官方最新公告',official])}${link(['3.5 週年專區',ann])}</div><p class="sub spacer">活動依裝置時間分類，維護日請以官方實際開關服時間為準。卡池建議以角色技能及隊伍需求為依據。</p><div class="stack">${['今日截止','進行中','即將開始','已結束'].map(t=>{let r=a.filter(e=>e.status===t).map(e=>e.html).join('');return !r?'':t==='已結束'?'<details><summary>已結束的活動</summary><div class="stack">'+r+'</div></details>':'<h3>'+t+'</h3>'+r}).join('')}</div>`
}
function resources(){
 let links=[['繁中官網 · 消息',official],['3.5 週年特設站',ann],['GameKee · 棕色塵埃 2 Wiki','https://www.gamekee.com/zsca2/'],['巴哈姆特 · 棕色塵埃 2','https://forum.gamer.com.tw/B.php?bsn=76207'],['BD2DB · 全服裝',dburl+'costumes'],['BD2DB · 裝備',dburl+'weapons'],['BD2DB · 陣形模擬器',dburl+'formation/list'],['BD2DB · 末日之書試算',dburl+'last-night-calculator'],['BD2DB · 希望粉末試算',dburl+'powder-calculator'],['BD2DB · 地圖',dburl+'maps'],['BD2DB · 好感度',dburl+'affinity'],['BD2DB · 精煉試算',dburl+'refinement-tool/simulator'],...GUIDES.flatMap(g=>g.links)]
 links=[...new Map(links.map(p=>[p[1],p])).values()]
 main.innerHTML=title('資源庫',links.length+' 筆連結')+`<div class="tabs">${['所有來源','GameKee','B 站','BD2DB','巴哈姆特','官方'].map((t,j)=>btn(t,`filterLinks(${j},this)`,j===0?'active':'')).join('')}</div><div class="sources">${links.map(p=>`<div>${link(p)}</div>`).join('')}</div>
 ${title('裝備速查','30 件可製作 UR IV')}<div class="tabs">${['全部','武器','盔甲','頭盔','飾品','手套'].map((t,j)=>btn(t,`equipment('${t}',this)`,j===0?'active':'')).join('')}</div><div class="geargrid"></div>
 <section class="panel spacer prose"><h3>資料來源與更新說明</h3><p>本手帳為非官方繁中整理，資料日期 2026/12/20，活動清單不會自動同步。角色、服裝、技能、裝備和圖示依 BD2DB 整理，數值以遊戲收藏集為準。圖鑑以代表服裝排序，可改成圖鑑順序。配隊及配裝為情境建議。</p><p>攻略附 GameKee、巴哈姆特及 BD2DB 資料。B 站影片依標題與公開簡介整理為延伸觀看，未逐支播放。舊賽季配置請比對當期條件。</p><p>遊戲圖片與角色權利歸 NEOWIZ、GAMFS N 及各聯動權利人所有。</p>${link(['角色、技能範圍及裝備圖示 · BD2DB',dburl+'costumes'])}${link(['悠絲緹亞主視覺 · GAMFS / Zerochan','https://www.zerochan.net/4199821'])}${link(['Lucide 圖示授權','lucide-license.txt'])}${link(['Noto Serif TC 字型授權','font-license.txt'])}</section>`
 equipment('全部')
}
function markTab(b){if(b)Array.from(b.parentNode.children).forEach(x=>x.classList.toggle('active',x===b))}
function filterLinks(j,b){markTab(b);document.querySelectorAll('.sources a').forEach(a=>a.parentElement.hidden=!a.hostname.includes(['','gamekee','bilibili','souseha','gamer.com','browndust2.com'][j]))}
function equipment(slot,b){markTab(b);$('.geargrid').innerHTML=Object.keys(GEAR).filter(i=>!GEAR[i].extra&&(slot==='全部'||GEAR[i].slot===slot)).map(gearRow).join('')}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='BD2-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
async function restore(input){
 try{let x=JSON.parse(await input.files[0].text()),valid=k=>typeof k==='string'&&Object.hasOwn(by,k)
 if(!x.lv||x.lv.constructor!==Object||!x.memo||x.memo.constructor!==Object||!Array.isArray(x.fav)||!Array.isArray(x.squads)||x.squads.length!==3||x.squads.some(a=>!Array.isArray(a)||a.length>5||!a.every(valid)||uniq(a.map(i=>by[i].ch)).length!==a.length)||!x.fav.every(valid)||!Object.entries(x.lv).every(([i,l])=>valid(i)&&Number.isInteger(l)&&l>=0&&l<=5)||!Object.entries(x.memo).every(([i,s])=>valid(i)&&typeof s==='string'))throw Error()
 if(confirm('這份備份含 '+Object.keys(x.lv).length+' 件持有服裝。要覆蓋目前紀錄嗎？')){data={...blank(),lv:x.lv,memo:x.memo,squads:x.squads,fav:uniq(x.fav)};save();atlas();toast('已匯入備份')}
 }catch{toast('格式錯誤，請選擇手帳匯出的 JSON 備份')}input.value=''
}

const arenaNotice='<a class="notice" href="#arena"><strong>'+ic('swords')+'黃金競技場 S56</strong><i></i><b>8 人站位圖 · 共用出手順序與先後攻庇護</b><time>12/24 – 12/30</time>'+ic('chevron-right')+'</a>'
function arena56(second=false){
 const order=[
 ['Mamonir_3','D1',50,'先打出多段傷害並取得復活。若後攻時被首擊擊倒，復活還未生效。'],
 ['Helena_1','B4',50,'提供全隊減傷。無限 SP 下，回點不列入收益。'],
 ['Glacia_1','A1',30,'挑釁、能量防衛與復活。要先行動才有保護，注意對方驅散。'],
 ['Scheherazade_4','C2',30,'解除命中目標的可移除增益，讓同路的魯接手。'],
 ['Rou_3','C5',30,'五段按敵方最大生命力計算的物理傷害，並取得迴避。'],
 ['Yuri_1','E3',30,'另一側解除增益，補物理傷害。'],
 ['Angelica_1','D4',30,'按敵方最大生命力造成魔法傷害，自帶減傷。請選黑衣版。'],
 ['Eleaneer_2','A3',30,'左路補傷與沉默。敵方有言靈祝福時，沉默無效。']]
 const cells=Array.from({length:25},(_,i)=>{
 let pos='ABCDE'[i%5]+(1+Math.floor(i/5)),j=order.findIndex(a=>a[1]===pos),off=['B1','E2','A4','D5'].includes(pos)
 return '<div style="text-align:center;border-radius:9px;padding:5px 0;background:'+(off?'#d35b552b':j<0?'#8881':'#bb94352b')+'">'+pos+'<br>'+(off?'❌':j<0?'·':'<img style="display:block;width:78%;max-width:64px;margin:auto" src="p/'+order[j][0]+'.webp" alt="'+by[order[j][0]].name+'"><b>'+'①②③④⑤⑥⑦⑧'[j]+'</b>')+'</div>'
 }).join('')
 main.innerHTML=title('黃金競技場 S56','12/24 – 12/30 · 試排')+'<div class="stack"><section class="panel"><h3>雙前排與雙驅散　'+order.reduce((n,a)=>n+a[2],0)+' / 280 COST</h3><p>先後攻共用同一套站位與順序。按鈕只切換庇護建議。</p><div class="row">'+btn('先攻 · 4 點','arena56(false)',second?'':'primary')+btn('後攻 · 7 點','arena56(true)',second?'primary':'')+'</div><h3>'+(second?'後攻｜和諧恩寵 II ② ＋ 聖域恩寵 II ② ＋ 言靈祝福 ② ＋ 集中攻擊的庇護 ①':'先攻｜和諧恩寵 II ② ＋ 言靈祝福 ②')+'</h3><p>'+(second?'聖域保護開局，集中攻擊鎖定敵方第一順位。若常被引去打坦，把最後 1 點改成士氣削弱。':'水、光、暗滿足和諧恩寵的三屬條件，言靈防沉默。')+'</p></section><section class="panel"><h3>敵方 ↑　數字為我方出手次序</h3><p>A1 是斜盤最高格，往右下到 E1，往左下到 A5。紅叉禁止部署。</p><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;max-width:510px;margin:auto">'+cells+'</div></section><section class="panel"><h3>服裝與出手順序</h3>'+order.map(([id,pos,c,n],i)=>'<div class="row spacer">'+pic(id)+'<div style="flex:1"><b>'+(i+1)+' · '+pos+'　'+by[id].title+' '+by[id].name+'　'+c+'</b><div class="sub">'+n+'</div></div></div>').join('')+'</section><section class="panel prose"><h3>兩個同費換位</h3><p>殺人娃娃換愛麗絲，保留挑釁並增加護盾與復活。風之舞姬換墮落之星，改用敵人最大生命力計算傷害。和諧恩寵提高馬莫尼勒的傷害基準，魯和安潔莉卡則看敵方血量。</p><h3>看回放調整</h3><p>若後攻馬莫尼勒常在出手前倒下，將她與 D4 安潔莉卡互換位置，維持原順序。若她經常成功出手但隊友在挑釁前陣亡，把愛麗絲提到第二位，海倫娜移到第三位。</p><p>本季遊戲內費用，未經勝率測試。每週重新確認 COST。</p>'+link(['庇護圖鑑','https://browndust2-db.souseha.com/tw/blessings'])+link(['賽季公告整理','https://v3.gamekee.com/zsca2/739154.html'])+'</section></div>'
}
