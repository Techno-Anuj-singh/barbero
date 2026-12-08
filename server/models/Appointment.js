
const mongoose = require('mongoose')

const appointmentSchema = new mongoose.Schema(
  {
    salon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Salon',
      required: true,
    },
    services: [
     {
      name: {
       type: String,
        required: true,
     },
      price: {
        type: Number,
        required: true,
     },
     duration: {
        type: Number,
        required: true,
     },
    },
   ],
   serviceName: {
     type: String,
     required: true,
   },
   price: {
     type: Number,
     required: true,
   },
   totalDuration: {
   type: Number,
   default: 0,
   },
    appointmentDate: {
      type: String,
      required: true,
    },
    appointmentTime: {
      type: String,
      required: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
    },
    slotActive: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Rejected', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
)

appointmentSchema.index(
  {
    salon: 1,
    appointmentDate: 1,
    appointmentTime: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      slotActive: true,
    },
  }
)

module.exports = mongoose.model('Appointment', appointmentSchema)
