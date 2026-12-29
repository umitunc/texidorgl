export type TexidorLocale = 'tr' | 'en' | (string & {});

export interface TexidorMessages {
  modeWysiwyg: string;
  modeMarkdown: string;
  modeHtml: string;
  modeSplit: string;
  modeWebGLPreview: string;
  undo: string;
  redo: string;
  bold: string;
  italic: string;
  underline: string;
  strike: string;
  inlineCode: string;
  link: string;
  heading1: string;
  heading2: string;
  heading3: string;
  paragraph: string;
  bulletList: string;
  orderedList: string;
  taskList: string;
  blockquote: string;
  codeBlock: string;
  table: string;
  image: string;
  mermaid: string;
  divider: string;
  alignLeft: string;
  alignCenter: string;
  alignRight: string;
  findReplace: string;
  mcpPrompt: string;
  mcpPlaceholder: string;
  mcpRun: string;
  mcpAccept: string;
  mcpReject: string;
  mcpRegenerate: string;
  mcpConnected: string;
  mcpStandalone: string;
  uploadTitle: string;
  uploadBase64: string;
  uploadBackend: string;
  uploadDropHint: string;
  uploadEndpointLabel: string;
  uploadCancel: string;
  uploadInsert: string;
  importHtmlPage: string;
  exportHtml: string;
  exportMarkdown: string;
  words: string;
  chars: string;
  blocks: string;
  minRead: string;
  collabOnline: string;
  collabOpenTab: string;
  backendLabel: string;
  mermaidEditCode: string;
  mermaidHideCode: string;
  mermaidError: string;
  placeholder: string;
  findPlaceholder: string;
  replacePlaceholder: string;
  replaceAll: string;
  replacedCount: string;
  addBlock: string;
  deleteBlock: string;
  mcpModalTitle: string;
  mcpModalSubtitle: string;
  mcpModalNotConnected: string;
  mcpModalConnectedMsg: string;
  mcpModalStep1: string;
  mcpModalStep2: string;
  mcpModalStep3: string;
  mcpModalRetry: string;
  mcpModalContinueDemo: string;
  mcpModalQuickCmd: string;
  mcpHowToConnect: string;
}

const TR_MESSAGES: TexidorMessages = {
  modeWysiwyg: 'Görsel (W3C)',
  modeMarkdown: 'Markdown',
  modeHtml: 'HTML Kaynak',
  modeSplit: 'Bölünmüş',
  modeWebGLPreview: 'WebGL2 Tuval',
  undo: 'Geri Al',
  redo: 'Yinele',
  bold: 'Kalın',
  italic: 'İtalik',
  underline: 'Altı Çizili',
  strike: 'Üstü Çizili',
  inlineCode: 'Satır İçi Kod',
  link: 'Bağlantı Ekle',
  heading1: 'Başlık 1',
  heading2: 'Başlık 2',
  heading3: 'Başlık 3',
  paragraph: 'Paragraf',
  bulletList: 'Madde İşaretli Liste',
  orderedList: 'Numaralı Liste',
  taskList: 'Görev Listesi',
  blockquote: 'Alıntı',
  codeBlock: 'Kod Bloğu',
  table: 'Tablo',
  image: 'Görsel Yükle',
  mermaid: 'Mermaid Diyagramı',
  divider: 'Ayırıcı Çizgi',
  alignLeft: 'Sola Hizala',
  alignCenter: 'Ortala',
  alignRight: 'Sağa Hizala',
  findReplace: 'Bul & Değiştir',
  mcpPrompt: 'MCP ile Düzenle (Ctrl+K)',
  mcpPlaceholder: 'Seçili paragraf için niyetinizi yazın (örn. daha resmi yap, özetle, İngilizceye çevir)...',
  mcpRun: 'Uygula',
  mcpAccept: 'Kabul Et',
  mcpReject: 'Reddet',
  mcpRegenerate: 'Yenile',
  mcpConnected: 'Yerel MCP Bağlı',
  mcpStandalone: 'Yerleşik AI/MCP Modu',
  uploadTitle: 'Görsel Ekle (Base64 / Backend)',
  uploadBase64: 'Base64 (Anında Göm)',
  uploadBackend: 'Backend Pre-Production Yükle',
  uploadDropHint: 'Görseli sürükleyip bırakın veya seçin (PNG, JPG, WebP, SVG)',
  uploadEndpointLabel: 'Pre-Production Yükleme Adresi (Endpoint)',
  uploadCancel: 'İptal',
  uploadInsert: 'Belgeye Ekle',
  importHtmlPage: 'HTML Sayfası İçe Aktar',
  exportHtml: 'W3C HTML İndir',
  exportMarkdown: 'Markdown İndir',
  words: 'kelime',
  chars: 'karakter',
  blocks: 'blok',
  minRead: 'dk okuma',
  collabOnline: 'aktif kullanıcı',
  collabOpenTab: 'Yeni Sekmede Test Et',
  backendLabel: 'Motor',
  mermaidEditCode: 'Kodu Düzenle',
  mermaidHideCode: 'Kodu Gizle',
  mermaidError: 'Mermaid sözdizimi hatası',
  placeholder: 'Yazmaya başlayın veya "/" ile blok ekleyin...',
  findPlaceholder: 'Aranacak metin...',
  replacePlaceholder: 'Yeni metin...',
  replaceAll: 'Tümünü Değiştir',
  replacedCount: 'eşleşme değiştirildi',
  addBlock: 'Blok Ekle',
  deleteBlock: 'Bloğu Sil',
  mcpModalTitle: 'Yerel MCP Sunucusuna Bağlan',
  mcpModalSubtitle: 'Seçtiğiniz öğeyi doğrudan niyetinizi yazarak düzenlemek için TexidorGL yerel MCP sunucusunu yapay zeka aracınıza bağlayın.',
  mcpModalNotConnected: 'Yerel MCP sunucusu algılanamadı (http://127.0.0.1:4317)',
  mcpModalConnectedMsg: 'Yerel MCP sunucusu başarıyla bağlandı!',
  mcpModalStep1: '1. Aşağıdan aracınızı seçip JSON ayarını kopyalayın.',
  mcpModalStep2: '2. İlgili MCP yapılandırma dosyasına yapıştırıp kaydedin.',
  mcpModalStep3: '3. Veya terminalden tek komutla yerel köprüyü başlatın:',
  mcpModalRetry: 'Bağlantıyı Kontrol Et',
  mcpModalContinueDemo: 'Yerleşik Modla Devam Et',
  mcpModalQuickCmd: 'Hızlı Terminal Başlatma',
  mcpHowToConnect: 'Nasıl Bağlarım?',
};

