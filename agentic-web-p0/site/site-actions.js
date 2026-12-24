import {getCapabilities,resolveRoute,getArrivals} from "./transit.js";
const mode={type:"string",enum:["now","future"],description:"Use future for an explicitly future trip; no ETA."};
export function definitions() {return [
 {name:"get_capabilities",effect:"read",description:"Read P0 supported route and synthetic data limits, including the verified stops. Call for general capabilities questions.",inputSchema:{type:"object",properties:{},additionalProperties:false},execute:getCapabilities},
 {name:"resolve_route",effect:"read",description:"Resolve raw origin and destination strings; validates supported direction. Pass the visitor's actual origin and destination, not invented defaults. For future trips use mode future.",inputSchema:{type:"object",properties:{origin:{type:"string"},destination:{type:"string"},mode},required:["origin","destination","mode"],additionalProperties:false},execute:resolveRoute},
 {name:"get_arrivals",effect:"read",description:"Read synthetic arrivals only for the matched boarding stop. Call only for now trips after resolve_route succeeded. Keep mode from that result. For future mode do not call.",inputSchema:{type:"object",properties:{route:{type:"string",enum:["6"]},direction:{type:"string",enum:["outbound"]},stop:{type:"string",enum:["001032"]},mode},required:["route","direction","stop","mode"],additionalProperties:false},execute:args=>getArrivals(args)}
];}
export function registerActions(actions){definitions().forEach(a=>actions.register(a));}

