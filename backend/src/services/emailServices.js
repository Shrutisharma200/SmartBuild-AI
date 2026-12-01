const nodemailer = require('nodemailer')

if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error('Email credentials are missing in environment variables')
}
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

transporter.verify((error) => {
    if (error) {
        console.error('Email service connection failed:', error.message)
    } else {
        console.log('Email service is ready')
    }
})

module.exports = transporter