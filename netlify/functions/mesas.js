import { getStore } from "@netlify/blobs";

// Chave única no Blobs onde guardamos todo o estado do salão.
const KEY = "estado";
// PIN para editar. Pode ser sobrescrito por uma variável de ambiente na Netlify.
const PIN = process.env.EDIT_PIN || "0123";

function resp(status, body){
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, x-edit-pin",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
    }
  });
}

function sanitizarMesa(m){
  const nome = String((m && m.nome) || "").trim().slice(0, 60);
  if(!nome) return null;
  return { nome, obs: String((m && m.obs) || "").trim().slice(0, 200) };
}

function sanitizarMapa(mapa){
  const out = {};
  for(const [id, m] of Object.entries(mapa || {})){
    const limpa = sanitizarMesa(m);
    if(limpa) out[String(id).slice(0, 10)] = limpa;
  }
  return out;
}

export default async (req) => {
  if(req.method === "OPTIONS") return resp(204, {});

  const store = getStore("salao");
  let estado = (await store.get(KEY, { type: "json" })) || { version: 0, mesas: {} };

  if(req.method === "GET"){
    return resp(200, estado);
  }

  if(req.method === "POST"){
    if((req.headers.get("x-edit-pin") || "") !== PIN){
      return resp(401, { error: "PIN inválido" });
    }

    let body;
    try { body = await req.json(); }
    catch(e){ return resp(400, { error: "JSON inválido" }); }

    if(body.replaceAll && body.mesas && typeof body.mesas === "object"){
      // Restaurar um backup inteiro
      estado.mesas = sanitizarMapa(body.mesas);
    } else if(typeof body.id === "string"){
      const id = body.id.slice(0, 10);
      if(body.delete){
        delete estado.mesas[id];
      } else {
        const limpa = sanitizarMesa(body);
        if(!limpa) return resp(400, { error: "nome obrigatório" });
        estado.mesas[id] = limpa;
      }
    } else {
      return resp(400, { error: "requisição inválida" });
    }

    estado.version = (estado.version || 0) + 1;
    await store.setJSON(KEY, estado);
    return resp(200, estado);
  }

  return resp(405, { error: "método não suportado" });
};

// Roteia a função para /api/mesas (Netlify Functions API v2).
export const config = { path: "/api/mesas" };
