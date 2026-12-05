// Logique serveur du compteur de visiteurs (CounterAPI v2).
// Le token reste côté serveur : le navigateur n'appelle que /api/visitors,
// ce qui évite aussi le blocage CORS de CounterAPI.

const BASE = "https://api.counterapi.dev/v2";
const NAME = "first-counter-6457"; // slug du compteur dans le tableau de bord CounterAPI

const pick = (json) =>
  json?.data?.up_count ?? json?.up_count ?? json?.value ?? json?.count ?? null;

/**
 * method "POST" : ajoute un visiteur puis renvoie le total
 * method "GET"  : renvoie seulement le total
 */
export async function visitors(method, { workspace, token }) {
  if (!workspace || !token) {
    return {
      status: 500,
      body: { error: "COUNTER_WORKSPACE ou COUNTER_TOKEN manque côté serveur" },
    };
  }

  const url = `${BASE}/${workspace}/${NAME}${method === "POST" ? "/up" : ""}`;

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const text = await response.text();

    // le compteur n'existe pas encore : aucun visiteur n'a été compté
    if (response.status === 404 && method !== "POST") {
      return { status: 200, body: { visitors: 0 } };
    }

    if (!response.ok) {
      return {
        status: 502,
        body: {
          error: `CounterAPI a répondu ${response.status}`,
          detail: text.slice(0, 300),
        },
      };
    }

    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      /* réponse non JSON */
    }

    const raw = pick(json);
    const total = raw == null ? NaN : Number(raw);
    if (!Number.isFinite(total)) {
      return {
        status: 502,
        body: {
          error: "Réponse inattendue de CounterAPI",
          detail: text.slice(0, 300),
        },
      };
    }

    return { status: 200, body: { visitors: total } };
  } catch (error) {
    return {
      status: 502,
      body: {
        error: "CounterAPI injoignable",
        detail: String(error?.message ?? error),
      },
    };
  }
}
