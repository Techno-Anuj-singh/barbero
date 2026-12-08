
const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: 'Please fill in all required fields',
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters',
      })
    }

    const userRole = role || 'customer'

    if (!['customer', 'barber'].includes(userRole)) {
      return res.status(400).json({
        message: 'Invalid account role',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: normalizedEmail,
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      role: userRole,
    })

    const token = generateToken(user)

    return res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Registration error:', error)

    return res.status(500).json({
      message: 'Registration failed',
    })
  }
})

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      })
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    )

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const token = generateToken(user)

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Login error:', error)

    return res.status(500).json({
      message: 'Login failed',
    })
  }
})

// GET LOGGED-IN USER PROFILE
router.get('/profile', protect, async (req, res) => {
  try {
    res.status(200).json({
      user: req.user,
    })
  } catch (error) {
    console.error('Fetch profile error:', error)

    res.status(500).json({
      message: 'Failed to fetch profile',
    })
  }
})

// UPDATE PROFILE
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, email, phone } = req.body

    if (!name?.trim() || !email?.trim() || !phone?.trim()) {
      return res.status(400).json({
        message: 'Name, email and phone are required',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id },
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'This email is already registered',
      })
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
      },
      {
        new: true,
        runValidators: true,
      }
    ).select('-password')

    return res.status(200).json({
      message: 'Profile updated successfully',
      user,
    })
  } catch (error) {
    console.error('Profile update error:', error)

    return res.status(500).json({
      message: 'Failed to update profile',
    })
  }
})

// CHANGE PASSWORD
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: 'Both passwords are required',
      })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: 'New password must be at least 6 characters',
      })
    }

    const user = await User.findById(req.user._id)

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password
    )

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: 'Current password is incorrect',
      })
    }

    user.password = await bcrypt.hash(newPassword, 12)
    await user.save()

    return res.status(200).json({
      message: 'Password changed successfully',
    })
  } catch (error) {
    console.error('Password change error:', error)

    return res.status(500).json({
      message: 'Failed to change password',
    })
  }
})

// GET NOTIFICATION PREFERENCES
router.get('/notifications', protect, async (req, res) => {
  try {
    res.status(200).json({
      notificationPreferences: req.user.notificationPreferences,
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch notification preferences',
    })
  }
})

// UPDATE NOTIFICATION PREFERENCES
router.put('/notifications', protect, async (req, res) => {
  try {
    const { email, sms } = req.body

    if (typeof email !== 'boolean' || typeof sms !== 'boolean') {
      return res.status(400).json({
        message: 'Valid email and SMS preferences are required',
      })
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        notificationPreferences: { email, sms },
      },
      { new: true, runValidators: true }
    ).select('-password')

    res.status(200).json({
      message: 'Notification preferences saved',
      notificationPreferences: user.notificationPreferences,
    })
  } catch (error) {
    console.error('Notification preferences error:', error)

    res.status(500).json({
      message: 'Failed to save notification preferences',
    })
  }
})

module.exports = router
