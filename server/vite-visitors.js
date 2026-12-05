// Plugin Vite : fait tourner /api/visitors en local (npm run dev), comme sur Vercel.
// Lit COUNTER_WORKSPACE et COUNTER_TOKEN dans le fichier .env (sans préfixe VITE_,
// donc jamais envoyés au navigateur).
import { loadEnv } from "vite";
import { visitors } from "./counter.js";

export default function visitorsDev() {
  let env = {};

  return {
    name: "visitors-dev-api",
    apply: "serve",

    configResolved(config) {
      env = loadEnv(config.mode, config.envDir || process.cwd(), "");
    },

    configureServer(server) {
      server.middlewares.use("/api/visitors", async (req, res) => {
        if (req.method !== "GET" && req.method !== "POST") {
          res.statusCode = 405;
          res.end();
          return;
        }

        const { status, body } = await visitors(req.method, {
          workspace: env.COUNTER_WORKSPACE,
          token: env.COUNTER_TOKEN,
        });

        res.statusCode = status;
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Cache-Control", "no-store");
        res.end(JSON.stringify(body));
      });
    },
  };
}
