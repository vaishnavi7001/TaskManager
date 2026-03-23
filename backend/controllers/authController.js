const User = require('../models/User')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const UserSession = require("../models/UserSession");


// generate jwt token
const generateToken = (userId,sessionId) => {
    return jwt.sign({ id: userId , sessionId}, process.env.JWT_SECRET, { expiresIn: '7d' })
}
// @desc register a new user
// @route post/api/auth/register
// @ access public
const registerUser = async (req, res) => {
    try {
        console.log('register api called')
        const { name, email, password, profileImageUrl, adminInviteToken } = req.body

        const userExists = await User.findOne({ email })
        if (userExists) {
            return res.status(400).json({ message: 'user already exists' })
        }
        let role = 'member'
        if (adminInviteToken && adminInviteToken == process.env.ADMIN_INVITE_TOKEN) {
            role = 'admin'
        }
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            profileImageUrl,
            role,
        })
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            profileImageUrl: user.profileImageUrl,
            token: generateToken(user._id),
        })
    } catch (error) {
        res.status(500).json({ message: 'server error', error: error.message })
    }
}

// @desc Login user
// @route post/api/auth/login
// @access public
const loginUser = async (req, res) => {

    try {
        const { email, password } = req.body
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(401).json({ message: 'email is not registered with any account' })
        }
  
        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(401).json({ message: 'password is not correct' })
        }

        const session = await UserSession.create({
            userId: user._id,
        })

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            profileImageUrl: user.profileImageUrl,
            token: generateToken(user._id,session._id),
        })
    } catch (error) {
        res.status(500).json({ message: 'server error', error: error.message })
    }
}


const logoutUser = async (req, res) => {
  try {
    const sessionId = req.sessionId;

    await UserSession.findByIdAndUpdate(
      sessionId,
      { archivedAt: new Date() },
      { new: true }
    );

    return res.json({
      message: "Logged out successfully"
    });
  } catch (error) {
    return res.status(500).json({
      message: "Logout failed",
      error: error.message
    });
  }
};


// @desc get user profile
// @route get/api/auth/profile
// @access private (requires jwt)
const getUserProfile = async (req, res) => {
    // try {
    //     const user = await User.findById(req.user.id).select("-password");
    //     if (!user) {
    //         return res.status(404).json({ message: "User not found" });
    //     }
    //     res.json(req.user);
    // } catch (error) {
    //     res.status(500).json({ message: "server error", error: error.message });
    // }
    res.json(req.user)
}

// @desc Update user profile
// @route put/api/auth/profile
// @access private(require jwt)
const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
    
        user.name = req.body.name; 
        user.email = req.body.email; 

        if (req.body.password) {
            const salt = await bcrypt.genSalt(10)
            user.password = await bcrypt.hash(req.body.password, salt)
        }
        const updateUser = await user.save();
        
        res.json({
            _id: updateUser._id,
            name: updateUser.name,
            email: updateUser.email,
            role: updateUser.role,
        })
    } catch (error) {
        res.status(500).json({ message: 'server error', error: error.message })
    }
}

module.exports = { registerUser, loginUser, getUserProfile, updateUserProfile, logoutUser }
