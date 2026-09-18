import { api, request } from '../../lib/api';
import { Location } from '../../types';
import { TransferRow } from '../../components/logistics/DispatchTransferTable';

export interface BatchTransferResult {
  totalItems: number;
  referenceTicket: string;
  transferId: string;
  requiresDispatchNote?: boolean;
  xmlContent?: string;
  printHtml?: string;
}

export const executeBatchTransfer = async (
  selectedRows: TransferRow[],
  locations: Location[],
  reason: string
): Promise<BatchTransferResult> => {
  const res = await api.batchTransfer({
    items: selectedRows.map((r) => ({
      entity_type: r.type,
      entity_id: r.entityId || r.id,
      dest_location_id: r.destinationLocationId || locations[0]?.id || '',
      quantity: r.type === 'asset' ? 1 : r.transferQty,
      serial_numbers:
        r.type === 'consumable' && r.serial_numbers && r.serial_numbers.length > 0
          ? r.serial_numbers
          : undefined,
    })),
    reason,
  });

  let xmlContent: string | undefined;
  let printHtml: string | undefined;

  if (res.requires_dispatch_note && res.transfer_id) {
    try {
      const docData = await request<{ xml_content: string; print_html: string }>(
        `/api/v1/transfers/${res.transfer_id}/document`
      );
      xmlContent = docData.xml_content;
      printHtml = docData.print_html;
    } catch {
      // Document fetch error will proceed without blocking
    }
  }

  return {
    totalItems: res.total_items,
    referenceTicket: res.reference_ticket,
    transferId: res.transfer_id,
    requiresDispatchNote: res.requires_dispatch_note,
    xmlContent,
    printHtml,
  };
};
