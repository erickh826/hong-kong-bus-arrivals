import {definitions} from "../site-actions.js";
// No external origins authorized during P0. Local page actions remain available.
// Before publishing, review public-read sharing and cross-origin tests.
export function registerActions(actions) {
  for (const a of definitions()) actions.register({...a,availability:"bridge",callerOrigins:[]});
}

