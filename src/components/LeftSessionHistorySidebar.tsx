import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Edit3,
  FolderOpen,
  PanelLeftClose,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AppLanguage, SessionHistorySummary } from '../types/study';
import { getTranslations } from '../i18n/translations';

interface LeftSessionHistorySidebarProps {
  language: AppLanguage;
  historySummaries: SessionHistorySummary[];
  activeSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onNewSession: () => void;
  onRenameSession: (sessionId: string, newTitle: string) => void;
  onDeleteSession: (sessionId: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const HistorySidebarBody: React.FC<{
  language: AppLanguage;
  historySummaries: SessionHistorySummary[];
  activeSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onNewSession: () => void;
  onRenameSession: (sessionId: string, newTitle: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onClose: () => void;
  isMobile?: boolean;
}> = ({
  language,
  historySummaries,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onRenameSession,
  onDeleteSession,
  onClose,
  isMobile = false,
}) => {
  const t = getTranslations(language);
  const [searchQuery, setSearchQuery] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return historySummaries;
    return historySummaries.filter(
      (s) =>
        s.deckTitle.toLowerCase().includes(q) ||
        s.subjectCategory.toLowerCase().includes(q)
    );
  }, [historySummaries, searchQuery]);

  // Group sessions cleanly by Subject while preserving recency order
  const subjectGroups = useMemo(() => {
    const map = new Map<string, SessionHistorySummary[]>();
    for (const sess of filteredSessions) {
      const key = sess.subjectCategory || 'General';
      const existing = map.get(key);
      if (existing) {
        existing.push(sess);
      } else {
        map.set(key, [sess]);
      }
    }
    return Array.from(map.entries());
  }, [filteredSessions]);

  const handleCommitRename = (sessionId: string) => {
    const trimmed = renameValue.trim();
    if (trimmed) {
      onRenameSession(sessionId, trimmed);
    }
    setRenamingId(null);
    setRenameValue('');
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-surface)]">
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <FolderOpen
            className="w-4 h-4 text-[var(--accent-primary)] shrink-0"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="font-display text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
              {t.sessionHistory.title}
            </div>
            <div className="font-mono text-[10px] text-[var(--text-muted)] truncate">
              {t.sessionHistory.subtitle} ({historySummaries.length})
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
        >
          {isMobile ? <X className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      {/* New Session + Search */}
      <div className="p-3 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNewSession();
            if (isMobile) onClose();
          }}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.sessionHistory.newSessionBtn}</span>
        </button>

        {historySummaries.length > 0 && (
          <div className="relative flex items-center">
            <Search
              className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.sessionHistory.searchPlaceholder}
              className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        )}
      </div>

      {/* Subject-Grouped Study Session List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {historySummaries.length === 0 ? (
          <div className="p-3 border border-dashed border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[2px] text-xs text-[var(--text-muted)] space-y-1.5">
            <div className="font-medium text-[var(--text-primary)]">
              {t.sessionHistory.emptyTitle}
            </div>
            <p className="text-[11px] leading-relaxed">{t.sessionHistory.emptyDesc}</p>
          </div>
        ) : subjectGroups.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] px-1">{t.sessionHistory.noMatches}</p>
        ) : (
          subjectGroups.map(([subject, sessions]) => (
            <div key={subject} className="space-y-1.5">
              <div className="px-1 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)] truncate">
                  {subject}
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                  {sessions.length}
                </span>
              </div>

              <div className="space-y-1">
                {sessions.map((sess) => {
                  const isActive = sess.id === activeSessionId;
                  const isRenaming = renamingId === sess.id;

                  return (
                    <div
                      key={sess.id}
                      className={`p-2 border rounded-[2px] text-xs transition-colors ${
                        isActive
                          ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                          : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)]'
                      }`}
                    >
                      {isRenaming ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleCommitRename(sess.id);
                          }}
                          className="flex items-center gap-1"
                        >
                          <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            autoFocus
                            className="flex-1 min-w-0 px-1.5 py-0.5 text-xs bg-[var(--bg-surface)] border border-[var(--accent-primary)] rounded-[2px] text-[var(--text-primary)] focus:outline-none"
                          />
                          <button
                            type="submit"
                            aria-label={t.common.save}
                            className="p-1 text-[var(--accent-pass)] cursor-pointer shrink-0"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      ) : (
                        <div className="flex items-start justify-between gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSession(sess.id);
                              if (isMobile) onClose();
                            }}
                            className="flex-1 text-left min-w-0 flex items-start gap-2 cursor-pointer"
                          >
                            <BookOpen
                              className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="font-medium text-[var(--text-primary)] truncate leading-snug">
                                {sess.deckTitle}
                              </div>
                              <div className="mt-1 flex items-center gap-1.5 font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                                <span>
                                  {t.sessionHistory.stepsProgress(
                                    sess.completedCount,
                                    sess.totalSteps
                                  )}
                                </span>
                                <span>·</span>
                                <span
                                  className={
                                    sess.isFinished
                                      ? 'text-[var(--accent-pass)]'
                                      : 'text-[var(--accent-primary)]'
                                  }
                                >
                                  {sess.isFinished
                                    ? t.sessionHistory.completedBadge
                                    : t.sessionHistory.inProgressBadge}
                                </span>
                              </div>
                            </div>
                          </button>

                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setRenamingId(sess.id);
                                setRenameValue(sess.deckTitle);
                              }}
                              aria-label={t.common.rename}
                              className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteSession(sess.id)}
                              aria-label={t.common.delete}
                              className="p-1 text-[var(--text-muted)] hover:text-[var(--accent-fail)] cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const LeftSessionHistorySidebar: React.FC<LeftSessionHistorySidebarProps> = (props) => {
  const t = getTranslations(props.language);
  if (!props.isOpen) return null;

  return (
    <>
      {/* Desktop / iPad Landscape Docked Left Sidebar */}
      <aside
        aria-label={t.sessionHistory.title}
        className="hidden lg:block w-[272px] shrink-0 border-r border-[var(--border-hairline)] h-[calc(100vh-7.25rem)] sticky top-[7.25rem]"
      >
        <HistorySidebarBody {...props} />
      </aside>

      {/* Mobile / Portrait Tablet Slide-Over Left Drawer */}
      <div
        className="lg:hidden fixed inset-0 z-50 bg-black/60 flex justify-start"
        role="dialog"
        aria-modal="true"
        aria-label={t.sessionHistory.title}
      >
        <div className="w-[300px] max-w-[85vw] h-full border-r border-[var(--border-hairline)]">
          <HistorySidebarBody {...props} isMobile />
        </div>
        <button
          type="button"
          aria-label={t.common.close}
          onClick={props.onClose}
          className="flex-1 cursor-default"
        />
      </div>
    </>
  );
};
