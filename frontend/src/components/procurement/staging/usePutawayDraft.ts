import { useState, useEffect, useCallback } from 'react';
import { PutawayStagedItem, PutawayDraftData } from './putawayModel';

const DRAFT_STORAGE_KEY = 'storage_putaway_dock_draft_v1';

export function usePutawayDraft() {
  const [draftItems, setDraftItems] = useState<PutawayStagedItem[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [isDraftLoaded, setIsDraftLoaded] = useState<boolean>(false);

  // Load draft on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed: PutawayDraftData = JSON.parse(raw);
        if (Array.isArray(parsed.items) && parsed.items.length > 0) {
          setDraftItems(parsed.items);
          setLastSavedAt(parsed.saved_at);
        }
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setIsDraftLoaded(true);
    }
  }, []);

  const saveDraft = useCallback((items: PutawayStagedItem[]) => {
    try {
      const now = new Date().toISOString();
      const payload: PutawayDraftData = { saved_at: now, items };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
      setLastSavedAt(now);
    } catch {
      // Storage quota or private mode
    }
  }, []);

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setLastSavedAt(null);
    } catch {
      // Ignore
    }
  }, []);

  return {
    draftItems,
    lastSavedAt,
    isDraftLoaded,
    saveDraft,
    clearDraft,
  };
}
