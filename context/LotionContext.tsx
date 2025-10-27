
import React, { createContext, useContext, ReactNode } from 'react';
import { useLotionStore } from '../hooks/useLotionStore';
import { useLotionStoreV2 } from '../hooks/useLotionStoreV2';
import type { LotionContextType } from '../types';

const LotionContext = createContext<LotionContextType | null>(null);

// 🔥 UMSCHALTEN ZWISCHEN ALTEM UND NEUEM SYSTEM
// Setze USE_NEW_BACKEND auf true um das neue Backend zu nutzen
const USE_NEW_BACKEND = true;

export const LotionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const oldStore = useLotionStore();
  const newStore = useLotionStoreV2();
  
  const store = USE_NEW_BACKEND ? newStore : oldStore;
  
  return (
    <LotionContext.Provider value={store as any}>
      {children}
    </LotionContext.Provider>
  );
};

export const useLotionContext = (): LotionContextType => {
  const context = useContext(LotionContext);
  if (!context) {
    throw new Error('useLotionContext must be used within a LotionProvider');
  }
  return context;
};
