const Worker = require('../models/worker')

async function createWorker(req, res) {
    const { name, role, phone, project } = req.body

    try {
        const worker = await Worker.create({
            name,
            role,
            phone,
            project,
            user: req.user._id

        })

        res.status(201).json({
            message: "Worker created successfully",
            worker
        })
    }
    catch (err) {

        const statusCode = ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500
        res.status(statusCode).json({
            message: "Error creating worker",
            error: err.message
        })
    }
}

async function getAllWorkers(req, res) {
    try {
        const workers = await Worker.find({ user: req.user._id })

        res.status(200).json({
            workers
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Error fetching workers",
            error: err.message
        })

    }
}

async function updateWorker(req, res) {
    const { id } = req.params
    const { name, role, phone, project } = req.body

    try {
        const worker = await Worker.findOneAndUpdate(
            { _id: id, user: req.user._id },
            {
                name,
                role,
                phone,
                project
            },
            { new: true, runValidators: true }
        )

        if (!worker) {
            return res.status(404).json({
                message: "Worker not found"
            })
        }

        res.status(200).json({
            message: "Worker updated successfully",
            worker
        })

    }
    catch (err) {
        const statusCode = ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500

        res.status(statusCode).json({
            message: "Error updating worker",
            error: err.message
        })

    }
}

async function deleteWorker(req, res) {
    const { id } = req.params
    try {
        const worker = await Worker.findOneAndDelete({
            _id: id,
            user: req.user._id
        })

        if (!worker) {
            return res.status(404).json({
                message: "Worker not found"
            })
        }

        res.status(200).json({
            message: "Worker deleted successfully"
        })
    }
    catch (err) {
        const statusCode = err.name === 'CastError' ? 400 : 500

        res.status(statusCode).json({
            message: "Error deleting worker",
            error: err.message
        })
    }


}

module.exports = {
    createWorker,
    getAllWorkers,
    updateWorker,
    deleteWorker
}