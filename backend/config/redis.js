// Redis connection fallback config
const redisMock = {
  get: async (key) => null,
  set: async (key, val, expiry) => true,
  del: async (key) => true
};

module.exports = {
  getRedisClient: () => redisMock
};
