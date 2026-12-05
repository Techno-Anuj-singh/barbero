const dns = require('node:dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const salonRoutes = require('./routes/salonRoutes')
const appointmentRoutes = require('./routes/appointmentRoutes')
const authRoutes = require('./routes/authRoutes')

const app = express()

app.use(cors())
app.use(express.json())
app.use('/api/auth', authRoutes)
app.use('/api/salons', salonRoutes)
app.use('/api/appointments', appointmentRoutes)

app.get('/', (req, res) => {
  res.send('Barbero Backend is Running!')
})

const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()

  app.listen(PORT, () => {
    console.log(`Barbero server running on port ${PORT}`)
  })
}

startServer()