/* Dependency-free JS rendering/interaction regression test.
   Usage: py -c "from service import new_state,snapshot; import json; print(json.dumps(snapshot(new_state(),False)))" > state.json
          node tests/test_frontend.js state.json
   This is a mock DOM test, not a browser screenshot or real browser interaction test. */
const fs=require("fs"),vm=require("vm"),assert=require("assert");
const initial=JSON.parse(fs.readFileSync(process.argv[2]||"state.json","utf8"));
const elements=new Map(), timers=new Map();let count=0,fetchCalls=0;
const handlers={};
function fakeEl(sel){
 if(!elements.has(sel)){
  const classes=new Set();
  elements.set(sel,{innerHTML:"",textContent:"",value:"",dataset:{},className:"",open:false,
   classList:{add(v){classes.add(v)},remove(v){classes.delete(v)},toggle(v,on){if(on===false)classes.delete(v);else if(on||!classes.has(v))classes.add(v);else classes.delete(v)},contains(v){return classes.has(v)}},
   scrollTop:0,scrollHeight:100,offsetWidth:100,addEventListener(k,fn){handlers[sel+":"+k]=fn},focus(){},
   showModal(){this.open=true},close(){this.open=false},setAttribute(){},removeAttribute(){}});
 }return elements.get(sel)
}
const nav=["overview","transactions","review","rules","analyst","reports"].map(page=>{const el=fakeEl("nav:"+page);el.dataset.page=page;return el});
fakeEl("#initialState").textContent=JSON.stringify(initial);
fakeEl("#initialError").textContent="null";
const document={documentElement:{dataset:{}},querySelector:fakeEl,querySelectorAll:q=>q==="#nav a"?nav:[],addEventListener(k,fn){handlers["document:"+k]=fn}};
const location={hash:"#transactions",reload(){}};
let response=initial, lastRequest=null, lastRecognition=null;
class MockRecognition{
 constructor(){lastRecognition=this;this.running=false}
 start(){this.running=true;if(this.onstart)this.onstart()}
 stop(){this.running=false;if(this.onend)this.onend()}
 abort(){this.running=false;if(this.onend)this.onend()}
 emit(...transcripts){if(this.onresult)this.onresult({results:transcripts.map(transcript=>[{transcript}])})}
}
const ctx=vm.createContext({console,document,window:{SpeechRecognition:MockRecognition,addEventListener(k,fn){handlers["window:"+k]=fn},scrollTo(){}},location,AbortController,
 fetch:async(url,opts)=>{fetchCalls++;lastRequest={url,opts};return {ok:true,status:200,json:async()=>response}},setTimeout(fn){const id=++count;timers.set(id,fn);return id},clearTimeout(id){timers.delete(id)},confirm:()=>true,FormData:class{}});
