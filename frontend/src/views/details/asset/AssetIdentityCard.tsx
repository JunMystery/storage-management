import React, { useState } from 'react';
import { Asset, Location } from '../../../types';
import { LocationBreadcrumbDisplay } from '../../../components/common/LocationBreadcrumbDisplay';
import { ImageUploadBox } from '../../../components/common/ImageUploadBox';
import { photoApi } from '../../../lib/photoApi';
import { useI18n } from '../../../i18n/useI18n';
import { Server } from 'lucide-react';

interface AssetIdentityCardProps {
  asset: Asset;
  locations?: Location[];
}

export const AssetIdentityCard: React.FC<AssetIdentityCardProps> = ({ asset, locations }) => {
  const { t } = useI18n();
  const [imageUrl, setImageUrl] = useState<string | null | undefined>(asset.image_url);

  const handleUpload = async (file: File) => {
    const res = await photoApi.uploadAssetPhoto(asset.id, file);
    setImageUrl(res.image_url);
    asset.image_url = res.image_url;
  };

  const handleDelete = async () => {
    await photoApi.deleteAssetPhoto(asset.id);
    setImageUrl(null);
    asset.image_url = undefined;
  };

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm space-y-4">
      {/* Hero Hardware Identity */}
      <div className="flex items-start space-x-3.5">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
          <Server className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
            {asset.device_type}
          </span>
          <h2 className="text-base font-bold text-foreground font-mono truncate">{asset.asset_tag}</h2>
          <p className="text-xs text-slate-400 truncate mt-0.5">{asset.manufacturer} {asset.model_name}</p>
        </div>
      </div>

      {/* 1:1 Square Photo Section */}
      <div className="w-full max-w-[260px] mx-auto py-1">
        <ImageUploadBox
          imageUrl={imageUrl}
          onUpload={handleUpload}
          onDelete={handleDelete}
          alt={asset.asset_tag}
        />
      </div>

      <div className="pt-2 border-t border-border/60 space-y-2.5">
        <div>
          <span className="text-[10px] uppercase font-semibold text-slate-400 block">{t('assets.serialNumber')}</span>
          <span className="text-xs font-mono font-bold text-foreground">{asset.serial_number || '—'}</span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-semibold text-slate-400 block">{t('assets.placement')}</span>
          <LocationBreadcrumbDisplay locationId={asset.location_id} locations={locations} />
        </div>
        <div>
          <span className="text-[10px] uppercase font-semibold text-slate-400 block">{t('details.coordinates')}</span>
          <span className="text-xs font-mono text-emerald-300">
            {asset.rack_unit_start ? `U${asset.rack_unit_start} (${asset.rack_unit_height}U - ${asset.rack_face})` : t('details.unmountedNotice')}
          </span>
        </div>
      </div>
    </div>
  );
};
