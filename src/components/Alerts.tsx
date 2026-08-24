import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, query, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { Bell, Trash2, Plus, AlertTriangle } from 'lucide-react';

interface Alert {
  id: string;
  asset: string;
  condition: 'above' | 'below';
  price: number;
}

export function Alerts({ currentPrices }: { currentPrices: Record<string, number> }) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [asset, setAsset] = useState('EURUSD');
  const [condition, setCondition] = useState<'above'|'below'>('above');
  const [price, setPrice] = useState('');

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, `users/${auth.currentUser.uid}/alerts`));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alertData: Alert[] = [];
      snapshot.forEach((doc) => alertData.push({ id: doc.id, ...doc.data() } as Alert));
      setAlerts(alertData);
    });
    return () => unsubscribe();
  }, []);

  // Check alerts against current prices
  useEffect(() => {
    alerts.forEach(alert => {
      const current = currentPrices[alert.asset];
      if (!current) return;
      
      const triggered = alert.condition === 'above' ? current > alert.price : current < alert.price;
      if (triggered) {
        // In a real app, this would trigger a native push notification or system alert
        // Using console and a visual indicator for now due to iframe restrictions
        console.log(`[ALERT] ${alert.asset} is ${alert.condition} ${alert.price}`);
      }
    });
  }, [currentPrices, alerts]);

  const addAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !price) return;
    await addDoc(collection(db, `users/${auth.currentUser.uid}/alerts`), {
      asset,
      condition,
      price: parseFloat(price)
    });
    setPrice('');
  };

  const removeAlert = async (id: string) => {
    if (!auth.currentUser) return;
    await deleteDoc(doc(db, `users/${auth.currentUser.uid}/alerts`, id));
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 flex flex-col gap-4">
      <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center">
        <Bell className="w-4 h-4 mr-2 text-slate-500" />
        Custom Alerts
      </h3>

      <div className="space-y-3">
        {alerts.length === 0 && (
          <div className="text-center py-4 text-slate-600 font-mono text-xs border border-dashed border-slate-800 rounded-md">NO ACTIVE ALERTS</div>
        )}
        {alerts.map(alert => {
          const current = currentPrices[alert.asset];
          const isTriggered = current && (alert.condition === 'above' ? current > alert.price : current < alert.price);
          
          return (
            <div key={alert.id} className={`flex items-center justify-between p-3 border rounded-md ${isTriggered ? 'bg-red-950/20 border-red-900/50' : 'bg-slate-800/40 border-slate-800'}`}>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-mono">
                  {alert.asset} {alert.condition === 'above' ? '>' : '<'} {alert.price.toFixed(4)}
                </span>
                <span className={`text-[9px] uppercase mt-0.5 font-bold ${isTriggered ? 'text-red-400' : 'text-blue-400'}`}>
                  {isTriggered ? 'High Priority Triggered' : 'Push Notification'}
                </span>
              </div>
              
              <div className="flex items-center gap-4">
                <div className={`w-8 h-4 rounded-full flex items-center px-1 ${isTriggered ? 'bg-red-600 justify-end' : 'bg-slate-700'}`}>
                  <div className={`w-2 h-2 rounded-full ${isTriggered ? 'bg-white' : 'bg-slate-400'}`}></div>
                </div>
                <button onClick={() => removeAlert(alert.id)} className="text-slate-500 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={addAlert} className="flex gap-2 mt-2">
        <select 
          value={asset} 
          onChange={(e) => setAsset(e.target.value)}
          className="bg-slate-800/40 border border-slate-800 rounded-md px-2 py-2 text-slate-300 font-mono text-[10px] focus:outline-none focus:border-blue-500"
        >
          {Object.keys(currentPrices).length > 0 ? Object.keys(currentPrices).map(a => (
            <option key={a} value={a}>{a}</option>
          )) : <option>EURUSD</option>}
        </select>
        <select 
          value={condition} 
          onChange={(e) => setCondition(e.target.value as any)}
          className="bg-slate-800/40 border border-slate-800 rounded-md px-2 py-2 text-slate-300 font-mono text-[10px] focus:outline-none focus:border-blue-500"
        >
          <option value="above">ABOVE</option>
          <option value="below">BELOW</option>
        </select>
        <input 
          type="number" 
          step="0.0001"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price"
          className="flex-1 bg-slate-800/40 border border-slate-800 rounded-md px-3 py-2 text-slate-300 font-mono text-xs focus:outline-none focus:border-blue-500"
        />
        <button type="submit" className="bg-slate-800 border border-slate-700 text-slate-400 hover:border-blue-500 hover:text-blue-500 px-3 rounded-md transition-colors">
          <Plus className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
