const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const protect = require('../middleware/authmiddleware')
const { upload, cloudinary } = require('../config/cloudinary')

//Create post

router.post('/', protect, upload.single('image'), async (req, res) => {
    try {
        const newPost = new Post({
            user: req.user.id,
            description: req.body.description,
            image: req.file ? req.file.path : ''
        });
        const savedpost = await newPost.save()
        res.status(201).json(savedpost)
    }
    catch (error) {
        res.status(500).json({ message: 'server error 1', error: error.message })
    };
});

//Get all posts

router.get('/', protect, async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('user', 'username profile')
            .populate('comments.user', 'username profile')
            .sort({ createdAt: -1 });
        res.status(200).json(posts)
    }
    catch (error) {
        res.status(500).json({ message: 'server error 2 ', error: error.message })
    }
});

//Get Single Post

router.get('/:id', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('user', 'username profilePicture')
        if (!post) {
            return res.status(404).json({ message: 'Post not found' })
        }
        res.status(200).json(post)
    }
    catch (error) {
        res.status(500).json({ message: 'server error 3', error: error.message })
    }
});

//Delete Post

router.delete('/:id', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)

        if (!post) {
            return res.status(404).json({ message: 'Post not found' })
        }

        //check if user own the  post
        if (post.user.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized ' })
        }

        //cloudinary delete image
        if (post.image) {
            const publicId = post.image.split('/').pop().split('.')[0];
            await cloudinary.uploader.destroy(`social-media-app/${publicId}`)
        }

        await post.deleteOne()
        res.status(200).json({ message: "Post deleted successfully" })
    }
    catch (error) {
        res.status(500).json({ message: 'server error 3', error: error.message });
    }
});

//Like / Unlike post 

router.put('/:id/like', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
        if (!post) {
            return res.status(404).json({ message: 'Post not found' })
        }
        //checked if post already like
        if (post.likes.includes(req.user.id)) {
            //unlike
            post.likes = post.likes.filter(id => id.toString() !== req.user.id);
            await post.save();
            return res.status(200).json({ message: 'Post unliked' })
        }
        else {
            //like 
            post.likes.push(req.user.id)
            await post.save()
            return res.status(200).json({ message: 'Post liked' })
        }
    }
    catch (error) {
        res.status(500).json({ message: "server error 4", error: error.message });
    }
})

//add comment 

router.post('/:id/comment', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
        if (!post) {
            return res.status(404).json({ message: 'Post not found' })
        }
        const comment = {
            user: req.user.id,
            text: req.body.text
        }
        post.comments.push(comment)
        await post.save()

        // const  update post

        const updatedPost = await Post.findById(req.params.id)
            .populate('user', 'usernamePicture')
            .populate('comments.user', 'username')

        res.status(200).json({ message: 'comment added', post: updatedPost })
    }
    catch (error) {
        res.status(500).json({ message: 'server error 5', error: error.message })
    }
})

//Delete comment 
router.delete('/:postId/comment/:commentId', protect, async (req, res) => {
    try {
        console.log('postId:', req.params.postId)
        console.log('commentId:', req.params.commentId)

        const post = await Post.findById(req.params.postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        console.log('All comments:', post.comments);

        // Comment dhundo
        const commentIndex = post.comments.findIndex(
            (c) => c._id.toString() === req.params.commentId.toString()
        );

        console.log('Comment index:', commentIndex);

        if (commentIndex === -1) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Comment remove karo
        post.comments.splice(commentIndex, 1);
        await post.save();

        res.status(200).json({ message: 'Comment deleted successfully' });

    }
    catch (error) {
        console.log('Delete comment error:', error.message);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
})

module.exports = router