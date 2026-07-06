
const KEY="ticket_archive_v1";
let data=JSON.parse(localStorage.getItem(KEY)||"[]");

function save(){localStorage.setItem(KEY,JSON.stringify(data));render();}
function parseInput(){
const t=document.getElementById("raw").value.trim();
if(!t)return;
const lines=t.split("\n").map(v=>v.trim()).filter(Boolean);
let out=[];
for(let i=0;i<lines.length;){
let reservation="";
if(/^\d{4,}/.test(lines[i])) reservation=lines[i++];
let title=lines[i++]||"";
let dt=lines[i++]||"";
if(!dt) break;
const m=dt.match(/(\d{4}\.\d{2}\.\d{2}).*?(\d{2}:\d{2})\s+(\d+)장\s+(\d{4}\.\d{2}\.\d{2}\s+\d{2}:\d{2})\s+(.*)/);
if(!m) continue;
const item={
reservation,title,
date:`${m[1]} ${m[2]}`,
count:m[3],
cancel:m[4],
status:m[5],
seat:"",discount:"",price:"",
memo:"",done:false
};
let idx=data.findIndex(v=>v.reservation&&v.reservation===reservation);
if(idx>=0)data[idx]={...data[idx],...item};
else out.push(item);
}
data.push(...out);
save();
}

function render(){
const q=document.getElementById("search")?.value?.toLowerCase()||"";
const future=document.getElementById("futureOnly")?.checked;
let arr=[...data].sort((a,b)=>new Date(a.date.replace(/\./g,"-"))-new Date(b.date.replace(/\./g,"-")));
if(q) arr=arr.filter(v=>v.title.toLowerCase().includes(q));
if(future){
const now=new Date();
arr=arr.filter(v=>new Date(v.date.replace(/\./g,"-"))>=now);
}
const counts={};
data.forEach(v=>counts[v.title]=(counts[v.title]||0)+1);
let total=data.reduce((s,v)=>s+(Number((v.price||"").replace(/[^\d]/g,""))||0),0);

summary.innerHTML=`예매 ${data.length}건 · 총 지출 ${total.toLocaleString()}원`;

list.innerHTML=arr.map((v,idx)=>{
const dup=data.filter(x=>x.title===v.title&&x.date===v.date).length>1;
return `<div class="item ${v.done?"done":""}">
<b>${v.date} ${dup?"⚠️중복":""}</b>
<div>${v.title} · ${counts[v.title]}회차</div>
<div>예매번호 ${v.reservation||"-"} / ${v.status}</div>
<div class=grid>
<input placeholder="좌석" value="${v.seat}" onchange="upd('${v.reservation}', 'seat', this.value)">
<input placeholder="할인권종" value="${v.discount}" onchange="upd('${v.reservation}','discount',this.value)">
<input placeholder="가격" value="${v.price}" onchange="upd('${v.reservation}','price',this.value)">
</div>
<input placeholder="메모" value="${v.memo}" onchange="upd('${v.reservation}','memo',this.value)">
<label><input type=checkbox ${v.done?"checked":""} onchange="done('${v.reservation}',this.checked)"> 관극 완료</label>
</div>`
}).join("");
}
function upd(id,k,v){(data.find(x=>x.reservation===id)||{} )[k]=v;save();}
function done(id,v){upd(id,"done",v)}
function exportCSV(){
let rows=[["예매번호","작품","관람일시","좌석","권종","가격"]];
data.forEach(v=>rows.push([v.reservation,v.title,v.date,v.seat,v.discount,v.price]));
let csv=rows.map(r=>r.map(v=>`"${v}"`).join(",")).join("\n");
let a=document.createElement("a");
a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
a.download="tickets.csv";a.click();
}
function downloadJSON(){
let a=document.createElement("a");
a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"}));
a.download="backup.json";a.click();
}
document.getElementById("importJson").onchange=e=>{
const f=e.target.files[0]; if(!f)return;
f.text().then(t=>{data=JSON.parse(t);save();});
}
search.oninput=render;
futureOnly.onchange=render;
themeBtn.onclick=()=>document.body.classList.toggle("light");
render();
