import React, { useCallback, useEffect, useState } from 'react';
import { DocsPortal, type DocsTopicId } from './portal/DocsPortal';
import { LandingPage } from './portal/LandingPage';
import { StudioPage } from './portal/StudioPage';

type RouteState =
  | { view: 'landing' }
  | { view: 'studio' }
  | { view: 'docs'; topic: DocsTopicId };

const VALID_TOPICS = new Set<DocsTopicId>([
  'getting-started',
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

export const App: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : { view: 'landing' }
  );
  const [isDark, setIsDark] = useState<boolean>(true);
  const [lang, setLang] = useState<'tr' | 'en'>('tr');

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
