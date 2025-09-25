const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Demo users for when MongoDB is not available
const demoUsers = [
  {
    _id: '507f1f77bcf86cd799439011',
    name: 'John Doe',
    email: 'john@demo.com',
    password: '$2a$12$e4dwLL5ptdGDp7IxQFLM8uWUXppPPPVLSD8jqn9SaIV2y8pGHKYAa', // Demo123!
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    bio: 'Frontend Developer passionate about React and modern web technologies.',
    role: 'user',
    isActive: true,
    lastLogin: new Date(),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date()
  },
  {
    _id: '507f1f77bcf86cd799439012',
    name: 'Jane Smith',
    email: 'jane@demo.com',
    password: '$2a$12$e4dwLL5ptdGDp7IxQFLM8uWUXppPPPVLSD8jqn9SaIV2y8pGHKYAa', // Demo123!
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    bio: 'Full-stack developer with expertise in Node.js and MongoDB.',
    role: 'user',
    isActive: true,
    lastLogin: new Date(),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date()
  }
];

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, password } = req.body;

    let existingUser;
    let newUser;

    try {
      // Try MongoDB first
      existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      // Create user in MongoDB
      newUser = await User.create({
        name,
        email,
        password
      });

      // Update last login
      await newUser.updateLastLogin();

    } catch (dbError) {
      console.log('🔍 MongoDB not available, using demo mode...');
      
      // Check if user exists in demo users
      existingUser = demoUsers.find(u => u.email === email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      // In demo mode, we'll simulate successful registration
      // but inform that it's demo mode
      const userId = `507f1f77bcf86cd79943901${Math.floor(Math.random() * 9)}`;
      newUser = {
        _id: userId,
        name,
        email,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=3b82f6&color=ffffff`,
        bio: 'New user created in demo mode',
        role: 'user',
        isActive: true,
        lastLogin: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        getPublicProfile: function() {
          return {
            id: this._id,
            name: this.name,
            email: this.email,
            avatar: this.avatar,
            bio: this.bio,
            role: this.role,
            lastLogin: this.lastLogin,
            createdAt: this.createdAt
          };
        }
      };

      // Add to demo users array for this session
      demoUsers.push(newUser);
    }

    // Generate token
    const token = generateToken(newUser._id);

    // Prepare user profile
    const userProfile = newUser.getPublicProfile ? newUser.getPublicProfile() : {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      avatar: newUser.avatar,
      bio: newUser.bio,
      role: newUser.role,
      lastLogin: newUser.lastLogin,
      createdAt: newUser.createdAt
    };

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: userProfile,
        token
      }
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  console.log('🚀 LOGIN REQUEST RECEIVED');
  console.log('📧 Request body:', req.body);
  
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;
    console.log('📝 Login attempt for email:', email);

    let user;
    let isPasswordMatch = false;

    try {
      console.log('🔍 Trying MongoDB...');
      // Try to find user in MongoDB
      user = await User.findByEmail(email).select('+password');
      if (user) {
        console.log('✅ User found in MongoDB:', user.email);
        isPasswordMatch = await user.comparePassword(password);
        console.log('🔐 Password match (MongoDB):', isPasswordMatch);
      } else {
        console.log('❌ User not found in MongoDB');
      }
    } catch (dbError) {
      console.log('🔍 MongoDB not available, using demo users...');
      console.log('📋 Available demo users:', demoUsers.map(u => u.email));
      
      // If MongoDB fails, use demo users
      user = demoUsers.find(u => u.email === email);
      console.log('👤 Demo user found:', user ? user.email : 'none');
      
      if (user && user.password) {
        console.log('🔐 Comparing password with demo user...');
        console.log('🔑 Stored hash:', user.password);
        console.log('🔑 Input password:', password);
        
        isPasswordMatch = await bcrypt.compare(password, user.password);
        console.log('✅ Password match (demo):', isPasswordMatch);
      } else {
        console.log('❌ Demo user not found or no password');
      }
    }

    if (!user) {
      console.log('❌ No user found');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    if (!isPasswordMatch) {
      console.log('❌ Password does not match');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if account is active
    if (!user.isActive) {
      console.log('❌ Account is not active');
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact support.'
      });
    }

    // Generate token
    console.log('🔑 Generating JWT token...');
    const token = generateToken(user._id);
    console.log('✅ Token generated successfully');

    // Update last login (only if using MongoDB)
    if (user.updateLastLogin) {
      await user.updateLastLogin();
    }

    // Prepare user profile (handle both MongoDB user and demo user)
    const userProfile = user.getPublicProfile ? user.getPublicProfile() : {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      role: user.role,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt
    };

    console.log('👤 User profile prepared:', userProfile);

    console.log('🎉 LOGIN SUCCESSFUL');
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: userProfile,
        token
      }
    });

  } catch (error) {
    console.error('💥 LOGIN ERROR:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      debug: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    let user;
    
    try {
      // Try to find user in MongoDB
      user = await User.findById(req.user.id);
    } catch (dbError) {
      console.log('🔍 MongoDB not available, using demo users...');
      // If MongoDB fails, use demo users
      user = demoUsers.find(u => u._id === req.user.id);
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prepare user profile (handle both MongoDB user and demo user)
    const userProfile = user.getPublicProfile ? user.getPublicProfile() : {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      role: user.role,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt
    };
    
    res.status(200).json({
      success: true,
      data: {
        user: userProfile
      }
    });
    
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting user profile'
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    // In a more complex app, you might want to blacklist the token
    // For now, we'll just send a success response
    // The client should remove the token from storage
    
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
    
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during logout'
    });
  }
};

// @desc    Refresh token
// @route   POST /api/auth/refresh
// @access  Private
const refreshToken = async (req, res) => {
  try {
    // Generate new token
    const token = generateToken(req.user.id);
    
    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        token
      }
    });
    
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error refreshing token'
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
  logout,
  refreshToken
};
