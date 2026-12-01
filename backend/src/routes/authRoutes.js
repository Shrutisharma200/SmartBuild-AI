const express = require('express')
const router = express.Router()
const {
    signup,
    login,
    updatePhoto,
    updateProfile,
    changePassword
} = require('../controllers/authController')
const {imageUpload, validateImage} = require('../middleware/upload')
const authMiddleware = require('../middleware/authMiddleware')

router.post('/signup', imageUpload.single('photo'), validateImage ,signup)
router.post('/login', login)
router.put('/update-photo', authMiddleware, imageUpload.single('photo'),validateImage, updatePhoto)
router.put('/update-profile', authMiddleware, updateProfile)
router.put('/change-password', authMiddleware, changePassword)

module.exports = router