import { useRef, useState } from 'react';
import { createPost } from '../api.js';
import { compressImage } from '../utils.js';
import { CameraIcon, SmileIcon, SendIcon } from './Icons.jsx';

export default function CreatePost({ token, onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const pickImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('Please choose an image file');
    setError('');
    setImage(await compressImage(file));
  };

  const submit = async (e) => {
    e.preventDefault();
    // Either text or image is enough
    if (!text.trim() && !image) return setError('Add some text or an image');
    setLoading(true);
    setError('');
    try {
      const post = await createPost({ text, image }, token);
      onCreated(post);
      setText('');
      setImage('');
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card create" onSubmit={submit}>
      <h2>Create Post</h2>
      <textarea placeholder="What's on your mind?" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={2} />
      {image && (
        <div className="preview">
          <img src={image} alt="preview" />
          <button type="button" className="remove" onClick={() => { setImage(''); fileRef.current.value = ''; }}>x</button>
        </div>
      )}
      {error && <p className="error">{error}</p>}
      <div className="row">
        <div className="tools">
          <label className="tool" title="Add image">
            <CameraIcon />
            <input ref={fileRef} type="file" accept="image/*" onChange={pickImage} hidden />
          </label>
          <button type="button" className="tool" title="Add emoji" onClick={() => setText((t) => t + '😊')}><SmileIcon /></button>
        </div>
        <button className="post-btn" disabled={loading}><SendIcon /> {loading ? 'Posting...' : 'Post'}</button>
      </div>
    </form>
  );
}
