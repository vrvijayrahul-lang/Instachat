const Post = require('../models/Post');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { caption } = req.body;
    let mediaFiles = [];

    if (req.files && req.files.length > 0) {
      mediaFiles = req.files.map(file => ({
        url: file.path,
        type: file.mimetype.startsWith('video') ? 'video' : 'image'
      }));
    }

    if (mediaFiles.length === 0 && !caption) {
      return res.status(400).json({ message: 'Post must have media or caption' });
    }

    const post = await Post.create({
      user: req.user._id,
      caption,
      media: mediaFiles
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get feed posts (from users you follow + your own)
// @route   GET /api/posts/feed
// @access  Private
const getFeedPosts = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const following = currentUser.following;

    // Include current user's posts in feed
    following.push(req.user._id);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find({ user: { $in: following } })
      .populate('user', 'username avatar')
      .populate({
        path: 'comments',
        populate: { path: 'user', select: 'username avatar' },
        options: { limit: 2, sort: { createdAt: -1 } }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user posts
// @route   GET /api/posts/user/:id
// @access  Public
const getUserPosts = async (req, res) => {
  try {
    const posts = await Post.find({ user: req.params.id })
      .populate('user', 'username avatar')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Like / Unlike post
// @route   POST /api/posts/:id/like
// @access  Private
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (!post.likes.includes(req.user._id)) {
      // Like
      await post.updateOne({ $push: { likes: req.user._id } });
      
      // Create Notification if not liking own post
      if (post.user.toString() !== req.user._id.toString()) {
        await Notification.create({
          receiver: post.user,
          sender: req.user._id,
          type: 'like',
          post: post._id
        });
      }

      res.status(200).json({ message: 'Post liked' });
    } else {
      // Unlike
      await post.updateOne({ $pull: { likes: req.user._id } });
      res.status(200).json({ message: 'Post unliked' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add comment
// @route   POST /api/posts/:id/comment
// @access  Private
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (!text) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const comment = await Comment.create({
      user: req.user._id,
      post: post._id,
      text
    });

    await post.updateOne({ $push: { comments: comment._id } });

    // Create Notification
    if (post.user.toString() !== req.user._id.toString()) {
      await Notification.create({
        receiver: post.user,
        sender: req.user._id,
        type: 'comment',
        post: post._id
      });
    }

    const populatedComment = await Comment.findById(comment._id).populate('user', 'username avatar');
    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get comments for a post
// @route   GET /api/posts/:id/comments
// @access  Public
const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.id })
      .populate('user', 'username avatar')
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Save / Unsave post
// @route   POST /api/posts/:id/save
// @access  Private
const savePost = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (!user.savedPosts.includes(req.params.id)) {
      await user.updateOne({ $push: { savedPosts: req.params.id } });
      res.status(200).json({ message: 'Post saved' });
    } else {
      await user.updateOne({ $pull: { savedPosts: req.params.id } });
      res.status(200).json({ message: 'Post unsaved' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get explore posts (random or latest)
// @route   GET /api/posts/explore
// @access  Public
const getExplorePosts = async (req, res) => {
  try {
    const posts = await Post.aggregate([
      { $sample: { size: 20 } }
    ]);
    
    // Populate user details for the sampled posts
    await Post.populate(posts, { path: 'user', select: 'username avatar' });
    
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPost,
  getFeedPosts,
  getUserPosts,
  likePost,
  addComment,
  getComments,
  savePost,
  getExplorePosts
};
