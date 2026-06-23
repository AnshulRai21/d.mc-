const User = require('../models/User');
const { uploadImage } = require('../utils/cloudinary');

const userController = {
  // Upload or update profile avatar
  updateProfileAvatar: async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'No image file provided' });
      }

      const userId = req.user.id;
      
      // Upload to cloudinary
      const uploadResult = await uploadImage(req.file.buffer, 'user_avatars');
      
      if (!uploadResult || !uploadResult.secure_url) {
         throw new Error('Image upload failed');
      }

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { profileImage: uploadResult.secure_url },
        { new: true, runValidators: true }
      ).select('-password');

      res.status(200).json({
        success: true,
        message: 'Profile avatar updated successfully',
        avatarUrl: uploadResult.secure_url,
        user: updatedUser
      });
    } catch (error) {
      console.error('Update avatar error:', error);
      res.status(500).json({ success: false, message: error.message || 'Server error during upload' });
    }
  },

  // Update profile details
  updateProfile: async (req, res) => {
    try {
      const userId = req.user.id;
      const { firstName, lastName, username, phone, mobileNumber, bio, socialLinks, address, city, state, country } = req.body;

      // Ensure username uniqueness if provided
      if (username) {
        const existing = await User.findOne({ username, _id: { $ne: userId } });
        if (existing) {
          return res.status(400).json({ success: false, message: 'Username is already taken' });
        }
      }

      const updateData = {};
      if (firstName !== undefined) updateData.firstName = firstName;
      if (lastName !== undefined) updateData.lastName = lastName;
      if (username !== undefined) updateData.username = username;
      if (phone !== undefined) updateData.phone = phone;
      if (mobileNumber !== undefined) updateData.phone = mobileNumber;
      if (bio !== undefined) updateData.bio = bio;
      if (city !== undefined) updateData.city = city;
      if (state !== undefined) updateData.state = state;
      if (country !== undefined) updateData.country = country;
      
      if (socialLinks) {
         updateData.socialLinks = socialLinks; // assuming full object is passed
      }

      if (address) {
         updateData.address = address; // if address is in User schema
      }

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        updateData,
        { new: true, runValidators: true }
      ).select('-password');

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        user: updatedUser
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
  },

  deleteProfileAvatar: async (req, res) => {
    try {
      const userId = req.user.id;
      
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { profileImage: null },
        { new: true }
      ).select('-password');

      res.status(200).json({
        success: true,
        message: 'Profile avatar removed successfully',
        user: updatedUser
      });
    } catch (error) {
      console.error('Delete avatar error:', error);
      res.status(500).json({ success: false, message: error.message || 'Server error during avatar removal' });
    }
  },

  // Delete profile
  deleteProfile: async (req, res) => {
    try {
      const userId = req.user.id;
      
      // Permanently delete user
      await User.findByIdAndDelete(userId);
      
      res.status(200).json({
        success: true,
        message: 'Account deleted successfully'
      });
    } catch (error) {
      console.error('Delete account error:', error);
      res.status(500).json({ success: false, message: error.message || 'Server error during account deletion' });
    }
  }
};

module.exports = userController;
