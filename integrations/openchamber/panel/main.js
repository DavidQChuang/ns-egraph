(()=>{var u="openchamber.sdk";var be="data-oc-scrolling",Ye=`
:root {
  /* Quiet at rest like the app's own thumbs; hover gives a clear grab target. */
  --oc-scrollbar-thumb: color-mix(in srgb, var(--oc-muted, currentColor) 18%, transparent);
  --oc-scrollbar-thumb-hover: color-mix(in srgb, var(--oc-muted, currentColor) 36%, transparent);
  scrollbar-gutter: stable;
}
* {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
:hover, [${be}] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [${be}] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [${be}]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [${be}] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;function qt(e){let r=e.documentElement;if(r.hasAttribute("data-oc-scrollbar-activity"))return;r.setAttribute("data-oc-scrollbar-activity","");let s=new WeakMap;e.addEventListener("scroll",p=>{let d=p.target===e?r:p.target;if(!(d instanceof Element))return;d.hasAttribute("data-oc-scrolling")||d.setAttribute("data-oc-scrolling","");let S=s.get(d);S!==void 0&&clearTimeout(S),s.set(d,setTimeout(()=>{s.delete(d),d.removeAttribute("data-oc-scrolling")},1e3))},{capture:!0,passive:!0})}var or=`(${qt.toString()})(document);`;var Jt=e=>{let r=[],s=0,p=0;return{push:d=>{for(r.push(d),p+=d.length;p-s>e&&r.length>1;){let S=r.shift();p-=S?.length??0,s=0}},pull:d=>{let S=0;for(;S<d.length&&r.length>0;){let R=r[0],O=Math.min(d.length-S,R.length-s);d.set(R.subarray(s,s+O),S),S+=O,s+=O,s>=R.length&&(r.shift(),p-=R.length,s=0)}d.fill(0,S)},clear:()=>{r.length=0,s=0,p=0},get size(){return p-s}}};var eo=/^[a-z][a-z0-9-]{0,39}$/;var Yt=e=>Object(e)===e&&!Array.isArray(e),Qe=(e,r)=>Object.keys(e).every(s=>r.includes(s)),Qt=e=>String(e)===e&&e.length>=1&&e.length<=60,Zt=e=>String(e)===e&&e.length>=1&&e.length<=80,to=e=>{if(!Array.isArray(e)||e.length>4)return!1;let r=new Set;for(let s of e){if(!Yt(s)||!eo.test(s.id)||!Qt(s.label)||s.disabled!==void 0&&s.disabled!==!0&&s.disabled!==!1||r.has(s.id))return!1;if(r.add(s.id),s.kind==="button"){if(!Qe(s,["kind","id","label","disabled"]))return!1;continue}if(s.kind!=="select"||!Qe(s,["kind","id","label","value","options","disabled"])||!Zt(s.value)||!Array.isArray(s.options)||s.options.length<1||s.options.length>16)return!1;let p=new Set;for(let d of s.options){if(!Yt(d)||!Qe(d,["value","label"])||!Zt(d.value)||!Qt(d.label)||p.has(d.value))return!1;p.add(d.value)}if(!p.has(s.value))return!1}return!0};var nr=1024*1024;var oo=["{id}","{segment}","{segments+}"];var Br=new Set(oo);var ro=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var Wr=new Set(ro);var Ze=e=>"bytes"in e?e.bytes.byteLength:e.content.length,no=(e,r)=>{if(e.path!==r.path||e.readOnly!==r.readOnly)return!1;if(e.encoding==="text"||r.encoding==="text")return e.encoding==="text"&&r.encoding==="text"&&e.content===r.content;if(e.bytes.byteLength!==r.bytes.byteLength)return!1;for(let s=0;s<e.bytes.byteLength;s+=1)if(e.bytes[s]!==r.bytes[s])return!1;return!0};var so=/^[A-Za-z0-9_-]{1,80}$/;var io=["left","right","top","bottom"];var ao=(e,r=0,s={remaining:16e3})=>{if(--s.remaining<0||r>=32)return!1;if(e===null)return!0;let p=Array.isArray(e)?e:Object(e)===e?Object.values(e):[];for(let d of p)if(!ao(d,r+1,s))return!1;return!0},et=e=>{if(e===null||e===!0||e===!1)return!0;if(Array.isArray(e))return Object.keys(e).every(r=>/^(0|[1-9]\d*)$/.test(r)&&Number(r)<e.length)&&e.every(et);if(Object(e)===e){let r=Object.getPrototypeOf(e);return(r===null||r===Object.prototype)&&Object.values(e).every(et)}return String(e)===e||Number.isFinite(e)},tt=e=>{try{return String(e.id)!==e.id||!so.test(e.id)||!Number.isFinite(e.anchor.x)||Math.abs(e.anchor.x)>1e5||!Number.isFinite(e.anchor.y)||Math.abs(e.anchor.y)>1e5||!Number.isFinite(e.anchor.width)||!Number.isFinite(e.anchor.height)||e.anchor.width<=0||e.anchor.height<=0||e.anchor.width>1e5||e.anchor.height>1e5||!Number.isInteger(e.width)||e.width<160||e.width>640||!Number.isInteger(e.height)||e.height<48||e.height>480||e.side!==void 0&&!io.includes(e.side)||e.focus!==void 0&&e.focus!==!0&&e.focus!==!1||!ao(e.data)||!et(e.data)?!1:JSON.stringify(e.data).length<=16e3}catch{return!1}};var co=/^[0-9a-f]{7,64}$/i,lo=e=>co.test(e),ot=255,po=(e,r,s)=>({openCommit:p=>lo(p)?e({channel:u,v:1,type:"open-commit",id:r(),payload:{sha:p}}):s("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:p})=>{let d=p.trim();return!d||d.length>ot?s(`Base must contain 1 to ${ot} characters.`):e({channel:u,v:1,type:"open-walkthrough",id:r(),payload:{base:d}})}});var nt=2e3;var Eo=["file","directory","other","missing"],st=e=>!!(e&&"sessionId"in e),it=e=>!!(e&&"sent"in e&&!("sessionId"in e));var ke=500,Ue=32e3,uo=16e3,To=128,So=200,fo=2e3,Ao=16e3,Oo=80,Ro=200,ho=16e3;var mo=2e3;var at=2e4,Ce=1024,Me=2e6;var ye=64e3,Ne=8e3,ct=4e3;var dt=96e4,sr=60*6e4;var Io=999,xo=1e4,Re=500,go=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","UNSUPPORTED"],bo=["stopped","starting","ready","failed"],ir=new Set(go),ko=e=>ir.has(e),Uo=e=>e&&ko(e)?e:"HOST_REJECTED",de=e=>e===void 0?!1:e===null||e===!0||e===!1||String(e)===e?!0:Number(e)===e?Number.isFinite(e):Array.isArray(e)?e.every(de):Object(e)===e?Object.values(e).every(de):!1,Co=e=>de(e)&&JSON.stringify(e).length<=ho,_o=e=>e?.trim().slice(0,Ro)??"",le=e=>{let r=e.id.trim().slice(0,To),s=e.title.trim().slice(0,So),p=e.url.trim().slice(0,fo),d=e.text?.trim().slice(0,Ao),S=e.author?.trim().slice(0,Oo),R=e.kind==="pull"?"pull":"issue",O={providerId:e.providerId.trim(),id:r,title:s||r,url:p,kind:R};if(d&&(O.text=d),S&&(O.author=S),R==="pull"){let C=_o(e.branches?.head),x=_o(e.branches?.base);C&&x&&(O.branches={head:C,base:x})}return Co(e.data)&&(O.data=e.data),O},lt=e=>{let r=le(e);return e.projectId&&(r.projectId=e.projectId),e.navigation&&(r.navigation=e.navigation),e.worktree&&(r.worktree=e.worktree),r},pt=e=>{let r={text:e.text.trim().slice(0,uo)};return e.send&&(r.send=!0),r},_t=e=>e===null||!Number.isFinite(e)?null:Math.min(Io,Math.max(0,Math.round(e))),Et=e=>Number.isFinite(e)?Math.min(xo,Math.max(0,Math.ceil(e))):0;var pe=e=>e.length>0&&e.length<=Ce&&!e.includes("\0")&&!e.includes("\\");var ve=e=>!e.startsWith("/")||e.includes("\0")||e.includes("\\")||e.includes("://")||e.length>mo?!1:!e.split("/").some(s=>s==="."||s===".."),ar=new Set(bo),ut=e=>!!(e&&"status"in e&&ar.has(String(e.status))&&!("body"in e)),Le=e=>!!(e&&"status"in e&&"body"in e&&Number.isInteger(e.status)),Tt=e=>!!(e&&"content"in e&&String(e.content)===e.content),St=e=>!!(e&&"written"in e&&e.written===!0),ft=e=>!!(e&&"entries"in e&&Array.isArray(e.entries)),cr=new Set(Eo),At=e=>!!(e&&"kind"in e&&"size"in e&&cr.has(String(e.kind))&&Number.isFinite(e.size)),Ot=e=>!!(e&&"text"in e&&String(e.text)===e.text&&!("status"in e)),dr=new Set(["workspace","shells","ready","directory","session","connection","settings","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),lr=e=>Object(e)===e?e:null,rt=e=>String(e)===e&&e.length>0,pr=e=>{if(!rt(e.id))return null;if(e.ok===!0){let r={channel:u,v:1,type:"result",id:e.id,ok:!0};return Object(e.payload)===e.payload&&(r.payload=e.payload),r}return e.ok===!1&&rt(e.error)?{channel:u,v:1,type:"result",id:e.id,ok:!1,error:e.error,code:Uo(rt(e.code)?e.code:void 0)}:null},Rt=e=>{let r=lr(e);return!r||r.channel!==u||r.v!==1?null:r.type==="result"?pr(r):!dr.has(String(r.type))||Object(r.payload)!==r.payload?null:r};var Mo=e=>"key"in e&&"metaKey"in e&&"ctrlKey"in e,_r=e=>(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="s",c=class extends Error{code;constructor(r,s){super(s),this.name="HostRequestError",this.code=r}},yo=()=>Promise.reject(new c("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),Pe=()=>Promise.reject(new c("BAD_PATH",`File path must be 1 to ${Ce} characters without NUL or backslash.`)),we=e=>{if(e!==void 0){if(Object(e)!==e||Array.isArray(e)||e.scope!==void 0&&e.scope!=="instance"&&e.scope!=="device")throw new c("HOST_REJECTED",'Storage scope must be "instance" or "device".');return e.scope==="device"?"device":void 0}},E=e=>(e.value+=1,`oc-${e.value}`),gt=(e={})=>{let r=e.target??("window"in globalThis?window:null);if(!r)throw new c("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let s=e.acceptSource??(t=>t===r.parent),p=e.requestTimeoutMs??at,d=new Set,S=new Set,R=new Set,O=new Set,C=new Set,x=new Set,y=new Set,V=new Set,j=new Set,oe=new Set,re=new Set,z=new Set,Y=[],Q=null,Z=null,ne=new Set,me=new Set,Se=null,fe=null,We=!1,se=new Map,ie=new Map,ae=new Map,X=!1,_={value:0},l=null,F=null,Ae=!1,Oe=!1,Gt=null,G=null,Dt=t=>t?{sessionId:t.id,phase:t.busy?"started":"completed"}:null,v=t=>{r.parent.postMessage(t,"*")},Ht=()=>{X||r.parent===r||z.size===0||l?.features?.lateGenerateResults!==!0||v({channel:u,v:1,type:"generate-late-listen"})},h=(t,o)=>{for(let a of t)try{a(o)}catch(i){console.error(i)}},Xt=t=>{if(!(t instanceof MessageEvent)||!s(t.source))return;let o=Rt(t.data);if(!o)return;if(o.type==="workspace"){let i=ie.get(o.payload.subscriptionId);i&&h([i],o.payload.snapshot);return}if(o.type==="shells"){let i=ae.get(o.payload.subscriptionId);i&&h([i],o.payload.snapshot);return}if(o.type==="microphone-audio"){G?.queue.push(o.payload.samples);return}if(o.type==="microphone-ended"){let i=G;if(!i)return;G=null,i.release(),h(i.endedListeners,o.payload.reason);return}if(o.type==="ready"){l=o.payload,F=Dt(o.payload.session),h(d,o.payload),h(S,o.payload.directory),h(R,o.payload.session),F&&h(O,F),h(C,o.payload.connection),h(x,o.payload.settings),h(y,o.payload.item),o.payload.block&&h(V,o.payload.block),Ht();return}if(o.type==="service-event"){h(j,o.payload);return}if(o.type==="generate-late"){z.size===0?Y.push(o.payload):h(z,o.payload);return}if(o.type==="directory"){l&&(l={...l,directory:o.payload.directory}),h(S,o.payload.directory);return}if(o.type==="session"){l&&(l={...l,session:o.payload.session}),o.payload.session?F?.sessionId!==o.payload.session.id&&(F=Dt(o.payload.session)):F=null,h(R,o.payload.session);return}if(o.type==="session-lifecycle"){F=o.payload,h(O,o.payload);return}if(o.type==="connection"){l&&(l={...l,connection:o.payload.connection}),h(C,o.payload.connection);return}if(o.type==="settings"){l&&(l={...l,settings:o.payload.settings}),h(x,o.payload.settings);return}if(o.type==="item"){l&&(l={...l,item:o.payload.item}),h(y,o.payload.item);return}if(o.type==="status-control-event"){h(oe,o.payload);return}if(o.type==="popover-closed"){h(re,o.payload);return}if(o.type==="action"){let i=A=>{X||v({channel:u,v:1,type:"action-result",id:o.id,payload:A})},f=Z;if(!f){i({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>f(o.payload)).then(()=>i({ok:!0}),A=>{let m=(A instanceof Error?A.message:String(A)).trim();i({ok:!1,error:(m||"Action failed.").slice(0,Re)})});return}if(o.type==="file-open"){let i=o.payload;if(fe&&no(fe,i))return;fe=i,h(ne,o.payload);return}if(o.type==="file-saved"){h(me,o.payload.version);return}if(o.type==="file-snapshot"){let i=m=>{X||v({channel:u,v:1,type:"file-snapshot-result",id:o.id,payload:m})},f=m=>i({error:(m.trim()||"Could not read the edited file.").slice(0,Re)}),A=Se;if(!A){f("This extension does not edit files.");return}Promise.resolve().then(()=>A(o.payload.purpose)).then(m=>{if(Ze(m)>2e7){f(`The file is over ${2e7} ${"bytes"in m?"bytes":"characters"}.`);return}if(m.version.length>256){f(`The snapshot version is over ${256} characters.`);return}i({snapshot:"bytes"in m?{bytes:m.bytes,version:m.version}:{content:m.content,version:m.version}})},m=>f(m instanceof Error?m.message:String(m)));return}if(o.type==="resolve"){let i=A=>{v({channel:u,v:1,type:"resolve-result",id:o.id,payload:A})},f=Q;if(!f){i({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>f(o.payload)).then(A=>i({item:A?le(A):null}),A=>{let m=(A instanceof Error?A.message:String(A)).trim();i({error:(m||"Command failed.").slice(0,Re)})});return}let a=se.get(o.id);if(a){if(clearTimeout(a.timer),se.delete(o.id),o.ok){a.resolve(o.payload);return}a.reject(new c(o.code,o.error))}};r.addEventListener("message",Xt),v({channel:u,v:1,type:"hello"});let M=(t,o=p)=>X||r.parent===r?Promise.reject(new c("HOST_UNAVAILABLE","No host frame. This page is not in an iframe.")):new Promise((a,i)=>{let f=setTimeout(()=>{se.delete(t.id),i(new c("HOST_TIMEOUT","Host did not answer in time."))},o);se.set(t.id,{resolve:a,reject:i,timer:f}),v(t)}),U=t=>M(t).then(()=>{}),g={channel:u,v:1},je=t=>{!X&&r.parent!==r&&v(t)},$t=()=>je({...g,type:"file-save"}),ze=()=>{!X&&r.parent!==r&&v({...g,type:"microphone-close",id:E(_)})},er=async()=>{if(G)throw new c("HOST_REJECTED","The microphone is already open in this frame.");if(l?.features?.microphone!==!0)throw new c("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let t=globalThis.AudioContext;if(typeof t!="function")throw new c("UNSUPPORTED","This frame has no Web Audio.");let o=new t;if(o.sampleRate<8e3||o.sampleRate>192e3)throw o.close().catch(()=>{}),new c("UNSUPPORTED",`Audio at ${o.sampleRate} Hz is not supported.`);let a=o.state==="suspended"?o.resume().catch(()=>{}):void 0,i=Jt(Math.round(o.sampleRate/4)),f=o.createScriptProcessor(1024,1,1);f.onaudioprocess=H=>i.pull(H.outputBuffer.getChannelData(0));let A=o.createMediaStreamDestination();f.connect(A);let m=new Set,ce={queue:i,endedListeners:m,release:()=>{f.onaudioprocess=null,f.disconnect(),i.clear();for(let H of A.stream.getTracks())H.stop();o.close().catch(()=>{})}};G=ce;try{let H=await M({...g,type:"microphone-open",id:E(_),payload:{sampleRate:o.sampleRate}},12e4);if(!H||!("opened"in H)||H.opened!==!0)throw new c("HOST_REJECTED","Host did not open the microphone.");if(await a,G!==ce)throw new c("DISCONNECTED","The microphone closed while it was opening.")}catch(H){throw G===ce&&(G=null),ce.release(),ze(),H}return{stream:A.stream,close:()=>{G===ce&&(G=null,ce.release(),ze())},onEnded:H=>(m.add(H),()=>{m.delete(H)})}},Vt=t=>{!Mo(t)||!_r(t)||(t.preventDefault(),$t())},Ft=t=>{!Mo(t)||t.key!=="Escape"||l?.surface!=="popover"||!l.popover||(t.preventDefault(),jt(l.popover.id,"escape").catch(()=>{}))},Ie=()=>{let t=l?.surface==="popover"?l.popover:void 0;if(!t)return;let o=Ae||Oe;Gt!==o&&(Gt=o,zt(t.id,o).catch(()=>{}))},xe=()=>{l?.surface!=="popover"||Ae||(Ae=!0,Ie())},Bt=t=>{l?.surface!=="popover"||t.relatedTarget!==null||!Ae||(Ae=!1,Ie())},Kt=()=>{l?.surface!=="popover"||Oe||(Oe=!0,Ie())},Wt=()=>{l?.surface!=="popover"||!Oe||(Oe=!1,Ie())},$=(t,o=1024)=>{if(!t.trim()||t.length>o)throw new c("HOST_REJECTED",`Identity must contain 1 to ${o} characters.`)},qe=async t=>{t.kind!=="projects"&&$(t.projectId);let o=await M({...g,type:"workspace-read",id:E(_),payload:t});if(!o||!("kind"in o)||!("state"in o)||o.kind!==t.kind)throw new c("HOST_REJECTED","Host did not return workspace data.");return o},Je=async(t,o)=>{t.kind!=="projects"&&$(t.projectId);let a=E(_);ie.set(a,o);try{await U({...g,type:"workspace-subscribe",id:E(_),payload:{subscriptionId:a,query:t}})}catch(i){throw ie.delete(a),X||v({...g,type:"workspace-unsubscribe",id:E(_),payload:{subscriptionId:a}}),i}return()=>{!ie.delete(a)||X||v({...g,type:"workspace-unsubscribe",id:E(_),payload:{subscriptionId:a}})}},tr=async(t,o)=>{t.kind==="session"&&$(t.sessionId),t.kind==="project"&&$(t.projectId);let a=E(_);ae.set(a,o);try{await U({...g,type:"shells-subscribe",id:E(_),payload:{subscriptionId:a,scope:t}})}catch(i){throw ae.delete(a),X||v({...g,type:"shells-unsubscribe",id:E(_),payload:{subscriptionId:a}}),i}return()=>{!ae.delete(a)||X||v({...g,type:"shells-unsubscribe",id:E(_),payload:{subscriptionId:a}})}},ge=async t=>{if("key"in t&&(t.key.length===0||t.key.length>128))throw new c("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(t.op==="set"&&!de(t.value))throw new c("HOST_REJECTED","Storage values must be JSON.");if(t.op==="set"&&new TextEncoder().encode(JSON.stringify(t.value)).length>65536)throw new c("HOST_REJECTED","Storage value exceeds 64 KiB.");if(t.scope==="device"&&l?.features?.deviceStorage!==!0)throw new c("UNSUPPORTED","This host does not support device storage.");let o=await M({...g,type:"storage",id:E(_),payload:t});if(!o||!("storage"in o)||o.op!==t.op)throw new c("HOST_REJECTED","Host did not return storage data.");return o},jt=(t,o)=>l?.features?.popovers!==!0&&!(l?.surface==="popover"&&l.popover?.id===t)?Promise.reject(new c("UNSUPPORTED","This host does not support popovers.")):U({...g,type:"popover-close",id:E(_),payload:o?{id:t,reason:o}:{id:t}}),zt=(t,o)=>l?.features?.popovers!==!0&&!(l?.surface==="popover"&&l.popover?.id===t)?Promise.reject(new c("UNSUPPORTED","This host does not support popovers.")):U({...g,type:"popover-anchor",id:E(_),payload:{id:t,active:o}});return r.addEventListener("keydown",Ft,!0),r.addEventListener("pointerover",xe),r.addEventListener("pointermove",xe),r.addEventListener("pointerout",Bt),r.addEventListener("focus",Kt),r.addEventListener("blur",Wt),{onAction:t=>(Z=t,()=>{Z===t&&(Z=null)}),listProjects:async()=>{let t=await qe({kind:"projects"});if(t.kind!=="projects")throw new c("HOST_REJECTED","Expected projects.");return t},listWorktrees:async t=>{let o=await qe({kind:"worktrees",projectId:t});if(o.kind!=="worktrees")throw new c("HOST_REJECTED","Expected worktrees.");return o},listSessions:async t=>{let o=await qe({kind:"sessions",projectId:t});if(o.kind!=="sessions")throw new c("HOST_REJECTED","Expected sessions.");return o},onProjects:t=>Je({kind:"projects"},o=>{o.kind==="projects"&&t(o)}),onWorktrees:(t,o)=>Je({kind:"worktrees",projectId:t},a=>{a.kind==="worktrees"&&o(a)}),onSessions:(t,o)=>Je({kind:"sessions",projectId:t},a=>{a.kind==="sessions"&&o(a)}),onRunningShells:(t,o)=>tr(t,o),readShellOutput:async(t,o)=>{$(t,128);let a=o?.cursor;if(a!==void 0&&(!Number.isInteger(a)||a<0))throw new c("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let i=o?.tailBytes;if(i!==void 0&&(!Number.isInteger(i)||i<1||i>65536))throw new c("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${65536}.`);let A=await M({...g,type:"shell-output",id:E(_),payload:{shellId:t,cursor:a,tailBytes:i}});if(!A||typeof A.output!="string"||!Number.isFinite(A.cursor))throw new c("HOST_REJECTED","Host did not return shell output.");return A},stopShell:async t=>{if($(t,128),(await M({...g,type:"shell-stop",id:E(_),payload:{shellId:t}}))?.stopped!==!0)throw new c("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async t=>{$(t),await U({...g,type:"open-session",id:E(_),payload:{sessionId:t}})},storage:{get:async(t,o)=>{let a=we(o),i={op:"get",key:t};a&&(i.scope=a);let f=await ge(i);return f.op==="get"&&f.found?f.value:void 0},set:async(t,o,a)=>{let i=we(a),f={op:"set",key:t,value:o};i&&(f.scope=i),await ge(f)},delete:async(t,o)=>{let a=we(o),i={op:"delete",key:t};a&&(i.scope=a),await ge(i)},keys:async t=>{let o=we(t),a={op:"keys"};o&&(a.scope=o);let i=await ge(a);if(i.op!=="keys")throw new c("HOST_REJECTED","Expected storage keys.");return i.keys}},onReady:t=>(d.add(t),l&&t(l),()=>{d.delete(t)}),onDirectory:t=>(S.add(t),l&&t(l.directory),()=>{S.delete(t)}),onSession:t=>(R.add(t),l&&t(l.session),()=>{R.delete(t)}),onSessionLifecycle:t=>(O.add(t),F&&t(F),()=>{O.delete(t)}),onConnection:t=>(C.add(t),l&&t(l.connection),()=>{C.delete(t)}),onSettings:t=>(x.add(t),l&&t(l.settings),()=>{x.delete(t)}),onItem:t=>(y.add(t),l&&t(l.item),()=>{y.delete(t)}),onBlock:t=>(V.add(t),l?.block&&t(l.block),()=>{V.delete(t)}),onServiceEvent:t=>(j.add(t),()=>{j.delete(t)}),onStatusControl:t=>(oe.add(t),()=>{oe.delete(t)}),onPopoverClosed:t=>(re.add(t),()=>{re.delete(t)}),setStatusControls:t=>l?.features?.statusControls!==!0?Promise.reject(new c("UNSUPPORTED","This host does not support status controls.")):to(t)?U({...g,type:"status-controls",id:E(_),payload:{controls:t}}):Promise.reject(new c("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options.")),openPopover:t=>l?.features?.popovers!==!0?Promise.reject(new c("UNSUPPORTED","This host does not support popovers.")):tt(t)?U({...g,type:"popover-open",id:E(_),payload:t}):Promise.reject(new c("HOST_REJECTED","Popover requests need bounded geometry and JSON data.")),closePopover:jt,setPopoverAnchorActive:zt,onResolve:t=>(Q=t,()=>{Q===t&&(Q=null)}),toast:t=>{let o=t.message.trim();return!o||o.length>ke?Promise.reject(new c("HOST_REJECTED",`Toast message must contain 1 to ${ke} characters.`)):t.copy&&t.copy!==!0&&(!t.copy.text.length||t.copy.text.length>Ue)?Promise.reject(new c("HOST_REJECTED",`Toast copy text must contain 1 to ${Ue} characters.`)):U({channel:u,v:1,type:"toast",id:E(_),payload:{...t,message:o}})},openUrl:t=>U({channel:u,v:1,type:"open-url",id:E(_),payload:{url:t}}),...po(U,()=>E(_),t=>Promise.reject(new c("HOST_REJECTED",t))),answerBlock:t=>U({channel:u,v:1,type:"block-answer",id:E(_),payload:{text:t.trim().slice(0,nt)}}),openSurface:t=>U({channel:u,v:1,type:"open-surface",id:E(_),payload:{surfaceId:t}}),writeClipboard:t=>U({channel:u,v:1,type:"clipboard-write",id:E(_),payload:{text:t}}),compose:t=>U({channel:u,v:1,type:"compose",id:E(_),payload:t}),attach:t=>U({channel:u,v:1,type:"attach",id:E(_),payload:le(t)}),startSession:async t=>{t.projectId!==void 0&&$(t.projectId);let o=t.worktree;o&&o!==!0&&(o.kind==="existing"?$(o.directory):(o.name!==void 0&&$(o.name,200),o.baseBranch!==void 0&&$(o.baseBranch,200)));let a=await M({channel:u,v:1,type:"start-session",id:E(_),payload:lt(t)},e.requestTimeoutMs??18e4);if(!st(a))throw new c("HOST_REJECTED","Host did not return a session.");return a},prompt:t=>M({channel:u,v:1,type:"prompt",id:E(_),payload:pt(t)}).then(o=>{if(!it(o))throw new c("HOST_REJECTED","Host did not return a prompt result.");return o}),sessionLink:t=>U({channel:u,v:1,type:"session-link",id:E(_),payload:le(t)}),close:()=>U({channel:u,v:1,type:"close",id:E(_)}),oauthStart:()=>U({channel:u,v:1,type:"oauth-start",id:E(_)}),oauthDisconnect:()=>U({channel:u,v:1,type:"oauth-disconnect",id:E(_)}),request:t=>(ve(t.path)?M({channel:u,v:1,type:"request",id:E(_),payload:t}):yo()).then(o=>{if(!Le(o))throw new c("HOST_REJECTED","Host request result was empty.");return o}),serviceRequest:t=>(ve(t.path)?M({channel:u,v:1,type:"service-request",id:E(_),payload:t}):yo()).then(o=>{if(!Le(o))throw new c("HOST_REJECTED","Host service request result was empty.");return o}),serviceStatus:()=>M({channel:u,v:1,type:"service-status",id:E(_)}).then(t=>{if(!ut(t))throw new c("HOST_REJECTED","Host did not return service status.");return t}),readFile:t=>(pe(t)?M({channel:u,v:1,type:"file-read",id:E(_),payload:{path:t}}):Pe()).then(o=>{if(!Tt(o))throw new c("HOST_REJECTED","Host did not return file content.");return o}),writeFile:(t,o)=>pe(t)?o.length>Me?Promise.reject(new c("FILE_TOO_LARGE",`Content is over ${Me} characters.`)):M({channel:u,v:1,type:"file-write",id:E(_),payload:{path:t,content:o}}).then(a=>{if(!St(a))throw new c("HOST_REJECTED","Host did not confirm the write.");return a}):Pe(),listDir:t=>(pe(t)?M({channel:u,v:1,type:"file-list",id:E(_),payload:{path:t}}):Pe()).then(o=>{if(!ft(o))throw new c("HOST_REJECTED","Host did not return directory entries.");return o}),stat:t=>(pe(t)?M({channel:u,v:1,type:"file-stat",id:E(_),payload:{path:t}}):Pe()).then(o=>{if(!At(o))throw new c("HOST_REJECTED","Host did not return file status.");return o}),generate:t=>{let o=t.prompt.trim(),a=t.system?.trim();if(o.length===0||o.length>ye)return Promise.reject(new c("HOST_REJECTED",`Prompt must be 1 to ${ye} characters.`));if(a!==void 0&&(a.length===0||a.length>Ne))return Promise.reject(new c("HOST_REJECTED",`System prompt must be 1 to ${Ne} characters.`));let i=t.maxOutputTokens===void 0?void 0:Math.min(ct,Math.max(1,Math.floor(t.maxOutputTokens)));if(i!==void 0&&!Number.isFinite(i))return Promise.reject(new c("HOST_REJECTED","maxOutputTokens must be a number."));let f={prompt:o};return a!==void 0&&(f.system=a),i!==void 0&&(f.maxOutputTokens=i),M({channel:u,v:1,type:"generate",id:E(_),payload:f},e.requestTimeoutMs??dt).then(A=>{if(!Ot(A))throw new c("HOST_REJECTED","Host did not return generated text.");return A})},onLateGenerateResult:t=>{z.add(t);for(let o of Y.splice(0))h([t],o);return Ht(),()=>{z.delete(t)}},openMicrophone:er,setBadge:t=>U({channel:u,v:1,type:"badge",id:E(_),payload:{count:_t(t)}}),setHeight:t=>U({channel:u,v:1,type:"resize",id:E(_),payload:{height:Et(t)}}),onFileOpen:t=>(ne.add(t),We||(We=!0,r.addEventListener("keydown",Vt,!0)),fe&&t(fe),()=>{ne.delete(t)}),onFileSnapshot:t=>(Se=t,()=>{Se===t&&(Se=null)}),onFileSaved:t=>(me.add(t),()=>{me.delete(t)}),reportFileChange:t=>je({...g,type:"file-change",payload:{dirty:t.dirty,edited:t.edited}}),requestFileSave:$t,reportFileUnsupported:()=>je({...g,type:"file-unsupported"}),dispose:()=>{for(let t of ie.keys())v({...g,type:"workspace-unsubscribe",id:E(_),payload:{subscriptionId:t}});ie.clear();for(let t of ae.keys())v({...g,type:"shells-unsubscribe",id:E(_),payload:{subscriptionId:t}});ae.clear(),G&&(ze(),G.release(),G=null),X=!0,Q=null,Z=null,Se=null,ne.clear(),me.clear(),We&&r.removeEventListener("keydown",Vt,!0),r.removeEventListener("message",Xt),r.removeEventListener("keydown",Ft,!0),r.removeEventListener("pointerover",xe),r.removeEventListener("pointermove",xe),r.removeEventListener("pointerout",Bt),r.removeEventListener("focus",Kt),r.removeEventListener("blur",Wt);for(let t of se.values())clearTimeout(t.timer),t.reject(new c("HOST_UNAVAILABLE","Host client was disposed."));se.clear(),d.clear(),S.clear(),R.clear(),O.clear(),C.clear(),x.clear(),y.clear(),V.clear(),j.clear(),oe.clear(),re.clear(),z.clear(),Y.length=0}}};var Go=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var En=new Set(Go);var Er=10*6e4;var ur=10*6e4;var Tr=10*6e4;var Sr=10*6e4;var Do=["none","agent","user"];var Tn=new Set(Do);var fr=[["--oc-bg","background"],["--oc-elevated","elevated"],["--oc-fg","foreground"],["--oc-muted","muted"],["--oc-subtle","subtle"],["--oc-border","border"],["--oc-hover","hover"],["--oc-selection","selection"],["--oc-focus","focus"],["--oc-primary","primary"],["--oc-muted-surface","mutedSurface"],["--oc-elevated-fg","elevatedForeground"],["--oc-active","active"],["--oc-selection-fg","selectionForeground"],["--oc-primary-fg","primaryForeground"],["--oc-primary-text","primaryText"],["--oc-success-text","successText"],["--oc-warning-text","warningText"],["--oc-error-text","errorText"],["--oc-info-text","infoText"],["--oc-success","success"],["--oc-warning","warning"],["--oc-error","error"],["--oc-info","info"],["--oc-font","font"],["--oc-mono","mono"],["--oc-radius","radius"],["--surface-background","background"],["--surface-elevated","elevated"],["--surface-foreground","foreground"],["--surface-muted-foreground","muted"],["--surface-subtle","subtle"],["--interactive-border","border"],["--interactive-hover","hover"],["--interactive-selection","selection"],["--interactive-focus-ring","focus"],["--primary","primary"],["--surface-muted","mutedSurface"],["--surface-elevated-foreground","elevatedForeground"],["--interactive-active","active"],["--interactive-selection-foreground","selectionForeground"],["--primary-foreground","primaryForeground"],["--primary-text","primaryText"],["--success-text","successText"],["--warning-text","warningText"],["--error-text","errorText"],["--info-text","infoText"],["--status-success","success"],["--status-warning","warning"],["--status-error","error"],["--status-info","info"],["--font-sans","font"],["--font-mono","mono"],["--radius","radius"]],Ar=[["--oc-syntax-keyword","--syntax-keyword","syntaxKeyword"],["--oc-syntax-string","--syntax-string","syntaxString"],["--oc-syntax-number","--syntax-number","syntaxNumber"],["--oc-syntax-function","--syntax-function","syntaxFunction"],["--oc-syntax-type","--syntax-type","syntaxType"],["--oc-syntax-comment","--syntax-comment","syntaxComment"],["--oc-syntax-variable","--syntax-variable","syntaxVariable"],["--oc-syntax-operator","--syntax-operator","syntaxOperator"]],Ho=(e,r)=>{r.style.colorScheme=e.mode;for(let[s,p]of fr)r.style.setProperty(s,e.tokens[p]);for(let[s,p,d]of Ar){let S=e.tokens[d]??"";r.style.setProperty(s,S),r.style.setProperty(p,S)}r.style.setProperty("font-family",e.tokens.font),r.style.setProperty("font-size",e.tokens.fontSize??"0.875rem"),r.style.setProperty("line-height","1.45"),r.style.setProperty("color",e.tokens.foreground)},bt=(e,r)=>{Ho(e.theme,r),r.dataset&&(r.dataset.ocSurface=e.surface,r.dataset.ocTheme=e.theme.mode)};var Or={"surface-background":"bg","surface-elevated":"elevated","surface-elevated-foreground":"elevated-fg","surface-foreground":"fg","surface-muted-foreground":"muted","surface-muted":"muted-surface","surface-subtle":"subtle","interactive-border":"border","interactive-hover":"hover","interactive-active":"active","interactive-selection":"selection","interactive-selection-foreground":"selection-fg","interactive-focus-ring":"focus",primary:"primary","primary-foreground":"primary-fg","primary-text":"primary-text","success-text":"success-text","warning-text":"warning-text","error-text":"error-text","info-text":"info-text","status-success":"success","status-warning":"warning","status-error":"error","status-info":"info","font-sans":"font","font-mono":"mono",radius:"radius"},I=(e,r)=>`var(--${e}, var(--oc-${Or[e]}, ${r}))`,K=I("surface-background","transparent"),De=I("surface-elevated","transparent"),_e=I("surface-elevated-foreground","inherit"),D=I("surface-foreground","inherit"),b=I("surface-muted-foreground","gray"),Rr=I("surface-muted","transparent"),ee=I("interactive-border","currentColor"),L=I("interactive-hover","transparent"),te=I("interactive-active","transparent"),kt=I("interactive-selection","transparent"),Ut=I("interactive-selection-foreground","inherit"),B=I("primary","currentColor"),Ct=I("primary-text","inherit"),Mt=I("error-text","inherit"),hr=I("font-sans","inherit"),yt=I("font-mono","monospace"),Fo=I("radius","9px"),Nt=`calc(${Fo} - 2px)`,Xo=`calc(${Fo} - 4px)`,k=(e,r,s="transparent")=>`color-mix(in srgb, ${e} ${r}%, ${s})`,$o=`background-image: linear-gradient(${L}, ${L});`,vt=(e,r="0.5px")=>`box-shadow: inset 0 0 0 ${r} ${e}, var(--oc-sdk-field-lift);`,Lt="border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);",Vo="box-shadow: var(--oc-sdk-lit);",Pt=`inset 0 0.5px 0 0 ${k(D,8)}, 0 1px 2px 0 rgb(0 0 0 / 0.4)`,mr=`
:root {
  --oc-sdk-edge: ${k(D,16)};
  --oc-sdk-field-bg: ${De};
  --oc-sdk-raised-bg: ${K};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 1.5px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 1.5px 0 rgb(0 0 0 / 0.1);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.14);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.7), 0 1px 2px -0.5px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.06);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${k(D,14)};
  --oc-sdk-field-bg: ${k(K,50,De)};
  --oc-sdk-raised-bg: ${De};
  --oc-sdk-field-lift: ${Pt};
  --oc-sdk-raised-lift: ${Pt};
  --oc-sdk-lit: ${Pt};
  --oc-sdk-float-edge: rgb(0 0 0 / 0.55);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.04), inset 0 0 0 0.5px rgb(255 255 255 / 0.08), 0 8px 16px 0 rgb(0 0 0 / 0.25), 0 4px 8px 0 rgb(0 0 0 / 0.25);
}`,Ge=e=>{let r=I(`status-${e}`,"currentColor");return`
.oc-sdk[data-tone="${e}"], .oc-sdk [data-tone="${e}"] { --oc-sdk-tone: ${r}; --oc-sdk-tone-text: ${I(`${e}-text`,"inherit")}; }`},n=e=>`calc(${e}rem / 14)`,Ir=`
.oc-sdk { box-sizing: border-box; font-size: 0.875rem; line-height: 1.45; }
.oc-sdk *, .oc-sdk *::before, .oc-sdk *::after { box-sizing: border-box; }
/* :where() keeps the reset at zero specificity so every primitive class below overrides it. */
:where(.oc-sdk) :where(button, input, textarea), :where(button.oc-sdk, input.oc-sdk, textarea.oc-sdk) { font: inherit; color: inherit; margin: 0; }
:where(.oc-sdk) :where(button), :where(button.oc-sdk) { cursor: pointer; background: none; border: 0; padding: 0; }
.oc-sdk button:disabled, button.oc-sdk:disabled, .oc-sdk[aria-disabled="true"], .oc-sdk [aria-disabled="true"] { opacity: .5; pointer-events: none; }

