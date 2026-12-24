import {readFile,writeFile} from "node:fs/promises";
import {previewConfig} from "../lib/inference-config.js";
const config=previewConfig();
if(config){
  const path=new URL("../dist/agent-manifest.json",import.meta.url);
  const manifest=JSON.parse(await readFile(path,"utf8"));
  // Only public origin/model go into the manifest, never credentials.
  manifest.llm_router={base_url:config.origin+"/api",publisher_funded:true,mock:false,byok_router:"https://openrouter.ai/api/v1"};
  // Optional BYOK remains separate from the default publisher-funded router.
  await writeFile(path,JSON.stringify(manifest,null,2)+"\n");
  const networkPath=new URL("../dist/transit.hocon",import.meta.url);
  const network=JSON.parse(await readFile(networkPath,"utf8"));
  network.llm_config.model_name=config.model;
  await writeFile(networkPath,JSON.stringify(network,null,2)+"\n");
  console.log("Protected preview inference configuration enabled (free model only).");
}else{
  console.log("No preview inference configured; P0 replay works without a key.");
}

