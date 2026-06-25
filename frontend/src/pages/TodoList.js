import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './TodoList.css';

const API = '/todos';

const EMPTY_FORM = { title: '', description: '', priority: 'medium', dueDate: '' };

export default function TodoList() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState('all'); // all | active | completed
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => { fetchTodos(); }, []);

  async function fetchTodos() {
    try {
      const res = await fetch(API);
      const data = await res.json();
      setTodos(data);
    } catch {
      setError('Failed to load todos. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      if (editingId) {
        const res = await fetch(`${API}/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        const updated = await res.json();
        setTodos(prev => prev.map(t => t.id === editingId ? updated : t));
      } else {
        const res = await fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        const created = await res.json();
        setTodos(prev => [...prev, created]);
      }
      resetForm();
    } catch {
      setError('Failed to save todo.');
    }
  }

  async function toggleComplete(todo) {
    try {
      const res = await fetch(`${API}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...todo, completed: !todo.completed }),
      });
      const updated = await res.json();
      setTodos(prev => prev.map(t => t.id === todo.id ? updated : t));
    } catch {
      setError('Failed to update todo.');
    }
  }

  async function deleteTodo(id) {
    if (!window.confirm('Delete this todo?')) return;
    try {
      await fetch(`${API}/${id}`, { method: 'DELETE' });
      setTodos(prev => prev.filter(t => t.id !== id));
    } catch {
      setError('Failed to delete todo.');
    }
  }

  function startEdit(todo) {
    setEditingId(todo.id);
    setForm({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority || 'medium',
      dueDate: todo.dueDate ? todo.dueDate.split('T')[0] : '',
    });
    setShowForm(true);
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
  }

  const filtered = todos
    .filter(t => {
      if (filter === 'active') return !t.completed;
      if (filter === 'completed') return t.completed;
      return true;
    })
    .filter(t => t.title.toLowerCase().includes(search.toLowerCase()));

  const counts = {
    all: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length,
  };

  if (loading) return <div className="loading">Loading todos...</div>;

  return (
    <div>
      {error && <div className="error-banner">{error} <button onClick={() => setError('')}>✕</button></div>}

      {/* Controls bar */}
      <div className="controls card">
        <input
          type="text"
          placeholder="🔍 Search todos..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="search-input"
        />
        <div className="filter-tabs">
          {['all', 'active', 'completed'].map(f => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
          + New Todo
        </button>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="card form-card">
          <h2>{editingId ? 'Edit Todo' : 'New Todo'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                placeholder="What needs to be done?"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                placeholder="Optional details..."
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Priority</label>
                <select
                  value={form.priority}
                  onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingId ? 'Save Changes' : 'Add Todo'}
              </button>
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Todo list */}
      {filtered.length === 0 ? (
        <div className="empty-state card">
          {search ? 'No todos match your search.' : 'No todos here. Add one!'}
        </div>
      ) : (
        <ul className="todo-list">
          {filtered.map(todo => (
            <li key={todo.id} className={`todo-item card ${todo.completed ? 'completed' : ''}`}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleComplete(todo)}
                className="todo-checkbox"
              />
              <div className="todo-content" onClick={() => navigate(`/todos/${todo.id}`)}>
                <span className="todo-title">{todo.title}</span>
                {todo.description && (
                  <span className="todo-desc">{todo.description}</span>
                )}
                <div className="todo-meta">
                  <span className={`badge badge-${todo.priority}`}>{todo.priority}</span>
                  {todo.dueDate && (
                    <span className="due-date">
                      📅 {new Date(todo.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
              <div className="todo-actions">
                <button className="btn-secondary" onClick={() => startEdit(todo)}>Edit</button>
                <button className="btn-danger" onClick={() => deleteTodo(todo.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
