"use strict";
const icons={
shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m8 12 2.5 2.5L16 9"/>',
building:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1m-4 6v-3h2v3"/>',
layout:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 10h18M10 10v11"/>',
transactions:'<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>',
alert:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="M12 8v4m0 4h.01"/>',
sliders:'<path d="M4 21v-7m0-4V3m8 18v-4m0-4V3m8 18v-9m0-4V3M1 14h6m2 3h6m2-5h6"/>',
sparkles:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3ZM5 3v4m-2-2h4m12 12v4m-2-2h4"/>',
report:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h8"/>',
chevronright:'<path d="m9 18 6-6-6-6"/>',chevronleft:'<path d="m15 18-6-6 6-6"/>',
refresh:'<path d="M20 11a8 8 0 0 0-14-5L3 9m0-5v5h5m-4 4a8 8 0 0 0 14 5l3-3m0 5v-5h-5"/>',
menu:'<path d="M4 6h16M4 12h16M4 18h16"/>', x:'<path d="m6 6 12 12M18 6 6 18"/>',
upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
download:'<path d="M12 3v13m-5-5 5 5 5-5M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
wallet:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8V5l14-2v2m4 6h-6a2 2 0 0 0 0 4h6m-5-2h.01"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
check:'<path d="m5 12 4 4L19 6"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
users:'<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m1-15a3 3 0 0 1 0 6m1 3a4 4 0 0 1 4 4v2"/>',
brain:'<path d="M12 18v-7m0 0a4 4 0 0 1 3-4m-3 4a4 4 0 0 0-3-4M7 18a4 4 0 0 1-4-4 4 4 0 0 1 1-7 4 4 0 0 1 8-1 4 4 0 0 1 8 1 4 4 0 0 1 1 7 4 4 0 0 1-4 4c0 4-5 4-5 0 0 4-5 4-5 0z"/>',
send:'<path d="m22 2-7 20-4-9-9-4 20-7zM22 2 11 13"/>',
mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6"/>',
activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
};

const icon=(name)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.info)+'</svg>';
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
const $=(s)=>document.querySelector(s);
const esc=(v)=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const money=(v)=>"₹"+Number(v).toLocaleString("en-IN",{maximumFractionDigits:2});
const compactMoney=(v)=>v>=10000000?"₹"+(v/10000000).toFixed(2)+" Cr":v>=100000?"₹"+(v/100000).toFixed(2)+" L":money(v);
const fmt=(v)=>Number(v).toLocaleString("en-IN");
const labels={overview:"Overview",transactions:"Transactions",review:"Review queue",rules:"Monitoring rules",analyst:"AI analyst",reports:"Reports"};
const ruleLabels={HIGH_AMOUNT:"High value",REPEAT:"Rapid activity",FAILED:"Failed payments"};
let state=null, page="overview", busy=false, filter="", selection="All", pageNumber=0, chat=[], agentSteps=[], toastTimer, modelTimer, stateEpoch=0, fetching=false;
const PER_PAGE=12;
let chatDraft="", voiceSession=null, voiceStatus="Use voice typing or type your message. Enter to send · Shift+Enter for a new line.";
const VOICE_DEFAULT=voiceStatus;


