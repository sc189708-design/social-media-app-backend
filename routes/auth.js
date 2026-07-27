const express = require('express');
const router = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { upload, uplod } = require('../config/cloudinary');
const protect = require('../middleware/authmiddleware');

//register
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const existinuser = await User.findOne({ email })
        if (existinuser) {
            return res.status(400).json({ message: 'user already exit' })
        }
        const salt = await bcrypt.genSalt(10)
        const hashpassword = await bcrypt.hash(password, salt)

        const newuser = new User({
            username,
            email,
            password: hashpassword
        });
        await newuser.save()

        const token = jwt.sign(
            { id: newuser._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        res.status(201).json({
            message: 'user registered successfully',
            token,
            user: {
                id: newuser._id,
                username: newuser.username,
                email: newuser.emmail
            }
        })
    } catch (error) {
        res.status(500).json({ message: 'server error 1', error: error.message })
    }
});

//login

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json({ message: 'user is not registred' })
        }
        const isMacth = await bcrypt.compare(password, user.password)
        if (!isMacth) {
            return res.status(400).json({ message: 'the paswrod is wrong ' })
        }
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        res.status(200).json({
            message: 'user login sucessfully',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.log('login error', error.message)
        res.status(500).json({ message: 'server error 2', error: error.message })
    }
});

// update profile picture

router.put('/profile-picture', protect, upload.single('profilePicture'), async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User is not found' });
        }
        user.profile = req.file ? req.file.path : user.profile;
        await user.save();

        res.status(200).json({
            message: 'porfile picture updated',
            profile: user.profile
        });
    }
    catch (err) {
        res.status(500).json({ message: 'server error', error: err.message });
    }
});

//Follow and Unfollow User
router.put('/follow/:id', protect, async (req, res) => {
    try {
        console.log('Follow route hit');
        console.log('target id', req.params.id);
        console.log('Current user id:', req.user.id)
        if (req.params.id === req.user.id) {
            return res.status(401).json({ message: `you can't follow your onw account` })
        }
        const currentuser = await User.findById(req.user.id);
        const followuser = await User.findById(req.params.id);
        if (!currentuser || !followuser) {
            return res.status(404).json({ message: `user not found` })
        }
        if (currentuser.following.includes(req.params.id)) {
            currentuser.following = currentuser.following.filter(
                id => id.toString() !== req.params.id
            )
            followuser.followers = followuser.followers.filter(
                id => id.toString() !== req.user.id
            )
            await currentuser.save()
            await followuser.save()
            res.status(200).json({ message: 'unfollewd successfully' })
        } else {
            currentuser.following.push(req.params.id)
            followuser.followers.push(req.user.id)
            await currentuser.save()
            await followuser.save()
            res.status(200).json({ message: 'follwed sucessfully' })
        }
    } catch (err) {
        console.log("Follow error:", err.message)
        res.status(500).json({ message: `server error`, error: err.message })
    }
});

//Get user Profile by id
router.get('/user/:id', protect, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password')
        if (!user) {
            return res.status(404).json({ message: 'user not found' })
        }
        res.status(200).json(user)
    } catch (err) {
        res.status(500).json({ message: 'server error', err: err.message })
    }
})

module.exports = router;
