import React, { useCallback, useEffect, useState } from 'react';
import { DocsPortal, type DocsTopicId } from './portal/DocsPortal';
import { LandingPage } from './portal/LandingPage';
import { StudioPage } from './portal/StudioPage';
import { useSeoMeta } from './portal/useSeoMeta';

type RouteState =
  | { view: 'landing' }
  | { view: 'studio' }
  | { view: 'docs'; topic: DocsTopicId };

const VALID_TOPICS = new Set<DocsTopicId>([
  'getting-started',
  'live-page-editor',
  'webgl2-engine',
  'html-w3c',
  'markdown-mermaid',
  'image-upload',
  'mcp-ai',
  'collaboration',
  'i18n-css',
]);

function parseRoute(pathname: string): RouteState {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/studio') return { view: 'studio' };
  if (clean === '/docs') return { view: 'docs', topic: 'getting-started' };
  if (clean.startsWith('/docs/')) {
    const slug = clean.slice('/docs/'.length) as DocsTopicId;
    return { view: 'docs', topic: VALID_TOPICS.has(slug) ? slug : 'getting-started' };
  }
  return { view: 'landing' };
}

const THEME_STORAGE_KEY = 'texidorgl-theme';

function readInitialTheme(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light') return false;
    if (saved === 'dark') return true;
  } catch {
    // Ignore storage access errors
  }
  return true;
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : { view: 'landing' }
  );
  const [isDark, setIsDark] = useState<boolean>(readInitialTheme);
  const [lang, setLang] = useState<'tr' | 'en'>('tr');

  useEffect(() => {
    const mode = isDark ? 'dark' : 'light';
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore storage access errors
    }
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.style.colorScheme = mode;
  }, [isDark]);

  const navigate = useCallback((path: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
    }
    setRoute(parseRoute(path));
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const seoMeta =
    route.view === 'studio'
      ? {
          title: lang === 'tr' ? 'TexidorGL Studio — Canlı WebGL2 HTML, Markdown & Mermaid Çalışma Alanı' : 'TexidorGL Studio — Live WebGL2 HTML, Markdown & Mermaid Workspace',
          description: lang === 'tr'
            ? 'Tam ekran WebGL2/WebGPU hızlandırmalı HTML5, Markdown, Mermaid, yerel MCP AI Diff ve Yjs CRDT canlı çalışma stüdyosu.'
            : 'Full-screen WebGL2/WebGPU accelerated HTML5, Markdown, Mermaid, local MCP AI Diff, and Yjs CRDT studio.',
          path: '/studio',
        }
      : route.view === 'docs'
        ? {
            title: `TexidorGL Docs — ${route.topic} | WebGL2 HTML & MCP Editor`,
            description: lang === 'tr'
              ? 'TexidorGL kurulum, WebGL2/WebGPU motoru, W3C HTML5, Markdown, Mermaid, Base64/Backend resim yükleme, yerel MCP sunucusu ve CRDT canlı dokümantasyonu.'
              : 'TexidorGL documentation with interactive demos for WebGL2/WebGPU, W3C HTML5, Markdown, Mermaid, image upload, local MCP, and Yjs CRDT.',
            path: `/docs/${route.topic}`,
          }
        : {
            title: lang === 'tr'
              ? 'TexidorGL — React İçin Modern WebGL2 & W3C HTML Editörü'
              : 'TexidorGL — Modern WebGL2 & W3C HTML Editor for React',
            description: lang === 'tr'
              ? 'Klasik WYSIWYG HTML editörlerinin tüm özelliklerini WebGL2 hızıyla sunan modern React HTML5 editörü: W3C CSS uyumu, canlı sayfa/grid düzenleme, Markdown, Mermaid, Yjs CRDT ve yerel MCP.'
              : 'Modern WebGL2-accelerated React HTML5 WYSIWYG editor with all classic rich-text tools plus W3C CSS fidelity, live page/grid editing, Markdown, Mermaid, Yjs CRDT, and local MCP.',
            path: '/',
          };

  useSeoMeta({ ...seoMeta, lang });

  if (route.view === 'studio') {
    return (
      <StudioPage
        isDark={isDark}
        lang={lang}
        onGoHome={() => navigate('/')}
        onOpenDocs={() => navigate('/docs/getting-started')}
        onToggleTheme={() => setIsDark((v) => !v)}
        onToggleLang={() => setLang((l) => (l === 'tr' ? 'en' : 'tr'))}
      />
    );
  }

  if (route.view === 'docs') {
    return (
      <DocsPortal
        topic={route.topic}
        isDark={isDark}
        lang={lang}
        onSelectTopic={(t) => navigate(`/docs/${t}`)}
        onGoHome={() => navigate('/')}
        onOpenStudio={() => navigate('/studio')}
        onToggleTheme={() => setIsDark((v) => !v)}
        onToggleLang={() => setLang((l) => (l === 'tr' ? 'en' : 'tr'))}
      />
    );
  }

  return (
    <LandingPage
      isDark={isDark}
      lang={lang}
      onOpenDocs={(t) => navigate(`/docs/${t || 'getting-started'}`)}
      onOpenStudio={() => navigate('/studio')}
      onToggleTheme={() => setIsDark((v) => !v)}
      onToggleLang={() => setLang((l) => (l === 'tr' ? 'en' : 'tr'))}
    />
  );
};

export default App;
