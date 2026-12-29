import React from 'react';
import { ArrowLeft, BookOpen, Moon, Sun } from 'lucide-react';
import { TexidorEditor } from '../editor';
import { HERO_DEMO_MARKDOWN_EN, HERO_DEMO_MARKDOWN_TR } from './demoContent';
import { TexidorGLLogo } from './TexidorGLLogo';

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
      className={`portal-root portal-grid-bg ${isDark ? '' : 'portal-light'}`}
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
              <TexidorGLLogo size={28} />
              <span>TexidorGL Studio</span>
            </div>
          </div>

          <div className="portal-nav">
            <button type="button" className="portal-btn" onClick={onOpenDocs}>
              <BookOpen size={14} />
              {isTR ? 'Dokümanlar' : 'Docs'}
            </button>
            <div className="portal-lang-switch" role="group" aria-label="Language">
              <button
                type="button"
                className={`portal-lang-btn ${lang === 'tr' ? 'is-active' : ''}`}
                onClick={() => lang !== 'tr' && onToggleLang()}
              >
                TR
              </button>
              <button
                type="button"
                className={`portal-lang-btn ${lang === 'en' ? 'is-active' : ''}`}
                onClick={() => lang !== 'en' && onToggleLang()}
              >
                EN
              </button>
            </div>
            <button type="button" className="portal-btn" onClick={onToggleTheme}>
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>
      </header>

      <div style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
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
