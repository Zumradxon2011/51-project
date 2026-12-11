// CineBook MCP server: reads the API's Swagger (OpenAPI) spec and turns every
// endpoint into an MCP tool, so an AI agent (e.g. Claude) can call the API.
//
// Flow: AI -> MCP tool call -> HTTP request -> CineBook API -> JSON back to AI
//
// stdio transport: stdout is reserved for MCP messages, so log only to stderr.

const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { z } = require("zod");

const API_URL = (process.env.API_URL || "http://localhost:3000").replace(/\/$/, "");
const HTTP_METHODS = ["get", "post", "put", "patch", "delete"];

// JWT from the last successful login; added to every 🔒 endpoint automatically
let authToken = null;

// 1. Load the spec over HTTP from the running API (the "Swagger" source).
//    If the API is not up yet, build the same spec locally from route comments.
async function loadSpec() {
  try {
    const res = await fetch(`${API_URL}/api-docs.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    console.error(`[mcp] Swagger spec ${API_URL}/api-docs.json dan olindi`);
    return await res.json();
  } catch (err) {
    console.error(`[mcp] ${API_URL} ga ulanib bo'lmadi (${err.message}), lokal spec ishlatiladi`);
    return require("../src/swagger");
  }
}

// 2. OpenAPI type -> zod type
function toZod(schema = {}) {
  switch (schema.type) {
    case "integer":
      return z.number().int();
    case "number":
      return z.number();
    case "boolean":
      return z.boolean();
    case "string":
      return z.string();
    default:
      return z.any();
  }
}

// "/sessions/{id}/seats" + "get" -> "get_sessions_by_id_seats"
function toolName(method, path) {
  const slug = path
    .replace(/\{(\w+)\}/g, "by_$1")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  return `${method}_${slug}`;
}

// 3. Build the tool's input shape from path/query params and the JSON body
function buildInput(op) {
  const shape = {};
  const parts = { path: [], query: [], body: [] };

  for (const p of op.parameters || []) {
    let type = toZod(p.schema).describe(p.description || `${p.in} parametri`);
    if (!p.required) type = type.optional();
    shape[p.name] = type;
    if (p.in === "path") parts.path.push(p.name);
    if (p.in === "query") parts.query.push(p.name);
  }

  const bodySchema = op.requestBody?.content?.["application/json"]?.schema;
  if (bodySchema?.properties) {
    const required = new Set(bodySchema.required || []);
    for (const [name, prop] of Object.entries(bodySchema.properties)) {
      let type = toZod(prop);
      if (prop.example !== undefined) type = type.describe(`Masalan: ${prop.example}`);
      if (!required.has(name)) type = type.optional();
      shape[name] = type;
      parts.body.push(name);
    }
  }

  return { shape, parts };
}

// 4. Turn tool arguments into a real HTTP request to the API
async function callApi(method, path, parts, args, needsAuth) {
  let url = path.replace(/\{(\w+)\}/g, (_, name) => encodeURIComponent(args[name]));

  const query = new URLSearchParams();
  for (const name of parts.query) {
    if (args[name] !== undefined) query.set(name, String(args[name]));
  }
  if ([...query].length) url += `?${query}`;

  const headers = { "Content-Type": "application/json" };
  if (needsAuth && authToken) headers.Authorization = `Bearer ${authToken}`;

  let body;
  if (parts.body.length) {
    body = {};
    for (const name of parts.body) {
      if (args[name] !== undefined) body[name] = args[name];
    }
    body = JSON.stringify(body);
  }

  const res = await fetch(`${API_URL}${url}`, { method: method.toUpperCase(), headers, body });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

async function main() {
  const spec = await loadSpec();
  const server = new McpServer({ name: "cinebook-api", version: "1.0.0" });
  const names = [];

  for (const [path, item] of Object.entries(spec.paths || {})) {
    for (const method of HTTP_METHODS) {
      const op = item[method];
      if (!op) continue;

      const name = toolName(method, path);
      const needsAuth = Array.isArray(op.security) && op.security.length > 0;
      const { shape, parts } = buildInput(op);
      const isLogin = method === "post" && path === "/auth/login";

      const description = [
        op.summary || `${method.toUpperCase()} ${path}`,
        `HTTP: ${method.toUpperCase()} ${path}`,
        needsAuth ? "🔒 Token kerak: avval post_auth_login chaqiring (token avtomatik qo'shiladi)." : null,
        isLogin ? "Muvaffaqiyatli login tokenni saqlaydi; boshqa userga o'tish uchun qayta login qiling." : null
      ]
        .filter(Boolean)
        .join("\n");

      server.registerTool(
        name,
        { title: op.summary, description, inputSchema: shape },
        async (args) => {
          if (needsAuth && !authToken) {
            return {
              isError: true,
              content: [{ type: "text", text: "Token yo'q: avval post_auth_login tool'ini chaqiring." }]
            };
          }

          try {
            const { status, data } = await callApi(method, path, parts, args || {}, needsAuth);
            if (isLogin && status === 200 && data?.token) {
              authToken = data.token;
            }
            // Don't echo the JWT back into the AI's context
            const shown = isLogin && data?.token ? { message: "Login muvaffaqiyatli, token saqlandi" } : data;
            return {
              isError: status >= 400,
              content: [{ type: "text", text: `HTTP ${status}\n${JSON.stringify(shown, null, 2)}` }]
            };
          } catch (err) {
            return {
              isError: true,
              content: [{ type: "text", text: `API'ga ulanib bo'lmadi (${API_URL}): ${err.message}` }]
            };
          }
        }
      );
      names.push(name);
    }
  }

  // Extra helper tool: forget the stored token
  server.registerTool(
    "logout",
    { title: "Chiqish", description: "Saqlangan tokenni o'chiradi (keyingi 🔒 so'rovlar tokensiz ketadi)." },
    async () => {
      authToken = null;
      return { content: [{ type: "text", text: "Token o'chirildi" }] };
    }
  );

  await server.connect(new StdioServerTransport());
  console.error(`[mcp] ${names.length} ta tool tayyor: ${names.join(", ")}`);
}

main().catch((err) => {
  console.error("[mcp] ishga tushmadi:", err);
  process.exit(1);
});
