const express = require('express')
const router = express.Router()

const Salon = require('../models/Salon')
const { protect, authorize } = require('../middleware/authMiddleware')

// Create a salon - Only logged-in barbers can create
router.post('/', protect, authorize('barber'), async (req, res) => {
  try {
    const salon = await Salon.create({
      ...req.body,
      owner: req.user._id,
      isApproved: false,
    })

    res.status(201).json({
      message: 'Salon created successfully!',
      salon,
    })
  } catch (error) {
    res.status(400).json({
      message: 'Failed to create salon',
      error: error.message,
    })
  }
})

// Get all salons
router.get('/', async (req, res) => {
  try {
    const salons = await Salon.find()

    res.status(200).json({
      count: salons.length,
      salons,
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch salons',
      error: error.message,
    })
  }
})

// Get logged-in barber's own salon
router.get('/my-salon', protect, authorize('barber'), async (req, res) => {
  try {
    const salon = await Salon.findOne({
      owner: req.user._id,
    })

    if (!salon) {
      return res.status(404).json({
        message: 'You have not registered a salon yet',
      })
    }

    res.status(200).json({ salon })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch your salon',
      error: error.message,
    })
  }
})

// Get salon by ID
router.get('/:id', async (req, res) => {
  try {
    const salon = await Salon.findById(req.params.id)

    if (!salon) {
      return res.status(404).json({
        message: 'Salon not found',
      })
    }

    res.status(200).json(salon)
  } catch (error) {
    res.status(400).json({
      message: 'Invalid salon ID',
      error: error.message,
    })
  }
})

// Update salon - Only its owner can update
router.put('/:id', protect, authorize('barber'), async (req, res) => {
  try {
    const salon = await Salon.findOne({
      _id: req.params.id,
      owner: req.user._id,
    })

    if (!salon) {
      return res.status(404).json({
        message: 'Salon not found or you do not own this salon',
      })
    }

    const allowedUpdates = [
      'name',
      'description',
      'address',
      'city',
      'phone',
      'services',
      'isOpen',
    ]

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        salon[field] = req.body[field]
      }
    })

    await salon.save()

    res.status(200).json({
      message: 'Salon updated successfully!',
      salon,
    })
  } catch (error) {
    res.status(400).json({
      message: 'Failed to update salon',
      error: error.message,
    })
  }
})

// Delete salon - Only its owner can delete
router.delete('/:id', protect, authorize('barber'), async (req, res) => {
  try {
    const salon = await Salon.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    })

    if (!salon) {
      return res.status(404).json({
        message: 'Salon not found or you do not own this salon',
      })
    }

    res.status(200).json({
      message: 'Salon deleted successfully!',
    })
  } catch (error) {
    res.status(400).json({
      message: 'Failed to delete salon',
      error: error.message,
    })
  }
})
module.exports = router