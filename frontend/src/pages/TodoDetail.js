import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './TodoDetail.css';

export default function TodoDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/todos/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => setTodo(data))
      .catch(() => setError('Todo not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  async function toggleComplete() {
    try {
      const res = await fetch(`/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...todo, completed: !todo.completed }),
      });
      const updated = await res.json();
      setTodo(updated);
    } catch {
      setError('Failed to update.');
    }
  }

  async function deleteTodo() {
    if (!window.confirm('Delete this todo?')) return;
    await fetch(`/todos/${id}`, { method: 'DELETE' });
    navigate('/todos');
  }

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return (
    <div className="card error-card">
      <p>{error}</p>
      <button className="btn-secondary" onClick={() => navigate('/todos')}>← Back to list</button>
    </div>
  );

  return (
    <div className="detail-page">
      <button className="back-btn" onClick={() => navigate('/todos')}>← Back to all todos</button>

      <div className="card detail-card">
        <div className="detail-header">
          <div className="detail-title-row">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={toggleComplete}
              className="detail-checkbox"
            />
            <h1 className={`detail-title ${todo.completed ? 'completed' : ''}`}>
              {todo.title}
            </h1>
          </div>
          <span className={`badge badge-${todo.priority}`}>{todo.priority} priority</span>
        </div>

        <div className="detail-body">
          {todo.description ? (
            <div className="detail-section">
              <h3>Description</h3>
              <p>{todo.description}</p>
            </div>
          ) : (
            <p className="no-desc">No description provided.</p>
          )}
        </div>

        <div className="detail-meta">
          <div className="meta-item">
            <span className="meta-label">Status</span>
            <span className={`status-chip ${todo.completed ? 'done' : 'pending'}`}>
              {todo.completed ? '✅ Completed' : '⏳ Pending'}
            </span>
          </div>
          {todo.dueDate && (
            <div className="meta-item">
              <span className="meta-label">Due Date</span>
              <span>{new Date(todo.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
          )}
          <div className="meta-item">
            <span className="meta-label">Created</span>
            <span>{new Date(todo.createdAt).toLocaleString()}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Last Updated</span>
            <span>{new Date(todo.updatedAt).toLocaleString()}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">ID</span>
            <code className="todo-id">{todo.id}</code>
          </div>
        </div>

        <div className="detail-actions">
          <button className={todo.completed ? 'btn-secondary' : 'btn-success'} onClick={toggleComplete}>
            {todo.completed ? 'Mark as Pending' : 'Mark as Done'}
          </button>
          <button className="btn-danger" onClick={deleteTodo}>Delete Todo</button>
        </div>
      </div>
    </div>
  );
}
