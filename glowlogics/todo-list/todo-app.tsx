import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Check, X, Filter } from 'lucide-react';

export default function TodoApp() {
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Learn React hooks', completed: false },
    { id: 2, text: 'Build a todo app', completed: true },
    { id: 3, text: 'Practice JavaScript', completed: false }
  ]);
  const [newTask, setNewTask] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [filter, setFilter] = useState('all'); // all, pending, completed
  const [error, setError] = useState('');

  // Filter tasks based on current filter
  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true; // 'all'
  });

  // Add new task
  const addTask = (e) => {
    e.preventDefault();
    const trimmedTask = newTask.trim();
    
    if (!trimmedTask) {
      setError('Task cannot be empty!');
      return;
    }
    
    if (trimmedTask.length > 100) {
      setError('Task must be less than 100 characters!');
      return;
    }

    const task = {
      id: Date.now(),
      text: trimmedTask,
      completed: false
    };
    
    setTasks([...tasks, task]);
    setNewTask('');
    setError('');
  };

  // Delete task
  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditText('');
    }
  };

  // Toggle task completion
  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  // Start editing
  const startEditing = (id, text) => {
    setEditingId(id);
    setEditText(text);
    setError('');
  };

  // Save edit
  const saveEdit = () => {
    const trimmedText = editText.trim();
    
    if (!trimmedText) {
      setError('Task cannot be empty!');
      return;
    }
    
    if (trimmedText.length > 100) {
      setError('Task must be less than 100 characters!');
      return;
    }

    setTasks(tasks.map(task => 
      task.id === editingId ? { ...task, text: trimmedText } : task
    ));
    setEditingId(null);
    setEditText('');
    setError('');
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
    setError('');
  };

  // Get task counts
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">My Tasks</h1>
          <p className="text-gray-600">Stay organized and get things done!</p>
        </div>

        {/* Task Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-blue-600">{totalTasks}</div>
            <div className="text-sm text-gray-500">Total</div>
          </div>
          <div className="bg-white rounded-lg p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
            <div className="text-sm text-gray-500">Completed</div>
          </div>
          <div className="bg-white rounded-lg p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-orange-600">{pendingTasks}</div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
        </div>

        {/* Add Task Form */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={newTask}
                onChange={(e) => {
                  setNewTask(e.target.value);
                  if (error) setError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTask(e);
                  }
                }}
                placeholder="What needs to be done?"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={100}
              />
              {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
            </div>
            <button
              onClick={addTask}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors flex items-center gap-2 font-medium"
            >
              <Plus size={20} />
              Add
            </button>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-lg p-1 shadow-sm flex gap-1">
            {[
              { key: 'all', label: 'All', count: totalTasks },
              { key: 'pending', label: 'Pending', count: pendingTasks },
              { key: 'completed', label: 'Completed', count: completedTasks }
            ].map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                  filter === key 
                    ? 'bg-blue-500 text-white' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Filter size={16} />
                {label} ({count})
              </button>
            ))}
          </div>
        </div>

        {/* Task List */}
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center shadow-sm">
              <div className="text-gray-400 mb-2">
                <Filter size={48} className="mx-auto" />
              </div>
              <p className="text-gray-500 text-lg">
                {filter === 'all' ? 'No tasks yet!' : 
                 filter === 'pending' ? 'No pending tasks!' : 
                 'No completed tasks!'}
              </p>
              {filter === 'all' && (
                <p className="text-gray-400 text-sm mt-1">Add your first task above to get started</p>
              )}
            </div>
          ) : (
            filteredTasks.map(task => (
              <div
                key={task.id}
                className={`bg-white rounded-xl p-4 shadow-sm border-l-4 transition-all duration-200 ${
                  task.completed 
                    ? 'border-green-400 bg-green-50' 
                    : 'border-blue-400 hover:shadow-md'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleTask(task.id)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      task.completed
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-gray-300 hover:border-green-400'
                    }`}
                  >
                    {task.completed && <Check size={16} />}
                  </button>

                  {/* Task Content */}
                  <div className="flex-1">
                    {editingId === task.id ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => {
                            setEditText(e.target.value);
                            if (error) setError('');
                          }}
                          className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          maxLength={100}
                          autoFocus
                        />
                        <button
                          onClick={saveEdit}
                          className="bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-lg transition-colors"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="bg-gray-400 hover:bg-gray-500 text-white px-3 py-2 rounded-lg transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`text-lg ${
                          task.completed 
                            ? 'line-through text-gray-500' 
                            : 'text-gray-800'
                        }`}
                      >
                        {task.text}
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  {editingId !== task.id && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditing(task.id, task.text)}
                        className="p-2 text-blue-500 hover:bg-blue-100 rounded-lg transition-colors"
                        title="Edit task"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
                        title="Delete task"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
                {error && editingId === task.id && (
                  <p className="text-red-500 text-sm mt-2 ml-9">{error}</p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {totalTasks > 0 && (
          <div className="text-center mt-8 text-gray-500">
            <p className="text-sm">
              {completedTasks > 0 && `Great job! You've completed ${completedTasks} task${completedTasks !== 1 ? 's' : ''}.`}
              {pendingTasks > 0 && ` ${pendingTasks} task${pendingTasks !== 1 ? 's' : ''} remaining.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}