async function api(url,opts={}){
 const controller=new AbortController();
 const timeout=url==="/api/import"?null:setTimeout(()=>controller.abort(),url.includes("/analyst")?28000:180000);
 try{
   const res=await fetch(url,{...opts,cache:"no-store",credentials:"same-origin",signal:controller.signal});
   let data;
   try{data=await res.json()}catch(e){throw new Error("Flask returned an unexpected response. Check the terminal.")}
   if(data.columns){
     const fields=data.columns;
     data.transactions=data.transactions.map(values=>{const row={};fields.forEach((k,i)=>row[k]=values[i]);return row});
     data.alerts=data.transactions.filter(r=>r.priority!=="None").sort((a,b)=>Number(b.priority==="High")-Number(a.priority==="High"));
     delete data.columns;
   }
   if(!res.ok)throw new Error(data.error||"Request failed ("+res.status+")");
   return data;
 }catch(e){if(e.name==="AbortError")throw new Error("The server took too long to respond. Please retry.");throw e}
 finally{clearTimeout(timeout)}
}
const jsonPost=(url,data={})=>api(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
function toast(message,error=false){const el=$("#toast");el.textContent=message;el.className="show"+(error?" error":"");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className="",3500)}
function btn(text,ico,action,primary=false){return '<button class="btn '+(primary?'primary':'')+'" data-action="'+action+'">'+icon(ico)+esc(text)+'</button>'}
function linkBtn(text,ico,url){return '<a class="btn" href="'+url+'">'+icon(ico)+esc(text)+'</a>'}
function head(title,subtitle,actions=""){return '<div class="page-head"><div><h1>'+esc(title)+'</h1><p>'+esc(subtitle)+'</p></div><div class="actions">'+actions+'</div></div>'}
function badge(text,style){return '<span class="badge '+esc(style||String(text).toLowerCase())+'">'+esc(text)+'</span>'}
function cardMetric(label,value,caption,ico,style=""){return '<div class="metric"><div class="metric-top"><span>'+esc(label)+'</span><span class="metric-icon '+style+'">'+icon(ico)+'</span></div><strong>'+esc(value)+'</strong><p>'+esc(caption)+'</p></div>'}
function panelHead(title,subtitle,extra=""){return '<div class="panel-head"><div><h2>'+esc(title)+'</h2><p>'+esc(subtitle)+'</p></div>'+extra+'</div>'}
function validateState(data){
 if(!data||!data.summary||!Array.isArray(data.transactions)||!Array.isArray(data.alerts)||!data.ml||!data.rules)throw new Error("Invalid workspace response. Restart Flask and try again.");
}
function updateStatus(){
 const el=$("#engineStatus");if(!el)return;
 if(busy){el.className="engine-status working";el.innerHTML='<span class="green-dot"></span> Working…';return}
 if(!state){el.className="engine-status working";el.innerHTML='<span class="green-dot"></span> Connecting';return}
 el.className="engine-status";el.innerHTML='<span class="green-dot"></span> Rules ready';
}
function setState(data,animate=false){
 validateState(data);invalidPage=0;state=data;stateEpoch++;
 $("#navCount").textContent=data.summary.pending;
 $("#sourceLabel").textContent=data.source==="Fictional demo dataset"?"Demo dataset":"Imported CSV";
 render(animate);updateStatus();scheduleModel();
}
function errorScreen(message){
 document.documentElement.dataset.finoraReady="1";
 $("#main").innerHTML='<section class="error-box"><span class="error-icon">'+icon("alert")+'</span><h2>Workspace unavailable</h2><p>'+esc(message)+'</p><div class="actions">'+btn("Retry connection","refresh","refresh",true)+'<button class="btn" onclick="location.reload()">Reload page</button></div></section>';
 syncNav();
}
async function fetchState(){
 if(fetching||busy)return;
 fetching=true;const started=stateEpoch;
 try{const data=await api("/api/state");if(started===stateEpoch)setState(data,!state)}
 catch(e){if(state)toast(e.message,true);else errorScreen(e.message)}
 finally{fetching=false}
}
function scheduleModel(){
 clearTimeout(modelTimer);
 if(!state||state.ml.status!=="pending")return;
 const epoch=stateEpoch;
 modelTimer=setTimeout(async()=>{
   if(!state||epoch!==stateEpoch)return;
   if(busy||fetching){scheduleModel();return}
   try{
     const updated=await api("/api/state");
     if(epoch!==stateEpoch)return;
     if(updated.revision!==state.revision)return;
     if(updated.ml.status==="pending"){scheduleModel();return}
     validateState(updated);state=updated;stateEpoch++;
     if(page==="overview"||page==="transactions"||page==="review"){render(false)}
     if(page==="analyst"){
       const model=$("#modelInfo");
       if(model)model.innerHTML='<strong>'+esc(state.ml.available?state.ml.count+" statistical outliers":state.ml.status==="pending"?"Analysing dataset…":"ML unavailable")+'</strong><p>'+esc(state.ml.message)+'</p>';
     }
     if($("#detailDialog").open&&$("#dialogBody").dataset.activeId)showDetail($("#dialogBody").dataset.activeId);
   }catch(e){if(epoch===stateEpoch){state.ml={available:false,status:"unavailable",count:0,message:e.message+" Run monitoring to retry ML."};if(page==="overview")render(false);else if(page==="analyst"){const model=$("#modelInfo");if(model)model.innerHTML='<strong>ML unavailable</strong><p>'+esc(state.ml.message)+'</p>'}}}
 },1200);
}
function syncNav(){
 document.querySelectorAll("#nav a").forEach(a=>{a.classList.toggle("active",a.dataset.page===page);if(a.dataset.page===page)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 $("#breadcrumb").textContent=labels[page];
}
function goto(name){if(!Object.prototype.hasOwnProperty.call(labels,name))name="overview";if(location.hash!=="#"+name)location.hash=name;else navigate()}
function navigate(){
 stopVoice(true);
 const next=location.hash.slice(1)||"overview";page=Object.prototype.hasOwnProperty.call(labels,next)?next:"overview";filter="";selection="All";pageNumber=0;
 $("#sidebar").classList.remove("open");syncNav();
 if(state){render(true)}else fetchState();
 window.scrollTo({top:0,behavior:"auto"});
}
window.addEventListener("hashchange",navigate);
function render(animate=false){
 stopVoice(true);
 syncNav();if(!state)return;
 try{
 const fn={overview:overview,transactions:transactions,review:reviewPage,rules:rulesPage,analyst:analystPage,reports:reportsPage}[page];
 const main=$("#main");main.innerHTML='<div class="section-content'+(animate?' pop-in':'')+'">'+fn()+'</div>';
 if(page==="transactions"||page==="review")renderTable();if(page==="analyst"){renderChat();updateVoiceUI()}
 document.documentElement.dataset.finoraReady="1";
 }catch(e){console.error(e);errorScreen("This section could not be displayed. "+e.message)}
}
function chart(days){const data=days.slice(-14),max=Math.max(4,Math.ceil(Math.max(0,...data.map(d=>d.total))/4)*4);if(!data.length)return '<div class="empty">No valid transactions to chart.</div>';return '<div class="chart"><div class="chart-labels">'+[max,max*.75,max*.5,max*.25,0].map(n=>'<span>'+n+'</span>').join("")+'</div><div class="bars">'+data.map(d=>'<div class="bar-group" title="'+esc(d.date+": "+d.total+" transactions, "+d.alerts+" alerts")+'"><div class="bar-pair"><div class="bar" style="height:'+d.total/max*100+'%"></div><div class="bar alert-bar" style="height:'+d.alerts/max*100+'%"></div></div><small>'+esc(d.date.slice(5).replace("-","/"))+'</small></div>').join("")+'</div></div>'}
function overview(){const s=state.summary,pct=s.total?(s.flagged/s.total*100).toFixed(1):"0.0";const high=s.total?s.high/s.total*100:0,flagged=s.total?s.flagged/s.total*100:0;
 return head("Risk overview","Monitor transaction activity and prioritise suspicious patterns.",btn("Import CSV","upload","import")+btn("Run monitoring","refresh","run",true))+
 '<section class="hero"><div class="hero-copy"><div class="hero-kicker"><span class="green-dot"></span> Monitoring workspace</div><h2>'+fmt(s.pending)+' alerts awaiting review</h2><p>Transparent rules and ML anomaly detection help you focus on transactions that need attention.</p><button class="btn" data-action="go-review">Open review queue '+icon("arrow")+'</button></div><div class="hero-signature">'+icon("shield")+'</div></section>'+
 '<div class="kpis">'+cardMetric("Total transactions",fmt(s.total),"Validated records","transactions")+cardMetric("Transaction volume",compactMoney(s.volume),"Total submitted value","wallet")+cardMetric("Flagged transactions",fmt(s.flagged),pct+"% of valid records","alert","alert")+cardMetric("ML anomalies",state.ml.available?fmt(state.ml.count):"—",state.ml.available?"Isolation Forest outliers":state.ml.status==="pending"?"Analysing in background":"See AI analyst","brain","purple")+'</div>'+
 '<div class="dashboard-grid"><section class="panel">'+panelHead("Transaction activity","Volume and rule alerts by day",'<div class="legend"><span><i class="key" style="background:#389fc4"></i>Transactions</span><span><i class="key" style="background:#dc7183"></i>Alerts</span></div>')+chart(s.days)+'</section><section class="panel">'+panelHead("Review priority","Based on configured monitoring rules")+'<div class="risk-body"><div class="donut" style="--high:'+high+'%;--flagged:'+flagged+'%"><div class="donut-label"><strong>'+pct+'%</strong><small>Flagged</small></div></div><div class="risk-legend"><div><i class="key" style="background:#d86d80"></i>High priority<b>'+s.high+'</b></div><div><i class="key" style="background:#e8b75c"></i>Medium priority<b>'+(s.flagged-s.high)+'</b></div><div><i class="key" style="background:#71bdcb"></i>Not flagged<b>'+(s.total-s.flagged)+'</b></div></div></div></section></div>'+
 '<section class="panel table-panel">'+panelHead("Priority review queue","Latest high-priority and medium-priority alerts",'<button class="btn small" data-action="go-review">View all '+icon("arrow")+'</button>')+rowTable(state.alerts.slice(0,5),true)+'</section>';
}
function rowTable(rows,isReview){if(!rows.length)return '<div class="empty">No matching transactions.</div>';return '<div class="table-scroll"><table><thead><tr><th>Transaction</th><th>Customer</th><th>Amount</th><th>'+(isReview?"Rule reason":"Channel")+'</th><th>'+(isReview?"Priority":"Payment status")+'</th><th>'+(isReview?"Review":"Risk signal")+'</th><th></th></tr></thead><tbody>'+rows.map(r=>'<tr><td><button class="tx-id" data-tx="'+esc(r.transaction_id)+'">'+esc(r.transaction_id)+'</button><div class="tiny-muted">'+esc(r.timestamp.replace("T"," ").slice(0,16))+'</div></td><td>'+esc(r.customer_id)+'</td><td><strong>'+money(r.amount)+'</strong></td><td>'+esc(isReview?Object.keys(r.reasons).map(k=>ruleLabels[k]).join(" · "):r.channel)+'</td><td>'+(isReview?badge(r.priority):badge(r.status[0].toUpperCase()+r.status.slice(1),r.status))+'</td><td>'+(isReview?badge(r.review_status):r.reasons&&Object.keys(r.reasons).length?badge(r.priority+" priority",r.priority.toLowerCase()):r.anomaly?badge("ML outlier","anomaly"):badge("No rule alert","neutral"))+'</td><td><button class="icon-btn" data-tx="'+esc(r.transaction_id)+'" aria-label="View '+esc(r.transaction_id)+'">'+icon("chevronright")+'</button></td></tr>').join("")+'</tbody></table></div>'}
function tableScaffold(isReview){return '<section class="panel table-panel">'+panelHead(isReview?"Transactions requiring review":"Transaction records",isReview?"Select a transaction to inspect rule explanations and mark it reviewed.":"Search, filter and inspect validated transaction records.")+'<div class="table-tools"><div class="search-box">'+icon("search")+'<input id="query" placeholder="Search transaction or customer ID" aria-label="Search transactions" value="'+esc(filter)+'"></div><select id="filter" aria-label="Filter transactions">'+(isReview?["All","Pending","Reviewed","High","Medium"]:["All","Success","Failed","Pending","Rule alert","ML outlier"]).map(opt=>'<option '+(opt===selection?"selected":"")+'>'+opt+'</option>').join("")+'</select></div><div id="dataTable"></div></section>'}
function transactions(){const s=state.summary;return head("Transactions","Import fictional transaction records and inspect each risk signal.",btn("Restore demo","refresh","reset")+btn("Import CSV","upload","import",true))+'<div class="notice">'+icon("info")+'<span>CSV columns: transaction_id, customer_id, timestamp, amount, channel, status. Upload replaces this workspace dataset and clears review decisions. '+s.invalid+' invalid records are available in Reports.</span></div><div class="kpis">'+cardMetric("Valid transactions",fmt(s.total),"Ready for monitoring","transactions")+cardMetric("Transaction volume",compactMoney(s.volume),"All valid records","wallet")+cardMetric("Alert candidates",fmt(s.flagged),"Rule-based matches","alert","alert")+cardMetric("Invalid records",fmt(s.invalid),"Excluded from analysis","file","amber")+'</div>'+tableScaffold(false)}
function reviewPage(){const s=state.summary;return head("Review queue","Investigate flagged activity and manage the human review workflow.",linkBtn("Export queue","download","/api/report/alerts"))+'<div class="notice warn">'+icon("alert")+'<span>Rule matches indicate review priority, not proof of fraud. Marking an alert reviewed records a manual review only.</span></div><div class="kpis">'+cardMetric("Pending review",s.pending,"Requires analyst attention","clock","amber")+cardMetric("High priority",s.high,"Multiple rules or repeated failures","alert","alert")+cardMetric("Reviewed",s.flagged-s.pending,"Completed manual review","check")+cardMetric("Total alerts",s.flagged,"Distinct flagged transactions","shield")+'</div>'+tableScaffold(true)}
function renderTable(){if(state.bulk)return diskPage();const isReview=page==="review";let rows=(isReview?state.alerts:state.transactions).filter(r=>{const q=filter.toLowerCase().trim();if(q&&!(r.transaction_id+" "+r.customer_id+" "+r.channel).toLowerCase().includes(q))return false;if(selection==="All")return true;if(isReview)return r.review_status===selection||r.priority===selection;if(selection==="Rule alert")return Object.keys(r.reasons).length>0;if(selection==="ML outlier")return r.anomaly;return r.status===selection.toLowerCase()});const total=rows.length,pages=Math.max(1,Math.ceil(total/PER_PAGE));pageNumber=Math.min(pageNumber,pages-1);tableHTML(rows.slice(pageNumber*PER_PAGE,(pageNumber+1)*PER_PAGE),total,isReview)}
function tableHTML(rows,total,isReview){const pages=Math.ceil(total/PER_PAGE);$("#dataTable").innerHTML=rowTable(rows,isReview)+'<div class="table-footer"><span>'+ (total?((pageNumber*PER_PAGE+1)+"–"+Math.min(total,(pageNumber+1)*PER_PAGE)+" of "+total):"0 records")+'</span><div class="actions"><button class="btn small" data-action="prev" '+(pageNumber===0?"disabled":"")+'>'+icon("chevronleft")+' Previous</button><button class="btn small" data-action="next" '+(pageNumber>=pages-1?"disabled":"")+'>Next '+icon("chevronright")+'</button></div></div>'}
function field(label,key,step,min,max){return '<div class="field"><label for="'+key+'">'+label+'</label><input id="'+key+'" name="'+key+'" type="number" step="'+step+'" min="'+min+'" '+(max?'max="'+max+'"':'')+' required value="'+esc(state.rules[key])+'"></div>'}
let lastRun=null;
function customerRates(){
 const counts=new Map(state.customer_counts.slice(0,8).map(c=>[c.customer_id,{total:0,high:0,medium:0}]));
 if(state.bulk)for(const c of state.customer_counts)counts.set(c.customer_id,c);
 for(const r of state.bulk?[]:state.transactions){
  const c=counts.get(r.customer_id);if(!c)continue;
  c.total++;if(r.priority==="High")c.high++;if(r.priority==="Medium")c.medium++;
 }
 return Array.from(counts,([id,c])=>{
  const pct=n=>100*n/Math.max(1,c.total), n=c.high+c.medium;
  return `<div><div class="stat-row"><b>${esc(id)}</b><span>${fmt(n)} of ${fmt(c.total)} flagged · ${pct(n).toFixed(1)}%</span></div>
  <div class="ratebar"><i style="width:${pct(c.high)}%"></i><i style="width:${pct(c.medium)}%"></i></div>
  <div class="ratekey">High ${c.high} · Medium ${c.medium} · Not flagged ${c.total-n}</div></div>`
 }).join("")||'<p>No customer rule matches.</p>';
}
function runResults(){
 if(!lastRun)return "";
 const {before,after,changes,added,removed,shifted}=lastRun;
 return `<section class="panel rerun" id="runResults" role="status"><h2>Latest monitoring results</h2>
 <p>${changes.length?changes.join(" · "):"No threshold changes."}</p>
 <p>${fmt(after.total)} transactions checked · ${fmt(added)} newly flagged · ${fmt(removed)} no longer flagged · ${fmt(shifted)} changed priority</p>
 <div class="table-scroll"><table><thead><tr><th>Measure</th><th>Before</th><th>After</th><th>Change</th></tr></thead><tbody>
 ${Object.keys(after.metrics).map(k=>{const a=before.metrics[k],b=after.metrics[k];return `<tr><td>${esc(k)}</td><td>${fmt(a)}</td><td><strong>${fmt(b)}</strong></td><td>${b>a?"+":""}${fmt(b-a)}</td></tr>`}).join("")}
 </tbody></table></div><p>Rule matches can overlap. Review statuses reset on each run.</p></section>`;
}
function metrics(d){
 const s=d.summary;
 return {total:s.total,metrics:{"Flagged transactions":s.flagged,"High priority":s.high,"Medium priority":s.flagged-s.high,"Pending review":s.pending,...Object.fromEntries(Object.entries(d.rule_counts).map(([k,v])=>[ruleLabels[k],v]))}};
}
async function applyRules(data){
 const old=state;
 const ok=await mutate(async()=>{
  const next=await jsonPost("/api/rules",data);validateState(next);
  const names={amount_threshold:"Amount (₹)",repeat_count:"Rapid count",repeat_minutes:"Rapid window (min)",failed_count:"Failed attempts",failed_minutes:"Failure window (min)"};
  const changes=Object.keys(names).filter(k=>old.rules[k]!==next.rules[k]).map(k=>names[k]+": "+esc(old.rules[k])+" → "+esc(next.rules[k]));
  if(next.bulk){lastRun={changes,before:metrics(old),after:metrics(next),...next.delta};return next}
  const previous=new Map(old.alerts.map(r=>[r.transaction_id,r.priority]));
  let added=0,shifted=0;
  for(const r of next.alerts){
   if(!previous.has(r.transaction_id))added++;
   else if(previous.get(r.transaction_id)!==r.priority)shifted++;
   previous.delete(r.transaction_id);
  }
  lastRun={changes,before:metrics(old),after:metrics(next),added,shifted,removed:previous.size};
  return next;
 },"Monitoring complete.");
 if(ok&&page==="rules")$("#runResults")?.scrollIntoView?.({block:"nearest",behavior:"smooth"});
}
function rulesPage(){const r=state.rules;return head("Monitoring rules","Configure transparent thresholds that determine the review queue.")+'<div class="two-col"><section class="panel">'+panelHead("Rule configuration","Changes re-evaluate the full dataset and reset existing review statuses.")+'<form id="rulesForm" class="rule-form"><div class="rule-card"><h3>High-value transactions</h3><p>Flag payments strictly above this monetary threshold.</p><div class="fields">'+field("Amount threshold (₹)","amount_threshold","0.01",0.01)+'</div></div><div class="rule-card"><h3>Rapid transaction activity</h3><p>Flag a transaction when the same customer reaches the count in the time window, including the current record.</p><div class="fields">'+field("Minimum transaction count","repeat_count",1,2,1440)+field("Time window (minutes)","repeat_minutes",1,1,1440)+'</div></div><div class="rule-card"><h3>Multiple failed payments</h3><p>Flag a failed payment when the customer reaches the failed-payment count within the configured window.</p><div class="fields">'+field("Minimum failed attempts","failed_count",1,2,1440)+field("Time window (minutes)","failed_minutes",1,1,1440)+'</div></div><div class="actions"><button type="submit" class="btn primary">'+icon("check")+' Apply and re-run</button><button type="button" class="btn" data-action="default-rules">Restore defaults</button></div></form></section><div><section class="panel">'+panelHead("Current rule matches","Counts may overlap across rules")+'<div class="stat-list">'+Object.entries(state.rule_counts).map(([key,val])=>'<div><div class="stat-row"><span>'+esc(ruleLabels[key])+'</span><strong>'+val+'</strong></div><div class="bar-track"><div style="width:'+ (state.summary.flagged?val/state.summary.flagged*100:0)+'%"></div></div></div>').join("")+'</div></section><section class="panel" style="margin-top:15px">'+panelHead("Review logic","Consistent priority assignment")+'<p class="tiny-muted">'+badge("High","high")+' Two or more triggered rules, or repeated failed payments.</p><p class="tiny-muted">'+badge("Medium","medium")+' One high-value or rapid-activity rule.</p><p class="tiny-muted">'+badge("Not flagged","neutral")+' No monitoring rule is triggered.</p></section></div></div>'+runResults()}
function analystPage(){return head("AI analyst","Ask the tool-based agent for evidence-grounded monitoring insights.")+'<div class="two-col analyst-layout"><section class="panel ai-panel"><header class="ai-head"><span class="ai-orb">'+icon("sparkles")+'</span><div><h2>Finora Intelligence</h2><p>Read-only analysis · human review first</p></div></header><div class="chat-body" id="chatBody" role="log" aria-live="polite" aria-label="Conversation"></div><div class="chat-prompts">'+["Summarize CSV","Summarize overall risk","Which customers need review?","Explain ML anomalies","Check data quality"].map(p=>'<button class="prompt" data-prompt="'+esc(p)+'">'+esc(p)+'</button>').join("")+'</div><form class="chat-form" id="chatForm"><div class="chat-composer"><textarea id="question" rows="2" maxlength="500" placeholder="Ask about alerts, customers, anomalies or data quality…" aria-label="Ask the AI analyst" required>'+esc(chatDraft)+'</textarea><button class="btn voice-btn" type="button" data-action="voice-input" id="voiceBtn" aria-pressed="false" title="Dictate a question">'+icon("mic")+'<span>Voice</span></button><button class="btn primary" id="askBtn" type="submit">'+icon("send")+' Ask</button></div><div id="voiceStatus" class="voice-status" role="status" aria-live="polite">'+esc(voiceStatus)+'</div></form></section><div><section class="panel">'+panelHead("Agent execution","Tools called for the current question")+'<div id="agentSteps"></div></section><section class="panel" style="margin-top:15px">'+panelHead("Machine learning model","Interpret with care")+'<div class="ml-info" id="modelInfo"><strong>'+ (state.ml.available?state.ml.count+" statistical outliers":state.ml.status==="pending"?"Analysing dataset…":"ML unavailable")+'</strong><p>'+esc(state.ml.message)+'</p></div><p class="tiny-muted">Anomaly detection is supplementary. It never changes the official rules-based priority.</p><p class="tiny-muted">With an API key, your question and selected aggregate metrics are sent to Groq. Raw CSV rows and automatically selected customer IDs are not sent. Do not enter sensitive information. If Groq is unavailable, local analysis remains active.</p></section></div></div>'}
function renderChat(){if(!$("#chatBody"))return;$("#chatBody").innerHTML='<div class="chat-message assistant"><div class="message-mode">Finora agent</div><p>I can summarize your active CSV, explain rule matches, highlight customer alert patterns and summarize ML anomalies. Choose a question, type your own, or use voice input.</p></div>'+chat.map(m=>'<div class="chat-message '+m.role+'">'+(m.mode?'<div class="message-mode">'+esc(m.mode)+'</div>':'')+'<p>'+esc(m.text)+'</p></div>').join("");$("#chatBody").scrollTop=$("#chatBody").scrollHeight;$("#agentSteps").innerHTML=agentSteps.length?agentSteps.map(s=>'<div class="agent-step"><span class="metric-icon">'+icon("check")+'</span><div><h3>'+esc(s.tool)+'</h3><p>'+esc(s.detail)+'</p></div></div>').join(""):'<p class="tiny-muted">Ask a question to see the agent select and execute its monitoring tools.</p>'}
let invalidPage=0;
function reportsPage(){invalidPage=Math.min(invalidPage,Math.max(0,Math.ceil(state.summary.invalid/12)-1));const s=state.summary;const reports=[["Review queue","alerts","Every flagged transaction, reasons and review status",s.flagged,"alert"],["Transaction report","transactions","All valid payment records with rule explanations",s.total,"transactions"],["Customer summary","customers","Alert counts grouped by customer",state.customerTotal??state.customer_counts.length,"users"],["Triggered rules","rules","Count of every configured rule trigger",3,"sliders"],["Invalid records","invalid","Missing, malformed and duplicate data",s.invalid,"file"]];
return head("Reports & analytics","Export monitoring reports and inspect data-quality results.")+'<div class="report-grid">'+reports.map(([title,name,desc,n,i])=>'<section class="panel report-card"><span class="metric-icon">'+icon(i)+'</span><h3>'+esc(title)+'</h3><p>'+esc(desc)+' · '+fmt(n)+' rows</p>'+(name==="invalid"&&!n?'<strong>All rows passed validation</strong>':linkBtn("Download CSV","download","/api/report/"+name))+'</section>').join("")+'</div><div class="dashboard-grid"><section class="panel">'+panelHead("Customer alert rates","Top customers by alert count · Red: high · Amber: medium · Grey: not flagged")+'<div class="stat-list">'+customerRates()+'</div></section><section class="panel">'+panelHead("Payment channels","Distribution of valid transactions")+'<div class="stat-list">'+state.summary.channels.slice(0,10).map(c=>'<div><div class="stat-row"><span>'+esc(c.name)+'</span><b>'+c.count+'</b></div><div class="bar-track"><div style="width:'+c.count/Math.max(1,s.total)*100+'%"></div></div></div>').join("")+'</div></section></div><section class="panel table-panel">'+panelHead("Invalid record report",fmt(s.total+s.invalid)+" rows checked · "+fmt(s.total)+" valid · "+fmt(s.invalid)+" excluded",s.invalid?linkBtn("Export all","download","/api/report/invalid"):"")+(state.invalid.length?'<div class="table-scroll"><table><thead><tr><th>CSV row</th><th>Transaction</th><th>Validation issue</th></tr></thead><tbody>'+(state.bulk?state.invalid:state.invalid.slice(invalidPage*12,invalidPage*12+12)).map(r=>'<tr><td>'+r.line+'</td><td>'+esc(r.transaction_id||"Missing")+'</td><td style="white-space:normal">'+esc(r.errors)+'</td></tr>').join("")+'</tbody></table></div>'+(s.invalid>12?'<div class="table-footer"><span>Page '+(invalidPage+1)+' of '+Math.ceil(s.invalid/12)+'</span><div class="actions"><button class="btn" data-action="invalid-prev" '+(!invalidPage?'disabled':'')+'>Previous</button><button class="btn" data-action="invalid-next" '+((invalidPage+1)*12>=s.invalid?'disabled':'')+'>Next</button></div></div>':''):'<div class="quality-pass"><strong>All '+fmt(s.total)+' rows passed validation.</strong> No rows were excluded. Risk alerts and ML outliers are valid transactions, not data errors.</div>')+'</section>'}
function showDetail(id){if(!state)return;$("#dialogBody").dataset.activeId=id;const r=state.transactions.find(t=>t.transaction_id===id)||state.alerts.find(t=>t.transaction_id===id)||visibleRows.find(t=>t.transaction_id===id);if(!r)return;const reasons=Object.values(r.reasons),details=[["Customer",r.customer_id],["Amount",money(r.amount)],["Timestamp (UTC)",r.timestamp.replace("T"," ")],["Channel",r.channel],["Payment status",r.status],["ML anomaly score",r.anomaly_score!=null?r.anomaly_score+" (not a probability)":"Unavailable"]];$("#dialogBody").innerHTML='<h2>'+esc(r.transaction_id)+'</h2><div class="actions">'+badge(r.priority==="None"?"No rule alert":r.priority+" priority",r.priority.toLowerCase())+(r.anomaly?badge("ML outlier","anomaly"):"")+'</div><div class="detail-grid">'+details.map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join("")+'</div><h3>Rule explanations</h3>'+(reasons.length?reasons.map(reason=>'<div class="reason">'+icon("alert")+'<span>'+esc(reason)+'</span></div>').join(""):'<p class="muted">No configured rule matched this transaction.</p>')+(reasons.length?'<div class="actions"><button class="btn primary" data-review-id="'+esc(r.transaction_id)+'" data-review-status="'+(r.review_status==="Reviewed"?"Pending":"Reviewed")+'">'+icon(r.review_status==="Reviewed"?"refresh":"check")+(r.review_status==="Reviewed"?"Reopen review":"Mark reviewed")+'</button>'+badge(r.review_status)+'</div>':'')+'<p class="tiny-muted">This review signal is not a fraud verdict.</p>';if(!$("#detailDialog").open)$("#detailDialog").showModal()}
async function mutate(work,msg){
 if(busy||fetching||!state){toast("Please wait for the current operation.",true);return false}
 busy=true;stateEpoch++;clearTimeout(modelTimer);updateStatus();
 try{const data=await work();if(msg.startsWith("CSV imported")||msg.startsWith("Demo dataset"))lastRun=null;chat=[];agentSteps=[];setState(data);if(!msg.startsWith("CSV imported"))toast(msg);if(msg.startsWith("Demo dataset"))$("#importNote").hidden=true;return true}
 catch(e){toast(e.message,true);scheduleModel();return false}
 finally{busy=false;updateStatus();scheduleModel()}
}
function updateVoiceUI(){
 const button=$("#voiceBtn"),status=$("#voiceStatus");
 if(!button||!status)return;
 const active=!!voiceSession;
 button.classList.toggle("listening",active);
 button.setAttribute("aria-pressed",String(active));
 button.setAttribute("title",active?"Stop dictation":"Dictate a question using your browser microphone");
 button.innerHTML=icon(active?"stop":"mic")+'<span>'+(active?"Stop":"Voice")+'</span>';
 status.textContent=voiceStatus;
 status.classList.toggle("listening-text",active);
}
function setVoiceStatus(message){voiceStatus=message;updateVoiceUI()}
function finishVoice(session,message,abort=false){
 if(voiceSession!==session)return;
 voiceSession=null;clearTimeout(session.timer);
 if(abort){try{session.recognition.abort()}catch(e){}}
 setVoiceStatus(message);
}
function stopVoice(cancel=false){
 const session=voiceSession;if(!session)return;
 if(cancel){
   finishVoice(session,session.transcript?"Dictation stopped. Edit your message or press Enter to send.":VOICE_DEFAULT,true);
   return;
 }
 if(session.stopping)return;
 session.stopping=true;
 setVoiceStatus("Finishing voice input…");
 try{session.recognition.stop();if(voiceSession===session)session.timer=setTimeout(()=>finishVoice(session,"Dictation stopped. Review the text before sending.",true),3000)}
 catch(e){finishVoice(session,"Dictation stopped. Review the text before sending.",true)}
}
function speechErrorMessage(code){
 const errors={"not-allowed":"Microphone permission was denied. Allow it in your browser and try again.", "service-not-allowed":"Speech recognition is blocked by your browser. Try Chrome or use typing.", "audio-capture":"No microphone is available. Check your microphone connection.", "no-speech":"No speech was detected. Try the microphone again.", "network":"Your browser's speech service is unavailable. Check your connection or try Chrome.", "language-not-supported":"English (India) voice recognition is not supported by this browser. Use typing.", "aborted":"Dictation stopped."};
 return errors[code]||"Voice recognition could not start. Check browser microphone access or use typing.";
}
function toggleVoice(){
 if(voiceSession){stopVoice();return}
 const input=$("#question");
 if(!input||page!=="analyst")return;
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){setVoiceStatus("Voice recognition is unavailable in this browser. Try a supported version of Chrome or use typing.");return}
 let recognition;
 try{recognition=new Recognition()}catch(e){setVoiceStatus("Voice recognition could not initialize. You can still type your question.");return}
 const session={recognition,prefix:input.value.trimEnd(),transcript:"",stopping:false,timer:null};
 voiceSession=session;
 recognition.lang="en-IN";recognition.continuous=true;recognition.interimResults=true;recognition.maxAlternatives=1;
 recognition.onstart=()=>{if(voiceSession===session)setVoiceStatus("Listening… Speak your question. Press Stop when finished.")};
 recognition.onresult=e=>{
   if(voiceSession!==session)return;
   const field=$("#question");if(!field||page!=="analyst"){finishVoice(session,VOICE_DEFAULT,true);return}
   const parts=[];
   for(let i=0;i<e.results.length;i++){const text=e.results[i][0].transcript.trim();if(text)parts.push(text)}
   session.transcript=parts.join(" ");
   const combined=[session.prefix,session.transcript].filter(Boolean).join(" ");
   chatDraft=combined.slice(0,500);
   field.value=chatDraft;
   if(combined.length>=500){finishVoice(session,"500-character limit reached. Edit or send the captured text.",true);return}
   if(!session.stopping)setVoiceStatus("Listening… Text will stay editable. Press Stop when finished.");
 };
 recognition.onerror=e=>finishVoice(session,speechErrorMessage(e.error),true);
 recognition.onend=()=>finishVoice(session,session.transcript?"Voice input ready. Edit it or press Enter / Ask to send.":"Voice input stopped. You can still type.");
 try{
   setVoiceStatus("Requesting microphone access… Browser speech recognition may use an online service.");
   recognition.start();
 }catch(e){finishVoice(session,"Microphone could not start. Check microphone permissions or use typing.",true)}
}
function submitChatDraft(){
 if(busy||page!=="analyst")return;
 const field=$("#question");if(!field)return;
 const q=field.value.trim();
 if(!q){field.focus();return}
 stopVoice(true);chatDraft="";field.value="";setVoiceStatus(VOICE_DEFAULT);
 return askQuestion(q);
}
async function askQuestion(q){if(busy||!q.trim())return;stopVoice(true);busy=true;updateStatus();chat.push({role:"user",text:q});chat.push({role:"assistant",text:"Analysing current monitoring evidence…",mode:"Running agent"});renderChat();try{const data=await jsonPost("/api/analyst",{question:q});chat.pop();chat.push({role:"assistant",text:data.answer,mode:data.diagnostic && data.diagnostic.status!=="connected"?"Local analysis · Groq offline":data.mode});agentSteps=data.steps}catch(e){chat.pop();chat.push({role:"assistant",text:e.message,mode:"Request failed"})}finally{busy=false;updateStatus();renderChat();scheduleModel()}}
document.addEventListener("click",async e=>{const tx=e.target.closest("button[data-tx]");if(tx){showDetail(tx.dataset.tx);return}const review=e.target.closest("[data-review-id]");if(review){const id=review.dataset.reviewId;const status=review.dataset.reviewStatus;if(busy||fetching)return;review.disabled=true;review.textContent="Saving…";const saved=await mutate(()=>jsonPost("/api/review",{transaction_id:id,status}),status==="Reviewed"?"Marked as reviewed.":"Review reopened.");if($("#detailDialog").open&&$("#dialogBody").dataset.activeId===id){showDetail(id);if(!saved){const warning=document.createElement("p");warning.setAttribute("role","alert");warning.textContent=$("#toast").textContent;$("#dialogBody").append(warning)}}return}const prompt=e.target.closest("[data-prompt]");if(prompt){askQuestion(prompt.dataset.prompt);return}const target=e.target.closest("[data-action]");if(!target)return;switch(target.dataset.action){case "voice-input":toggleVoice();break;case "import":$("#fileInput").click();break;case "refresh":await fetchState();break;case "run":mutate(()=>jsonPost("/api/run"),"Monitoring re-run successfully.");break;case "reset":if(confirm("Restore fictional demo records and clear review history?")){filter="";selection="All";pageNumber=0;mutate(()=>jsonPost("/api/reset"),"Demo dataset restored.");}break;case "go-review":goto("review");break;case "invalid-prev":errorPage(Math.max(0,invalidPage-1));break;case "invalid-next":errorPage(invalidPage+1);break;case "prev":pageNumber--;renderTable();break;case "next":pageNumber++;renderTable();break;case "default-rules":{const defaults={amount_threshold:50000,repeat_count:3,repeat_minutes:5,failed_count:3,failed_minutes:30};Object.entries(defaults).forEach(([k,v])=>$("#"+k).value=v);toast("Default values filled. Apply to re-run monitoring.");break}}});
document.addEventListener("input",e=>{if(e.target.id==="query"){filter=e.target.value;pageNumber=0;renderTable()}if(e.target.id==="question"){stopVoice(true);chatDraft=e.target.value}});
document.addEventListener("keydown",e=>{if(e.target.id==="question"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();submitChatDraft()}});
window.addEventListener("pagehide",()=>stopVoice(true));
document.addEventListener("change",e=>{if(e.target.id==="filter"){selection=e.target.value;pageNumber=0;renderTable()}});
document.addEventListener("submit",e=>{if(e.target.id==="rulesForm"){e.preventDefault();const data=Object.fromEntries(new FormData(e.target));applyRules(data)}if(e.target.id==="chatForm"){e.preventDefault();submitChatDraft()}});
let tableToken=0,visibleRows=[];
async function diskPage(){
 const token=++tableToken,epoch=stateEpoch,view=page;
 $("#dataTable").textContent="Loading transactions…";
 try{
  const data=await api("/api/page?"+new URLSearchParams({view,page:pageNumber,filter:selection,q:filter}));
  if(token!==tableToken||epoch!==stateEpoch||view!==page)return;
  visibleRows=data.rows;
  if(pageNumber&&!data.rows.length){pageNumber=Math.max(0,Math.ceil(data.total/12)-1);return diskPage()}
  tableHTML(data.rows,data.total,view==="review");
 }catch(e){if($("#dataTable"))$("#dataTable").textContent=e.message}
}
async function errorPage(n){
 if(!state.bulk){invalidPage=n;render(false);return}
 const previous=state;
 try{
  const d=await api("/api/errors?page="+n);
  if(previous!==state||page!=="reports")return;
  state.invalid=d.rows;invalidPage=n;render(false);
 }catch(e){toast(e.message,true)}
}
function importNote(message,percent){
 const el=$("#importNote");el.hidden=false;
 el.innerHTML='<strong>'+esc(message)+'</strong>'+(percent===undefined?'':'<progress max="100" '+(percent===null?'':'value="'+percent+'"')+'></progress>');
}
async function sendCSV(file){
 try{
  if(!file.size)throw Error("Choose a nonempty CSV.");
  if(file.size<=2097152){
   importNote("Checking "+file.name+"…",null);
   const fd=new FormData();fd.append("file",file);
   return await api("/api/import",{method:"POST",body:fd});
  }
  let offset=0;
  while(offset<file.size){
   const slice=file.slice(offset,offset+4194304);
   let body=slice,gzip=0;
   importNote("Uploading "+file.name+" · "+Math.floor(100*offset/file.size)+"%",100*offset/file.size);
   if(typeof CompressionStream!=="undefined"){
    const zipped=await new Response(slice.stream().pipeThrough(new CompressionStream("gzip"))).blob();
    if(zipped.size<slice.size){body=zipped;gzip=1}
   }
   const reply=await api("/api/part?offset="+offset+"&gzip="+gzip,{method:"POST",body});
   if(reply.offset!==offset+slice.size)throw Error("Chunk not saved. Select the file again.");
   offset=reply.offset;
  }
  importNote("Upload complete · Preparing analysis…",null);
  await jsonPost("/api/finish",{});
  for(;;){
   await new Promise(r=>setTimeout(r,900));
   const job=await api("/api/progress");
   if(job.error)throw Error(job.error);
   if(!job.running)break;
   importNote(job.stage+" · "+fmt(job.count)+" rows",null);
  }
  return await api("/api/state");
 }catch(e){importNote("Import failed: "+e.message);throw e}
}
$("#fileInput").addEventListener("change",async e=>{
 const file=e.target.files[0];e.target.value="";if(!file)return;
 if(!confirm("Replace this workspace dataset with "+file.name+"?"))return;
 filter="";selection="All";pageNumber=0;
 if(await mutate(()=>sendCSV(file),"CSV imported")){
  const s=state.summary;
  importNote(file.name+" · "+fmt(s.total)+" imported · "+fmt(s.invalid)+" excluded");
  if(s.invalid)$("#importNote").insertAdjacentHTML("beforeend",'<details><summary>Why were rows excluded?</summary>'+state.invalid.slice(0,5).map(r=>'<p>Row '+r.line+': '+esc(r.errors)+'</p>').join("")+'<a href="/api/report/invalid">Download all validation issues</a></details>');
 }
});

$("#closeDialog").addEventListener("click",()=>$("#detailDialog").close());$("#detailDialog").addEventListener("click",e=>{if(e.target===$("#detailDialog"))$("#detailDialog").close()});
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));$("#refreshBtn").addEventListener("click",()=>fetchState());
function boot(){
 const requested=location.hash.slice(1);
 page=Object.prototype.hasOwnProperty.call(labels,requested)?requested:"overview";syncNav();
 try{
   const initial=JSON.parse($("#initialState").textContent||"null");
   if(initial){setState(initial,true);return}
   const initialError=JSON.parse($("#initialError").textContent||"null");
   if(initialError)errorScreen(initialError);
 }catch(e){console.warn("Bootstrap snapshot unavailable",e)}
 fetchState();
}
boot();