const EN_MESSAGES: TexidorMessages = {
  modeWysiwyg: 'Visual (W3C)',
  modeMarkdown: 'Markdown',
  modeHtml: 'HTML Source',
  modeSplit: 'Split View',
  modeWebGLPreview: 'WebGL2 Canvas',
  undo: 'Undo',
  redo: 'Redo',
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strike: 'Strikethrough',
  inlineCode: 'Inline Code',
  link: 'Insert Link',
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  paragraph: 'Paragraph',
  bulletList: 'Bullet List',
  orderedList: 'Ordered List',
  taskList: 'Task List',
  blockquote: 'Blockquote',
  codeBlock: 'Code Block',
  table: 'Table',
  image: 'Upload Image',
  mermaid: 'Mermaid Diagram',
  divider: 'Divider',
  alignLeft: 'Align Left',
  alignCenter: 'Align Center',
  alignRight: 'Align Right',
  findReplace: 'Find & Replace',
  mcpPrompt: 'Edit with MCP (Ctrl+K)',
  mcpPlaceholder: 'Describe your editing intent for the selected paragraph (e.g. formalize, summarize, translate)...',
  mcpRun: 'Run',
  mcpAccept: 'Accept',
  mcpReject: 'Reject',
  mcpRegenerate: 'Retry',
  mcpConnected: 'Local MCP Connected',
  mcpStandalone: 'Built-in AI/MCP Mode',
  uploadTitle: 'Insert Image (Base64 / Backend)',
  uploadBase64: 'Base64 (Instant Embed)',
  uploadBackend: 'Pre-Production Backend Upload',
  uploadDropHint: 'Drag & drop an image or click to browse (PNG, JPG, WebP, SVG)',
  uploadEndpointLabel: 'Pre-Production Upload Endpoint',
  uploadCancel: 'Cancel',
  uploadInsert: 'Insert Image',
  importHtmlPage: 'Import HTML Page',
  exportHtml: 'Export W3C HTML',
  exportMarkdown: 'Export Markdown',
  words: 'words',
  chars: 'chars',
  blocks: 'blocks',
  minRead: 'min read',
  collabOnline: 'active peers',
  collabOpenTab: 'Open Sync Tab',
  backendLabel: 'Engine',
  mermaidEditCode: 'Edit Code',
  mermaidHideCode: 'Hide Code',
  mermaidError: 'Mermaid syntax error',
  placeholder: 'Start typing or press "/" to insert a block...',
  findPlaceholder: 'Find text...',
  replacePlaceholder: 'Replace with...',
  replaceAll: 'Replace All',
  replacedCount: 'matches replaced',
  addBlock: 'Add Block',
  deleteBlock: 'Delete Block',
  mcpModalTitle: 'Connect Local MCP Server',
  mcpModalSubtitle: 'Connect the TexidorGL local MCP server to your AI assistant to edit any selected element by describing your intent.',
  mcpModalNotConnected: 'Local MCP server not detected (http://127.0.0.1:4317)',
  mcpModalConnectedMsg: 'Local MCP server connected successfully!',
  mcpModalStep1: '1. Pick your AI client below and copy the JSON snippet.',
  mcpModalStep2: '2. Paste it into your MCP configuration file and save.',
  mcpModalStep3: '3. Or start the local bridge directly from your terminal:',
  mcpModalRetry: 'Check Connection',
  mcpModalContinueDemo: 'Continue in Built-in Mode',
  mcpModalQuickCmd: 'Quick Terminal Start',
  mcpHowToConnect: 'How to Connect?',
};

const LOCALE_REGISTRY = new Map<string, TexidorMessages>([
  ['tr', TR_MESSAGES],
  ['en', EN_MESSAGES],
]);

export function registerLocale(locale: string, messages: Partial<TexidorMessages>): void {
  const base = LOCALE_REGISTRY.get(locale) || EN_MESSAGES;
  LOCALE_REGISTRY.set(locale, { ...base, ...messages });
}

export function getMessages(locale: TexidorLocale = 'tr'): TexidorMessages {
  return LOCALE_REGISTRY.get(locale) || EN_MESSAGES;
}

export function listLocales(): string[] {
  return Array.from(LOCALE_REGISTRY.keys());
}
