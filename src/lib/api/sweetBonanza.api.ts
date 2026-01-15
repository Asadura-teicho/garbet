/**
 * Sweet Bonanza Game API endpoints
 */

import api from "./index";

export const sweetBonanzaAPI = {
  playGame: (betAmount: number) => 
    api.post("/sweet-bonanza/play", { betAmount }),

  getGameHistory: () => 
    api.get("/sweet-bonanza/history"),

  getStats: () => 
    api.get("/sweet-bonanza/stats"),
};

export default sweetBonanzaAPI;

