import {previewConfig} from "./inference-config.js";
const ALLOWED_TOOLS=new Set(["transit_agent","website_get_capabilities","website_resolve_route","website_get_arrivals"]);
const MAX_BYTES=100_000;
const MAX_MESSAGES=40;
const MAX_TOKENS=600;
const UPSTREAM="https://openrouter.ai/api/v1/chat/completions";
function error(status,message) {
  return new Response(message,{status,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
}
async function readJson(request) {
  if (!(request.headers.get("content-type")||"").startsWith("application/json") || !request.body) throw Error("Expected JSON body");
  const reader=request.body.getReader();
  let bytes=0, chunks=[];
  try{
    for(;;){const {value,done}=await reader.read();if(done)break;bytes+=value.length;if(bytes>MAX_BYTES)throw Error("Too large");chunks.push(value)}
  }finally{if(bytes>MAX_BYTES) await reader.cancel().catch(()=>{});reader.releaseLock()}
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
function validMessages(messages) {
  return Array.isArray(messages) && messages.length>0 && messages.length<=MAX_MESSAGES && messages.every(m=>m && ["system","user","assistant","tool"].includes(m.role)
    && (typeof m.content==="string" || (m.role==="assistant" && m.content==null))
    && (!m.tool_calls || (m.role==="assistant" && Array.isArray(m.tool_calls) && m.tool_calls.length<=4 && m.tool_calls.every(t=>t?.type==="function" && ALLOWED_TOOLS.has(t.function?.name) && typeof t.function.arguments==="string"))));
}
function boundedPayload(data,model) {
  if(!data || typeof data!=="object" || !validMessages(data.messages) || data.stream!==true) return null;
  if(data.tools!==undefined && (!Array.isArray(data.tools)||data.tools.length>ALLOWED_TOOLS.size||data.tools.some(t=>t?.type!=="function" || !ALLOWED_TOOLS.has(t.function?.name))))return null;
  // Ignore model, provider, max_tokens, models, tool_choice, URL and other
  // client overrides. Never accept paid fallback or a caller's provider key.
  const payload={model,messages:data.messages,stream:true,max_tokens:MAX_TOKENS,provider:{allow_fallbacks:false,require_parameters:true}};
  if(data.tools?.length){payload.tools=data.tools;payload.tool_choice="auto"}
  return payload;
}
export async function handleInference(request,{env=process.env,fetchImpl=fetch}={}) {
  const conf=previewConfig(env);
  if(!conf)return error(503,"Model inference is disabled. The synthetic route replay still works.");
  if(request.method!=="POST")return error(405,"POST only.");
  // Origin is defense-in-depth, NOT authentication. Enable only on a
  // Vercel-protected preview. Public judging needs a durable usage budget.
  if(request.headers.get("origin")!==conf.origin || new URL(request.url).origin!==conf.origin)
    return error(403,"Use the protected preview's canonical URL.");
  if(request.headers.has("authorization"))return error(400,"Do not send a provider key to this router.");
  let payload;
  try{payload=boundedPayload(await readJson(request),conf.model)}catch{return error(400,"Invalid or oversized request.")}
  if(!payload)return error(400,"Invalid chat or unsupported tool request.");
  try{
    const response=await fetchImpl(UPSTREAM,{method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+conf.key},body:JSON.stringify(payload),signal:AbortSignal.any([request.signal,AbortSignal.timeout(30_000)])});
    if(response.status===429)return error(429,"Free-model request limit reached. Try later; paid fallback is disabled.");
    if(!response.ok || !response.body || !(response.headers.get("content-type")||"").includes("text/event-stream"))return error(503,"Configured model unavailable. No paid fallback.");
    return new Response(response.body,{status:200,headers:{"content-type":"text/event-stream","cache-control":"no-store","x-content-type-options":"nosniff"}});
  }catch{return error(503,"Inference failed or timed out. No paid fallback.")}
}

