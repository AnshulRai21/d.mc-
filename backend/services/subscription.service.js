const subscriptionService = {
  getMemberTierInfo: async (tier) => {
    return {
      tier,
      privileges: ['Instant Electronic Key Delivery', 'Weekly Promotions Early Entrance', 'VIP Community Chat Channels']
    };
  }
};

module.exports = subscriptionService;
