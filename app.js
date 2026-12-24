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
 const links=Object.entries(navs).filter(([key])=>key!=='mine')
 links.splice(1,0,['arena',['swords','黃金競技場']])
 $('nav').innerHTML=links.map(([key,[i,t]])=>`<a class="${page===key?'active':''}" href="#${key}">${ic(i,19)}${t}</a>`).join('')
 $('.my').innerHTML=ic('backpack',19)+'我的收藏';$('.my').classList.toggle('active',page==='mine')
 if(page==='guides'){category=sub==='start'?'新手':sub==='equip'?'裝備':'全部';guideQ=''}
 if(page==='atlas'||page==='mine'){f=defaults();if(page==='mine'){f.mode='服裝';mine='已持有'}atlas()}else ({arena:arena56,raid, guides:guides,teams:teams,events:calendar,resources:resources})[page]()
 if(page==='mine'&&sub?.startsWith('v1-')){
    history.replaceState(null,'',location.pathname+location.search+'#mine')
    try{previewLevels(readLevels(sub))}catch{toast('持有連結不完整，請用 JSON 合併')}
 }
 scrollTo(0,0);if(page==='guides'&&sub==='start')article(2)
}
const banner=`<section class="hero"><div class="deco"></div><div><div class="over">BROWN DUST II</div><h1>棕色塵埃 2 <span>攻略站</span></h1><div class="row"><a class="btn primary" href="#guides/start">${ic('book-open',19)}新手入門</a><a class="btn ghost" href="#teams">${ic('swords',19)}隊伍編成</a></div></div></section><a class="notice" href="#events"><strong>${ic('megaphone',18)}活動快訊</strong><i></i><b>青雲道士復刻・光魔獸開戰・聖誕贈禮領取期限</b><time>2026.12.24</time>${ic('chevron-right')}</a>`
function select(k,vals){return `<select aria-label="${vals[0]}" onchange="changeF('${k}',this.value)">${opt(vals,f[k])}</select>`}
function changeF(k,v){f[k]=v;atlas()}
function atlas(){
 const own=page==='mine',listed=DB.filter(has)
 main.innerHTML=(own?"":arenaNotice)+(own?title('我的收藏','',`<div class="row"><button class="primary" onclick="$('#levelsFile').click()">合併持有狀態</button><input type="file" id="levelsFile" accept=".json" hidden onchange="readOwned(this)">${btn(ic('download')+'匯出','backup()')}${btn(ic('upload')+'還原整份備份',"$('#file').click()")}<input type="file" id="file" accept=".json" hidden onchange="restore(this)"></div>`)+`<div class="panel flow between"><div><h3>${uniq(listed.map(b=>b.ch)).length} / 88 位角色　·　${listed.length} / 194 件服裝</h3><p class="sub">紀錄存在本機瀏覽器。換裝置或清除資料前請先匯出。</p></div><div class="row">${['已持有','已收藏','未持有','全部'].map(t=>btn(t,`mine='${t}';atlas()`,mine===t?'active':'')).join('')}</div></div>`:banner+raidLink)+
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
function own(i,l){if(l<0)delete data.lv[i];else data.lv[i]=l;save();if($('#cards'))atlas();if(page==='teams')teams();if(page==='raid')raid();if(page==='arena')arena56();detail(i,l<0?0:l,currentTab);toast(l<0?'已改為未持有':'已記錄 '+by[i].title+' +'+l)}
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
 let a=events.map(([kind,name,start,end,time,i,t,url,j])=>{let e=date(end),s=date(start),exact=time.includes(':'),status=today<s+'T08:00'?'即將開始':(exact?today>e+'T'+time:today.slice(0,10)>e)?'已結束':today.startsWith(e)?'今日截止':'進行中'
 return {status,html:`<section class="panel event" data-el="${by[i].el}">${pic(i,'face')}<div><div class="row"><span class="chip">${kind}</span><b class="gold">${status}</b></div><h3>${name}</h3><small>${s.replaceAll('-','/')} ～ ${e.replaceAll('-','/')} ${time||'維護前'}</small><p>${t}</p><div class="row">${kind==='競技場'?'<a class="btn primary" href="#arena">看站位與庇護</a>':''}${kind.includes('服裝')||kind.includes('復刻')?btn('查看服裝',`detail('${i}')`):''}${j!==undefined?btn('攻略筆記',`article(${j})`):''}${kind==='復刻卡池'?link(['歷史評測 · 巴哈姆特','https://forum.gamer.com.tw/C.php?bsn=76207&snA=2312']):''}${link(['查閱來源',url])}</div></div></section>`}})
 main.innerHTML=arenaNotice+raidLink+title('活動日曆','台灣時間 · 2026/12/24 11:24 核對')+`<div class="flow spacer">${link(['繁中官方最新公告',official])}${link(['3.5 週年專區',ann])}</div><p class="sub spacer">12/24 08:00 無維護更新。人氣投票決賽開放，一般票每日 08:00 重置。活動以台灣時間分類，維護日請以官方實際開關服時間為準。卡池建議以角色技能及隊伍需求為依據。</p><div class="stack">${['今日截止','進行中','即將開始','已結束'].map(t=>{let r=a.filter(e=>e.status===t).map(e=>e.html).join('');return !r?'':t==='已結束'?'<details><summary>已結束的活動</summary><div class="stack">'+r+'</div></details>':'<h3>'+t+'</h3>'+r}).join('')}</div>`
}
function resources(){
 let links=[['繁中官網 · 消息',official],['3.5 週年特設站',ann],['GameKee · 棕色塵埃 2 Wiki','https://www.gamekee.com/zsca2/'],['巴哈姆特 · 棕色塵埃 2','https://forum.gamer.com.tw/B.php?bsn=76207'],['BD2DB · 全服裝',dburl+'costumes'],['BD2DB · 裝備',dburl+'weapons'],['BD2DB · 陣形模擬器',dburl+'formation/list'],['BD2DB · 末日之書試算',dburl+'last-night-calculator'],['BD2DB · 希望粉末試算',dburl+'powder-calculator'],['BD2DB · 地圖',dburl+'maps'],['BD2DB · 好感度',dburl+'affinity'],['BD2DB · 精煉試算',dburl+'refinement-tool/simulator'],...GUIDES.flatMap(g=>g.links)]
 links=[...new Map(links.map(p=>[p[1],p])).values()]
 main.innerHTML=title('資源庫',links.length+' 筆連結')+`<div class="tabs">${['所有來源','GameKee','B 站','BD2DB','巴哈姆特','官方'].map((t,j)=>btn(t,`filterLinks(${j},this)`,j===0?'active':'')).join('')}</div><div class="sources">${links.map(p=>`<div>${link(p)}</div>`).join('')}</div>
 ${title('裝備速查','30 件可製作 UR IV')}<div class="tabs">${['全部','武器','盔甲','頭盔','飾品','手套'].map((t,j)=>btn(t,`equipment('${t}',this)`,j===0?'active':'')).join('')}</div><div class="geargrid"></div>
 <section class="panel spacer prose"><h3>資料來源與更新說明</h3><p>本手帳為非官方繁中整理，活動與賽季核對至 2026/12/24 11:24（台灣），非即時同步。角色、服裝、技能、裝備和圖示依 BD2DB 整理，數值以遊戲收藏集為準。圖鑑以代表服裝排序，可改成圖鑑順序。配隊及配裝為情境建議。</p><p>攻略附 GameKee、巴哈姆特及 BD2DB 資料。B 站影片依標題與公開簡介整理為延伸觀看，未逐支播放。舊賽季配置請比對當期條件。</p><p>遊戲圖片與角色權利歸 NEOWIZ、GAMFS N 及各聯動權利人所有。</p>${link(['角色、技能範圍及裝備圖示 · BD2DB',dburl+'costumes'])}${link(['悠絲緹亞主視覺 · GAMFS / Zerochan','https://www.zerochan.net/4199821'])}${link(['Lucide 圖示授權','lucide-license.txt'])}${link(['Noto Serif TC 字型授權','font-license.txt'])}</section>`
 equipment('全部')
}
function markTab(b){if(b)Array.from(b.parentNode.children).forEach(x=>x.classList.toggle('active',x===b))}
function filterLinks(j,b){markTab(b);document.querySelectorAll('.sources a').forEach(a=>a.parentElement.hidden=!a.hostname.includes(['','gamekee','bilibili','souseha','gamer.com','browndust2.com'][j]))}
function equipment(slot,b){markTab(b);$('.geargrid').innerHTML=Object.keys(GEAR).filter(i=>!GEAR[i].extra&&(slot==='全部'||GEAR[i].slot===slot)).map(gearRow).join('')}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='BD2-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}

