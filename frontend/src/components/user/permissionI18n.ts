import { PermissionGroup, PermissionItem } from '../../types';

interface ViewItem {
  id: string;
  label: string;
  desc: string;
}

export interface LocalizedViewItem {
  id: string;
  label: string;
  desc: string;
}

export interface LocalizedDomainItem {
  domain: string;
  label: string;
  description: string;
}

export interface LocalizedPermissionItem {
  id: string;
  label: string;
  description: string;
}

export const getLocalizedView = (
  t: (key: string) => string,
  view: ViewItem
): LocalizedViewItem => {
  const navKey = `nav.${view.id}`;
  const descKey = `users.viewDesc_${view.id}`;
  const translatedNav = t(navKey);
  const translatedDesc = t(descKey);

  return {
    id: view.id,
    label: translatedNav && translatedNav !== navKey ? translatedNav : view.label,
    desc: translatedDesc && translatedDesc !== descKey ? translatedDesc : view.desc,
  };
};

export const getLocalizedDomain = (
  t: (key: string) => string,
  group: Pick<PermissionGroup, 'domain' | 'label' | 'description'>
): LocalizedDomainItem => {
  const labelKey = `users.domain_${group.domain}`;
  const descKey = `users.domainDesc_${group.domain}`;
  const translatedLabel = t(labelKey);
  const translatedDesc = t(descKey);

  return {
    domain: group.domain,
    label: translatedLabel && translatedLabel !== labelKey ? translatedLabel : group.label,
    description: translatedDesc && translatedDesc !== descKey ? translatedDesc : group.description,
  };
};

export const getLocalizedPermission = (
  t: (key: string) => string,
  perm: Pick<PermissionItem, 'id' | 'label' | 'description'>
): LocalizedPermissionItem => {
  const normId = perm.id.replace(/:/g, '_');
  const labelKey = `users.permLabel_${normId}`;
  const descKey = `users.permDesc_${normId}`;
  const translatedLabel = t(labelKey);
  const translatedDesc = t(descKey);

  return {
    id: perm.id,
    label: translatedLabel && translatedLabel !== labelKey ? translatedLabel : perm.label,
    description: translatedDesc && translatedDesc !== descKey ? translatedDesc : perm.description,
  };
};
