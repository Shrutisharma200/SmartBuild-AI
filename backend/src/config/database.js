const mongoose = require('mongoose')

async function connectToDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI)

        console.log('Successfully Connected to Database')

    } catch (err) {
        console.error('Database Connection Failed:', err.message)
        throw err
    }
}

module.exports = connectToDB
