import { useCallback, useEffect, useRef, useState } from 'react';
import { getPosts } from '../api.js';
import PostCard from './PostCard.jsx';

export default function Feed({ session, newPost, query, filter, onNeedLogin }) {
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const loaderRef = useRef();
  const loadingRef = useRef(false); // guards against double fetches

  const loadMore = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError('');
    try {
      const data = await getPosts(cursor);
      // Skip posts already shown (e.g. one the user just created)
      setPosts((prev) => [...prev, ...data.posts.filter((p) => !prev.some((x) => x._id === p._id))]);
      setCursor(data.nextCursor);
      setHasMore(Boolean(data.nextCursor));
    } catch (e) {
      setError('Could not load posts. The server may be waking up, try again.');
      setHasMore(false);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [cursor]);

  // Infinite scroll: load the next page when the bottom marker becomes visible
  useEffect(() => {
    if (!hasMore) return;
    const obs = new IntersectionObserver((entries) => entries[0].isIntersecting && loadMore(), { rootMargin: '200px' });
    if (loaderRef.current) obs.observe(loaderRef.current);
    return () => obs.disconnect();
  }, [hasMore, loadMore]);

  // Put a newly created post at the top instantly
  useEffect(() => {
    if (newPost) setPosts((prev) => [newPost, ...prev.filter((p) => p._id !== newPost._id)]);
  }, [newPost]);

  const updatePost = (updated) =>
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)));

  const removePost = (id) => setPosts((prev) => prev.filter((p) => p._id !== id));

  // Search and filter chips work on the posts loaded so far
  const me = session?.user.username;
  const q = query.trim().toLowerCase();
  const visible = posts.filter((p) => {
    if (filter === 'My Posts' && p.username !== me) return false;
    if (filter === 'Liked' && !(me && p.likes.includes(me))) return false;
    if (q && !`${p.username} ${p.text}`.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <section>
      {visible.map((p) => (
        <PostCard key={p._id} post={p} session={session} onNeedLogin={onNeedLogin} onUpdate={updatePost} onDelete={removePost} />
      ))}
      {error && (
        <div className="card notice">
          {error} <button className="btn small" onClick={() => { setHasMore(true); loadMore(); }}>Retry</button>
        </div>
      )}
      {loading && <p className="muted center">Loading...</p>}
      {!loading && !hasMore && !error && (
        <p className="muted center">{visible.length ? "You're all caught up" : 'No posts to show'}</p>
      )}
      {hasMore && <div ref={loaderRef} style={{ height: 1 }} />}
    </section>
  );
}