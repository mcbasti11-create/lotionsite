
import React, { createContext, useContext, ReactNode } from 'react';
import { useLotionStore } from '../hooks/useLotionStore';
import type { LotionContextType } from '../types';

const LotionContext = createContext<LotionContextType | null>(null);

export const LotionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const store = useLotionStore();
  return (
    <LotionContext.Provider value={store}>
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
