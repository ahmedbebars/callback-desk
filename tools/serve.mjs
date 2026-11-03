// Serves the app on this computer, for trying it out and for development.
//   node tools/serve.mjs          http://127.0.0.1:8080/app/
//   PORT=3000 node tools/serve.mjs
import { serve } from "../tests/browser.mjs";

const port = Number(process.env.PORT) || 8080;
const server = await serve(port);
console.log("Callback Desk: http://127.0.0.1:" + server.address().port + "/app/  (Ctrl+C to stop)");
