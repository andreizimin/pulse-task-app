import { useState, useEffect } from 'react'
import './App.css'

const PRIORITY_LABELS = { 1: 'Low', 2: 'Medium', 3: 'High' }
const PRIORITY_COLORS = { 1: '#999', 2: '#D4A853', 3: '#E85D3B' }

function App() {
  // Data state
  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [tags, setTags] = useState([])
  
  // UI state
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [viewMode, setViewMode] = useState('list')
  const [loading, setLoading] = useState(true)
  const [expandedTaskId, setExpandedTaskId] = useState(null)
  
  // Form state
  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newPriority, setNewPriority] = useState(2)
  const [newDueDate, setNewDueDate] = useState('')
  const [newSubtask, setNewSubtask] = useState('')
  const [newComment, setNewComment] = useState('')
  const [newProjectName, setNewProjectName] = useState('')
  const [showNewProject, setShowNewProject] = useState(false)

  useEffect(() => {
    fetchInitialData()
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [selectedProjectId])

  const fetchInitialData = async () => {
    try {
      const [projectsRes, tagsRes] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/tags')
      ])
      setProjects(await projectsRes.json())
      setTags(await tagsRes.json())
      await fetchTasks()
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTasks = async () => {
    try {
      const url = selectedProjectId 
        ? `/api/tasks?project_id=${selectedProjectId}` 
        : '/api/tasks'
      const response = await fetch(url)
      setTasks(await response.json())
    } catch (error) {
      console.error('Error fetching tasks:', error)
    }
  }

  // Project actions
  const createProject = async (e) => {
    e.preventDefault()
    if (!newProjectName.trim()) return
    
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newProjectName })
      })
      const project = await response.json()
      setProjects([...projects, project])
      setNewProjectName('')
      setShowNewProject(false)
    } catch (error) {
      console.error('Error creating project:', error)
    }
  }

  // Task actions
  const addTask = async (e) => {
    e.preventDefault()
    if (!newTitle.trim()) return

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          description: newDescription,
          priority: newPriority,
          due_date: newDueDate || null,
          project_id: selectedProjectId || 1
        })
      })
      const task = await response.json()
      setTasks([task, ...tasks])
      setNewTitle('')
      setNewDescription('')
      setNewPriority(2)
      setNewDueDate('')
    } catch (error) {
      console.error('Error adding task:', error)
    }
  }

  const toggleTask = async (id) => {
    try {
      const response = await fetch(`/api/tasks/${id}/toggle`, { method: 'PATCH' })
      const updatedTask = await response.json()
      setTasks(tasks.map(t => t.id === id ? updatedTask : t))
    } catch (error) {
      console.error('Error toggling task:', error)
    }
  }

  const deleteTask = async (id) => {
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      setTasks(tasks.filter(t => t.id !== id))
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  // Subtask actions
  const addSubtask = async (taskId) => {
    if (!newSubtask.trim()) return
    
    try {
      const response = await fetch(`/api/tasks/${taskId}/subtasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newSubtask })
      })
      const subtask = await response.json()
      setTasks(tasks.map(t => 
        t.id === taskId 
          ? { ...t, subtasks: [...t.subtasks, subtask] }
          : t
      ))
      setNewSubtask('')
    } catch (error) {
      console.error('Error adding subtask:', error)
    }
  }

  const toggleSubtask = async (taskId, subtaskId) => {
    try {
      const response = await fetch(`/api/subtasks/${subtaskId}/toggle`, { method: 'PATCH' })
      const updatedSubtask = await response.json()
      setTasks(tasks.map(t => 
        t.id === taskId 
          ? { ...t, subtasks: t.subtasks.map(s => s.id === subtaskId ? updatedSubtask : s) }
          : t
      ))
    } catch (error) {
      console.error('Error toggling subtask:', error)
    }
  }

  const deleteSubtask = async (taskId, subtaskId) => {
    try {
      await fetch(`/api/subtasks/${subtaskId}`, { method: 'DELETE' })
      setTasks(tasks.map(t => 
        t.id === taskId 
          ? { ...t, subtasks: t.subtasks.filter(s => s.id !== subtaskId) }
          : t
      ))
    } catch (error) {
      console.error('Error deleting subtask:', error)
    }
  }

  // Tag actions
  const toggleTagOnTask = async (taskId, tagId, hasTag) => {
    try {
      if (hasTag) {
        await fetch(`/api/tasks/${taskId}/tags/${tagId}`, { method: 'DELETE' })
        setTasks(tasks.map(t => 
          t.id === taskId 
            ? { ...t, tags: t.tags.filter(tag => tag.id !== tagId) }
            : t
        ))
      } else {
        await fetch(`/api/tasks/${taskId}/tags/${tagId}`, { method: 'POST' })
        const tag = tags.find(t => t.id === tagId)
        setTasks(tasks.map(t => 
          t.id === taskId 
            ? { ...t, tags: [...t.tags, tag] }
            : t
        ))
      }
    } catch (error) {
      console.error('Error toggling tag:', error)
    }
  }

  // Comment actions
  const addComment = async (taskId) => {
    if (!newComment.trim()) return
    
    try {
      const response = await fetch(`/api/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newComment })
      })
      const comment = await response.json()
      setTasks(tasks.map(t => 
        t.id === taskId 
          ? { ...t, comments: [comment, ...t.comments] }
          : t
      ))
      setNewComment('')
    } catch (error) {
      console.error('Error adding comment:', error)
    }
  }

  const deleteComment = async (taskId, commentId) => {
    try {
      await fetch(`/api/comments/${commentId}`, { method: 'DELETE' })
      setTasks(tasks.map(t => 
        t.id === taskId 
          ? { ...t, comments: t.comments.filter(c => c.id !== commentId) }
          : t
      ))
    } catch (error) {
      console.error('Error deleting comment:', error)
    }
  }

  const formatDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    })
  }

  const formatDueDate = (dateStr) => {
    if (!dateStr) return null
    const date = new Date(dateStr)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    if (date.toDateString() === today.toDateString()) return 'Today'
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const isOverdue = (dateStr) => {
    if (!dateStr) return false
    return new Date(dateStr) < new Date().setHours(0, 0, 0, 0)
  }

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length
  }

  return (
    <div className={`app ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-mark">◈</span>
            {!sidebarCollapsed && <span className="logo-text">Pulse</span>}
          </div>
          <button 
            className="collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? '→' : '←'}
          </button>
        </div>
        
        <nav className="nav">
          <button 
            className={`nav-item ${selectedProjectId === null ? 'active' : ''}`}
            onClick={() => setSelectedProjectId(null)}
          >
            <span className="nav-icon">⬡</span>
            {!sidebarCollapsed && <span className="nav-label">All Tasks</span>}
          </button>
          
          {!sidebarCollapsed && <div className="nav-section-title">Projects</div>}
          
          {projects.map(project => (
            <button
              key={project.id}
              className={`nav-item ${selectedProjectId === project.id ? 'active' : ''}`}
              onClick={() => setSelectedProjectId(project.id)}
            >
              <span className="nav-icon" style={{ color: project.color }}>●</span>
              {!sidebarCollapsed && <span className="nav-label">{project.name}</span>}
            </button>
          ))}
          
          {!sidebarCollapsed && (
            showNewProject ? (
              <form className="new-project-form" onSubmit={createProject}>
                <input
                  type="text"
                  placeholder="Project name"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  autoFocus
                />
                <div className="new-project-actions">
                  <button type="submit">Add</button>
                  <button type="button" onClick={() => setShowNewProject(false)}>×</button>
                </div>
              </form>
            ) : (
              <button className="nav-item add-project" onClick={() => setShowNewProject(true)}>
                <span className="nav-icon">+</span>
                <span className="nav-label">New Project</span>
              </button>
            )
          )}
        </nav>

        <div className="sidebar-footer">
          {!sidebarCollapsed && (
            <div className="sidebar-tags">
              <div className="nav-section-title">Tags</div>
              <div className="tags-list-sidebar">
                {tags.map(tag => (
                  <span key={tag.id} className="tag-badge" style={{ backgroundColor: tag.color }}>
                    {tag.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      <main className="main">
        <header className="header">
          <div className="header-content">
            <p className="header-date">{formatDate()}</p>
            <h1 className="header-title">
              {selectedProjectId 
                ? projects.find(p => p.id === selectedProjectId)?.name || 'Tasks'
                : 'All Tasks'}
            </h1>
            <p className="header-subtitle">
              {stats.completed} of {stats.total} tasks completed
            </p>
          </div>
        </header>

        <div className="dashboard">
          <div className="stats-grid animate-slide-up stagger-1">
            <div className="stat-card">
              <span className="stat-label">Total Tasks</span>
              <span className="stat-value">{stats.total}</span>
              <div className="stat-accent accent-1"></div>
            </div>
            <div className="stat-card">
              <span className="stat-label">Completed</span>
              <span className="stat-value">{stats.completed}</span>
              <div className="stat-accent accent-2"></div>
            </div>
            <div className="stat-card">
              <span className="stat-label">Remaining</span>
              <span className="stat-value">{stats.total - stats.completed}</span>
              <div className="stat-accent accent-3"></div>
            </div>
          </div>

          <section className="tasks-section animate-slide-up stagger-2">
            <div className="section-header">
              <h2 className="section-title">Tasks</h2>
              <div className="section-controls">
                <div className="view-toggle">
                  <button 
                    className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => setViewMode('list')}
                  >
                    <span className="view-icon">☰</span>
                  </button>
                  <button 
                    className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                    onClick={() => setViewMode('grid')}
                  >
                    <span className="view-icon">⊞</span>
                  </button>
                </div>
                <span className="section-count">{tasks.length} items</span>
              </div>
            </div>

            <form className="add-form" onSubmit={addTask}>
              <div className="add-form-fields">
                <div className="add-form-row">
                  <input
                    type="text"
                    className="add-input add-input-title"
                    placeholder="Task title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                  <select 
                    className="add-select priority-select"
                    value={newPriority}
                    onChange={(e) => setNewPriority(Number(e.target.value))}
                  >
                    <option value={1}>Low</option>
                    <option value={2}>Medium</option>
                    <option value={3}>High</option>
                  </select>
                  <input
                    type="date"
                    className="add-input add-input-date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                  />
                </div>
                <input
                  type="text"
                  className="add-input add-input-description"
                  placeholder="Description (optional)"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                />
              </div>
              <button type="submit" className="add-button">Add Task</button>
            </form>

            <div className={`tasks-container ${viewMode}`}>
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading your tasks...</p>
                </div>
              ) : tasks.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">○</span>
                  <p className="empty-text">No tasks yet</p>
                  <p className="empty-hint">Add your first task above to get started</p>
                </div>
              ) : (
                tasks.map((task, index) => (
                  <div 
                    key={task.id} 
                    className={`task-item ${task.completed ? 'completed' : ''} ${viewMode} ${expandedTaskId === task.id ? 'expanded' : ''} animate-slide-up`}
                    style={{ animationDelay: `${0.05 * index}s` }}
                  >
                    <div className="task-main">
                      <button 
                        className="task-checkbox"
                        onClick={() => toggleTask(task.id)}
                      >
                        {task.completed && <span className="check-mark">✓</span>}
                      </button>
                      
                      <div className="task-content" onClick={() => setExpandedTaskId(expandedTaskId === task.id ? null : task.id)}>
                        <div className="task-header">
                          <span className="task-title">{task.title}</span>
                          <div className="task-meta">
                            <span 
                              className="task-priority"
                              style={{ color: PRIORITY_COLORS[task.priority] }}
                            >
                              {PRIORITY_LABELS[task.priority]}
                            </span>
                            {task.due_date && (
                              <span className={`task-due ${isOverdue(task.due_date) && !task.completed ? 'overdue' : ''}`}>
                                {formatDueDate(task.due_date)}
                              </span>
                            )}
                          </div>
                        </div>
                        {task.description && (
                          <span className="task-description">{task.description}</span>
                        )}
                        {task.tags.length > 0 && (
                          <div className="task-tags">
                            {task.tags.map(tag => (
                              <span 
                                key={tag.id} 
                                className="tag-badge small"
                                style={{ backgroundColor: tag.color }}
                              >
                                {tag.name}
                              </span>
                            ))}
                          </div>
                        )}
                        {task.subtasks.length > 0 && (
                          <div className="task-subtask-preview">
                            {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} subtasks
                          </div>
                        )}
                      </div>
                      
                      <button 
                        className="task-delete"
                        onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
                      >
                        ×
                      </button>
                    </div>

                    {expandedTaskId === task.id && (
                      <div className="task-expanded">
                        {/* Subtasks */}
                        <div className="task-section">
                          <h4 className="task-section-title">Subtasks</h4>
                          <div className="subtasks-list">
                            {task.subtasks.map(subtask => (
                              <div key={subtask.id} className={`subtask-item ${subtask.completed ? 'completed' : ''}`}>
                                <button 
                                  className="subtask-checkbox"
                                  onClick={() => toggleSubtask(task.id, subtask.id)}
                                >
                                  {subtask.completed ? '✓' : ''}
                                </button>
                                <span className="subtask-title">{subtask.title}</span>
                                <button 
                                  className="subtask-delete"
                                  onClick={() => deleteSubtask(task.id, subtask.id)}
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                          <div className="add-subtask">
                            <input
                              type="text"
                              placeholder="Add subtask..."
                              value={newSubtask}
                              onChange={(e) => setNewSubtask(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && addSubtask(task.id)}
                            />
                            <button onClick={() => addSubtask(task.id)}>+</button>
                          </div>
                        </div>

                        {/* Tags */}
                        <div className="task-section">
                          <h4 className="task-section-title">Tags</h4>
                          <div className="tags-selector">
                            {tags.map(tag => {
                              const hasTag = task.tags.some(t => t.id === tag.id)
                              return (
                                <button
                                  key={tag.id}
                                  className={`tag-toggle ${hasTag ? 'active' : ''}`}
                                  style={{ 
                                    backgroundColor: hasTag ? tag.color : 'transparent',
                                    borderColor: tag.color,
                                    color: hasTag ? 'white' : tag.color
                                  }}
                                  onClick={() => toggleTagOnTask(task.id, tag.id, hasTag)}
                                >
                                  {tag.name}
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        {/* Comments */}
                        <div className="task-section">
                          <h4 className="task-section-title">Comments ({task.comments.length})</h4>
                          <div className="comments-list">
                            {task.comments.map(comment => (
                              <div key={comment.id} className="comment-item">
                                <p className="comment-text">{comment.text}</p>
                                <div className="comment-meta">
                                  <span className="comment-date">
                                    {new Date(comment.created_at).toLocaleDateString()}
                                  </span>
                                  <button 
                                    className="comment-delete"
                                    onClick={() => deleteComment(task.id, comment.id)}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="add-comment">
                            <input
                              type="text"
                              placeholder="Add a comment..."
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && addComment(task.id)}
                            />
                            <button onClick={() => addComment(task.id)}>Post</button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default App
