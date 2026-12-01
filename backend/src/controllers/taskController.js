const Task = require('../models/task')

async function createTask(req, res) {
    const { taskName, assignedTo, dueDate, status } = req.body

    try {
        const task = await Task.create({
            taskName,
            assignedTo,
            dueDate,
            status,
            user: req.user._id
        })

        res.status(201).json({
            message: "Task created successfully",
            task
        })
    }
    catch (err) {
        const statusCode = err.name == 'ValidationError' ? 400 : 500
        res.status(statusCode).json({
            message: "Error creating task",
            error: err.message
        })
    }
}

async function getAllTasks(req, res) {
    try {
        const tasks = await Task.find({ user: req.user._id })

        return res.status(200).json({
            tasks
        })
    }
    catch (err) {
        return res.status(500).json({
            message: "Error fetching tasks",
            error: err.message
        })
    }
}

async function updateTask(req, res) {
    const { id } = req.params
    const { taskName, assignedTo, dueDate, status } = req.body

    try {
        const task = await Task.findOneAndUpdate(
            { _id: id, user: req.user._id },
            {
                taskName,
                assignedTo,
                dueDate,
                status
            },
            { new: true, runValidators: true }
        )

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        }

        res.status(200).json({
            message: "Task updated successfully",
            task
        })
    }
    catch (err) {
        const statusCode = ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500

        res.status(statusCode).json({
            message: "Error updating task",
            error: err.message
        })
    }
}

async function deleteTask(req, res) {
    const { id } = req.params

    try {
        const task = await Task.findOneAndDelete({
            _id: id,
            user: req.user._id
        })

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        }

        res.status(200).json({
            message: "Task deleted successfully"
        })
    }
    catch (err) {
        const statusCode = err.name === 'CastError' ? 400 : 500

        res.status(statusCode).json({
            message: "Error deleting task",
            error: err.message
        })
    }
}

module.exports = {
    createTask,
    getAllTasks,
    updateTask,
    deleteTask
}
