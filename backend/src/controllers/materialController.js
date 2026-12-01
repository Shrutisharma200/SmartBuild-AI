const Material = require('../models/material')

async function createMaterial(req, res) {
    const { materialName, quantity, unit, cost } = req.body

    try {
        const material = await Material.create({
            materialName,
            quantity,
            unit,
            cost,
            user: req.user._id
        })

        res.status(201).json({
            message: "material created successfully",
            material
        })
    }
    catch (err) {
        const statusCode = err.name === 'ValidationError' ? 400 : 500

        res.status(statusCode).json({
            message: "Error creating material",
            error: err.message
        })
    }
}

async function getAllMaterials(req, res) {
    try {
        const materials = await Material.find({ user: req.user._id })

        return res.status(200).json({ materials })
    }
    catch (err) {
        return res.status(500).json({
            message: "Error fetching materials",
            error: err.message
        })
    }
}

async function updateMaterial(req, res) {
    const { id } = req.params
    const { materialName, quantity, unit, cost } = req.body

    try {
        const material = await Material.findOneAndUpdate(
            { _id: id, user: req.user._id },
            { materialName, quantity, unit, cost },
            { new: true, runValidators: true }
        )

        if (!material) {
            return res.status(404).json({
                message: "material not found"
            })
        }

        res.status(200).json({
            message: "material updated successfully",
            material
        })
    }
    catch (err) {
        const statusCode = ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500

        res.status(statusCode).json({
            message: "Error updating material",
            error: err.message
        })
    }
}

async function deleteMaterial(req, res) {
    const { id } = req.params

    try {
        const material = await Material.findOneAndDelete({
            _id: id,
            user: req.user._id
        })

        if (!material) {
            return res.status(404).json({
                message: "material not found"
            })
        }

        res.status(200).json({
            message: "material deleted successfully"
        })
    }
    catch (err) {
        const statusCode = err.name === 'CastError' ? 400 : 500

        res.status(statusCode).json({
            message: "Error deleting material",
            error: err.message
        })
    }
}

module.exports = {
    createMaterial,
    getAllMaterials,
    updateMaterial,
    deleteMaterial
}
