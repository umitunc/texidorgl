import React, { useCallback, useRef, useState } from 'react';
import { Check, Pencil, Save, X } from 'lucide-react';
import { getMessages, type TexidorLocale } from '../modules/i18n';

export interface PageSavePayload {
  html: string;
  savedAt: number;
}

export interface TexidorPageEditorProps {
  /** Only shows the floating circular Edit FAB & tools when true (e.g. isAdmin) */
  enabled?: boolean;
  locale?: TexidorLocale;
  /** Optional REST endpoint to automatically PUT/POST edited HTML */
  saveEndpoint?: string;
  saveMethod?: 'POST' | 'PUT' | 'PATCH';
  saveHeaders?: Record<string, string>;
  /** Custom async save handler (overrides saveEndpoint if provided) */
  onSave?: (payload: PageSavePayload) => Promise<void> | void;
  children: React.ReactNode;
}

export const TexidorPageEditor: React.FC<TexidorPageEditorProps> = ({
  enabled = false,
  locale = 'tr',
  saveEndpoint,
  saveMethod = 'PUT',
  saveHeaders,
  onSave,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const isTR = locale === 'tr';
  const messages = getMessages(locale);

  const handleSave = useCallback(async () => {
    const html = containerRef.current?.innerHTML || '';
    const payload: PageSavePayload = { html, savedAt: Date.now() };
    setSaving(true);
    setSavedOk(false);
    try {
      if (onSave) {
        await onSave(payload);
      } else if (saveEndpoint) {
        const res = await fetch(saveEndpoint, {
          method: saveMethod,
          headers: { 'Content-Type': 'application/json', ...saveHeaders },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      }
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 2200);
    } finally {
      setSaving(false);
    }
  }, [onSave, saveEndpoint, saveHeaders, saveMethod]);

  if (!enabled) {
    return <>{children}</>;
  }

  return (
    <div style={{ position: 'relative' }}>
      <div
        ref={containerRef}
        contentEditable={editing}
        suppressContentEditableWarning
        className={editing ? 'live-editable' : undefined}
        style={editing ? { padding: 10, borderRadius: 12 } : undefined}
      >
        {children}
      </div>

      <div
        data-tx-inspector-ui="true"
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          zIndex: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        {editing && (
          <button
            type="button"
            className="tx-btn tx-primary"
            disabled={saving}
            onClick={() => void handleSave()}
            title={isTR ? 'Değişiklikleri Backend’e Kaydet' : 'Save Changes to Backend'}
          >
            {savedOk ? <Check size={13} /> : <Save size={13} />}
            <span>
              {saving
                ? isTR ? 'Kaydediliyor...' : 'Saving...'
                : savedOk
                  ? isTR ? 'Kaydedildi' : 'Saved'
                  : isTR ? 'Backend’e Kaydet' : 'Save to Backend'}
            </span>
          </button>
        )}
        <button
          type="button"
          className="tx-btn"
          style={{
            width: 34,
            height: 34,
            padding: 0,
            borderRadius: '9999px',
            justifyContent: 'center',
            background: editing ? '#f4726a' : 'linear-gradient(135deg, #6e5cf6 0%, #f4726a 100%)',
            color: '#ffffff',
            border: 0,
          }}
          onClick={() => setEditing((v) => !v)}
          title={editing ? (isTR ? 'Düzenlemeyi Kapat' : 'Exit Edit') : messages.modeWysiwyg}
          aria-label="Toggle Admin Page Edit"
        >
          {editing ? <X size={15} /> : <Pencil size={14} />}
        </button>
      </div>
    </div>
  );
};