vm.runInContext(fs.readFileSync("static/app.js","utf8"),ctx);
(async()=>{
 assert(document.documentElement.dataset.finoraReady==="1");
 assert(fakeEl("#main").innerHTML.includes("<h1>Transactions</h1>"));
 assert.equal(fetchCalls,0,"Bootstrap must not rely on fetch");
 assert(!elements.has("#launchOverlay"),"No welcome overlay");
 assert(!elements.has("#launchEnter"),"No opening button");
 assert(nav[1].classList.contains("active"));
 for(const page of ["overview","transactions","review","rules","analyst","reports"]){
  location.hash="#"+page;handlers["window:hashchange"]();
  assert(fakeEl("#main").innerHTML.includes("<h1>"));
  assert(fakeEl("#main").innerHTML.length>1000);
  assert(nav.find(x=>x.dataset.page===page).classList.contains("active"));
  assert(fakeEl("#main").innerHTML.includes("section-content pop-in"));
  assert(!elements.has("#sectionPopup"),"No floating navigation pop-up");
  console.log("Page rendered:",page);
 }
 location.hash="#rules";handlers["window:hashchange"]();
 response=JSON.parse(JSON.stringify(initial));
 response.rules.amount_threshold=90000;response.alerts.pop();response.summary.flagged--;
 await vm.runInContext("applyRules({amount_threshold:90000})",ctx);
 assert(fakeEl("#main").innerHTML.includes("Latest monitoring results"));
 assert(fakeEl("#main").innerHTML.includes("1 no longer flagged"));
 assert(fakeEl("#main").innerHTML.includes("90000"));
 const bars=vm.runInContext('(()=>{const old=state; state={customer_counts:[{customer_id:"X"}],transactions:["High","Medium","None","None"].map(priority=>({customer_id:"X",priority}))};const html=customerRates();state=old;return html})()',ctx);
 assert(bars.includes("50.0%")&&bars.includes("width:25%"));
 response=initial;
 location.hash="#transactions";handlers["window:hashchange"]();
 vm.runInContext('filter="TX-10001";pageNumber=0;renderTable()',ctx);
 assert(fakeEl("#dataTable").innerHTML.includes("TX-10001"));
 assert(fakeEl("#dataTable").innerHTML.includes("1–1 of 1"));
 vm.runInContext('showDetail(state.alerts[0].transaction_id)',ctx);
 assert(fakeEl("#detailDialog").open);
 assert(fakeEl("#dialogBody").innerHTML.includes("Mark reviewed"));
 const id=initial.alerts[0].transaction_id;
 for(const status of ["Reviewed","Pending"]){
   response=JSON.parse(JSON.stringify(initial));
   for(const rows of [response.transactions,response.alerts])rows.find(r=>r.transaction_id===id).review_status=status;
   if(status==="Reviewed")response.summary.pending--;
   const control={dataset:{reviewId:id,reviewStatus:status}};
   await handlers["document:click"]({target:{closest:sel=>sel==="[data-tx]"?fakeEl("#dialogBody"):sel==="[data-review-id]"?control:null}});
   assert.equal(lastRequest.url,"/api/review");
   assert.deepEqual(JSON.parse(lastRequest.opts.body),{transaction_id:id,status});
   assert(fakeEl("#dialogBody").innerHTML.includes(status==="Reviewed"?"Reopen review":"Mark reviewed"));
   assert.equal(fakeEl("#navCount").textContent,response.summary.pending);
 }
 vm.runInContext('$("#detailDialog").close()',ctx);
 location.hash="#review";handlers["window:hashchange"]();
 response=JSON.parse(JSON.stringify(initial));response.summary.pending--;
 await vm.runInContext('mutate(()=>jsonPost("/api/review",{}),"Review status updated.")',ctx);
 assert.equal(fakeEl("#navCount").textContent,initial.summary.pending-1);
 assert(fakeEl("#toast").textContent.includes("updated"));
 location.hash="#analyst";handlers["window:hashchange"]();
 response={answer:"Evidence-backed summary.",mode:"Local agent",steps:[{tool:"Rule Monitor",detail:"Checked actual alerts."}]};
 await vm.runInContext('askQuestion("Summarize overall risk")',ctx);
 assert(fakeEl("#chatBody").innerHTML.includes("Evidence-backed summary"));
 assert(fakeEl("#agentSteps").innerHTML.includes("Rule Monitor"));
 response={answer:"Local CSV summary.",mode:"Local agent · AI service unavailable",steps:[],diagnostic:{status:"error",code:"HTTP 429 · Quota",message:"Check API credits."}};
 await vm.runInContext('askQuestion("CSV details")',ctx);
 assert(!fakeEl("#chatBody").innerHTML.includes("HTTP 429"));
 assert(fakeEl("#chatBody").innerHTML.includes("Local analysis"));
 // Voice dictation, button state, manual submission, and permissions with mocked SpeechRecognition.
 assert(fakeEl("#main").innerHTML.includes('class="two-col analyst-layout"'));
 assert(fakeEl("#main").innerHTML.includes('id="voiceBtn"'));
 const beforeVoice=fetchCalls;
 fakeEl("#question").value="Please";
 vm.runInContext('toggleVoice()',ctx);
 assert(lastRecognition.running);
 assert.equal(lastRecognition.lang,"en-IN");
 assert(fakeEl("#voiceBtn").classList.contains("listening"));
 lastRecognition.emit("summarize","overall risk");
 assert.equal(fakeEl("#question").value,"Please summarize overall risk");
 assert.equal(fetchCalls,beforeVoice,"Speech must never automatically submit");
 vm.runInContext('toggleVoice()',ctx);
 assert(!lastRecognition.running);
 assert(!fakeEl("#voiceBtn").classList.contains("listening"));
 assert(fakeEl("#voiceStatus").textContent.includes("Voice input ready"));
 let prevented=false;
 handlers["document:keydown"]({target:{id:"question"},key:"Enter",shiftKey:true,isComposing:false,preventDefault(){prevented=true}});
 assert(!prevented);
 assert.equal(fetchCalls,beforeVoice);
 handlers["document:keydown"]({target:{id:"question"},key:"Enter",shiftKey:false,isComposing:false,preventDefault(){prevented=true}});
 await new Promise(setImmediate);
 assert(prevented);
 assert.equal(fetchCalls,beforeVoice+1);
 assert.equal(JSON.parse(lastRequest.opts.body).question,"Please summarize overall risk");
 assert.equal(fakeEl("#question").value,"");
 // Permission issue and an unsupported browser leave typing available.
 vm.runInContext('toggleVoice()',ctx);
 lastRecognition.onerror({error:"not-allowed"});
 assert(fakeEl("#voiceStatus").textContent.includes("permission was denied"));
 assert(!fakeEl("#voiceBtn").classList.contains("listening"));
 vm.runInContext('window.SpeechRecognition=undefined;toggleVoice()',ctx);
 assert(fakeEl("#voiceStatus").textContent.includes("unavailable in this browser"));
 // Active dictation is canceled on navigation; late recognition events must not alter input.
 vm.runInContext('window.SpeechRecognition=undefined',ctx);
 ctx.window.SpeechRecognition=MockRecognition;
 fakeEl("#question").value="Draft";
 vm.runInContext('toggleVoice()',ctx);lastRecognition.emit("voice note");
 const recorded=lastRecognition;
 location.hash="#overview";handlers["window:hashchange"]();
 assert(!recorded.running);
 recorded.emit("late callback");
 assert.equal(vm.runInContext('chatDraft',ctx),"Draft voice note");
 if(process.argv[3]){
   response=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));
   await vm.runInContext('api("/api/import").then(data=>setState(data))',ctx);
   assert.equal(vm.runInContext("state.transactions.length",ctx),60000);
   assert.equal(vm.runInContext("state.alerts.length",ctx),892);
   location.hash="#transactions";handlers["window:hashchange"]();
   assert(fakeEl("#dataTable").innerHTML.includes("PAYMENTS-"));
   console.log("Payments import UI passed");
 }
 console.log("Voice input, editable transcription, manual send, Shift+Enter, permission and browser fallback checks passed.");
 console.log("Direct bootstrap, in-section card transitions, search, details, review and analyst UI regression checks passed.");
})().catch(e=>{console.error(e);process.exit(1)});
