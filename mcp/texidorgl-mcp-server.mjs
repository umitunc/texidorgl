#!/usr/bin/env node
/**
 * TexidorGL Local MCP Server (JSON-RPC 2.0 Stdio + Local HTTP Bridge on :4317)
 * Usage:
 *   npx -y -p texidorgl texidorgl-mcp                # Start Stdio MCP + HTTP Bridge
 *   npx -y -p texidorgl texidorgl-mcp --print-config # Print Antigravity/Claude/Cursor JSON
 *   npx -y -p texidorgl texidorgl-mcp --port 4317    # Custom bridge port
 *   npx -y -p texidorgl texidorgl-mcp --help         # Show usage
 */
import http from 'node:http';
import readline from 'node:readline';

const args = process.argv.slice(2);

function getArgValue(flag) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('--')) {
    return args[idx + 1];
  }
  return null;
}

const PORT = Number(getArgValue('--port') || process.env.TEXIDORGL_MCP_PORT || 4317);
const SERVER_VERSION = '1.0.3';

if (args.includes('--help') || args.includes('-h')) {
  process.stdout.write(`TexidorGL Local MCP Server v${SERVER_VERSION}

Usage:
  npx -y -p texidorgl texidorgl-mcp [options]

Options:
  --port <port>              HTTP bridge port (default: 4317)
  --print-config [client]    Print MCP JSON config (antigravity|claude|cursor|vscode)
  --http-only                Run only the local HTTP bridge (no stdio loop)
  --help, -h                 Show this help message

HTTP Bridge: http://127.0.0.1:${PORT} (/health, /sync, /edit-selection, /status)
`);
  process.exit(0);
}

if (args.includes('--print-config')) {
  const client = (getArgValue('--print-config') || 'antigravity').toLowerCase();
  const config =
    client === 'vscode'
      ? {
          servers: {
            texidorgl: {
              type: 'stdio',
              command: 'npx',
              args: ['-y', '-p', 'texidorgl', 'texidorgl-mcp'],
            },
          },
        }
      : {
          mcpServers: {
            texidorgl: {
              command: 'npx',
              args: ['-y', '-p', 'texidorgl', 'texidorgl-mcp'],
            },
          },
        };
  process.stdout.write(`${JSON.stringify(config, null, 2)}\n`);
  process.exit(0);
}

const state = {
  document: { title: 'TexidorGL Document', blocks: [] },
  selection: { blockId: null, selectedText: '' },
  pendingProposal: null,
  startedAt: Date.now(),
};

const TOOLS = [
  {
    name: 'get_document',
    description: 'Returns the active TexidorGL document AST (blocks, title, customCss).',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_selection',
    description: 'Returns the currently selected blockId and text in TexidorGL.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'propose_edit_diff',
    description: 'Proposes an AI diff edit for the selected paragraph in TexidorGL.',
    inputSchema: {
      type: 'object',
      properties: {
        blockId: { type: 'string' },
        prompt: { type: 'string' },
        proposedText: { type: 'string' },
      },
      required: ['blockId', 'proposedText'],
    },
  },
  {
    name: 'insert_mermaid',
    description: 'Inserts a Mermaid diagram block into the active TexidorGL document.',
    inputSchema: {
      type: 'object',
      properties: { code: { type: 'string' } },
      required: ['code'],
    },
  },
];

