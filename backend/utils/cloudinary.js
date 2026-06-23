const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'demo',
  api_key: process.env.CLOUDINARY_API_KEY || '894228943729',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'secret'
});

const uploadImage = (buffer, folder = 'gaming-store') => {
  return new Promise((resolve, reject) => {
    // If no real API key is set or using the dummy key, mock the upload returning base64
    if (!process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_API_KEY === '894228943729') {
      const mimeType = 'image/jpeg'; // Fallback MIME type, could be extracted if needed
      const base64Data = buffer.toString('base64');
      const dataUri = `data:${mimeType};base64,${base64Data}`;
      return resolve({ secure_url: dataUri });
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        quality: 'auto',
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

module.exports = {
  cloudinary,
  uploadImage
};
