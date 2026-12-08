const express = require('express')
const router = express.Router()

const Salon = require('../models/Salon')
const { protect, authorize } = require('../middleware/authMiddleware')

const upload = require('../middleware/uploadMiddleware')
const cloudinary = require('../config/cloudinary')

const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'barbero/salons',
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error)
        resolve(result.secure_url)
      }
    )

    stream.end(fileBuffer)
  })
}

// Create a salon with optional photos
router.post(
  '/',
  protect,
  authorize('barber'),
  upload.array('images', 5),
  async (req, res) => {
    try {
      const services =
        typeof req.body.services === 'string'
          ? JSON.parse(req.body.services)
          : req.body.services

      const imageUrls = await Promise.all(
        (req.files || []).map((file) =>
          uploadToCloudinary(file.buffer)
        )
      )

      const salon = await Salon.create({
        ...req.body,
        services,
        images: imageUrls,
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
  }
)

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


// Get all salons belonging to the logged-in barber
router.get('/my-salon', protect, authorize('barber'), async (req, res) => {
  try {
    const salons = await Salon.find({
      owner: req.user._id,
    }).sort({ createdAt: -1 })

    res.status(200).json({
      count: salons.length,
      salons,
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch your salons',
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


// Update salon details and manage photos - Only its owner can update
router.put(
  '/:id',
  protect,
  authorize('barber'),
  upload.array('images', 5),
  async (req, res) => {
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
        'isOpen',
      ]

      allowedUpdates.forEach((field) => {
        if (req.body[field] !== undefined) {
          salon[field] = req.body[field]
        }
      })

      if (req.body.services !== undefined) {
        salon.services =
          typeof req.body.services === 'string'
            ? JSON.parse(req.body.services)
            : req.body.services
      }

      // Existing photos the owner wants to keep
      const existingImages = req.body.existingImages
        ? JSON.parse(req.body.existingImages)
        : salon.images

      if (!Array.isArray(existingImages)) {
        return res.status(400).json({
          message: 'Invalid existing images data',
        })
      }

      // Only retain URLs that already belong to this salon
      const safeExistingImages = existingImages.filter((url) =>
        salon.images.includes(url)
      )

      
      const newFiles = req.files || []

      // Validate the total photo limit before uploading
      if (safeExistingImages.length + newFiles.length > 5) {
        return res.status(400).json({
          message: 'A salon can have a maximum of 5 photos',
       })
      }

      // Upload new photos
      const newImageUrls = await Promise.all(
      newFiles.map((file) => uploadToCloudinary(file.buffer))
      )

      const finalImages = [
      ...safeExistingImages,
      ...newImageUrls,
      ]

      // Identify photos removed by the owner
      const removedImages = salon.images.filter(
       (url) => !safeExistingImages.includes(url)
    )

      salon.images = finalImages

      await salon.save()

      // Delete removed photos from Cloudinary after successful save
      await Promise.all(
      removedImages.map((url) => deleteFromCloudinary(url))
    )


      res.status(200).json({
        message: 'Salon updated successfully!',
        salon,
      })
    } catch (error) {
      console.error('Salon update error:', error)

      res.status(400).json({
        message: 'Failed to update salon',
        error: error.message,
      })
    }
  }
)


const deleteFromCloudinary = async (imageUrl) => {
  try {
    const uploadIndex = imageUrl.indexOf('/upload/')

    if (uploadIndex === -1) return

    let publicId = imageUrl.slice(uploadIndex + 8)

    publicId = publicId.replace(/^v\d+\//, '')
    publicId = publicId.replace(/\.[^/.]+$/, '')

    await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
    })
  } catch (error) {
    console.error('Cloudinary photo deletion failed:', error)
  }
}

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