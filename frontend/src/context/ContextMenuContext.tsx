import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface ContextMenuAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: 'default' | 'primary' | 'danger' | 'warning';
  disabled?: boolean;
  divider?: boolean;
}

interface ContextMenuState {
  isOpen: boolean;
  x: number;
  y: number;
  title?: string;
  actions: ContextMenuAction[];
}

interface ContextMenuContextType {
  openContextMenu: (e: React.MouseEvent, actions: ContextMenuAction[], title?: string) => void;
  closeContextMenu: () => void;
}

const ContextMenuContext = createContext<ContextMenuContextType | null>(null);

export const ContextMenuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [menu, setMenu] = useState<ContextMenuState>({
    isOpen: false,
    x: 0,
    y: 0,
    actions: [],
  });

  const closeContextMenu = useCallback(() => {
    setMenu((prev) => (prev.isOpen ? { ...prev, isOpen: false } : prev));
  }, []);

  const openContextMenu = useCallback(
    (e: React.MouseEvent, actions: ContextMenuAction[], title?: string) => {
      e.preventDefault();
      e.stopPropagation();

      if (!actions || actions.length === 0) return;

      // Adjust coordinate boundaries
      const screenW = window.innerWidth;
      const screenH = window.innerHeight;
      const menuW = 200;
      const menuH = actions.length * 36 + 40;

      const x = e.clientX + menuW > screenW ? screenW - menuW - 10 : e.clientX;
      const y = e.clientY + menuH > screenH ? screenH - menuH - 10 : e.clientY;

      setMenu({
        isOpen: true,
        x: Math.max(10, x),
        y: Math.max(10, y),
        title,
        actions,
      });
    },
    []
  );

  useEffect(() => {
    if (!menu.isOpen) return;

    const handleGlobalClick = () => {
      closeContextMenu();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeContextMenu();
    };

    window.addEventListener('click', handleGlobalClick);
    window.addEventListener('contextmenu', handleGlobalClick);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('click', handleGlobalClick);
      window.removeEventListener('contextmenu', handleGlobalClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menu.isOpen, closeContextMenu]);

  return (
    <ContextMenuContext.Provider value={{ openContextMenu, closeContextMenu }}>
      {children}
      {menu.isOpen && (
        <div
          style={{ top: menu.y, left: menu.x }}
          className="fixed z-[999] min-w-[190px] max-w-[240px] bg-surface-elevated/95 backdrop-blur-md border border-border rounded-xl shadow-2xl py-1.5 overflow-hidden animate-modal-pop select-none"
          onClick={(e) => e.stopPropagation()}
        >
          {menu.title && (
            <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-border/60 mb-1 truncate">
              {menu.title}
            </div>
          )}
          <div className="space-y-0.5 px-1">
            {menu.actions.map((act) => {
              const isDanger = act.variant === 'danger';
              const isPrimary = act.variant === 'primary';
              return (
                <React.Fragment key={act.id}>
                  {act.divider && <div className="my-1 border-t border-border/50" />}
                  <button
                    type="button"
                    disabled={act.disabled}
                    onClick={() => {
                      closeContextMenu();
                      act.onClick();
                    }}
                    className={`w-full flex items-center space-x-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 active:scale-95 text-left disabled:opacity-40 disabled:cursor-not-allowed ${
                      isDanger
                        ? 'text-rose-400 hover:bg-rose-500/15 hover:text-rose-300'
                        : isPrimary
                        ? 'text-emerald-400 hover:bg-emerald-500/15 hover:text-emerald-300'
                        : 'text-slate-200 hover:bg-surface hover:text-foreground'
                    }`}
                  >
                    {act.icon && <span className="w-4 h-4 flex items-center justify-center shrink-0">{act.icon}</span>}
                    <span className="truncate flex-1">{act.label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}
    </ContextMenuContext.Provider>
  );
};

export const useContextMenu = () => {
  const ctx = useContext(ContextMenuContext);
  if (!ctx) {
    throw new Error('useContextMenu must be used within a ContextMenuProvider');
  }
  return ctx;
};
