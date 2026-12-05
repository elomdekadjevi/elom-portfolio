// Fonction serverless Vercel : /api/visitors
// Variables à définir dans Vercel (Settings > Environment Variables) :
//   COUNTER_WORKSPACE  et  COUNTER_TOKEN   (sans préfixe VITE_)
import { visitors } from "../server/counter.js";

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const { status, body } = await visitors(req.method, {
    workspace: process.env.COUNTER_WORKSPACE,
    token: process.env.COUNTER_TOKEN,
  });

  res.setHeader("Cache-Control", "no-store");
  return res.status(status).json(body);
}
