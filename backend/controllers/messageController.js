const Message = require('../models/Message');

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { receiverId, text } = req.body;
    let imageUrl = '';

    if (req.file) {
      imageUrl = req.file.path;
    }

    if (!text && !imageUrl) {
      return res.status(400).json({ message: 'Message text or image is required' });
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      text,
      image: imageUrl
    });

    // Populate sender details for the socket emit
    const populatedMessage = await Message.findById(message._id).populate('sender', 'username avatar');

    // Emit to receiver via socket
    const io = req.app.get('io');
    // Here we should ideally emit to a specific user's room. 
    // We can just broadcast for now, and the client filters, or we setup user rooms in server.js.
    io.emit('new_message', populatedMessage);

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get messages between current user and another user
// @route   GET /api/messages/:userId
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId }
      ]
    })
    .populate('sender', 'username avatar')
    .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  sendMessage,
  getMessages
};
