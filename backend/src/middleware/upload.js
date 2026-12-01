const multer = require('multer')
const path = require('path')
const crypto = require('crypto')
const fs = require('fs/promises')

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/')
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase()
        cb(null, crypto.randomUUID() + extension)
    }
})

// Profile photo: only images
const imageUpload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

        if (allowedTypes.includes(file.mimetype)) {
            return cb(null, true)
        }

        cb(new Error('Only JPG, PNG and WebP images are allowed'))
    },
    limits: { fileSize: 5 * 1024 * 1024 }
})

// Documents: images and PDF
const documentUpload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
            'application/pdf'
        ]

        if (allowedTypes.includes(file.mimetype)) {
            return cb(null, true)
        }

        cb(new Error('Only images and PDF files are allowed'))
    },
    limits: { fileSize: 5 * 1024 * 1024 }
})

const validateFile = (allowedTypes) => async (req, res, next) => {
    if (!req.file) return next()

    try {
        const { fileTypeFromFile } = await import('file-type')
        const type = await fileTypeFromFile(req.file.path)

        if (!type || !allowedTypes.includes(type.mime)) {
            await fs.unlink(req.file.path)
            return res.status(400).json({
                message: 'Invalid file type'
            })
        }

        next()
    } catch (error) {
        await fs.unlink(req.file.path).catch(() => { })
        return res.status(500).json({
            message: 'File validation failed'
        })
    }
}

const validateImage = validateFile([
    'image/jpeg',
    'image/png',
    'image/webp'
])

const validateDocument = validateFile([
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
])

module.exports = {
    imageUpload,
    documentUpload,
    validateImage,
    validateDocument
}
