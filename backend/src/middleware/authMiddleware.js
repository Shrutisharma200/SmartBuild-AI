const jwt = require('jsonwebtoken')
const User = require('../models/user')

async function authMiddleware(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1]

    if (!token) {
        return res.status(401).json({
            message: 'Unauthorized access, token is missing'
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await User.findById(decoded.userId)

        if (!user) {
            return res.status(401).json({
                message: "Unauthorized access , user not found"
            })
        }

        req.user = user

        return next()
    }
    catch (error) {
        return res.status(401).json({
            message: 'Unauthorized access, token is invalid or expired'
        })
    }
}

module.exports = authMiddleware