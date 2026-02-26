import api from "./api";

// Your backend already exposes this
export const getQuote = (symbol) => api.get(`/api/stocks/quote/${symbol}`);

// Optional (if you have transactions endpoint)
export const getTransactions = (userId) =>
  api.get(`/api/trading/transactions/${userId}`);

// Buy/Sell
export const buyStock = (payload) => api.post("/api/trading/buy", payload);
export const sellStock = (payload) => api.post("/api/trading/sell", payload);