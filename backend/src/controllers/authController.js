const User = require('../models/user')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body
        const photo = req.file ? req.file.filename : ''

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'All field are required'
            })
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: 'Invalid email format'
            })
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            })
        }

        const existingUser = await User.findOne({ email })

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            })
        }

        const hashedpassword = await bcrypt.hash(password, 10)

        const newUser = new User({
            name,
            email,
            password: hashedpassword,
            photo
        })
        await newUser.save()

        const token = jwt.sign(
            {userId:newUser._id},
            process.env.JWT_SECRET,
            {expiresIn:'1d'}
        )

        return res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                photo:newUser.photo

            }
        })
    }
    catch (error) {
        return res.status(500).json({
            message: 'Server error during signup'
        })

    }
}
const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            })
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: 'Invalid email format'
            })
        }

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or Password'
            })
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        )

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: 'Invalid email or Password'
            })
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        )

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                photo: user.photo
            }
        })
    }
    catch (error) {
        console.log(error)

        return res.status(500).json({
            message: 'Server error during login'
        })
    }
}
const updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body

        if (!name || !email) {
            return res.status(400).json({
                message: 'Name and email are required'
            })
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: 'Invalid email format'
            })
        }

        const existingUser = await User.findOne({
            email,
            _id: { $ne: req.user._id }
        })

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            })
        }

        req.user.name = name
        req.user.email = email

        await req.user.save()

        return res.status(200).json({
            message: 'Profile updated successfully',
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                photo: req.user.photo
            }
        })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Profile update failed'
        })
    }
}
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: 'All password fields are required'
            })
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: 'New password must be at least 8 characters'
            })
        }

        const isPasswordCorrect = await bcrypt.compare(
            currentPassword,
            req.user.password
        )

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: 'Current password is incorrect'
            })
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: 'New password must be different'
            })
        }

        req.user.password = await bcrypt.hash(newPassword, 10)
        await req.user.save()

        return res.status(200).json({
            message: 'Password changed successfully'
        })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Password change failed'
        })
    }
}
const updatePhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Please select a photo'
            })
        }

        req.user.photo = req.file.filename
        await req.user.save()

        return res.status(200).json({
            message: 'Profile photo updated',
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                photo: req.user.photo
            }
        })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Photo update failed'
        })
    }
}

module.exports = {
    signup,
    login,
    updatePhoto,
    updateProfile,
    changePassword
}