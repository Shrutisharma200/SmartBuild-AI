const Document = require('../models/document')
const fs = require('fs')
const path = require('path')

async function createDocument(req, res) {
    const { documentName, type, uploadedOn, project } = req.body

    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Please upload a document'
            })
        }

        const document = await Document.create({
            documentName,
            type,
            uploadedOn,
            project,
            filePath: `/uploads/${req.file.filename}`,
            user: req.user._id
        })

        res.status(201).json({
            message: 'Document created successfully',
            document
        })
    } catch (err) {
        const statusCode = ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500

        res.status(statusCode).json({
            message: 'Error creating document',
            error: err.message
        })
    }
}

async function getAllDocuments(req, res) {
    try {
        const documents = await Document.find({
            user: req.user._id
        })

        return res.status(200).json({ documents })
    } catch (err) {
        return res.status(500).json({
            message: 'Error fetching documents',
            error: err.message
        })
    }
}

async function updateDocument(req, res) {
    const { id } = req.params
    const { documentName, type, uploadedOn, project } = req.body

    try {
        const document = await Document.findOne({
            _id: id,
            user: req.user._id
        })

        if (!document) {
            return res.status(404).json({
                message: 'Document not found'
            })
        }

        document.documentName = documentName
        document.type = type
        document.uploadedOn = uploadedOn
        document.project = project

        if (req.file) {
            const oldFile = document.filePath

            document.filePath = `/uploads/${req.file.filename}`

            if (oldFile) {
                const fileLocation = path.join(
                    process.cwd(),
                    'uploads',
                    path.basename(oldFile)
                )

                try {
                    await fs.promises.unlink(fileLocation)
                } catch (err) {
                    if (err.code !== 'ENOENT') {
                        throw err
                    }
                }
            }
        }

        await document.save()

        res.status(200).json({
            message: 'Document updated successfully',
            document
        })
    } catch (err) {
        const statusCode = ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500

        res.status(statusCode).json({
            message: 'Error updating document',
            error: err.message
        })
    }
}

async function deleteDocument(req, res) {
    const { id } = req.params

    try {
        const document = await Document.findOne({
            _id: id,
            user: req.user._id
        })

        if (!document) {
            return res.status(404).json({
                message: 'Document not found'
            })
        }

        if (document.filePath) {
            const fileLocation = path.join(
                process.cwd(),
                'uploads',
                path.basename(document.filePath)
            )

            try {
                await fs.promises.unlink(fileLocation)
            } catch (err) {
                if (err.code !== 'ENOENT') {
                    throw err
                }
            }
        }

        await document.deleteOne()

        res.status(200).json({
            message: 'Document deleted successfully'
        })
    } catch (err) {
        const statusCode = err.name === 'CastError' ? 400 : 500

        res.status(statusCode).json({
            message: 'Error deleting document',
            error: err.message
        })
    }
}

module.exports = {
    createDocument,
    getAllDocuments,
    updateDocument,
    deleteDocument
}
