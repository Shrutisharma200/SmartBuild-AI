const express =  require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')

const {
    createWorker,
    getAllWorkers,
    updateWorker,
    deleteWorker

} = require('../controllers/workerController')


router.post('/',authMiddleware, createWorker)
router.get('/',authMiddleware, getAllWorkers)
router.put('/:id',authMiddleware, updateWorker)
router.delete('/:id',authMiddleware, deleteWorker)

module.exports = router