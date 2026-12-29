import { createBlockId, escapeHtml, type AiDiffProposal } from '../core/types';

export interface McpBridgeConfig {
  /** Local MCP HTTP bridge endpoint (default: http://127.0.0.1:4317) */
  endpoint?: string;
  /** Optional custom async transformer (e.g. your own Gemini / OpenAI backend) */
  customHandler?: (input: {
    prompt: string;
    selectedText: string;
    blockId: string;
  }) => Promise<string>;
}

export interface McpStatus {
  connected: boolean;
  endpoint: string;
}

export async function checkLocalMcpHealth(endpoint = 'http://127.0.0.1:4317'): Promise<McpStatus> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 900);
    const res = await fetch(`${endpoint}/health`, { signal: controller.signal });
    clearTimeout(timer);
    return { connected: res.ok, endpoint };
  } catch {
    return { connected: false, endpoint };
  }
}

function builtInIntentTransform(prompt: string, selectedText: string): string {
  const lower = prompt.toLowerCase();
  const base = selectedText.trim();
  if (!base) return prompt;

  if (lower.includes('özet') || lower.includes('summarize') || lower.includes('kısalt') || lower.includes('shorten')) {
    const sentences = base.split(/(?<=[.!?])\s+/).filter(Boolean);
    return sentences.length > 1 ? sentences[0] : `${base.slice(0, Math.max(40, Math.floor(base.length * 0.65))).trim()}…`;
  }

  if (lower.includes('resmi') || lower.includes('formal') || lower.includes('kurumsal')) {
    return `Bu kapsamda, ${base.charAt(0).toLowerCase()}${base.slice(1).replace(/!+$/, '.')} Süreç W3C standartları ve kurumsal kalite ilkeleri doğrultusunda yürütülmektedir.`;
  }

  if (lower.includes('ingilizce') || lower.includes('english') || lower.includes('translate')) {
    return `[EN] ${base} — Optimized for international technical documentation with TexidorGL WebGL2.`;
  }

  if (lower.includes('büyük') || lower.includes('uppercase')) {
    return base.toUpperCase();
  }

  if (lower.includes('genişlet') || lower.includes('expand') || lower.includes('detay')) {
    return `${base} Ayrıca bu yapı, WebGL2 hızlandırmalı düzen motoru ve W3C CSS katman izolasyonu sayesinde farklı tarayıcılarda tutarlı görünüm ve yüksek performans sunar.`;
  }

  return `${base} (${prompt.trim()} — MCP ile düzenlendi)`;
}

export async function requestMcpSelectionEdit(
  params: { blockId: string; selectedText: string; prompt: string },
  config: McpBridgeConfig = {},
  onStreamChunk?: (partialText: string) => void
): Promise<AiDiffProposal> {
  const endpoint = config.endpoint || 'http://127.0.0.1:4317';
  let proposedText = '';
  let source: AiDiffProposal['source'] = 'builtin';

  if (config.customHandler) {
    proposedText = await config.customHandler(params);
    source = 'custom-ai';
  } else {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(`${endpoint}/edit-selection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          needsProvider?: boolean;
          message?: string;
          proposedText?: string;
        };
        if (data.needsProvider && data.message) {
          throw new Error(data.message);
        }
        if (data.proposedText) {
          proposedText = data.proposedText;
          source = 'local-mcp';
        }
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('LLM')) {
        return {
          id: createBlockId('diff'),
          blockId: params.blockId,
          prompt: params.prompt,
          originalText: params.selectedText,
          proposedText: err.message,
          proposedHtml: escapeHtml(err.message),
          status: 'ready',
          source: 'local-mcp',
        };
      }
      // Fallback to built-in offline intent transformer
    }
  }

  if (!proposedText) {
    proposedText = builtInIntentTransform(params.prompt, params.selectedText);
    source = 'builtin';
  }

  // Smooth streaming callback for inline UX
  if (onStreamChunk) {
    const words = proposedText.split(' ');
    let acc = '';
    for (let i = 0; i < words.length; i++) {
      acc += (i === 0 ? '' : ' ') + words[i];
      onStreamChunk(acc);
      await new Promise((r) => setTimeout(r, 18));
    }
  }

  return {
    id: createBlockId('diff'),
    blockId: params.blockId,
    prompt: params.prompt,
    originalText: params.selectedText,
    proposedText,
    proposedHtml: escapeHtml(proposedText),
    status: 'ready',
    source,
  };
}
