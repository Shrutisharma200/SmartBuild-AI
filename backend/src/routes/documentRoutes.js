const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')
const {documentUpload, validateDocument}= require('../middleware/upload')

const {
    createDocument,
    getAllDocuments,
    updateDocument,
    deleteDocument
} = require('../controllers/documentController')

router.post('/',authMiddleware,  documentUpload.single('file'),validateDocument, createDocument)
router.get('/', authMiddleware, getAllDocuments)
router.put('/:id',authMiddleware, documentUpload.single('file'), validateDocument, updateDocument)
router.delete('/:id',authMiddleware, deleteDocument)

module.exports = router