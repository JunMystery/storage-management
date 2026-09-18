import React, { useState, useEffect } from 'react';
import { FileCode, X, CheckCircle2, AlertCircle, Eye, Code2 } from 'lucide-react';
import { DocumentTemplate } from '../../types/document';
import { request } from '../../lib/api';
import { dialog } from '../../context/DialogContext';
import { DocumentTemplatePreview, PreviewResult } from './DocumentTemplatePreview';
import { DocumentTemplatePresets } from './DocumentTemplatePresets';
import { DocumentTemplateSidebar } from './DocumentTemplateSidebar';
import { DocumentTemplateFooter } from './DocumentTemplateFooter';

interface DocumentTemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentTemplatesModal: React.FC<DocumentTemplatesModalProps> = ({ isOpen, onClose }) => {
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [selectedCode, setSelectedCode] = useState<string>('');
  const [xmlContent, setXmlContent] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [previewResult, setPreviewResult] = useState<PreviewResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) loadTemplates();
  }, [isOpen]);

  const loadTemplates = async () => {
    setIsLoading(true); setMessage(null);
    try {
      const data = await request<DocumentTemplate[]>('/api/v1/document-templates');
      setTemplates(data || []);
      if (data && data.length > 0) {
        setSelectedCode(data[0].code);
        setXmlContent(data[0].xml_content);
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Không thể tải danh sách mẫu phiếu.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectTemplate = (tmpl: DocumentTemplate) => {
    setSelectedCode(tmpl.code);
    setXmlContent(tmpl.xml_content);
    setPreviewResult(null);
    setMessage(null);
    if (activeTab === 'preview') runPreview(tmpl.code, tmpl.xml_content);
  };

  const runPreview = async (codeToRun?: string, contentToRun?: string) => {
    const code = codeToRun || selectedCode;
    const content = contentToRun ?? xmlContent;
    if (!code) return;
    setIsPreviewLoading(true);
    try {
      const res = await request<PreviewResult>(`/api/v1/document-templates/${code}/preview`, {
        method: 'POST',
        body: JSON.stringify({ xml_content: content }),
      });
      setPreviewResult(res);
    } catch (err: any) {
      setPreviewResult({ valid: false, error: err?.message || 'Lỗi khi gọi API preview.' });
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleSwitchTab = (tab: 'editor' | 'preview') => {
    setActiveTab(tab);
    if (tab === 'preview') runPreview();
  };

  const handleSave = async () => {
    if (!selectedCode) return;
    setIsSaving(true); setMessage(null);
    try {
      await request(`/api/v1/document-templates/${selectedCode}`, {
        method: 'PUT', body: JSON.stringify({ xml_content: xmlContent }),
      });
      setMessage({ type: 'success', text: 'Đã lưu cấu trúc XML mẫu phiếu thành công!' });
      setTemplates((prev) => prev.map((t) => (t.code === selectedCode ? { ...t, xml_content: xmlContent } : t)));
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Lỗi khi lưu mẫu phiếu.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestoreDefault = async () => {
    if (!selectedCode) return;
    const confirmed = await dialog.confirm('Bạn có chắc muốn khôi phục về cấu trúc XML mặc định ban đầu không?', 'warning');
    if (!confirmed) return;
    setIsSaving(true); setMessage(null);
    try {
      const res = await request<DocumentTemplate>(`/api/v1/document-templates/${selectedCode}/restore-default`, { method: 'POST' });
      if (res?.xml_content) {
        setXmlContent(res.xml_content);
        setTemplates((prev) => prev.map((t) => (t.code === selectedCode ? { ...t, xml_content: res.xml_content } : t)));
        if (activeTab === 'preview') runPreview(selectedCode, res.xml_content);
      }
      setMessage({ type: 'success', text: 'Đã khôi phục cấu trúc XML mặc định thành công!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Lỗi khi khôi phục mẫu mặc định.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;
  const currentTmpl = templates.find((t) => t.code === selectedCode);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-5xl h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-modal-pop">
        {/* Header */}
        <div className="p-4 px-6 border-b border-border flex items-center justify-between bg-surface-hover/30">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <FileCode className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Quản Lý Mẫu Phiếu Hệ Thống (XML Layout)</h2>
              <p className="text-xs text-slate-400">Soạn thảo, xem debug trực quan và khôi phục layout mẫu phiếu</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-surface-hover transition-all cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <DocumentTemplateSidebar
            templates={templates}
            selectedCode={selectedCode}
            isLoading={isLoading}
            onSelectTemplate={handleSelectTemplate}
          />

          {/* Editor & Preview Workspace */}
          <div className="flex-1 flex flex-col p-4 bg-slate-950/40 overflow-hidden">
            {message && (
              <div className={`p-2.5 mb-2.5 rounded-xl text-xs flex items-center gap-2 ${message.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'}`}>
                {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>{message.text}</span>
              </div>
            )}

            {currentTmpl ? (
              <div className="flex-1 flex flex-col min-h-0">
                {/* Sub-Tabs: Editor vs Visual Debug */}
                <div className="flex items-center justify-between mb-2.5 border-b border-border/70 pb-2">
                  <div className="flex items-center gap-1.5 bg-surface p-1 rounded-xl border border-border">
                    <button
                      type="button"
                      onClick={() => handleSwitchTab('editor')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        activeTab === 'editor' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>Mã Nguồn XML</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchTab('preview')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        activeTab === 'preview' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Debug Trực Quan</span>
                    </button>
                  </div>

                  <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                    Mã: <strong>{currentTmpl.code}</strong>
                  </span>
                </div>

                <div className="mb-2">
                  <DocumentTemplatePresets
                    templateCode={selectedCode}
                    currentXml={xmlContent}
                    onApply={(xml) => {
                      setXmlContent(xml);
                      if (activeTab === 'preview') runPreview(selectedCode, xml);
                    }}
                  />
                </div>

                {/* View Switcher */}
                <div className="flex-1 min-h-0 overflow-hidden rounded-xl border border-border/80">
                  {activeTab === 'editor' ? (
                    <textarea
                      value={xmlContent}
                      onChange={(e) => setXmlContent(e.target.value)}
                      spellCheck={false}
                      className="w-full h-full p-4 bg-slate-900 text-emerald-300 font-mono text-xs focus:outline-none resize-none leading-relaxed"
                    />
                  ) : (
                    <DocumentTemplatePreview
                      isLoading={isPreviewLoading}
                      result={previewResult}
                      onRefresh={() => runPreview()}
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
                Chọn một mẫu phiếu bên trái để xem và chỉnh sửa layout XML.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <DocumentTemplateFooter
          isSaving={isSaving}
          isLoading={isLoading}
          hasSelectedCode={Boolean(selectedCode)}
          onRestoreDefault={handleRestoreDefault}
          onRefresh={loadTemplates}
          onClose={onClose}
          onSave={handleSave}
        />
      </div>
    </div>
  );
};
