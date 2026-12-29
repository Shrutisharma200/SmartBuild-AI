const dns = require('dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])


require('dotenv').config()

const fs = require("fs")

if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads")
}

const app = require('./src/app')
const connectToDB = require('./src/config/database')

const PORT = process.env.PORT || 3000

if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing in environment variables')
}

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing in environment variables')
}

const startServer = async () => {
    try {
        await connectToDB()

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`)
        })

    } catch (error) {
        console.error('Server startup failed:', error.message)
        process.exit(1)
    }
}

startServer()
