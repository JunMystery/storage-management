import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { UniversalDialog } from '../components/common/UniversalDialog';

export type DialogVariant = 'info' | 'success' | 'warning' | 'error' | 'danger';

export interface AlertDialogOptions {
  title?: string;
  message: string;
  type?: DialogVariant;
  okText?: string;
}

export interface ConfirmDialogOptions {
  title?: string;
  message: string;
  type?: DialogVariant;
  confirmText?: string;
  cancelText?: string;
}

export interface PromptDialogOptions {
  title?: string;
  message: string;
  defaultValue?: string;
  placeholder?: string;
  confirmText?: string;
  cancelText?: string;
}

export interface ActiveDialogState {
  mode: 'alert' | 'confirm' | 'prompt';
  title?: string;
  message: string;
  type: DialogVariant;
  defaultValue?: string;
  placeholder?: string;
  confirmText?: string;
  cancelText?: string;
  resolve: (value?: any) => void;
}

interface DialogContextType {
  alert: (options: AlertDialogOptions | string, type?: DialogVariant) => Promise<void>;
  confirm: (options: ConfirmDialogOptions | string, type?: DialogVariant) => Promise<boolean>;
  prompt: (options: PromptDialogOptions | string, defaultValue?: string) => Promise<string | null>;
}

const DialogContext = createContext<DialogContextType | null>(null);

let globalDispatcher: DialogContextType | null = null;

export const dialog: DialogContextType = {
  alert: (opts, type) => (globalDispatcher ? globalDispatcher.alert(opts, type) : Promise.resolve()),
  confirm: (opts, type) => (globalDispatcher ? globalDispatcher.confirm(opts, type) : Promise.resolve(false)),
  prompt: (opts, def) => (globalDispatcher ? globalDispatcher.prompt(opts, def) : Promise.resolve(null)),
};

export const DialogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState<ActiveDialogState[]>([]);

  const dismissCurrent = useCallback((result?: any) => {
    setQueue((prev) => {
      if (prev.length === 0) return prev;
      const [current, ...rest] = prev;
      current.resolve(result);
      return rest;
    });
  }, []);

  const alert = useCallback((options: AlertDialogOptions | string, type: DialogVariant = 'info') => {
    return new Promise<void>((resolve) => {
      const opts = typeof options === 'string' ? { message: options, type } : options;
      setQueue((prev) => [
        ...prev,
        {
          mode: 'alert',
          title: opts.title,
          message: opts.message,
          type: opts.type || type,
          confirmText: opts.okText,
          resolve: () => resolve(),
        },
      ]);
    });
  }, []);

  const confirm = useCallback((options: ConfirmDialogOptions | string, type: DialogVariant = 'warning') => {
    return new Promise<boolean>((resolve) => {
      const opts = typeof options === 'string' ? { message: options, type } : options;
      setQueue((prev) => [
        ...prev,
        {
          mode: 'confirm',
          title: opts.title,
          message: opts.message,
          type: opts.type || type,
          confirmText: opts.confirmText,
          cancelText: opts.cancelText,
          resolve: (result: boolean) => resolve(Boolean(result)),
        },
      ]);
    });
  }, []);

  const prompt = useCallback((options: PromptDialogOptions | string, defaultValue = '') => {
    return new Promise<string | null>((resolve) => {
      const opts = typeof options === 'string' ? { message: options, defaultValue } : options;
      setQueue((prev) => [
        ...prev,
        {
          mode: 'prompt',
          title: opts.title,
          message: opts.message,
          type: 'info',
          defaultValue: opts.defaultValue ?? defaultValue,
          placeholder: opts.placeholder,
          confirmText: opts.confirmText,
          cancelText: opts.cancelText,
          resolve: (result: string | null) => resolve(result),
        },
      ]);
    });
  }, []);

  const contextValue = { alert, confirm, prompt };

  useEffect(() => {
    globalDispatcher = contextValue;
    // Fallback safety net: redirect any legacy unmigrated window.alert to universal dialog
    const originalAlert = window.alert;
    window.alert = (msg?: any) => {
      alert(String(msg ?? ''), 'info');
    };
    return () => {
      globalDispatcher = null;
      window.alert = originalAlert;
    };
  }, [alert]);

  const activeDialog = queue[0] || null;

  return (
    <DialogContext.Provider value={contextValue}>
      {children}
      {activeDialog && (
        <UniversalDialog
          key={queue.length + '-' + activeDialog.message}
          dialog={activeDialog}
          onClose={() => {
            if (activeDialog.mode === 'alert') dismissCurrent(undefined);
            else if (activeDialog.mode === 'confirm') dismissCurrent(false);
            else dismissCurrent(null);
          }}
          onConfirm={(val) => dismissCurrent(val)}
        />
      )}
    </DialogContext.Provider>
  );
};

export const useDialog = () => {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error('useDialog must be used within a DialogProvider');
  return ctx;
};