async function transformByIntent(prompt, selectedText) {
  const cleanPrompt = String(prompt || '').trim();
  const text = String(selectedText || '').trim();
  if (!text) return cleanPrompt;

  // 1) Optional custom OpenAI-compatible endpoint (Ollama, LiteLLM, vLLM, etc.)
  const customEndpoint = process.env.TEXIDORGL_AI_ENDPOINT;
  if (customEndpoint) {
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.TEXIDORGL_AI_KEY) {
      headers.Authorization = `Bearer ${process.env.TEXIDORGL_AI_KEY}`;
    }
    const res = await fetch(customEndpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({ prompt: cleanPrompt, selectedText: text }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.proposedText || data.text || data.result)) {
        return String(data.proposedText || data.text || data.result).trim();
      }
    }
  }

  // 2) Optional Gemini API key (server-side only, never exposed to browser)
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    const model = process.env.TEXIDORGL_GEMINI_MODEL || 'gemini-flash-latest';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `You are an inline HTML/text editor assistant. Apply the user's instruction strictly to the provided text and return ONLY the edited text with no quotes or explanation.\n\nInstruction: ${cleanPrompt}\n\nText: ${text}`,
              },
            ],
          },
        ],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const out = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (out) return String(out).trim();
    } else {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 160)}`);
    }
  }

  // 3) No LLM provider configured: return clear guidance instead of fake "[MCP: ...]" text
  return {
    unconfigured: true,
    proposedText: text,
    message:
      'Yerel MCP köprüsü bağlı ancak bir LLM sağlayıcısı tanımlı değil. `GEMINI_API_KEY` veya `TEXIDORGL_AI_ENDPOINT` ortam değişkenini ayarlayın ya da doğrudan Antigravity/Claude içinden `propose_edit_diff` aracını çağırın.',
  };
}

// 1. Local HTTP Bridge for Browser Editor
const httpServer = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        ok: true,
        server: 'texidorgl-mcp',
        version: SERVER_VERSION,
        port: PORT,
        tools: TOOLS.map((t) => t.name),
      })
    );
    return;
  }

  if (req.url === '/status' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        ok: true,
        uptimeSec: Math.round((Date.now() - state.startedAt) / 1000),
        hasSelection: Boolean(state.selection?.selectedText),
        blockCount: Array.isArray(state.document?.blocks) ? state.document.blocks.length : 0,
      })
    );
    return;
  }

  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
  });
  req.on('end', async () => {
    try {
      const payload = body ? JSON.parse(body) : {};
      if (req.url === '/sync' && req.method === 'POST') {
        if (payload.document) state.document = payload.document;
        if (payload.selection) state.selection = payload.selection;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, pendingProposal: state.pendingProposal }));
        state.pendingProposal = null;
        return;
      }
      if (req.url === '/edit-selection' && req.method === 'POST') {
        const result = await transformByIntent(payload.prompt, payload.selectedText);
        if (result && typeof result === 'object' && result.unconfigured) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              ok: false,
              needsProvider: true,
              proposedText: result.proposedText,
              message: result.message,
              source: 'local-mcp',
            })
          );
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, proposedText: result, source: 'local-mcp' }));
        return;
      }
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String(err) }));
    }
  });
});

httpServer.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    process.stderr.write(
      `[texidorgl-mcp] Port ${PORT} already in use; continuing in stdio-only mode.\n`
    );
  } else {
    process.stderr.write(`[texidorgl-mcp] HTTP bridge warning: ${String(err)}\n`);
  }
});

httpServer.listen(PORT, '127.0.0.1');

if (args.includes('--http-only')) {
  process.stderr.write(`[texidorgl-mcp] HTTP bridge listening on http://127.0.0.1:${PORT}\n`);
} else {
  // 2. Stdio JSON-RPC 2.0 MCP Protocol Handler
  const rl = readline.createInterface({ input: process.stdin, terminal: false });

  function sendRpc(obj) {
    process.stdout.write(`${JSON.stringify(obj)}\n`);
  }

  rl.on('line', (line) => {
    if (!line.trim()) return;
    try {
      const req = JSON.parse(line);
      if (req.method === 'notifications/initialized') {
        return;
      }
      if (req.method === 'ping') {
        sendRpc({ jsonrpc: '2.0', id: req.id, result: {} });
        return;
      }
      if (req.method === 'initialize') {
        sendRpc({
          jsonrpc: '2.0',
          id: req.id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {} },
            serverInfo: { name: 'texidorgl-mcp', version: SERVER_VERSION },
          },
        });
        return;
      }
      if (req.method === 'tools/list') {
        sendRpc({ jsonrpc: '2.0', id: req.id, result: { tools: TOOLS } });
        return;
      }
      if (req.method === 'tools/call') {
        const { name, arguments: argsPayload = {} } = req.params || {};
        let content = '';
        if (name === 'get_document') content = JSON.stringify(state.document, null, 2);
        else if (name === 'get_selection') content = JSON.stringify(state.selection, null, 2);
        else if (name === 'propose_edit_diff') {
          state.pendingProposal = {
            blockId: argsPayload.blockId,
            prompt: argsPayload.prompt || 'MCP Edit',
            proposedText: argsPayload.proposedText,
          };
          content = JSON.stringify({ queued: true, proposal: state.pendingProposal });
        } else if (name === 'insert_mermaid') {
          state.pendingProposal = { type: 'insert_mermaid', code: argsPayload.code };
          content = JSON.stringify({ queued: true });
        } else {
          sendRpc({
            jsonrpc: '2.0',
            id: req.id,
            error: { code: -32601, message: `Unknown tool: ${name}` },
          });
          return;
        }
        sendRpc({
          jsonrpc: '2.0',
          id: req.id,
          result: { content: [{ type: 'text', text: content }] },
        });
        return;
      }
      if (req.id !== undefined) {
        sendRpc({
          jsonrpc: '2.0',
          id: req.id,
          error: { code: -32601, message: `Method not found: ${req.method}` },
        });
      }
    } catch {
      // Ignore malformed stdio lines
    }
  });
}
