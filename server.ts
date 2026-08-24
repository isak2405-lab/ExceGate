import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Fake market data stream
const INITIAL_PRICES = {
  EURUSD: 1.0924,
  GBPUSD: 1.2650,
  USDJPY: 149.80,
  XAUUSD: 2024.50, // Gold
  XAGUSD: 22.80,   // Silver
  WTIUSD: 76.40,   // Oil
  NGUSD: 2.15,     // Natural Gas
};

let currentPrices = { ...INITIAL_PRICES };
let priceHistory: Record<string, { time: string, price: number }[]> = Object.keys(INITIAL_PRICES).reduce((acc, key) => {
  acc[key] = Array.from({ length: 24 }).map((_, i) => ({
    time: new Date(Date.now() - (24 - i) * 3600000).toISOString(),
    price: INITIAL_PRICES[key as keyof typeof INITIAL_PRICES] * (1 + (Math.random() * 0.04 - 0.02)),
  }));
  return acc;
}, {} as any);

// Update prices randomly every second
setInterval(() => {
  const now = new Date().toISOString();
  Object.keys(currentPrices).forEach(key => {
    const change = 1 + (Math.random() * 0.002 - 0.001); // 0.1% volatility
    currentPrices[key as keyof typeof currentPrices] *= change;
    
    // Add to history occasionally for real-time charting
    if (Math.random() > 0.9) {
      priceHistory[key].push({ time: now, price: currentPrices[key as keyof typeof currentPrices] });
      if (priceHistory[key].length > 50) priceHistory[key].shift();
    }
  });
}, 1000);

app.get("/api/market-data", (req, res) => {
  res.json({ current: currentPrices, history: priceHistory });
});

app.post("/api/sentiment-analysis", async (req, res) => {
  try {
    const { asset, currentPrice } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API key missing." });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `You are a military-grade financial intelligence AI. Provide a brief, highly professional 2-sentence market sentiment analysis for ${asset} currently trading at ${currentPrice}. Focus on potential volatility and geopolitical factors. Format without markdown.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    
    res.json({ sentiment: response.text });
  } catch (error) {
    console.error("Sentiment analysis error:", error);
    res.status(500).json({ error: "Failed to generate sentiment analysis" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
