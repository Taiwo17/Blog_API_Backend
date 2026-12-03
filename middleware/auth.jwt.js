
const jwt = require('jsonwebtoken')
const User = require('../models/auth.model')
const errorHandler = require('../utils/errorHandler')

const isAuthenticatedUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorHandler(
        res,
        { message: 'Not an authorized user, login first' },
        401
      )
    }

    const token = authHeader.split(' ')[1]

    if (!token) {
      return errorHandler(
        res,
        { message: 'Invalid authentication token' },
        401
      )
    }

    const decoded = jwt.verify(token, process.env.TOKEN_SECRET)

    req.user = await User.findById(decoded.id)

    if (!req.user) {
      return errorHandler(
        res,
        { message: 'User not found' },
        401
      )
    }

    next()
  } catch (error) {
    return errorHandler(
      res,
      { message: 'Invalid or expired token' },
      401
    )
  }
}

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        errorHandler(
          res,
          { message: 'You are not permitted to access this resource' },
          403
        )
      )
    }

    next()
  }
}

module.exports = { isAuthenticatedUser, authorizeRoles }
