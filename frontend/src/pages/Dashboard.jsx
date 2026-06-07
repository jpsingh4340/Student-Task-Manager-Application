import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('All');

  useEffect(() => {
    fetchTasks();
  }, [navigate]);

  const fetchTasks = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      } else {
        localStorage.removeItem('token');
        navigate('/login');
      }
    } catch (error) {
      console.error("Failed to fetch tasks", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTaskId, setCurrentTaskId] = useState(null);
  
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [notes, setNotes] = useState('');

  const openAddForm = () => {
    setIsEditing(false);
    setTitle('');
    setSubject('');
    setDueDate('');
    setPriority('Medium');
    setNotes('');
    setShowForm(true);
  };

  const openEditForm = (task) => {
    setIsEditing(true);
    setCurrentTaskId(task._id);
    setTitle(task.title);
    setSubject(task.subject || '');
    const dateObj = new Date(task.dueDate);
    setDueDate(dateObj.toISOString().split('T')[0]); 
    setPriority(task.priority);
    setNotes(task.notes || '');
    setShowForm(true);
  };

  const handleSubmitTask = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const method = isEditing ? 'PUT' : 'POST';
    const url = isEditing 
      ? `http://localhost:5000/api/tasks/${currentTaskId}` 
      : 'http://localhost:5000/api/tasks';

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, subject, dueDate, priority, notes })
      });
      
      if (response.ok) {
        await fetchTasks();
        setShowForm(false);
      }
    } catch (error) {
      console.error("Error saving task", error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setTasks(tasks.filter(t => t._id !== taskId));
      }
    } catch (error) {
      console.error("Error deleting task", error);
    }
  };

  const handleMarkComplete = async (taskId) => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'completed' })
      });
      if (response.ok) {
        await fetchTasks();
      }
    } catch (error) {
      console.error("Error updating task", error);
    }
  };

  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);

  const overdueTasks = pendingTasks.filter(t => new Date(t.dueDate) < today);
  const tasksThisWeek = pendingTasks.filter(t => {
    const due = new Date(t.dueDate);
    return due >= today && due <= nextWeek;
  });

  const isDueSoon = (dueDate) => {
    const due = new Date(dueDate);
    due.setHours(0,0,0,0);
    const diff = due.getTime() - today.getTime();
    const days = diff / (1000 * 60 * 60 * 24);
    return days >= 0 && days < 2;
  };

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  const subscribeToPush = async () => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        await navigator.serviceWorker.ready;
        const convertedVapidKey = urlBase64ToUint8Array('BKppZq8IVRcBwfSPwA2W0xdrj-AzpxAwBPH4J1suSsi_I6CyDDwf2K9wTV7fM8iMT3M7hoDLFhW2-A1IPdCWjUQ');
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: convertedVapidKey
        });
        const token = localStorage.getItem('token');
        await fetch('http://localhost:5000/api/push/subscribe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(subscription)
        });
        alert('Push notifications enabled!');
      } catch (error) {
        console.error('Error enabling push', error);
      }
    } else {
      alert('Push notifications are not supported in this browser.');
    }
  };

  let filteredTasks = tasks;
  if (filterPriority !== 'All') {
    filteredTasks = filteredTasks.filter(t => t.priority === filterPriority);
  }
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filteredTasks = filteredTasks.filter(t => 
      t.title.toLowerCase().includes(query) || 
      (t.subject && t.subject.toLowerCase().includes(query))
    );
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>☑ Task Manager</h2>
        <ul>
          <li className={activeTab === 'Dashboard' ? 'active' : ''} onClick={() => setActiveTab('Dashboard')}>Dashboard</li>
          <li className={activeTab === 'My Tasks' ? 'active' : ''} onClick={() => setActiveTab('My Tasks')}>My Tasks</li>
          <li onClick={subscribeToPush} className="push-alert-btn">🔔 Enable Alerts</li>
        </ul>
        <div className="logout-container">
          <button onClick={handleLogout} className="btn-logout">[→ Logout</button>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="top-bar">
          <div>
            <h1>{activeTab}</h1>
            <p className="subtitle">{activeTab === 'Dashboard' ? 'Here is a summary of your progress' : 'Manage all your tasks here'}</p>
          </div>
          <button className="btn-primary" onClick={openAddForm}>+ Add task</button>
        </div>

        {/* Add/Edit Task Form */}
        {showForm && (
          <div className="add-task-form">
            <h3>{isEditing ? 'Edit Task' : 'Create a new task'}</h3>
            <form onSubmit={handleSubmitTask}>
              <div className="form-row">
                <div className="input-group form-group-half">
                  <label>Task Title</label>
                  <input type="text" placeholder="e.g. Read Chapter 5" value={title} onChange={e => setTitle(e.target.value)} required />
                </div>
                <div className="input-group form-group-half">
                  <label>Subject</label>
                  <input type="text" placeholder="e.g. INFO301" value={subject} onChange={e => setSubject(e.target.value)} required />
                </div>
              </div>
              
              <div className="form-row">
                <div className="input-group form-group-half">
                  <label>Due Date</label>
                  <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required />
                </div>
                <div className="input-group form-group-half">
                  <label>Priority</label>
                  <select className="form-select" value={priority} onChange={e => setPriority(e.target.value)}>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label>Notes (Optional)</label>
                <textarea className="form-textarea" placeholder="Add any extra notes here..." value={notes} onChange={e => setNotes(e.target.value)}></textarea>
              </div>
              
              <div className="form-actions">
                <button type="submit" className="btn-primary">{isEditing ? 'Update Task' : 'Save Task'}</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-cancel">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Dashboard View */}
        {activeTab === 'Dashboard' && (
          <div>
            <div className="widgets-grid">
              <div className="widget-card">
                <h2 className="color-green">{completedTasks.length}</h2>
                <p>Completed</p>
              </div>
              <div className="widget-card">
                <h2 className="color-orange">{pendingTasks.length}</h2>
                <p>Pending</p>
              </div>
              <div className={overdueTasks.length > 0 ? "widget-card border-red" : "widget-card"}>
                <h2 className="color-red">{overdueTasks.length}</h2>
                <p>Overdue</p>
              </div>
            </div>

            <h3 className="upcoming-header">Upcoming deadlines (This Week)</h3>
            {tasksThisWeek.length === 0 && <p className="empty-state">No tasks due this week. Relax!</p>}
            
            {tasksThisWeek.map(task => (
              <div key={task._id} className={`task-card priority-${task.priority.toLowerCase()} task-card-header`}>
                <div className="task-card-content">
                  <h4>
                    {task.title}
                    {isDueSoon(task.dueDate) && <span className="due-soon-badge">⚠️ Due Soon!</span>}
                  </h4>
                  <p className="task-meta">
                    <span className="priority-badge">{task.priority}</span>
                    <span className="task-subject">{task.subject}</span> | Due: {new Date(task.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <button className="btn-complete" onClick={() => handleMarkComplete(task._id)}>✓ Complete</button>
              </div>
            ))}
          </div>
        )}

        {/* My Tasks View with Search/Filter */}
        {activeTab === 'My Tasks' && (
          <div>
            <div className="filter-bar">
              <input 
                type="text" 
                className="search-input"
                placeholder="🔍 Search tasks by title or subject..." 
                value={searchQuery} 
                onChange={e => setSearchQuery(e.target.value)} 
              />
              <select className="filter-select" value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
                <option value="All">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {filteredTasks.map(task => (
              <div key={task._id} className={`task-card priority-${task.priority.toLowerCase()} ${task.status === 'completed' ? 'task-completed' : ''}`}>
                <div className="task-card-header">
                  <div className="task-card-content">
                    <h4 className={task.status === 'completed' ? 'text-strikethrough' : ''}>
                      {task.title}
                      {task.status !== 'completed' && isDueSoon(task.dueDate) && <span className="due-soon-badge">⚠️ Due Soon!</span>}
                    </h4>
                    <p className="task-meta">
                      <span className="priority-badge">{task.priority}</span>
                      {task.subject && <span className="task-subject-highlight">{task.subject}</span>}
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </p>
                    {task.notes && (
                      <div className="task-notes-box">
                        <strong>Notes:</strong> {task.notes}
                      </div>
                    )}
                  </div>
                  
                  <div className="task-card-actions">
                    {task.status !== 'completed' && (
                      <button className="btn-complete btn-full" onClick={() => handleMarkComplete(task._id)}>✓ Complete</button>
                    )}
                    <button onClick={() => openEditForm(task)} className="btn-edit">✎ Edit</button>
                    <button onClick={() => handleDeleteTask(task._id)} className="btn-delete">🗑 Delete</button>
                  </div>
                </div>
              </div>
            ))}
            
            {filteredTasks.length === 0 && (
              <div className="empty-state-large">
                <h3>No tasks found matching your filters.</h3>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