// Stable order of the 194 public catalogue IDs in the v1 fragment format.
const catalogV1='Lathel_1 Lathel_2 Lathel_4 Lathel_5 Lathel_6 Lathel_3 Justia_2 Justia_1 Justia_3 Justia_4 Justia_5 Scheherazade_1 Scheherazade_2 Scheherazade_3 Scheherazade_4 Gray_1 Gray_3 Gray_2 Gray_4 Rou_1 Rou_3 Rou_2 Rou_4 Olstein_1 Olstein_2 Sylvia_1 Sylvia_3 Sylvia_2 Sylvia_4 Rubia_1 Rubia_2 Rubia_3 Rubia_4 Eclipse_1 Eclipse_2 Eclipse_3 Eclipse_4 Teresse_1 Teresse_2 Teresse_3 Liatris_1 Liatris_2 Liatris_3 Alec_1 Alec_2 Seir_1 Seir_2 Seir_3 Celia_1 Celia_2 Celia_3 Anastasia_1 Anastasia_2 Lecliss_1 Lecliss_2 Rafina_1 Rafina_2 Rafina_3 Elise_1 Elise_2 Elise_3 Helena_1 Helena_2 Helena_3 Eleaneer_1 Eleaneer_2 Eleaneer_3 Angelica_2 Angelica_3 Angelica_1 Glacia_1 Glacia_2 Glacia_3 Ventana_1 Ventana_2 Ventana_3 Diana_1 Diana_2 Diana_3 Zenith_1 Zenith_2 Yuri_1 Yuri_2 Dalvi_1 Dalvi_2 Dalvi_3 Nartas_1 Granhildr_2 Granhildr_1 Granhildr_3 Granhildr_4 Refithea_2 Refithea_1 Refithea_3 Loen_1 Loen_2 Loen_3 Roxy_1 Roxy_2 Eris_1 Eris_2 Venaka_1 Venaka_2 Venaka_3 Nebris_1 Nebris_2 Nebris_3 SacredJustia_1 SacredJustia_2 Levia_1 Levia_2 Levia_3 Morpeah_1 Morpeah_2 Morpeah_3 Michaela_1 Michaela_2 Michaela_3 Yomi_1 Yozakura_1 Hikage_1 Yumi_1 Luvencia_1 Luvencia_2 Luvencia_3 Liberta_1 Liberta_2 Liberta_3 Blade_1 Blade_2 Blade_3 Wilhelmina_1 Wilhelmina_2 Wilhelmina_3 GoblinSlayer_1 Priestess_1 HighElfArcher_1 SwordMaiden_1 Olivier_1 Olivier_2 Olivier_3 Olivier_4 Sonya_1 Sonya_2 Tyr_1 Tyr_2 Darian_1 Darian_2 Granadair_1 Granadair_2 Palette_1 Palette_2 Mamonir_1 Mamonir_2 Mamonir_3 Ikaruga_1 Nekyndalia_1 Nekyndalia_2 Aquila_1 Aquila_2 KyoukaUzen_1 TenkaIzumo_1 RenYamashiro_1 Valze_1 Valze_2 Lisianne_1 Bernie_1 Layla_1 Lucrezia_1 Samay_1 Samay_2 Kry_1 Kry_2 Jayden_1 Jayden_2 Andrew_1 Andrew_2 Elpis_1 Fred_1 Gynt_1 Remnunt_1 Maria_1 Arines_1 Emma_1 Emma_2 Ingrid_1 Cynthia_1 Julie_1 Carlson_1 Lydia_1 Rigenette_1 Beatrice_1 Wiggle_1 Wiggle_2'.split(' ')
function readLevels(code){
 if(!/^v1-[a-z0-9]{97}$/.test(code))throw Error()
 let levels=[...code.slice(3)].flatMap(c=>{let n=parseInt(c,36);return [Math.floor(n/6),n%6]})
 return Object.fromEntries(catalogV1.map((id,i)=>[id,levels[i]]))
}
function previewLevels(lv){
 if(!lv||lv.constructor!==Object)throw Error()
 let pairs=Object.entries(lv)
 if(!pairs.length||!pairs.every(([k,v])=>Object.hasOwn(by,k)&&Number.isInteger(v)&&v>=0&&v<=5))throw Error()
 let changes=pairs.filter(([k,v])=>data.lv[k]!==v),higher=changes.filter(([k,v])=>data.lv[k]>v)
 let counts=Array.from({length:6},(_,j)=>'+'+j+'　'+pairs.filter(([,v])=>v===j).length+' 件')
 modal(`<h2>合併持有狀態</h2><p>檔案含 ${new Set(pairs.map(([k])=>by[k].ch)).size} 位角色、${pairs.length} 件服裝。+0 也算持有。</p>
 <div class="flow">${counts.map(s=>'<span class="chip">'+s+'</span>').join('')}</div>
 <p>只更新此瀏覽器的服裝等級。保留其他服裝、星號收藏、筆記、隊伍和進度。</p>
 ${higher.length?'<p class="gold">有 '+higher.length+' 件本機等級更高，預設保留。</p><label><input type="checkbox" id="allowLower"> 這些服裝也改用匯入的較低等級</label>':''}
 <details><summary>查看差異（${changes.length} 件）</summary><div style="max-height:31vh;overflow:auto">${changes.map(([k,v])=>'<div>'+by[k].name+'・'+by[k].title+'　'+(data.lv[k]==null?'未記錄':'+'+data.lv[k])+' → +'+v+'</div>').join('')}</div></details>
 <div class="flow spacer"><button class="primary" id="applyLevels">合併持有狀態</button>${btn('先匯出本機備份','backup()')}${btn('取消','dlg.close()')}</div>`)
 $('#applyLevels').onclick=()=>{
   let previous=data,next={...data,lv:{...data.lv}},n=0
   for(let [id,v] of pairs)if(next.lv[id]!==v&&(!(next.lv[id]>v)||$('#allowLower')?.checked)){next.lv[id]=v;n++}
   data=next;save()
   if(fail){data=previous;return}
   dlg.close();atlas();toast('合併完成，更新 '+n+' 件服裝')
 }
}
async function readOwned(input){
 try{if(!input.files.length)return;previewLevels(JSON.parse(await input.files[0].text()).lv)}
 catch{toast('格式不符，請選擇持有狀態 JSON 檔')}finally{input.value=''}
}