.oc-sdk-btn { display: inline-flex; align-items: center; justify-content: center; gap: ${n(8)}; height: ${n(32)}; padding: 0 ${n(12)}; border: 1px solid transparent; font-size: 0.875rem; font-weight: 500; line-height: 1; white-space: nowrap; }
.oc-sdk-btn[data-size="sm"] { gap: ${n(6)}; height: ${n(28)}; padding: 0 ${n(10)}; font-size: 0.8125rem; }
.oc-sdk-btn[data-size="xs"] { gap: ${n(4)}; height: ${n(24)}; padding: 0 ${n(8)}; font-size: 0.75rem; }
.oc-sdk-btn[data-loading="true"] { opacity: .5; pointer-events: none; }
.oc-sdk-btn > .oc-sdk-spinner-ring { width: ${n(14)}; height: ${n(14)}; }

.oc-sdk-field { display: flex; flex-direction: column; gap: ${n(4)}; min-width: 0; }
.oc-sdk-field-label { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-field-note { font-size: 0.75rem; }
.oc-sdk-input { display: block; width: 100%; min-width: 0; height: ${n(32)}; padding: 0 ${n(10)}; border: 0; font-size: 0.875rem; line-height: 1.45; appearance: none; }
textarea.oc-sdk-input { height: auto; padding: ${n(8)} ${n(10)}; resize: vertical; }

.oc-sdk-search { position: relative; min-width: 0; }
.oc-sdk-search .oc-sdk-input { padding-left: ${n(34)}; padding-right: ${n(34)}; }
.oc-sdk-search-icon { position: absolute; left: ${n(11)}; top: 50%; transform: translateY(-50%); pointer-events: none; }
.oc-sdk-search-clear { position: absolute; right: ${n(6)}; top: 50%; transform: translateY(-50%); display: none; align-items: center; justify-content: center; width: ${n(24)}; height: ${n(24)}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-clear { display: inline-flex; }

.oc-sdk-select { position: relative; display: flex; flex-direction: column; gap: ${n(4)}; min-width: 0; }
.oc-sdk-trigger { display: inline-flex; align-items: center; gap: ${n(6)}; align-self: flex-start; width: auto; max-width: 100%; min-width: 0; height: ${n(28)}; padding: 0 ${n(10)}; border: 1px solid transparent; font-size: 0.8125rem; text-align: left; }
.oc-sdk-trigger-value { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-trigger-chevron { flex: 0 0 auto; }
.oc-sdk-popup { position: fixed; z-index: 50; display: flex; flex-direction: column; gap: ${n(2)}; min-width: ${n(160)}; max-width: calc(100vw - ${n(16)}); max-height: min(${n(320)}, calc(100vh - ${n(16)})); overflow: auto; padding: ${n(4)}; border: 1px solid transparent; }
.oc-sdk-popup-search { flex: 0 0 auto; padding: ${n(2)} ${n(2)} ${n(4)}; }
.oc-sdk-popup-search .oc-sdk-input { height: ${n(28)}; font-size: 0.8125rem; }
.oc-sdk-option { display: flex; align-items: center; gap: ${n(8)}; width: 100%; padding: ${n(6)} ${n(8)}; font-size: 0.8125rem; text-align: left; }
.oc-sdk-option-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-option-hint { flex: 0 0 auto; font-size: 0.75rem; }
.oc-sdk-option-check { flex: 0 0 auto; display: inline-flex; width: ${n(14)}; visibility: hidden; }
.oc-sdk-option[aria-selected="true"] > .oc-sdk-option-check { visibility: visible; }
.oc-sdk-popup-empty { padding: ${n(8)}; font-size: 0.8125rem; }

.oc-sdk-check { display: inline-flex; align-items: flex-start; gap: ${n(8)}; width: 100%; text-align: left; }
.oc-sdk-check-box { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: ${n(14)}; height: ${n(14)}; margin-top: ${n(3)}; border: 1px solid transparent; }
.oc-sdk-check-box > svg { display: none; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box > svg { display: block; }
.oc-sdk-check-thumb { flex: 0 0 auto; position: relative; width: ${n(36)}; height: ${n(20)}; --oc-sdk-thumb-travel: ${n(16)}; }
.oc-sdk-check-thumb::after { content: ""; position: absolute; top: ${n(2)}; left: ${n(2)}; width: ${n(16)}; height: ${n(16)}; }
.oc-sdk-check-text { display: flex; flex-direction: column; min-width: 0; }
.oc-sdk-check-label { font-size: 0.875rem; }
.oc-sdk-check-desc { font-size: 0.75rem; }

.oc-sdk-tabs { display: inline-flex; gap: ${n(2)}; padding: ${n(2)}; max-width: 100%; overflow: auto; }
.oc-sdk-tab { display: inline-flex; align-items: center; gap: ${n(6)}; height: ${n(28)}; padding: 0 ${n(10)}; border: 1px solid transparent; font-size: 0.8125rem; font-weight: 500; white-space: nowrap; }
.oc-sdk-tab-count { font-size: 0.75rem; font-variant-numeric: tabular-nums; }

.oc-sdk-badge { display: inline-flex; align-items: center; padding: ${n(1)} ${n(6)}; font-size: ${n(11)}; font-weight: 500; line-height: ${n(16)}; white-space: nowrap; }

.oc-sdk-list { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.oc-sdk-row { display: flex; align-items: center; gap: ${n(8)}; width: 100%; padding: ${n(6)} ${n(8)}; text-align: left; }
.oc-sdk-row-lead { flex: 0 0 auto; width: ${n(64)}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
.oc-sdk-row-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-row-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-meta { flex: 0 0 auto; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-list-empty { padding: ${n(16)} ${n(8)}; text-align: center; font-size: 0.8125rem; }

.oc-sdk-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${n(4)}; padding: ${n(40)} ${n(16)}; text-align: center; }
.oc-sdk-empty-title { margin: 0; font-size: 0.8125rem; font-weight: 600; }
.oc-sdk-empty-body { margin: 0; max-width: 32rem; font-size: 0.8125rem; }
.oc-sdk-empty-action { margin-top: ${n(12)}; }

@keyframes oc-sdk-spin { to { transform: rotate(360deg); } }
.oc-sdk-spinner { display: inline-flex; align-items: center; gap: ${n(8)}; font-size: 0.8125rem; }
.oc-sdk-spinner-ring { width: ${n(16)}; height: ${n(16)}; border: 2px solid transparent; animation: oc-sdk-spin .8s linear infinite; }
.oc-sdk-spinner[data-size="sm"] .oc-sdk-spinner-ring { width: ${n(12)}; height: ${n(12)}; }

.oc-sdk-banner { display: flex; align-items: flex-start; gap: ${n(12)}; padding: ${n(8)} ${n(12)}; border: 1px solid transparent; }
.oc-sdk-banner-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: ${n(2)}; }
.oc-sdk-banner-title { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-banner-body { font-size: 0.8125rem; }
.oc-sdk-banner-action { flex: 0 0 auto; }

.oc-sdk-separator { display: flex; align-items: center; gap: ${n(8)}; width: 100%; margin: ${n(8)} 0; font-size: 0.75rem; }
.oc-sdk-separator::before, .oc-sdk-separator::after { content: ""; flex: 1 1 auto; height: 1px; }
.oc-sdk-separator[data-labeled="false"]::after { display: none; }
.oc-sdk-popup > .oc-sdk-separator { margin: ${n(4)} 0; }

.oc-sdk-progress { display: flex; flex-direction: column; gap: ${n(4)}; min-width: 0; }
.oc-sdk-progress-label { display: flex; justify-content: space-between; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-progress-track { height: ${n(6)}; overflow: hidden; }
.oc-sdk-progress-fill { height: 100%; transform-origin: left; transition: transform 200ms ease-out; }
.oc-sdk-progress-value { display: inline-flex; align-items: center; gap: ${n(2)}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { font-weight: 600; }

.oc-sdk-menu { position: relative; display: inline-flex; }

.oc-sdk-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.oc-sdk-text img { display: block; max-width: 100%; margin: ${n(8)} 0; }

/* Under a finger the controls reach the app's touch sizes: rows and options 44px like its sheets, every other
   control at least 36px. Inputs keep 16px text, below which iOS zooms the page on focus. */
@media (pointer: coarse) {
  .oc-sdk-btn, .oc-sdk-input { height: ${n(40)}; }
  .oc-sdk-btn[data-size="sm"], .oc-sdk-btn[data-size="xs"], .oc-sdk-trigger, .oc-sdk-tab, .oc-sdk-popup-search .oc-sdk-input { height: ${n(36)}; }
  .oc-sdk-input, .oc-sdk-popup-search .oc-sdk-input { font-size: max(16px, 0.875rem); }
  .oc-sdk-search-clear { width: ${n(36)}; height: ${n(36)}; right: 0; }
  .oc-sdk-row, .oc-sdk-option { min-height: ${n(44)}; }
  .oc-sdk-check { min-height: ${n(36)}; padding: ${n(8)} 0; }
}
`,Bo=`${mr}
.oc-sdk { color: ${D}; font-family: ${hr}; }
.oc-sdk :focus-visible, .oc-sdk:focus-visible { outline: none; }
.oc-sdk :where(button, a[href], [role="button"], [role="tab"], [role="option"]):focus-visible, button.oc-sdk:focus-visible { ${$o} }
.oc-sdk-mono { font-family: ${yt}; }
.oc-sdk-muted { color: ${b}; }
${Ge("success")}${Ge("warning")}${Ge("error")}${Ge("info")}
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${B}; --oc-sdk-tone-text: ${Ct}; }

.oc-sdk-btn { border-radius: ${Nt}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${Xo}; }
.oc-sdk-btn[data-variant="default"] { color: ${Ct}; background: ${k(B,10,K)}; border-color: ${k(B,12)}; ${Vo} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${k(B,16,K)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${k(B,22,K)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${Rr}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${L}, ${L}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${te}, ${te}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${_e}; ${Lt} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${L}, ${L}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${te}, ${te}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${L}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${te}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${I("status-error","red")}; color: ${Mt}; background: ${k("var(--oc-sdk-tone)",7,K)}; border-color: ${k("var(--oc-sdk-tone)",12)}; ${Vo} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${k("var(--oc-sdk-tone)",9,K)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${k("var(--oc-sdk-tone)",11,K)}; box-shadow: none; }

.oc-sdk-field-note { color: ${b}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${Mt}; }
.oc-sdk-input { border-radius: ${Nt}; background: var(--oc-sdk-field-bg); color: ${_e}; ${vt("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${b}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${L}, ${L}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${vt(k(D,26),"1px")} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${vt(I("status-error","red"),"1px")} }
.oc-sdk-input[data-mono="true"] { font-family: ${yt}; }

.oc-sdk-search-icon { color: ${b}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${B}; }
.oc-sdk-search-clear { border-radius: ${Xo}; color: ${b}; }
.oc-sdk-search-clear:hover { background: ${L}; color: ${D}; }

.oc-sdk-trigger { border-radius: ${Nt}; background: var(--oc-sdk-raised-bg); color: ${_e}; ${Lt} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${L}, ${L}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${te}, ${te}); }
.oc-sdk-trigger-value[data-empty="true"] { color: ${b}; }
.oc-sdk-trigger-chevron { color: ${b}; }
/* The app's floating level: the glass edge (a hairline ring and a lit top line, dark outside and light inside in dark themes) over soft shadows. The outer ring is the border, over the page like the app's. */
.oc-sdk-popup { --surface-foreground: ${_e}; border-color: var(--oc-sdk-float-edge); border-radius: 12px; background: ${De}; background-clip: padding-box; color: ${_e}; box-shadow: var(--oc-sdk-float); }
.oc-sdk-option { border-radius: 8px; }
.oc-sdk-option[data-active="true"] { background: ${L}; }
/* A selected option shows a check mark in the text colour, like the app's own pickers. Options without the mark come
   from bundles built before it existed and keep the selection fill as their only sign of the choice. */
.oc-sdk-option[aria-selected="true"]:not([data-mark]) { background: ${kt}; color: ${Ut}; }
.oc-sdk-option-check { color: ${D}; }
.oc-sdk-option[data-destructive="true"] { color: ${Mt}; }
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${k(I("status-error","red"),10)}; }
.oc-sdk-option-hint { color: ${b}; }
.oc-sdk-popup-empty { color: ${b}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${ee}; border-radius: 4px; color: ${D}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${k(D,60,ee)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${ee}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${K}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${B}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(var(--oc-sdk-thumb-travel, 16px)); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${$o} }
.oc-sdk-check-desc { color: ${b}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${k(D,4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${b}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${D}; }
.oc-sdk-tab[aria-selected="true"] { color: ${Ut}; background: ${kt}; border-color: ${ee}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${_e}; background: var(--oc-sdk-raised-bg); ${Lt} }
.oc-sdk-tab-count { color: ${b}; }

/* The app's neutral badge: a step of the text colour, the same in every theme. */
.oc-sdk-badge { border-radius: 9999px; background: ${k(D,6)}; color: ${b}; }
.oc-sdk-badge[data-tone] { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); background: ${k("var(--oc-sdk-tone)",15)}; }

.oc-sdk-row { border-radius: 6px; transition: background 120ms ease-out; }
.oc-sdk-row:hover, .oc-sdk-row[data-active="true"] { background: ${L}; }
.oc-sdk-row[aria-selected="true"] { background: ${kt}; color: ${Ut}; }
.oc-sdk-row-lead { font-family: ${yt}; color: ${b}; }
.oc-sdk-row-sub { color: ${b}; }
.oc-sdk-row-meta { color: ${b}; }
.oc-sdk-row[aria-selected="true"] .oc-sdk-row-lead, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-sub, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-meta { color: inherit; opacity: .75; }
.oc-sdk-list-empty { color: ${b}; }

.oc-sdk-empty-body { color: ${b}; }

.oc-sdk-spinner { color: ${b}; }
.oc-sdk-spinner-ring { border-color: ${ee}; border-top-color: ${B}; border-radius: 9999px; }

/* Set apart by its tint alone, like the app's banners. */
.oc-sdk-banner { border-color: transparent; border-radius: 8px; background: ${k("var(--oc-sdk-tone)",10)}; }
.oc-sdk-banner-title { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); }
.oc-sdk-banner-body { color: ${b}; }

.oc-sdk-separator { color: ${b}; }
.oc-sdk-separator::before, .oc-sdk-separator::after { background: ${k(ee,40)}; }

.oc-sdk-progress-label { color: ${b}; }
/* The app's progress: a groove a step of the text colour, green once done. Older bundles mark done only through aria-valuenow. */
.oc-sdk-progress-track { border-radius: 9999px; background: ${k(D,6)}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${B}); }
.oc-sdk-progress-track[aria-valuenow="100"] > .oc-sdk-progress-fill:not([data-tone]) { background: ${I("status-success","currentColor")}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { color: ${I("success-text","inherit")}; }

.oc-sdk-text a { color: ${Ct}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${k(ee,60)}; }
`,N=`
${Ye}
${Ir}
${Bo}`;var Ko=new Map(Object.entries({origin:["([","])"],goal:["{{","}}"],question:["[/","/]"],hypothesis:["[\\","\\]"],work:["[","]"],source:["[(",")]"],observation:["(",")"],claim:["[[","]]"],hint:[">","]"]})),Ur=new Set(["spawns","derives","yields","cites","supports","refutes","answers","depends_on"]),Cr=new Set(["supports","refutes","cites","answers"]),Mr=new Set(["retract_reason","note","verification","acceptance"]),yr=new Set(["retracted","rejected","refuted"]);function Wo(e){let r=[],s="";for(let p of e.trim().split(/\s+/u)){for(s.length+1+p.length>42&&s&&(r.push(s),s="");p.length>42;)r.push(p.slice(0,42)),p=p.slice(42);s=s?`${s} ${p}`:p}return s&&r.push(s),r.map(p=>p.replace(/["#<>&`]/g,d=>`#${d.charCodeAt(0)};`)).join("<br/>")}function Nr(e){let r=e[0].rev,s;for(let{rev:p,title:d,payload:S}of e){let R=Object.fromEntries(Object.entries(S).filter(([C])=>!Mr.has(C))),O=JSON.stringify([d,R],(C,x)=>x&&typeof x=="object"&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([y],[V])=>y<V?-1:+(y>V))):x);O!==s&&(r=p),s=O}return r}function jo(e){let r=JSON.parse(e);if(!["ns-egraph/1","ai-researcher-egraph/1"].includes(r?.schema))throw new Error("Unsupported graph schema.");let s=["flowchart TD","  classDef origin stroke-width:3px"],p=new Map,d=[];for(let[S,{kind:R,revisions:O}]of Object.entries(r.nodes)){if(!/^[a-z][a-z0-9]*-[0-9]+$/.test(S)||!Ko.has(R))throw new Error("Invalid graph node.");let C=S.replace("-","_"),{title:x,state:y,payload:V,actor:j,rev:oe}=O.at(-1),[re,z]=Ko.get(R),Y=R==="origin",Q=Y&&V.statement||x,Z=Y?`Origin \xB7 recorded by ${j}`:`${R[0].toUpperCase()}${R.slice(1)} \xB7 ${y.replaceAll("_"," ")}`;s.push(`  ${C}${re}"${Wo(Q)}<br/>${Wo(Z)}"${z}`),Y&&s.push(`  class ${C} origin`),yr.has(y)&&d.push(`  style ${C} stroke-dasharray: 5 5`);let ne=R==="observation"||R==="claim";p.set(S,{name:C,state:y,rev:oe,contentRev:ne?Nr(O):void 0})}for(let{src:S,dst:R,type:O,src_rev:C}of r.edges){let x=p.get(S),y=p.get(R);if(!x||!y||!Ur.has(O))throw new Error("Invalid graph edge.");let j=Cr.has(O)&&(x.state==="retracted"||C&&C!==x.rev&&x.contentRev>C)||O==="depends_on"?"-.->":"-->";s.push(`  ${x.name} ${j}|${O.replaceAll("_"," ")}| ${y.name}`)}return s.concat(d,"").join(`
`)}var Fe=".ns-egraph/graphs",Ke=gt(),q=document.querySelector("#graph"),qo=document.querySelector("#format"),Jo=document.querySelector("#refresh"),vr=document.querySelector("#status"),zo=document.querySelector("#output"),Be,ue=0,Te=null;function J(e,r=null){vr.textContent=e,zo.textContent=r??"",zo.hidden=r===null}function Yo(){if(Te!==null)try{J("",qo.value==="mmd"?jo(Te):Te)}catch{J("Could not render this graph as MMD. Select Raw JSON to view the file.")}}async function Qo(){let e=q.value,r=++ue;Te=null,J("Loading graph\u2026");try{let{content:s}=await Ke.readFile(`${Fe}/${e}`);if(r!==ue)return;Te=s,Yo()}catch(s){r===ue&&J(`Could not read ${e}. ${s.message}`)}}async function Zo(e=""){let r=++ue;if(Te=null,q.replaceChildren(),q.disabled=!0,Jo.disabled=!Be,!Be){J("Open a project to see its exploration graphs.");return}J("Finding exploration graphs\u2026");try{let{entries:s}=await Ke.listDir(Fe);if(r!==ue)return;let p=s.filter(({kind:d,name:S})=>d==="file"&&S.endsWith(".json")&&!/[\\/]/.test(S));if(!p.length){J(`No graphs in ${Fe}/.`);return}q.replaceChildren(...p.map(({name:d})=>new Option(d,d))),q.value=p.some(({name:d})=>d===e)?e:p[0].name,q.disabled=!1,await Qo()}catch(s){if(r!==ue)return;J(s.code==="NOT_FOUND"?`No graphs in ${Fe}/.`:`Could not list exploration graphs. ${s.message}`)}}q.addEventListener("change",()=>void Qo());qo.addEventListener("change",Yo);Jo.addEventListener("click",()=>void Zo(q.value));Ke.onReady(e=>bt(e,document.documentElement));Ke.onDirectory(e=>{e!==Be&&(Be=e,Zo())});})();
