import { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [todos, setTodos] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    due_date: '',
  });
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');

  const fetchTodos = async () => {
    const params = {};
    if (filterStatus !== 'All') params.completed = filterStatus === 'Completed';
    if (filterPriority !== 'All') params.priority = filterPriority;
    const res = await axios.get(`${API_URL}/api/todos`, { params });
    setTodos(res.data);
  };

  useEffect(() => {
    fetchTodos();
  }, [filterStatus, filterPriority]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post(`${API_URL}/api/todos`, {
      ...form,
      due_date: form.due_date ? new Date(form.due_date).toISOString() : null,
    });
    setForm({ title: '', description: '', priority: 'Medium', due_date: '' });
    fetchTodos();
  };

  const toggleComplete = async (id, completed) => {
    await axios.put(`${API_URL}/api/todos/${id}/toggle`);
    fetchTodos();
  };

  const deleteTodo = async (id) => {
    await axios.delete(`${API_URL}/api/todos/${id}`);
    fetchTodos();
  };

  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">To-Do List</h1>

        <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              className="border px-3 py-2 rounded"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
            <input
              className="border px-3 py-2 rounded"
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <select
              className="border px-3 py-2 rounded"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
            <input
              type="datetime-local"
              className="border px-3 py-2 rounded"
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
            />
          </div>
          <button className="mt-4 bg-blue-600 text-white px-4 py-2 rounded">Add Todo</button>
        </form>

        <div className="flex flex-wrap gap-4 mb-4">
          <div>
            <label className="mr-2">Filter Status:</label>
            <select
              className="border px-3 py-2 rounded"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option>All</option>
              <option>Completed</option>
              <option>Pending</option>
            </select>
          </div>
          <div>
            <label className="mr-2">Filter Priority:</label>
            <select
              className="border px-3 py-2 rounded"
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
            >
              <option>All</option>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
        </div>

        <div className="mb-4 text-sm text-gray-700">
          Total: {todos.length} | Completed: {completedCount}
        </div>

        <ul className="space-y-2">
          {todos.map((t) => (
            <li key={t.id} className="bg-white p-4 rounded shadow flex flex-col md:flex-row md:items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => toggleComplete(t.id, t.completed)}
                  />
                  <div>
                    <div className={`font-semibold ${t.completed ? 'line-through' : ''}`}>{t.title}</div>
                    <div className="text-sm text-gray-600">{t.description}</div>
                    <div className="text-xs text-gray-500">
                      Priority: <span className={`font-bold ${t.priority === 'High' ? 'text-red-600' : t.priority === 'Medium' ? 'text-yellow-600' : 'text-green-600'}`}>{t.priority}</span>
                      {t.due_date && ` | Due: ${new Date(t.due_date).toLocaleString()}`}
                    </div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => deleteTodo(t.id)}
                className="mt-2 md:mt-0 bg-red-600 text-white px-3 py-1 rounded text-sm"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;