async function restore(input){
 try{let x=JSON.parse(await input.files[0].text()),valid=k=>typeof k==='string'&&Object.hasOwn(by,k)
 if(x.format==='bd2-levels-v1'){input.value='';return previewLevels(x.lv)}
 if(!x.lv||x.lv.constructor!==Object||!x.memo||x.memo.constructor!==Object||!Array.isArray(x.fav)||!Array.isArray(x.squads)||x.squads.length!==3||x.squads.some(a=>!Array.isArray(a)||a.length>5||!a.every(valid)||uniq(a.map(i=>by[i].ch)).length!==a.length)||!x.fav.every(valid)||!Object.entries(x.lv).every(([i,l])=>valid(i)&&Number.isInteger(l)&&l>=0&&l<=5)||!Object.entries(x.memo).every(([i,s])=>valid(i)&&typeof s==='string'))throw Error()
 if(confirm('這份備份含 '+Object.keys(x.lv).length+' 件持有服裝。要覆蓋目前紀錄嗎？')){data={...blank(),lv:x.lv,memo:x.memo,squads:x.squads,fav:uniq(x.fav)};save();atlas();toast('已匯入備份')}
 }catch{toast('格式錯誤，請選擇手帳匯出的 JSON 備份')}input.value=''
}

const arenaNotice='<a class="notice" href="#arena"><strong>'+ic('swords')+'黃金競技場 S56</strong><i></i><b>第三版 · 恢復言靈祝福，對照先後攻出手時機</b><time>12/24 – 12/30</time>'+ic('chevron-right')+'</a>'
function arena56(){
 const lanes='ABCDE', banned=['B1','E2','A4','D5']
 const units=[
 ['Mamonir_3','C5','D1',50,'馬莫','從中路起手，讓三角範圍向兩側展開。技能施放後才有復活。'],
 ['Helena_1','A5','B4',50,'海倫娜','提供全隊減傷。若常在行動前被跳過型攻擊擊倒，檢查 A 路。'],
 ['Glacia_1','C1','A1',30,'愛麗絲','先擋中路直擊，行動後取得挑釁、護盾和復活。'],
 ['Scheherazade_4','B3','C2',30,'莎赫','解除命中目標的可移除增益。以 B 路為主，別預設能吃到 15 連鎖。'],
 ['Rou_3','B5','C5',30,'魯','接在莎赫後方打同一路，依敵人最大生命力造成五段物理傷害。'],
 ['Yuri_1','A2','E3',30,'尤里','處理 A 路增益。自身增攻後打四段物理傷害。'],
 ['Angelica_1','D2','D4',30,'安潔','斜線打敵人最大生命力。遇到另一側密集隊形，可與 B3 莎赫對調測試。'],
 ['Eleaneer_2','E4','A3',30,'艾尼爾','右側十字補傷。對手有言靈祝福時別依賴沉默。']]
 const originals=units.map(row=>row.slice())
 const substitutes=[
  [6,'Granhildr_3','幽靈','按自身最大生命力造成八段物理傷害。此隊沒有穩定的全隊能量防衛，先按基本倍率估算。'],
  [7,'Venaka_2','貝那卡','改用魔法傷害對付沉默免疫隊。沒有其他風屬輸出時，不把風脆弱算成全隊收益。']
 ]
 const modes=['聖誕馬莫','泳池莎赫','十字','九宮格','直線穿透']
 const points=Array.from({length:25},(_,i)=>lanes[i%5]+(1+Math.floor(i/5)))
 const coord=(a,b)=>[lanes.indexOf(a[0])-lanes.indexOf(b[0]),a[1]-b[1]]
 function covers(a,b,k){
   let [x,y]=coord(a,b),dx=Math.abs(x),dy=Math.abs(y)
   return [y>=0&&dx+y<=2,dx===dy&&dy<=2,dx+dy<=1,Math.max(dx,dy)<=1,x===0&&y>=0][k]
 }
 const fourth=[originals[0],originals[1],
   ['Venaka_2','A2','D4',30,'貝那卡','用單段風傷打 A 路。若對位水屬馬莫，可利用屬性優勢。別把風脆弱加給非風隊員。'],
   originals[2],['Eleaneer_2','E4','A3',30,'艾尼爾','提前至第五動。十字沉默只影響命中且未免疫的敵人，已出手者不會倒回行動。'],
   originals[3],originals[4],['Yuri_1','D2','E3',30,'尤里','D 路四段後解除可移除增益。若使者反擊仍在，先看回放再決定是否改路。']]
 let variant=2,old=false,lane=1,mode=0,test=false,second=false
 function selectPlan(i){
   variant=i;old=i===3
   units.splice(0,8,...(i===0?fourth:originals).map(row=>row.slice()))
 }
 selectPlan(variant)
 const at=(pos,v)=>units.findIndex(u=>u[v?2:1]===pos)
 function hit(v,i){
   let anchor=points.find(p=>p[0]===lanes[i]&&at(p,v)>=0)
   return {anchor,list:points.filter(p=>at(p,v)>=0&&covers(p,anchor,mode))}
 }
 main.innerHTML=title('黃金競技場 S56','12/24 – 12/30 · 台灣時間')+`
 <style>
 .ga56{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}
 .ga56 .panel{min-width:0}.ga56 .switch56{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}
 .ga56 button{padding:6px 10px}.ga56 button[aria-pressed=true]{background:#f1ce8d;color:#171d29;border-color:#f1ce8d}
 .ga56 .grid56{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;max-width:525px;margin:auto}
 .ga56 .sq56{position:relative;border-radius:9px;border:1px solid #364257;background:#101827;text-align:center;width:100%;aspect-ratio:1;overflow:hidden;padding:0;display:block;min-height:0}
 .ga56 .sq56 img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:radial-gradient(#576989,#253248)}
 .ga56 .sq56 strong,.ga56 .sq56 small{position:absolute;left:0;top:0;background:#121927dd;color:#bcc8df;font-size:12px;line-height:1.45;padding:0 4px;border-radius:0 0 5px 0}
 .ga56 .sq56 strong{right:0;left:auto;color:var(--gold);font-size:14px;border-radius:0 0 0 5px}
 .ga56 .sq56 span{position:absolute;bottom:0;left:0;right:0;font-size:clamp(11px,1.9vw,14px);background:#0c111ce6;color:white;line-height:1.5}
 .ga56 .blocked{color:#fd9089;background:#341f2a;display:grid;place-items:center;font-size:1.4rem}
 .ga56 .in56{border-color:#b56c6a;background:#462936}.ga56 .hit56{border:2px solid #ff8580}.ga56 .hit56 span{background:#982f37}
 .ga56 .pick56{width:100%;justify-content:start;text-align:left;padding:10px 0;border:0;border-radius:0;border-top:1px solid var(--line);background:transparent}
 .pick56>span{flex:1}.pick56 small{display:block}.pick56 .mini{width:45px}.ga56 p{margin:8px 0}
 .ga56 .grid56>button:not(.sq56){padding:4px;display:block}.ga56 .grid56 button small{display:block;color:inherit}
 @media(max-width:860px){.ga56{grid-template-columns:minmax(0,1fr)}}
 </style>
 <section class="panel spacer"><div class="row between"><h3>12/24 08:00 ～ 12/30 22:59</h3><span class="chip">S56 自排 · 未實測勝率</span></div>
 <p>5 × 5　／　最多 8 人　／　上限 280 COST　／　隨機先後攻　／　庇護 4 或 7 點</p>
 <details><summary>展開禁用項目、回合規則與資料來源</summary>
 <p>禁格 B1、E2、A4、D5。禁用庇護為突襲準備、敏捷權能、先鋒鬥魂、羈絆恩寵 I 與 II。可使用的是不同屬性條件的「和諧恩寵 II」。</p>
 <p>雙方逐人交替行動，全員計回合。SP 無限、無冷卻，換回合保留連鎖。第 5 回合進入死亡時間，改為普通攻擊。起始 1,000 分，勝 +12／敗 −7，可補充 3 次。</p>
 <p>站位與單件費用按 12/24 本季遊戲編成畫面核對。未取得完整禁用服裝清單，以遊戲內可選狀態為準。下方僅試算首擊範圍。舊版對照是同季不同陣型。</p>
 <div class="flow">${link(['S55–56 規則整理','https://browndust2.wiki/guides/golden-colosseum/'])}${link(['官方公告',official])}${link(['庇護效果',dburl+'blessings'])}</div></details></section>
 <div class="ga56"><div class="stack"><section class="panel">
 <div class="row between"><h3 id="gaName"></h3><b class="gold">${units.reduce((n,u)=>n+u[3],0)} / 280 COST</b></div>
 <div class="switch56" id="gaLayouts"></div>
 <p id="gaPlan" class="sub"></p><div class="grid56" id="gaGrid"></div>
 <p class="sub">敵方在上方。斜盤最高格為 A1，往右下到 E1，往左下到 A5。右上數字為出手順位，點頭像查看技能。</p>
 <div id="gaModes" class="switch56"></div><div id="gaResult" aria-live="polite"></div>
 </section><section class="panel"><h3>鬥士的庇護</h3><div class="switch56" id="gaBless"></div><div id="gaBuff"></div><h4>出手前，對方已行動幾次？</h4><div id="gaTiming" aria-live="polite"></div><small>依雙方逐人交替推算，假設前面的人都存活並依序行動。普攻也算一次，未計入擊倒或跳過。</small></section></div>
 <div class="stack"><section class="panel"><h3>共用出手順序</h3><p class="sub">先後攻共用一套陣型。右欄為本季費用，+ 數取自本機。點服裝看技能。</p><div id="gaOwned"></div><div id="gaList"></div><h4 id="swapTitle">同費替換 · 原位各 30 點</h4><div id="gaSwaps"></div><small>切換會同步變更頭像與出手表，不更動持有紀錄。</small></section>
 <section class="panel prose"><h3>為什麼恢復第三版？</h3>
 <p>第四版實戰回饋較差，暫停推薦。先把貝那卡換回墮落之星安潔莉卡放 D2，白雷尤里回 A2。若只換過庇護，先後攻只須把前鋒沉默換回言靈祝福。</p>
 <p>第三版把挑釁提前一動，解增益和魯的追擊各提前兩動。兩版站的八格相同，首擊範圍試算無法反映這些時機差異。</p>
 <h4>回放先看第一個分歧</h4>
 <p>先看馬莫有沒有成功開技能，再看愛麗絲挑釁前有沒有人倒下。若已經減員，記下敵方第幾動、打到哪一格。若全員存活，再看莎赫解到誰、魯有沒有跟上。</p>
 <details><summary>三種開場的檢查重點</summary>
 <p>雙馬莫隊｜第一位死亡之夜和第二位奇蹟聖誕都靠自身血量打傷害。先攻時確認海倫娜是否在敵方第二動前開出減傷，後攻時海倫娜第二動已晚於敵方第二動。</p>
 <p>小紅帽與雙神聖悠絲緹亞｜莎赫即使排第四，也趕不及在敵方第二、三動前解盾。看第一波是誰被命中，別只看後續解掉多少增益。</p>
 <p>賽爾與使者｜第一位是賽爾，前鋒沉默無法封住第二位布萊德。確認全隊是否在打中使者後一起掉血，再判斷反擊的影響。</p></details>
 <p class="sub">開場畫面只能確認陣容與攻序，尚無法判定實際敗因。2026/12/24 11:41（台灣）調整。依 S56 禁格、服裝費用與技能範圍推演，未經實戰勝率驗證。GameKee 的 S55 配置僅供比較。</p>
 ${link(['庇護圖鑑','https://browndust2-db.souseha.com/tw/blessings'])}${link(['GameKee 歷季陣容','https://www.gamekee.com/zsca2/684719.html'])}${link(['賽季公告','https://v3.gamekee.com/zsca2/739154.html'])}</section></div></div>`
 function choice(id,labels,sel,fn){
  let root=$(id);root.replaceChildren(...labels.map((label,i)=>{let b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',i===sel);b.onclick=()=>{fn(i);render();root.children[i]?.focus({preventScroll:true})};return b}))
 }
 function render(){
  let cnt=units.filter(u=>has(by[u[0]])).length
  $('#gaOwned').innerHTML='<a class="gold" href="#mine">本機已記錄 '+cnt+' / 8 件 · 我的收藏 ↗</a>'
  const swaps=$('#gaSwaps');swaps.replaceChildren()
  $('#swapTitle').hidden=variant===0
  if(variant===0)swaps.innerHTML='<p>點「第三版」可還原八人、出手順與言靈祝福。</p>'
  for(let [i,id,short,note] of (variant===0?[]:substitutes)){
    let e=document.createElement('div'),alt=units[i][0]===id,b=by[id]
    e.className='switch56'
    let label=(c)=>c.title+' '+c.name+(has(c)?' +'+level(c):'')
    let button=document.createElement('button')
    button.textContent='第 '+(i+1)+' 位 · '+(alt?'換回 '+label(by[originals[i][0]]):'改用 '+label(b))
    button.setAttribute('aria-pressed',alt)
    button.onclick=()=>{units[i]=alt?originals[i].slice():[id,originals[i][1],originals[i][2],30,short,note];render()}
    e.append(button);swaps.append(e)
  }
  const order=[2,1,0,3]
  choice('#gaLayouts',['第三版','只換庇護 · 對照','第四版 · 對照','前版'],order.indexOf(variant),i=>selectPlan(order[i]))
  choice('#gaBless',['先攻 · 4 點','後攻 · 7 點'],+second,i=>second=!!i)
  $('#gaName').textContent=['第四版 · 僅供對照','第三版陣型 · 只換庇護','第三版 · 中路掩護','前版 · 雙側前排'][variant]
  $('#gaPlan').textContent=['非預設。貝那卡提前出手，愛麗絲與莎赫延後，並失去言靈保護。','保留第三版八人、站位及順序，單獨測試言靈祝福換前鋒沉默。','先後攻都用言靈祝福。愛麗絲第三動開挑釁，泳池莎赫第四動解增益，魯第五動接同一路。','同季舊陣，供比較首擊範圍。'][variant]
  $('#gaBuff').innerHTML=(variant<2?
    '<b class="gold">和諧恩寵 II ② ＋ 前鋒沉默 ②</b><p>僅供對照。前鋒沉默只針對第一順位，無法阻止第二順位出手。換掉言靈後，己方也會失去免疫。</p>':
    '<b class="gold">和諧恩寵 II ② ＋ 言靈祝福 ②</b><p>言靈讓全隊免疫沉默、擊退及弱化。</p>')+
    (second?'<b class="gold">再加聖域恩寵 II ② ＋ 士氣削弱 ①</b><p>聖域給全隊 40% 防護罩減傷，士氣削弱前兩回合降低敵方攻擊力與魔法力各 50%，不直接壓低依最大生命力計算的倍率。對暴擊隊可改煙幕展開 ①。</p>':'')+
    '<small>滿足至少三種不同屬性，和諧恩寵 II 使全隊生命力增加 350%。合計 '+(second?'7 / 7':'4 / 4')+' 點。先後攻各自設定，配對前選好。</small>'
  const before=(team,id)=>team.findIndex(u=>u[0]===id)+Number(second)
  $('#gaTiming').innerHTML='<p class="sub">'+(second?'我方後攻':'我方先攻')+' · 第三版 → 第四版</p>'+[ [2,'愛麗絲挑釁'],[3,'泳池莎赫解增益'],[4,'魯追擊'] ].map(([i,label])=>'<div class="row between"><span>'+label+'</span><b>'+before(originals,originals[i][0])+' 次 → '+before(fourth,originals[i][0])+' 次</b></div>').join('')
  choice('#gaModes',['只看陣型',...modes],test?mode+1:0,i=>{test=i>0;mode=Math.max(0,i-1)})
  let {anchor,list}=hit(old,lane), pos=u=>u[old?2:1]
  let grid=$('#gaGrid')
  grid.innerHTML=Array.from(lanes,(l,i)=>`<button type="button" data-lane="${i}" aria-pressed="${test&&i===lane}">${l} ↓${test?'<small>'+hit(old,i).list.length+' 人</small>':''}</button>`).join('')+points.map(p=>{
   let j=at(p,old),bad=banned.includes(p),mark=test&&covers(p,anchor,mode)
   let cls='sq56'+(bad?' blocked':mark?j<0?' in56':' hit56':''),label='<small>'+p+'</small>'
   if(j<0)return '<div class="'+cls+'">'+label+(bad?'×':'')+'</div>'
   let u=units[j]
   return `<button type="button" class="${cls}" onclick="detail('${u[0]}')">${pic(u[0],'portrait56')}${label}<strong>${j+1}</strong><span>${u[4]}</span></button>`
  }).join('')
  grid.querySelectorAll('[data-lane]').forEach(b=>b.onclick=()=>{lane=+b.dataset.lane;test=true;render();grid.children[lane].focus({preventScroll:true})})
  let count=v=>Array.from(lanes,(_,i)=>hit(v,i).list.length),bound=v=>Math.max(...count(v))
  $('#gaResult').innerHTML=(test?`<b class="gold">${modes[mode]} · ${lanes[lane]} 路 → ${anchor}</b><p>命中 ${list.length} 人　${list.map(p=>p+' '+units[at(p,old)][4]).join('、')}</p><p>五路中單次最多命中　前版 ${bound(true)} 人 → 第三、四版 ${bound(false)} 人</p>`:'<b class="gold">點上方路線或技能，預覽敵方首擊</b><p>聖誕馬莫與泳池莎赫從五路分別起手，單次最多命中由 3 人降至 2 人。直線穿透仍可能同時打到 C1 和 C5。</p>')+'<small>各路只取最前方目標，紅框為受擊角色。只算開場範圍，不含跳過、集中攻擊、嘲諷、傷害與死亡。直線以貫穿該路為例。</small>'
  $('#gaList').innerHTML=units.map((u,i)=>`<button class="pick56" onclick="detail('${u[0]}')"><b class="gold">${i+1}</b>${pic(u[0])}<span><b>${pos(u)} · ${by[u[0]].title} ${by[u[0]].name} ${has(by[u[0]])?'+'+level(by[u[0]]):'· 未記錄'}</b><small>${old?'前版位置，供對照':u[5]}</small></span><b>${u[3]}</b></button>`).join('')
 }
 render()
}
