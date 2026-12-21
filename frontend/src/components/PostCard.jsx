import { useState } from 'react';
import { addComment, deletePost, toggleLike } from '../api.js';
import { timeAgo } from '../utils.js';
import { HeartIcon, CommentIcon, ShareIcon, TrashIcon } from './Icons.jsx';

export default function PostCard({ post, session, onNeedLogin, onUpdate, onDelete }) {
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [shared, setShared] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const me = session?.user.username;
  const liked = me && post.likes.includes(me);
  const isOwner = session && String(post.user) === String(session.user.id);

  // If the post has several lines, show the first line as a gold title
  const lines = (post.text || '').split('\n');
  const hasTitle = lines.length > 1 && lines[0].trim();
  const title = hasTitle ? lines[0] : '';
  const body = hasTitle ? lines.slice(1).join('\n').trim() : post.text;

  const like = async () => {
    if (!session) return onNeedLogin();
    // Optimistic update so the UI reacts instantly
    const before = post;
    onUpdate({ ...post, likes: liked ? post.likes.filter((u) => u !== me) : [...post.likes, me] });
    try {
      onUpdate(await toggleLike(post._id, session.token));
    } catch {
      onUpdate(before); // roll back on failure
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!session) return onNeedLogin();
    if (!comment.trim()) return;
    const text = comment.trim();
    const before = post;
    setComment('');
    setError('');
    onUpdate({ ...post, comments: [...post.comments, { _id: 'tmp' + Date.now(), username: me, text, createdAt: new Date().toISOString() }] });
    try {
      onUpdate(await addComment(post._id, text, session.token));
    } catch (err) {
      onUpdate(before);
      setError(err.message);
    }
  };

  const remove = async () => {
    setDeleting(true);
    setError('');
    try {
      await deletePost(post._id, session.token);
      onDelete(post._id); // remove it from the feed right away
    } catch (err) {
      setError(err.message);
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const share = async () => {
    const data = { title: 'Social post', text: `${post.username}: ${post.text || ''}`.trim() };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(data.text);
        setShared(true);
        setTimeout(() => setShared(false), 1500);
      }
    } catch {
      /* user cancelled share */
    }
  };

  return (
    <article className="card post">
      <div className="post-head">
        <div className="avatar">{post.username[0].toUpperCase()}</div>
        <div>
          <strong>{post.username}</strong>
          <div className="handle">@{post.username.toLowerCase().replace(/\s+/g, '')}</div>
          <div className="muted">{timeAgo(post.createdAt)}</div>
        </div>

        {/* Delete is only shown on your own posts */}
        {isOwner && (
          <div className="del-wrap">
            {confirmDelete ? (
              <div className="del-confirm">
                <span>Delete?</span>
                <button className="del-yes" onClick={remove} disabled={deleting}>{deleting ? '...' : 'Yes'}</button>
                <button className="del-no" onClick={() => setConfirmDelete(false)} disabled={deleting}>No</button>
              </div>
            ) : (
              <button className="del-btn" onClick={() => setConfirmDelete(true)} aria-label="Delete post" title="Delete post">
                <TrashIcon />
              </button>
            )}
          </div>
        )}
      </div>

      {title && <h3 className="post-title">{title}</h3>}
      {body && <p className="post-text">{body}</p>}
      {post.image && <img className="post-img" src={post.image} alt="post" loading="lazy" />}

      {post.likes.length > 0 && (
        <div className="muted liked-by">
          Liked by {post.likes.slice(0, 3).join(', ')}
          {post.likes.length > 3 && ` and ${post.likes.length - 3} more`}
        </div>
      )}

      <div className="actions">
        <button className={`action ${liked ? 'liked' : ''}`} onClick={like} aria-label="Like">
          <HeartIcon filled={liked} /> <span>{post.likes.length}</span>
        </button>
        <button className="action" onClick={() => setShowComments(!showComments)} aria-label="Comments">
          <CommentIcon /> <span>{post.comments.length}</span>
        </button>
        <button className="action" onClick={share} aria-label="Share">
          <ShareIcon /> <span>{shared ? 'Copied' : ''}</span>
        </button>
      </div>

      {showComments && (
        <div className="comments">
          {post.comments.map((c) => (
            <div key={c._id} className="comment">
              <strong>{c.username}</strong> {c.text}
            </div>
          ))}
          <form className="comment-form" onSubmit={submitComment}>
            <input placeholder="Write a comment..." value={comment} onChange={(e) => setComment(e.target.value)} maxLength={300} />
            <button className="btn small">Send</button>
          </form>
        </div>
      )}
      {error && <p className="error">{error}</p>}
    </article>
  );
}