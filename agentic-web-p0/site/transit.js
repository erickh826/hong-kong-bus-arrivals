// P0 is synthetic replay only; no live network or credentials.
export const CHECKED_AT = "2026-12-21T01:27:00Z";
export const ROUTE = Object.freeze({
  operator: "CTB", route: "6", direction: "outbound",
  origin: "Central Exchange Square", destination: "Stanley Market",
  boarding: {name:"Central (Exchange Square) 中環（交易廣場）",id:"001032",seq:1},
  alighting: {name:"Stanley Village, Stanley Village Road 赤柱村（赤柱村道）",id:"002281",seq:36},
  onward: "Walk to Stanley Market",
  sources: [
    "https://rt.data.gov.hk/v2/transport/citybus/route/CTB/6",
    "https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/6/outbound",
    "https://rt.data.gov.hk/v2/transport/citybus/stop/001032",
    "https://rt.data.gov.hk/v2/transport/citybus/stop/002281"
  ]
});
const normalize = s => String(s ?? "").normalize("NFKC").toLowerCase().replace(/[\s()（）,，.-]/g,"");
const aliases = {
  origin:["Central Exchange Square","中環交易廣場","中環(交易廣場)","Exchange Square","交易廣場"],
  destination:["Stanley Market","赤柱市場","赤柱市集"]
};
// Exact known aliases, or at most one insertion/deletion/substitution in the
// full canonical English place name. Do not fuzz short aliases or Chinese text.
function withinOneEdit(a,b) {
  if (Math.abs(a.length-b.length)>1) return false;
  if (a.length>b.length) [a,b]=[b,a];
  let i=0,j=0,edits=0;
  while(i<a.length && j<b.length){
    if(a[i]===b[j]){i++;j++;continue}
    if(++edits>1) return false;
    if(a.length===b.length) i++;
    j++;
  }
  return edits+(b.length-j)<=1;
}
const matches=(text,key)=>{
  const value=normalize(text);
  if(!value)return false;
  return aliases[key].some(a=>normalize(a)===value) ||
    (/^[a-z]+$/.test(value) && withinOneEdit(value,normalize(aliases[key][0])));
};
export function getCapabilities() {
  return {ok:true, coverage:"Citybus 6 outbound only: Central Exchange Square to Stanley Market. Synthetic ETA replay; not live travel advice.", route:structuredClone(ROUTE), modes:["now","future"], data_mode:"synthetic"};
}
export function resolveRoute({origin,destination,mode}={}) {
  if (!["now","future"].includes(mode)) return {ok:false,reason:"Choose now or future (route only)."};
  if (!matches(origin,"origin") || !matches(destination,"destination")) return {ok:false,reason:"Outside P0 coverage. Only Central Exchange Square to Stanley Market is supported."};
  return {ok:true,mode,correction:{origin:ROUTE.origin,destination:ROUTE.destination},...structuredClone(ROUTE),data_mode:"synthetic"};
}
const row = (eta,extra={}) => ({co:"CTB",route:"6",dir:"O",stop:"001032",eta,rmk_en:"",...extra});
export const FIXTURE = Object.freeze([
  row("2026-12-21T01:42:00Z"),
  row("2026-12-21T01:52:00Z",{rmk_en:"Scheduled"}),
  row("2026-12-21T01:31:00Z",{dir:"I"}),
  row("2026-12-21T01:34:00Z",{stop:"002281"}),
  row("2026-12-21T01:20:00Z")
]);
export function fixtureReader(scenario="mixed") {
  return async () => {
    switch(scenario){
      case "mixed": return FIXTURE.map(r=>({...r}));
      case "opposite": return FIXTURE.filter(r=>r.dir==="I");
      case "empty": return [];
      case "failed": throw Error("Simulated feed unavailable");
      default: throw Error("Unknown fixture");
    }
  };
}
export async function getArrivals(args,readFeed=fixtureReader()) {
  const {mode,route,direction,stop}=args??{};
  if (!["now","future"].includes(mode)) return {ok:false,reason:"Choose now or future."};
  if (route!=="6"|| direction!=="outbound" || stop!=="001032") return {ok:false,reason:"Use only the verified outbound boarding stop returned from resolve_route."};
  if(mode==="future") return {ok:true,status:"route_only",message:"Future trip: no arrival feed read.",data_mode:"synthetic"};
  const meta={data_mode:"synthetic",checked_at:CHECKED_AT,timezone:"Asia/Hong_Kong",source_schema:"https://rt.data.gov.hk/v2/transport/citybus/eta/CTB/001032/6"};
  try {
    const rows=await readFeed();
    if(!Array.isArray(rows)) throw Error("Malformed feed");
    const arrivals=rows.filter(r=>r && r.co==="CTB" && r.route==="6" && r.dir==="O" && r.stop==="001032" && Number.isFinite(Date.parse(r.eta)) && Date.parse(r.eta)>=Date.parse(CHECKED_AT))
      .sort((a,b)=>Date.parse(a.eta)-Date.parse(b.eta))
      .map(r=>({eta:r.eta,minutes:(Date.parse(r.eta)-Date.parse(CHECKED_AT))/60000,kind:/scheduled|timetable/i.test(r.rmk_en??"")?"synthetic_scheduled":"synthetic_estimate"}));
    return {ok:true,...meta,status:arrivals.length?"arrivals":"no_matches",arrivals,message:arrivals.length?"Simulated arrivals only.":"No matching arrivals in fixture; not proof of closure."};
  } catch {
    return {ok:true,...meta,status:"feed_unavailable",arrivals:[],message:"Simulated feed failure; no verified ETA."};
  }
}
// Manual replay and the real runtime's read-only action wrappers share the rules.
export async function runQuery(query,readFeed=fixtureReader()){
  const route=resolveRoute(query);
  const trace=[{action:"resolve_route",result:route}];
  if(!route.ok || route.mode==="future") return {route,arrivals:null,trace};
  const arrivals=await getArrivals({mode:route.mode,route:route.route,direction:route.direction,stop:route.boarding.id},readFeed);
  trace.push({action:"get_arrivals",result:arrivals});
  return {route,arrivals,trace};
}

