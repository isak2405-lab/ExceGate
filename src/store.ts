import { create } from 'zustand';

interface MarketState {
  currentPrices: Record<string, number>;
  priceHistory: Record<string, { time: string; price: number }[]>;
  sentiment: Record<string, string>;
  setMarketData: (data: { current: Record<string, number>; history: Record<string, { time: string; price: number }[]> }) => void;
  setSentiment: (asset: string, sentiment: string) => void;
}

export const useMarketStore = create<MarketState>((set) => ({
  currentPrices: {},
  priceHistory: {},
  sentiment: {},
  setMarketData: (data) => set({ currentPrices: data.current, priceHistory: data.history }),
  setSentiment: (asset, sentiment) => set((state) => ({
    sentiment: { ...state.sentiment, [asset]: sentiment }
  })),
}));
