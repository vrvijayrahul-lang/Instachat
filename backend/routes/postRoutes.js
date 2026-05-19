const express = require('express');
const router = express.Router();
const {
  createPost,
  getFeedPosts,
  getUserPosts,
  likePost,
  addComment,
  getComments,
  savePost,
  getExplorePosts
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

router.post('/', protect, upload.array('media', 5), createPost);
router.get('/feed', protect, getFeedPosts);
router.get('/explore', getExplorePosts);
router.get('/user/:id', getUserPosts);
router.post('/:id/like', protect, likePost);
router.post('/:id/comment', protect, addComment);
router.get('/:id/comments', getComments);
router.post('/:id/save', protect, savePost);

module.exports = router;
