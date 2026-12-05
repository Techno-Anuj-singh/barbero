
const express = require('express')
const router = express.Router()

const Appointment = require('../models/Appointment')
const Salon = require('../models/Salon')
const { protect, authorize } = require('../middleware/authMiddleware')

// Create a new appointment
router.post('/', protect, authorize('customer'), async (req, res) => {
  try {
    const {
      salon,
      serviceName,
      appointmentDate,
      appointmentTime,
    } = req.body

    const customerName = req.user.name
    const phone = req.user.phone
    const email = req.user.email

    if (
      !salon ||
      !serviceName ||
      !appointmentDate ||
      !appointmentTime ||
      !customerName ||
      !phone ||
      !email
    ) {
      return res.status(400).json({
        message: 'Please provide all required fields',
      })
    }

    const salonData = await Salon.findById(salon)

    if (!salonData) {
      return res.status(404).json({
        message: 'Salon not found',
      })
    }

    const selectedService = salonData.services.find(
      (item) => item.name === serviceName
    )

    if (!selectedService) {
      return res.status(400).json({
        message: 'Invalid service selected',
      })
    }

    const existingAppointment = await Appointment.findOne({
      salon,
      appointmentDate,
      appointmentTime,
      status: { $in: ['Pending', 'Confirmed'] },
    })

    if (existingAppointment) {
      return res.status(409).json({
        message: 'This time slot is already booked. Please choose another time.',
      })
    }

    const appointment = await Appointment.create({
      salon,
      serviceName,
      price: selectedService.price,
      appointmentDate,
      appointmentTime,
      customerName,
      phone,
      email,
    })

    res.status(201).json({
      message: 'Appointment booked successfully!',
      appointment,
    })
  } catch (error) {
    console.error('Booking error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This time slot is already booked. Please choose another time.',
      })
    }

    res.status(400).json({
      message: 'Failed to book appointment',
      error: error.message,
    })
  }
})

// Get appointments for a customer
router.get('/my-appointments', protect, authorize('customer'), async (req, res) => {
  try {
    const appointments = await Appointment.find({
    phone: req.user.phone,
    email: req.user.email,
    })
      .populate('salon', 'name address city')
      .sort({ appointmentDate: 1 })

    res.status(200).json({
      count: appointments.length,
      appointments,
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch appointments',
      error: error.message,
    })
  }
})

// Cancel an appointment
router.patch(
  '/:id/cancel',
  protect,
  authorize('customer'),
  async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      {
       _id: req.params.id,
       phone: req.user.phone,
       email: req.user.email,
       slotActive: true,
       status: { $in: ['Pending', 'Confirmed'] },
      },
      {
        status: 'Cancelled',
        slotActive: false,
      },
      {
        new: true,
        runValidators: true,
      }
    )

    if (!appointment) {
      const existingAppointment = await Appointment.findById(req.params.id)

      if (!existingAppointment) {
        return res.status(404).json({
          message: 'Appointment not found',
        })
      }

      return res.status(400).json({
        message: 'Appointment cannot be cancelled',
      })
    }

    res.status(200).json({
      message: 'Appointment cancelled successfully!',
      appointment,
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to cancel appointment',
      error: error.message,
    })
  }
})

// Get appointments for the logged-in barber's salon
router.get(
  '/salon-appointments',
  protect,
  authorize('barber'),
  async (req, res) => {
    try {
      const salon = await Salon.findOne({
        owner: req.user._id,
      })

      if (!salon) {
        return res.status(404).json({
          message: 'Salon not found',
        })
      }

      const appointments = await Appointment.find({
        salon: salon._id,
      })
        .sort({
          appointmentDate: 1,
          appointmentTime: 1,
        })

      res.status(200).json({
        count: appointments.length,
        appointments,
      })
    } catch (error) {
      console.error('Salon appointments error:', error)

      res.status(500).json({
        message: 'Failed to fetch salon appointments',
        error: error.message,
      })
    }
  }
)

// Confirm or reject an appointment
router.patch(
  '/:id/status',
  protect,
  authorize('barber'),
  async (req, res) => {
    try {
      const { status } = req.body

      if (!['Confirmed', 'Rejected'].includes(status)) {
        return res.status(400).json({
          message: 'Invalid appointment status',
        })
      }

      const salon = await Salon.findOne({
        owner: req.user._id,
      })

      if (!salon) {
        return res.status(404).json({
          message: 'Salon not found',
        })
      }

      const appointment = await Appointment.findOneAndUpdate(
        {
          _id: req.params.id,
          salon: salon._id,
          status: 'Pending',
          slotActive: true,
        },
        {
          status,
          ...(status === 'Rejected' && { slotActive: false }),
        },
        {
          new: true,
          runValidators: true,
        }
      )

      if (!appointment) {
        return res.status(404).json({
          message: 'Pending appointment not found',
        })
      }

      res.status(200).json({
        message: `Appointment ${status.toLowerCase()} successfully`,
        appointment,
      })
    } catch (error) {
      console.error('Appointment status error:', error)

      res.status(500).json({
        message: 'Failed to update appointment status',
        error: error.message,
      })
    }
  }
)

// Get booked slots for a salon on a selected date
router.get('/booked-slots', async (req, res) => {
  try {
    const { salon, date } = req.query

    if (!salon || !date) {
      return res.status(400).json({
        message: 'Salon ID and date are required',
      })
    }

    const appointments = await Appointment.find({
      salon,
      appointmentDate: date,
      slotActive: true,
      status: { $in: ['Pending', 'Confirmed'] },
    }).select('appointmentTime -_id')

    const bookedSlots = appointments.map(
      (appointment) => appointment.appointmentTime
    )

    res.status(200).json({
      date,
      bookedSlots,
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch booked slots',
      error: error.message,
    })
  }
})

module.exports = router
