import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })

export const register = async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body
    if (!fullName || !email || !password)
      return res.status(400).json({ error: 'All fields are required' })

    const exists = await User.findOne({ email })
    if (exists) return res.status(400).json({ error: 'Email already registered' })

    const allowedRoles = ['food_lover', 'chef']
    const userRole = allowedRoles.includes(role) ? role : 'food_lover'

    const user = await User.create({ fullName, email, passwordHash: password, role: userRole })
    res.status(201).json({
      _id: user._id, fullName: user.fullName, email: user.email,
      role: user.role, token: generateToken(user._id)
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

export const login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required' })

    const user = await User.findOne({ email })
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ error: 'Invalid credentials' })

    res.json({
      _id: user._id, fullName: user.fullName, email: user.email,
      role: user.role, profileImage: user.profileImage,
      token: generateToken(user._id)
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id).select('-passwordHash')
  res.json(user)
}

export const updateProfile = async (req, res) => {
  try {
    const { fullName, bio, speciality, socialLinks } = req.body
    const user = await User.findById(req.user._id)
    if (fullName) user.fullName = fullName
    if (bio !== undefined) user.bio = bio
    if (speciality !== undefined) user.speciality = speciality
    if (socialLinks) user.socialLinks = { ...user.socialLinks, ...socialLinks }
    if (req.file) user.profileImage = `/uploads/${req.file.filename}`
    await user.save()
    res.json({ message: 'Profile updated', user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
