import { useContext } from 'react';
import { EntityDetailContext } from './EntityDetailContext';

export const useEntityDetail = () => {
  const context = useContext(EntityDetailContext);
  if (!context) {
    throw new Error('useEntityDetail must be used within an EntityDetailProvider');
  }
  return context;
};
