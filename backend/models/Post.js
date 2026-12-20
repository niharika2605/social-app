const mongoose = require('mongoose');

// Comments live inside the post document (no third collection needed)
const commentSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    text: { type: String, required: true, maxlength: 300 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Collection 2 of 2: posts
const postSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, default: '', maxlength: 1000 },
    image: { type: String, default: '' }, // base64 data URL
    likes: { type: [String], default: [] }, // usernames of people who liked
    comments: { type: [commentSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Post', postSchema);
