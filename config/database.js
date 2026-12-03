const mongoose = require('mongoose')

async function connectDB() {
  try {
    await mongoose.connect(process.env.DB_ONLINE)
  } catch (error) {
    console.log(error.stack)
    process.exit(1)
  }
}

module.exports = connectDB
