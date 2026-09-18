import React from 'react';
import { FileText } from 'lucide-react';
import { DocumentTemplate } from '../../types/document';

interface DocumentTemplateSidebarProps {
  templates: DocumentTemplate[];
  selectedCode: string;
  isLoading: boolean;
  onSelectTemplate: (tmpl: DocumentTemplate) => void;
}

export const DocumentTemplateSidebar: React.FC<DocumentTemplateSidebarProps> = ({
  templates,
  selectedCode,
  isLoading,
  onSelectTemplate,
}) => {
  return (
    <div className="w-60 border-r border-border bg-surface-hover/10 p-3 space-y-2 overflow-y-auto shrink-0">
      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider px-2 block">
        Danh Sách Mẫu Phiếu
      </span>
      {isLoading ? (
        <div className="p-4 text-xs text-slate-500 text-center">Đang tải...</div>
      ) : (
        templates.map((tmpl) => (
          <button
            key={tmpl.id}
            type="button"
            onClick={() => onSelectTemplate(tmpl)}
            className={`w-full text-left p-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              selectedCode === tmpl.code
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-surface-hover'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <div className="min-w-0 flex-1 truncate">
              <div>{tmpl.name}</div>
              <div
                className={`text-[10px] font-mono truncate ${
                  selectedCode === tmpl.code ? 'text-purple-200' : 'text-slate-500'
                }`}
              >
                {tmpl.code}
              </div>
            </div>
          </button>
        ))
      )}
    </div>
  );
};
