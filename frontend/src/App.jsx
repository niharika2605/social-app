import { useState } from 'react';
import AuthForm from './components/AuthForm.jsx';
import CreatePost from './components/CreatePost.jsx';
import Feed from './components/Feed.jsx';
import { SearchIcon } from './components/Icons.jsx';

const FILTERS = ['All', 'My Posts', 'Liked'];

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('session')) || null;
    } catch {
      return null;
    }
  });
  const [showAuth, setShowAuth] = useState(false);
  const [newPost, setNewPost] = useState(null); // lets the feed show a fresh post instantly
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const handleAuth = (data) => {
    localStorage.setItem('session', JSON.stringify(data));
    setSession(data);
    setShowAuth(false);
  };

  const logout = () => {
    localStorage.removeItem('session');
    setSession(null);
    setFilter('All');
  };

  return (
    <div className="app">
      {/* Decorative glowing orbs behind the content */}
      <div className="orb orb1" />
      <div className="orb orb2" />
      <div className="orb orb3" />

      <header className="header">
        <h1>social<span>.</span></h1>
        {session ? (
          <div className="header-right">
            <button className="btn btn-outline small" onClick={logout}>Logout</button>
            <div className="avatar me" title={session.user.username}>{session.user.username[0].toUpperCase()}</div>
          </div>
        ) : (
          <button className="btn btn-outline small" onClick={() => setShowAuth(true)}>Login</button>
        )}
      </header>

      <main className="container">
        {showAuth && !session ? (
          <AuthForm onAuth={handleAuth} onCancel={() => setShowAuth(false)} />
        ) : (
          <>
            <section className="hero">
              <span className="tag"><b>Live</b> Community feed</span>
              <h2>Share what's on your mind</h2>
              <p>Post updates, react to others and join the conversation.</p>
            </section>

            <div className="search">
              <input placeholder="Search posts, users..." value={query} onChange={(e) => setQuery(e.target.value)} />
              <span className="search-btn"><SearchIcon /></span>
            </div>

            {session ? (
              <CreatePost token={session.token} onCreated={setNewPost} />
            ) : (
              <div className="card create">
                <h2>Create Post</h2>
                <p className="muted">Log in to post, like and comment.</p>
                <button className="btn" onClick={() => setShowAuth(true)}>Login / Sign up</button>
              </div>
            )}

            <div className="chips">
              {FILTERS.map((f) => (
                <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>

            <Feed session={session} newPost={newPost} query={query} filter={filter} onNeedLogin={() => setShowAuth(true)} />
          </>
        )}
      </main>
    </div>
  );
}