const cloudinary = {
  config: (options) => {
    console.log('Cloudinary Configured:', options);
  },
  uploader: {
    upload: async (file, options) => {
      console.log('Cloudinary mock uploading file:', file);
      return {
        secure_url: file || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800',
        public_id: `mock_asset_${Date.now()}`
      };
    }
  }
};

module.exports = cloudinary;
