const { GoogleGenAI } = require('@google/genai');

const chatController = {
  askAI: async (req, res, next) => {
    try {
      const { message, history = [] } = req.body;
      if (!message) {
        return res.status(400).json({ success: false, message: 'Message is required.' });
      }

      // Check if GEMINI_API_KEY is available
      const geminiKey = process.env.GEMINI_API_KEY;
      
      if (!geminiKey || geminiKey === 'MY_GEMINI_API_KEY' || geminiKey === '') {
        // Fallback gamer simulation responses for gorgeous offline sandbox preview
        const responseText = getMockGamerResponse(message);
        return res.status(200).json({
          success: true,
          response: responseText,
          isMock: true,
          sources: ['Gaming Academy Sandbox']
        });
      }

      // Live Gemini connection
      const ai = new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are "Gemini Assist", a friendly and helpful gaming virtual support assistant for our Elite Gaming Key Marketplace and SaaS platform.
        You assist users (Customer, Vendor, Admin) with key delivery issues, balance queries, game recommendations, and vendor operations.
        Keep answers helpful, engaging, and formatting clean with bullet points.
        
        Current User Request: "${message}"`,
        config: {
          temperature: 0.7
        }
      });

      res.status(200).json({
        success: true,
        response: response.text || 'I am here to help you conquer your game key quests!',
        isMock: false
      });

    } catch (error) {
      console.error('Gemini API Error, falling back:', error.message);
      const fallbackText = getMockGamerResponse(req.body.message);
      res.status(200).json({
        success: true,
        response: `[Gemini Sandbox Mode] ${fallbackText}`,
        isMock: true,
        errorDev: error.message
      });
    }
  }
};

function getMockGamerResponse(msg) {
  const q = msg.toLowerCase();
  if (q.includes('key') || q.includes('invalid') || q.includes('delivery')) {
    return "Steam activation keys are automatically retrieved from our secure digital key vaults upon successful checkout. If a key is listed as invalid:\n\n• Please verify your region settings match the key's region (listed on the product card).\n• Check for common typing typos (such as O vs 0 or I vs 1).\n• Open a support ticket so our 24/7 admins can investigate with the vendor.";
  }
  if (q.includes('wallet') || q.includes('money') || q.includes('balance') || q.includes('top')) {
    return "You can use your Elite Gamer Wallet to make instantaneous, secure game key checkouts!\n\n• Go to the Wallet panel to add funds via Stripe or Razorpay credit cards.\n• Every checkout earns loyalty reward points which can boost your silver/gold/diamond tiers!\n• Vendors receive automatic payout settlements directly into their bank accounts.";
  }
  if (q.includes('game') || q.includes('recommend') || q.includes('best') || q.includes('play')) {
    return "Here are the top-trending highly recommended games in our marketplace right now:\n\n1. **Cyberpunk 2077: Phantom Liberty** - Best action spy sci-fi RPG thriller with spectacular performance.\n2. **Elden Ring** - Epic souls-like action masterpiece with beautiful open world lore.\n3. **Xbox Game Pass Ultimate** - Great if you want high-quality catalog console & PC access instantly!";
  }
  return "Greetings gamer! I am Gemini Assist, your automated gaming co-pilot. I can advise you on key purchases, how to top-up your wallet, resolving support tickets, or listing games as a vendor. What quests are you running today?";
}

module.exports = chatController;
