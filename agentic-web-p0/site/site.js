const status=document.querySelector("#assistant-status");
try{
 const {boot}=await import("./runtime/index.js");
 const base=new URL("./",import.meta.url).href;
 const {engine}=await boot("#agent-app",{originUrl:base,sandboxWorkerUrl:new URL("runtime/sandbox-worker.js",base).href});
 status.textContent=engine.publisherFundedLLM?"Protected preview inference ready. Arrival data is still synthetic.":engine.byokKey && engine.byokKey!=="demo"?"Assistant configured. Sources remain synthetic.":"Runtime ready. Use replay without credentials; live model chat is optional.";
}catch(e){status.textContent="Runtime unavailable; the route replay still works.";console.error(e);}


