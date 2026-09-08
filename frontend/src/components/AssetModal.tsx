import React from 'react';
import { Asset, Location } from '../types';
import { AssetFormView } from '../views/details/AssetFormView';
import { DialogPortal } from './common/Modal';

export interface AssetModalProps {
  initialAsset?: Asset | null;
  locationsList: Location[];
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * @deprecated Use `AssetFormView` directly in main view.
 */
export const AssetModal: React.FC<AssetModalProps> = ({
  initialAsset,
  locationsList,
  onClose,
  onSuccess,
}) => {
  return (
    <DialogPortal isOpen={true} onClose={onClose}>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
        <AssetFormView
          initialAsset={initialAsset}
          locationsList={locationsList}
          onBack={onClose}
          onSuccess={onSuccess}
        />
      </div>
    </DialogPortal>
  );
};
