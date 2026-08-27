/**
 * Generates sequential human-readable transaction codes: XXXX-DDMMYYYY####
 * e.g. DISP-27082026000001, POIN-27082026000002
 * Sequence increments strictly from 0 to 999999 (stored persistently).
 */
export function generateTransactionCode(prefix: string, explicitSeq?: number): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = String(now.getFullYear());
  const datePart = `${day}${month}${year}`;

  const cleanPrefix = (prefix || 'TX').toUpperCase().slice(0, 5);
  const storageKey = `tx_seq_${cleanPrefix}_${datePart}`;

  let seqNum: number;
  if (explicitSeq !== undefined) {
    seqNum = explicitSeq;
  } else {
    try {
      const stored = localStorage.getItem(storageKey);
      const current = stored ? parseInt(stored, 10) : 0;
      seqNum = (current + 1) % 1000000;
      localStorage.setItem(storageKey, String(seqNum));
    } catch {
      seqNum = 1;
    }
  }

  // Format as 6-digit zero padded (0 to 999999)
  const seqPart = String(seqNum).padStart(4, '0');

  return `${cleanPrefix}-${datePart}${seqPart}`;
}
