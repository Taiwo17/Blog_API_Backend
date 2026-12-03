const express = require('express')
const dotenv = require('dotenv').config()
const swaggerUi = require('swagger-ui-express')
const mongoose = require('mongoose');
const PORT = process.env.PORT || process.env.LOCAL
const docs = require('./docs')
const cors = require('cors')

const cookieParser = require('cookie-parser')
const rateLimit = require('express-rate-limit')
const mongoSanitize = require('express-mongo-sanitize')

// Instatiating the server
const server = express()

// Database connection
const connectDB = require('./config/database')

// Handling Uncaught Exception => make sure it's at the top of your file so that it wont ruin the server
// Make use of err.message in the production mode
process.on('uncaughtException', (err) => {
  console.log(`Error: ${err.stack}`)
  console.log(`Shutting down due uncaught error`)
  process.exit(1)
})

// Sanitize data
server.use(mongoSanitize())

// Health Check

server.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState

  res.status(dbStatus === 1 ? 200 : 503).json({
    success: dbStatus === 1,
    server: 'Running',
    database: dbStatus === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  })
})

// Rate Limit for the api

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
})

// Instancing the Limiter

server.use(limiter)

// Express built-in middleware

server.use(cookieParser()) // Use in setting the cookie parser
server.use(express.json()) // Used in passing json application
server.use(express.urlencoded({ extended: false })) // Passing form
server.use(express.static('public')) // Used in passing static file
server.use(cors()) // Cors Middlewares

// Defining the swagger page
server.use('/docs', swaggerUi.serve, swaggerUi.setup(docs, { explorer: true }))

console.log(`Docs is available at http://localhost:${process.env.PORT}/docs`)

// Defining the API routes
const userDetails = require('./routes/auth.route')
const blogDetails = require('./routes/blog.route')

server.get('/', (req, res) => {
  return res.json({
    message: 'You are in the Home page now',
  })
})



// Different routes for the APIs
server.use('/api/v1', userDetails)
server.use('/api/v1', blogDetails)

// Database Connection

connectDB()
  .then(() => console.log(`Database connected`))
  .catch('Error has occured')

server.listen(PORT, () =>
  console.log(`The server is listening on port ${PORT}`)
)
