import { request } from './api';

export const photoApi = {
  async uploadAssetPhoto(assetId: string, file: File): Promise<{ image_url: string }> {
    const formData = new FormData();
    formData.append('photo', file);
    const res = await request<{ image_url?: string; photo_url?: string }>(`/api/v1/assets/${assetId}/photo`, {
      method: 'POST',
      body: formData,
    });
    return { image_url: res.image_url || res.photo_url || '' };
  },

  async deleteAssetPhoto(assetId: string): Promise<void> {
    return request<void>(`/api/v1/assets/${assetId}/photo`, {
      method: 'DELETE',
    });
  },

  async uploadItemPhoto(itemId: string, file: File): Promise<{ image_url: string }> {
    const formData = new FormData();
    formData.append('photo', file);
    const res = await request<{ image_url?: string; photo_url?: string }>(`/api/v1/items/${itemId}/photo`, {
      method: 'POST',
      body: formData,
    });
    return { image_url: res.image_url || res.photo_url || '' };
  },

  async deleteItemPhoto(itemId: string): Promise<void> {
    return request<void>(`/api/v1/items/${itemId}/photo`, {
      method: 'DELETE',
    });
  },
};
