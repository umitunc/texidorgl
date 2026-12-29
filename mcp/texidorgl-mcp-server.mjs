#!/usr/bin/env node
/**
 * TexidorGL Local MCP Server (JSON-RPC 2.0 Stdio + Local HTTP Bridge on :4317)
 * Allows local AI clients (Antigravity, Claude Desktop, Cursor) and the live
 * TexidorGL editor UI to read/edit selected paragraphs via intent prompts.
 */
import http from 'node:http';
import readline from 'node:readline';

const PORT = Number(process.env.TEXIDORGL_MCP_PORT || 4317);

const state = {
  document: { title: 'TexidorGL Document', blocks: [] },
  selection: { blockId: null, selectedText: '' },
  pendingProposal: null,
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

function transformByIntent(prompt, selectedText) {
  const lower = String(prompt || '').toLowerCase();
  const text = String(selectedText || '').trim();
  if (!text) return String(prompt || '');
  if (lower.includes('özet') || lower.includes('summarize')) {
    return text.split(/(?<=[.!?])\s+/)[0] || text;
  }
  if (lower.includes('resmi') || lower.includes('formal')) {
    return `Bu doğrultuda, ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
  }
  return `${text} [MCP: ${prompt}]`;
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
    res.end(JSON.stringify({ ok: true, server: 'texidorgl-mcp', port: PORT }));
    return;
  }

  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
  });
  req.on('end', () => {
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
        const proposedText = transformByIntent(payload.prompt, payload.selectedText);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, proposedText, source: 'local-mcp' }));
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

httpServer.listen(PORT, '127.0.0.1');

// 2. Stdio JSON-RPC 2.0 MCP Protocol Handler
const rl = readline.createInterface({ input: process.stdin, terminal: false });

function sendRpc(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

rl.on('line', (line) => {
  if (!line.trim()) return;
  try {
    const req = JSON.parse(line);
    if (req.method === 'initialize') {
      sendRpc({
        jsonrpc: '2.0',
        id: req.id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'texidorgl-mcp', version: '1.0.0' },
        },
      });
      return;
    }
    if (req.method === 'tools/list') {
      sendRpc({ jsonrpc: '2.0', id: req.id, result: { tools: TOOLS } });
      return;
    }
    if (req.method === 'tools/call') {
      const { name, arguments: args = {} } = req.params || {};
      let content = '';
      if (name === 'get_document') content = JSON.stringify(state.document, null, 2);
      else if (name === 'get_selection') content = JSON.stringify(state.selection, null, 2);
      else if (name === 'propose_edit_diff') {
        state.pendingProposal = {
          blockId: args.blockId,
          prompt: args.prompt || 'MCP Edit',
          proposedText: args.proposedText,
        };
        content = JSON.stringify({ queued: true, proposal: state.pendingProposal });
      } else if (name === 'insert_mermaid') {
        state.pendingProposal = { type: 'insert_mermaid', code: args.code };
        content = JSON.stringify({ queued: true });
      }
      sendRpc({
        jsonrpc: '2.0',
        id: req.id,
        result: { content: [{ type: 'text', text: content }] },
      });
    }
  } catch {
    // Ignore malformed stdio lines
  }
});
