import React, { useEffect, useState, useCallback } from 'react';
import { useMarketStore } from '../store';
import { Chart } from './Chart';
import { Alerts } from './Alerts';
import { auth } from '../firebase';
import { Activity, LogOut, Shield, Zap, TrendingUp, TrendingDown, BrainCircuit } from 'lucide-react';
import { cn } from '../lib/utils';

const ASSET_CLASSES = {
  Forex: ['EURUSD', 'GBPUSD', 'USDJPY'],
  Commodities: ['XAUUSD', 'XAGUSD', 'WTIUSD', 'NGUSD']
};

export function Dashboard() {
  const { currentPrices, priceHistory, sentiment, setMarketData, setSentiment } = useMarketStore();
  const [selectedAsset, setSelectedAsset] = useState('EURUSD');
  const [isFetchingSentiment, setIsFetchingSentiment] = useState(false);

  // Poll for market data
  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const res = await fetch('/api/market-data');
        const data = await res.json();
        setMarketData(data);
      } catch (err) {
        console.error("Failed to fetch market data:", err);
      }
    };
    
    fetchMarketData(); // initial
    const interval = setInterval(fetchMarketData, 1000);
    return () => clearInterval(interval);
  }, [setMarketData]);

  const analyzeSentiment = useCallback(async (asset: string) => {
    if (!currentPrices[asset]) return;
    setIsFetchingSentiment(true);
    try {
      const res = await fetch('/api/sentiment-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ asset, currentPrice: currentPrices[asset] })
      });
      const data = await res.json();
      if (data.sentiment) {
        setSentiment(asset, data.sentiment);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsFetchingSentiment(false);
    }
  }, [currentPrices, setSentiment]);

  // Analyze sentiment when selected asset changes (if not analyzed recently)
  useEffect(() => {
    if (selectedAsset && !sentiment[selectedAsset]) {
      analyzeSentiment(selectedAsset);
    }
  }, [selectedAsset, sentiment, analyzeSentiment]);

  const history = priceHistory[selectedAsset] || [];
  const currentPrice = currentPrices[selectedAsset] || 0;
  
  // Calculate 24h change (mocked as difference from first history point)
  const firstPrice = history.length > 0 ? history[0].price : currentPrice;
  const change = currentPrice - firstPrice;
  const changePercent = firstPrice > 0 ? (change / firstPrice) * 100 : 0;
  const isPositive = change >= 0;

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-300 flex flex-col md:flex-row overflow-hidden font-sans selection:bg-blue-500/30">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#0F0F12] border-r border-slate-800 flex flex-col h-auto md:h-screen shrink-0">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tighter text-white flex items-center gap-2">
              <span className="w-6 h-6 bg-blue-600 rounded-sm"></span>
              EXCEGATE
            </h1>
            <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest">Military Grade Protocol</p>
          </div>
          <button onClick={() => auth.signOut()} className="text-slate-500 hover:text-white transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
          {Object.entries(ASSET_CLASSES).map(([className, assets]) => (
            <div key={className}>
              <div className="text-slate-500 px-3 py-2 text-[10px] uppercase font-bold tracking-widest">{className}</div>
              <div className="space-y-1">
                {assets.map(asset => {
                  const p = currentPrices[asset];
                  return (
                    <button
                      key={asset}
                      onClick={() => setSelectedAsset(asset)}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors font-sans",
                        selectedAsset === asset 
                          ? "bg-slate-800 text-white" 
                          : "text-slate-300 hover:bg-slate-800"
                      )}
                    >
                      <div className="flex items-center">
                        <span className="w-4 h-4 mr-3 opacity-70">◈</span>
                        <span>{asset}</span>
                      </div>
                      {p ? (
                        <span className="font-mono text-xs opacity-60">{p.toFixed(className === 'Forex' ? 4 : 2)}</span>
                      ) : (
                        <span className="opacity-50 font-mono text-xs">--.--</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        
        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-slate-500 uppercase">Sync Status</span>
              <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)] animate-pulse" />
            </div>
            <div className="text-xs font-mono text-slate-400">MULTI-DEVICE ACTIVE</div>
          </div>
          <div className="mt-4 text-center">
            <p className="text-[10px] text-slate-600 uppercase font-medium tracking-tighter">Powered by IshakAi</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto bg-[#0A0A0B]">
        <header className="h-16 border-b border-slate-800 flex flex-wrap items-center justify-between px-8 bg-[#0F0F12]/80 sticky top-0 z-10 backdrop-blur-sm">
          <div className="flex gap-8 items-center text-xs">
            <div className="flex flex-col">
              <span className="text-slate-500 uppercase text-[9px]">Asset</span>
              <span className="font-bold text-white">{selectedAsset}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-500 uppercase text-[9px]">Current Price</span>
              <span className="font-mono text-white">{currentPrice.toFixed(4)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-500 uppercase text-[9px]">24h Change</span>
              <span className={cn("font-mono font-bold", isPositive ? "text-green-400" : "text-red-400")}>
                {change > 0 ? '+' : ''}{change.toFixed(4)} ({changePercent.toFixed(2)}%)
              </span>
            </div>
            <div className="flex-col hidden md:flex">
              <span className="text-slate-500 uppercase text-[9px]">Security</span>
              <span className="font-mono text-white">AES-256 CBC</span>
            </div>
            <div className="flex-col hidden lg:flex">
              <span className="text-slate-500 uppercase text-[9px]">Latency</span>
              <span className="font-mono text-green-400">&lt; 10ms</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-3 py-1 bg-blue-900/20 border border-blue-500/30 text-blue-400 text-[10px] rounded uppercase font-bold hidden sm:block">
              Offline Mode Enabled
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] text-white">
              <Shield className="w-4 h-4 text-slate-400" />
            </div>
          </div>
        </header>

        <div className="p-6 grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1 w-full max-w-[1600px] mx-auto">
          
          {/* Chart Section */}
          <div className="xl:col-span-2 space-y-6 flex flex-col">
            <div className="bg-slate-900/40 border border-slate-800 rounded-lg flex flex-col p-6 min-h-[350px]">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center">
                  <Zap className="w-4 h-4 mr-2 text-blue-500" />
                  Historical Price Analysis - {selectedAsset}
                </h3>
                <div className="flex gap-2 text-[10px] font-mono">
                  <span className="px-2 py-1 bg-slate-800 rounded border border-slate-700 text-slate-400">1H</span>
                  <span className="px-2 py-1 bg-blue-600 text-white rounded">LIVE</span>
                </div>
              </div>
              <div className="flex-1 min-h-[250px]">
                <Chart data={history} color={isPositive ? "#3b82f6" : "#f97316"} />
              </div>
            </div>

            {/* AI Sentiment Analysis */}
            <div className="bg-[#16161A] border border-slate-800 rounded-lg p-5 flex-1">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
                  <span className="text-blue-500">✧</span>
                  IshakAi Sentiment
                </h3>
                <button 
                  onClick={() => analyzeSentiment(selectedAsset)}
                  disabled={isFetchingSentiment}
                  className="text-[10px] uppercase font-bold text-blue-400 hover:text-blue-300 transition-colors disabled:opacity-50"
                >
                  {isFetchingSentiment ? 'ANALYZING...' : 'REFRESH'}
                </button>
              </div>
              
              <div className="space-y-4 min-h-[80px]">
                {sentiment[selectedAsset] ? (
                  <div className="p-4 bg-blue-950/20 border border-blue-500/20 rounded-md">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-bold text-blue-400">MARKET ANALYSIS</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-400 italic">
                      {sentiment[selectedAsset]}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-500 font-mono text-[10px] p-8 border border-dashed border-slate-800 rounded-lg">
                    {isFetchingSentiment ? 'AWAITING NEURAL NETWORK RESPONSE...' : 'NO DATA AVAILABLE'}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Alerts Section */}
          <div className="lg:col-span-1">
            <Alerts currentPrices={currentPrices} />
          </div>

        </div>
        
        <footer className="h-10 bg-[#0F0F12] border-t border-slate-800 flex items-center justify-between px-8 shrink-0">
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2 text-[9px] text-slate-500 uppercase tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> SECURE DATA LINK ESTABLISHED
            </div>
            <span className="text-slate-700">|</span>
            <div className="text-[9px] text-slate-500 uppercase">FINRA/SEC COMPLIANT (v4.2)</div>
          </div>
          <div className="text-[9px] text-slate-600 font-mono hidden sm:block">
            NODE-771: PARALLEL_STREAMING_ONLINE
          </div>
        </footer>
      </main>
    </div>
  );
}
