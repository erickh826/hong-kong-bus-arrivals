import {runQuery,fixtureReader} from "./transit.js";
const form=document.querySelector("#route-form");
const result=document.querySelector("#result");
const trace=document.querySelector("#trace");
async function render(){
 const values=Object.fromEntries(new FormData(form));
 const {route,arrivals,trace:steps}=await runQuery(values,fixtureReader(values.scenario));
 trace.textContent=JSON.stringify(steps,null,2);
 if(!route.ok){result.textContent=route.reason;return;}
 const lines=[route.correction.origin+" → "+route.correction.destination,
  "Citybus 6 / "+route.direction,
  "Board "+route.boarding.name+" (#"+route.boarding.id+", seq "+route.boarding.seq+")",
  "Alight "+route.alighting.name+" (#"+route.alighting.id+", seq "+route.alighting.seq+"); "+route.onward];
 if(route.mode==="future") lines.push("ROUTE ONLY — no arrivals read.");
 else if(arrivals.status==="arrivals"){
   lines.push("SYNTHETIC REPLAY — "+new Date(arrivals.checked_at).toLocaleString("en-GB",{timeZone:"Asia/Hong_Kong"})+" HKT");
   for(const a of arrivals.arrivals) lines.push(a.minutes+" min · "+a.kind.replaceAll("_"," "));
 }else lines.push(arrivals.status+" — "+arrivals.message);
 result.textContent=lines.join("\n");
}
form.addEventListener("submit",e=>{e.preventDefault();void render()});
void render();

