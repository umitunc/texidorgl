import React from 'react';
import { ArrowLeft, BookOpen, Globe, Layers, Moon, Sun } from 'lucide-react';
import { TexidorEditor } from '../editor';
import { HERO_DEMO_MARKDOWN_EN, HERO_DEMO_MARKDOWN_TR } from './demoContent';

export interface StudioPageProps {
  isDark: boolean;
  lang: 'tr' | 'en';
  onGoHome: () => void;
  onOpenDocs: () => void;
  onToggleTheme: () => void;
  onToggleLang: () => void;
}

export const StudioPage: React.FC<StudioPageProps> = ({
  isDark,
  lang,
  onGoHome,
  onOpenDocs,
  onToggleTheme,
  onToggleLang,
}) => {
  const isTR = lang === 'tr';

  return (
    <div
      className={`portal-root ${isDark ? '' : 'portal-light'}`}
      style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}
    >
      <header className="portal-header">
        <div className="portal-header-inner" style={{ maxWidth: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" className="portal-btn" onClick={onGoHome}>
              <ArrowLeft size={14} />
              {isTR ? 'Ana Sayfa' : 'Home'}
            </button>
            <div className="portal-brand" onClick={onGoHome}>
              <Layers size={18} color="#6366f1" />
              <span>TexidorGL Studio</span>
            </div>
          </div>

          <div className="portal-nav">
            <button type="button" className="portal-btn" onClick={onOpenDocs}>
              <BookOpen size={14} />
              {isTR ? 'Dokümanlar' : 'Docs'}
            </button>
            <button type="button" className="portal-btn" onClick={onToggleLang}>
              <Globe size={14} />
              {lang.toUpperCase()}
            </button>
            <button type="button" className="portal-btn" onClick={onToggleTheme}>
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>
      </header>

      <div style={{ flex: 1, padding: 14, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <TexidorEditor
          key={lang}
          locale={lang}
          theme={isDark ? 'dark' : 'light'}
          collabRoom="texidorgl-studio-live"
          height="100%"
          initialMarkdown={isTR ? HERO_DEMO_MARKDOWN_TR : HERO_DEMO_MARKDOWN_EN}
        />
      </div>
    </div>
  );
};
