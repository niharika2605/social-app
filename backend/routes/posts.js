const router = require('express').Router();
const Post = require('../models/Post');
const auth = require('../middleware/auth');

// Public feed with cursor pagination: GET /api/posts?limit=10&cursor=<lastPostId>
router.get('/', async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 30);
    const query = req.query.cursor ? { _id: { $lt: req.query.cursor } } : {};
    const posts = await Post.find(query).sort({ _id: -1 }).limit(limit + 1).lean();
    const hasMore = posts.length > limit;
    if (hasMore) posts.pop();
    res.json({ posts, nextCursor: hasMore ? posts[posts.length - 1]._id : null });
  } catch (e) {
    next(e);
  }
});

// Create a post: text, image, or both (at least one required)
router.post('/', auth, async (req, res, next) => {
  try {
    const text = (req.body.text || '').trim();
    const image = req.body.image || '';
    if (!text && !image) return res.status(400).json({ message: 'Add some text or an image' });
    if (image && !image.startsWith('data:image/'))
      return res.status(400).json({ message: 'Invalid image' });
    const post = await Post.create({ user: req.user.id, username: req.user.username, text, image });
    res.status(201).json(post);
  } catch (e) {
    next(e);
  }
});

// Toggle like. Uses $addToSet / $pull so the same user can never like twice.
router.post('/:id/like', auth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const op = post.likes.includes(req.user.username)
      ? { $pull: { likes: req.user.username } }
      : { $addToSet: { likes: req.user.username } };
    const updated = await Post.findByIdAndUpdate(req.params.id, op, { new: true });
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

// Add a comment
router.post('/:id/comment', auth, async (req, res, next) => {
  try {
    const text = (req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Comment cannot be empty' });
    const updated = await Post.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { username: req.user.username, text } } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Post not found' });
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

// Delete a post (only the person who created it)
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (String(post.user) !== String(req.user.id))
      return res.status(403).json({ message: 'You can only delete your own posts' });
    await post.deleteOne();
    res.json({ message: 'Post deleted', id: req.params.id });
  } catch (e) {
    next(e);
  }
});

module.exports = router;