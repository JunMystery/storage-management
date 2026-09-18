import React from 'react';
import { FileCode } from 'lucide-react';
import { ComboBox, ComboBoxOption } from '../../components/common/ComboBox';
import { DocumentTemplate } from '../../types/document';

interface DocumentTemplateSelectorProps {
  templates: DocumentTemplate[];
  selectedCode: string;
  isLoading: boolean;
  onSelectTemplate: (tmpl: DocumentTemplate) => void;
}

export const DocumentTemplateSelector: React.FC<DocumentTemplateSelectorProps> = ({
  templates,
  selectedCode,
  isLoading,
  onSelectTemplate,
}) => {
  const options: ComboBoxOption[] = templates.map((tmpl) => ({
    value: tmpl.code,
    label: tmpl.name,
    sublabel: tmpl.code,
  }));

  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 shrink-0">
        <FileCode className="w-4 h-4 text-purple-400 shrink-0" />
        <span>Mẫu phiếu:</span>
      </div>
      <div className="w-72 sm:w-80 md:w-96 min-w-0">
        <ComboBox
          options={options}
          value={selectedCode}
          onChange={(code) => {
            const found = templates.find((t) => t.code === code);
            if (found) onSelectTemplate(found);
          }}
          placeholder={isLoading ? 'Đang tải danh sách...' : 'Chọn mẫu phiếu XML...'}
          disabled={isLoading || templates.length === 0}
          size="sm"
        />
      </div>
    </div>
  );
};
