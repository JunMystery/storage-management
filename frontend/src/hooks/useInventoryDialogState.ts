import { useState } from 'react';
import { Asset, Item } from '../types';

export function useInventoryDialogState() {
  const [showMountModal, setShowMountModal] = useState(false);
  const [showRelocateModal, setShowRelocateModal] = useState(false);
  const [showBulkStatusModal, setShowBulkStatusModal] = useState(false);
  const [showPOInboundModal, setShowPOInboundModal] = useState(false);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [modalAssetTarget, setModalAssetTarget] = useState<Asset | null>(null);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [activeItemTarget, setActiveItemTarget] = useState<Item | null>(null);

  const openMount = (asset: Asset) => {
    setModalAssetTarget(asset);
    setShowMountModal(true);
  };

  const openRelocate = (asset?: Asset | null) => {
    setModalAssetTarget(asset || null);
    setShowRelocateModal(true);
  };

  const openAdjust = (item: Item) => {
    setActiveItemTarget(item);
    setShowAdjustModal(true);
  };

  const openIssue = (item: Item) => {
    setActiveItemTarget(item);
    setShowIssueModal(true);
  };

  return {
    showMountModal,
    setShowMountModal,
    showRelocateModal,
    setShowRelocateModal,
    showBulkStatusModal,
    setShowBulkStatusModal,
    showPOInboundModal,
    setShowPOInboundModal,
    isCatalogModalOpen,
    setIsCatalogModalOpen,
    modalAssetTarget,
    setModalAssetTarget,
    showIssueModal,
    setShowIssueModal,
    showAdjustModal,
    setShowAdjustModal,
    activeItemTarget,
    setActiveItemTarget,
    openMount,
    openRelocate,
    openAdjust,
    openIssue,
  };
}
