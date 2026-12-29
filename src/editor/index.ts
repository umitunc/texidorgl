export { TexidorEditor, type TexidorEditorProps } from './ui/TexidorEditor';
export { WebGLCanvasSurface, type WebGLCanvasSurfaceProps } from './ui/WebGLCanvasSurface';
export { SyntaxCodeEditor, type SyntaxCodeEditorProps } from './ui/SyntaxCodeEditor';
export { highlightSyntax, type HighlightLang } from './ui/SyntaxHighlighter';
export type { EditorViewMode } from './ui/TexidorToolbar';

export * from './core';
export * from './renderer';
export {
  getMessages,
  listLocales,
  registerLocale,
  type TexidorLocale,
  type TexidorMessages,
} from './modules/i18n';
export {
  readFileAsBase64,
  uploadImageAsset,
  type ImageUploadConfig,
  type ImageUploadMode,
  type ImageUploadResult,
} from './modules/ImageUploadManager';
export {
  CollaborationManager,
  type CollabPeer,
  type CollaborationConfig,
} from './modules/CollaborationManager';
export {
  checkLocalMcpHealth,
  requestMcpSelectionEdit,
  type McpBridgeConfig,
  type McpStatus,
} from './modules/McpAiBridge';
export { MermaidBlock, MERMAID_TEMPLATES, type MermaidBlockProps } from './modules/MermaidBlock';
