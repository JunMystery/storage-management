import React, { useState, useEffect, useRef } from 'react';
import { Shield, Printer, Download, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { Asset } from '../../types';
import { WarrantyDispatchResponse } from '../../types/document';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { request } from '../../lib/api';

interface AssetWarrantyModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset;
  onSuccess: (newStatus: string) => void;
}

interface VendorOption {
  id: string;
  name: string;
  code?: string;
}

export const AssetWarrantyModal: React.FC<AssetWarrantyModalProps> = ({
  isOpen,
  onClose,
  asset,
  onSuccess,
}) => {
  const [vendors, setVendors] = useState<VendorOption[]>([]);
  const [vendorId, setVendorId] = useState('');
  const [rmaNumber, setRmaNumber] = useState('');
  const [expectedReturnDate, setExpectedReturnDate] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WarrantyDispatchResponse | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (isOpen) {
      setResult(null);
      setError(null);
      request<VendorOption[]>('/api/v1/vendors')
        .then((data) => setVendors(data || []))
        .catch(() => setVendors([]));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const vendorOptions: ComboBoxOption[] = vendors.map((v) => ({
    value: v.id,
    label: v.name,
    sublabel: v.code ? `Mã: ${v.code}` : undefined,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueDescription.trim()) {
      setError('Vui lòng nhập mô tả hiện trạng lỗi cần bảo hành.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await request<WarrantyDispatchResponse>(`/api/v1/assets/${asset.id}/warranty`, {
        method: 'POST',
        body: JSON.stringify({
          vendor_id: vendorId || undefined,
          rma_number: rmaNumber.trim() || undefined,
          expected_return_date: expectedReturnDate ? new Date(expectedReturnDate).toISOString() : undefined,
          issue_description: issueDescription.trim(),
        }),
      });

      setResult(res);
      onSuccess('under_warranty');
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật trạng thái bảo hành.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.focus();
      iframeRef.current.contentWindow.print();
    } else {
      window.print();
    }
  };

  const handleDownloadXml = () => {
    if (!result?.xml_content) return;
    const blob = new Blob([result.xml_content], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Giay_Bao_Hanh_${result.ticket_number || asset.asset_tag}.xml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-modal-pop">
        {/* Header */}
        <div className="p-4 px-6 border-b border-border flex items-center justify-between bg-surface-hover/30">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                {result ? 'Giấy Bàn Giao Thiết Bị Đi Bảo Hành' : 'Gửi Thiết Bị Đi Bảo Hành'}
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                {asset.asset_tag} — {asset.manufacturer} {asset.model_name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-surface-hover transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result ? (
            <div className="space-y-4">
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Thiết bị đã chuyển sang trạng thái <strong>Bảo hành</strong> thành công.</span>
              </div>

              <div className="w-full h-[52vh] rounded-xl overflow-hidden border border-border/60 bg-white shadow-inner">
                <iframe
                  ref={iframeRef}
                  title="Warranty Printable Preview"
                  srcDoc={result.print_html}
                  className="w-full h-full border-none"
                />
              </div>
            </div>
          ) : (
            <form id="warranty-form" onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Đơn Vị / Đối Tác Nhận Bảo Hành
                </label>
                <ComboBox
                  options={vendorOptions}
                  value={vendorId}
                  onChange={setVendorId}
                  placeholder="Chọn nhà cung cấp / đối tác bảo hành..."
                  searchable={true}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Số RMA / Biên Nhận Hãng
                  </label>
                  <input
                    type="text"
                    value={rmaNumber}
                    onChange={(e) => setRmaNumber(e.target.value)}
                    placeholder="Ví dụ: RMA-2026-0012"
                    className="w-full px-3 py-2 rounded-xl bg-surface border border-border text-xs text-foreground focus:outline-none focus:border-cyan-500 transition-colors font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Ngày Hẹn Trả Dự Kiến
                  </label>
                  <input
                    type="date"
                    value={expectedReturnDate}
                    onChange={(e) => setExpectedReturnDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface border border-border text-xs text-foreground focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Hiện Trạng &amp; Mô Tả Lỗi Cần Bảo Hành <span className="text-rose-400">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  placeholder="Mô tả chi tiết lỗi phần cứng, tình trạng trước khi gửi..."
                  className="w-full px-3 py-2 rounded-xl bg-surface border border-border text-xs text-foreground focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 px-6 border-t border-border flex items-center justify-between bg-surface-hover/20">
          {result ? (
            <>
              <button
                type="button"
                onClick={handleDownloadXml}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border hover:border-cyan-500/40 text-xs font-semibold text-slate-300 hover:text-cyan-400 bg-surface transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Tải File XML</span>
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-surface-hover transition-all cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-950/40 transition-all cursor-pointer active:scale-95"
                >
                  <Printer className="w-4 h-4" />
                  <span>In Giấy Bàn Giao</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-end gap-3 w-full">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-surface-hover transition-all cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                form="warranty-form"
                disabled={isLoading}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-cyan-950/40 transition-all cursor-pointer active:scale-95"
              >
                <Shield className="w-4 h-4" />
                <span>{isLoading ? 'Đang xử lý...' : 'Xác Nhận Gửi Bảo Hành'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
