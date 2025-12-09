import express from 'express'
import cors from 'cors'
import * as db from './db/index.js'

const app = express()
const PORT = process.env.PORT || 4000

// Middleware
app.use(cors())
app.use(express.json())

// ============================================
// PROJECT ROUTES
// ============================================

// GET /api/projects - Fetch all projects
app.get('/api/projects', (req, res) => {
  const projects = db.getAllProjects()
  res.json(projects)
})

// GET /api/projects/:id - Fetch single project
app.get('/api/projects/:id', (req, res) => {
  const project = db.getProjectById(parseInt(req.params.id))
  if (!project) {
    return res.status(404).json({ error: 'Project not found' })
  }
  res.json(project)
})

// POST /api/projects - Create new project
app.post('/api/projects', (req, res) => {
  const { name, color } = req.body
  
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' })
  }
  
  const project = db.createProject({ name: name.trim(), color })
  res.status(201).json(project)
})

// PUT /api/projects/:id - Update project
app.put('/api/projects/:id', (req, res) => {
  const { name, color } = req.body
  const project = db.updateProject(parseInt(req.params.id), { 
    name: name?.trim(), 
    color 
  })
  
  if (!project) {
    return res.status(404).json({ error: 'Project not found' })
  }
  res.json(project)
})

// DELETE /api/projects/:id - Delete project
app.delete('/api/projects/:id', (req, res) => {
  const deleted = db.deleteProject(parseInt(req.params.id))
  if (!deleted) {
    return res.status(404).json({ error: 'Project not found' })
  }
  res.status(204).send()
})

// ============================================
// TASK ROUTES
// ============================================

// GET /api/tasks - Fetch all tasks (optionally filter by project_id)
app.get('/api/tasks', (req, res) => {
  const projectId = req.query.project_id ? parseInt(req.query.project_id) : null
  const tasks = db.getAllTasks(projectId)
  res.json(tasks)
})

// For backward compatibility with frontend
app.get('/api/items', (req, res) => {
  const tasks = db.getAllTasks()
  res.json(tasks)
})

// GET /api/tasks/:id - Fetch single task
app.get('/api/tasks/:id', (req, res) => {
  const task = db.getTaskById(parseInt(req.params.id))
  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }
  res.json(task)
})

// POST /api/tasks - Create new task
app.post('/api/tasks', (req, res) => {
  const { title, description, project_id, priority, due_date } = req.body
  
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' })
  }
  
  const task = db.createTask({
    title: title.trim(),
    description: description?.trim() || '',
    project_id,
    priority,
    due_date
  })
  res.status(201).json(task)
})

// For backward compatibility with frontend
app.post('/api/items', (req, res) => {
  const { title, description, project_id, priority, due_date } = req.body
  
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' })
  }
  
  const task = db.createTask({
    title: title.trim(),
    description: description?.trim() || '',
    project_id,
    priority,
    due_date
  })
  res.status(201).json(task)
})

// PUT /api/tasks/:id - Update task
app.put('/api/tasks/:id', (req, res) => {
  const { title, description, completed, priority, due_date, project_id } = req.body
  const task = db.updateTask(parseInt(req.params.id), {
    title: title?.trim(),
    description: description?.trim(),
    completed,
    priority,
    due_date,
    project_id
  })
  
  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }
  res.json(task)
})

// PATCH /api/tasks/:id/toggle - Toggle task completion
app.patch('/api/tasks/:id/toggle', (req, res) => {
  const task = db.toggleTask(parseInt(req.params.id))
  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }
  res.json(task)
})

// For backward compatibility
app.patch('/api/items/:id/toggle', (req, res) => {
  const task = db.toggleTask(parseInt(req.params.id))
  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }
  res.json(task)
})

// DELETE /api/tasks/:id - Delete task
app.delete('/api/tasks/:id', (req, res) => {
  const deleted = db.deleteTask(parseInt(req.params.id))
  if (!deleted) {
    return res.status(404).json({ error: 'Task not found' })
  }
  res.status(204).send()
})

// For backward compatibility
app.delete('/api/items/:id', (req, res) => {
  const deleted = db.deleteTask(parseInt(req.params.id))
  if (!deleted) {
    return res.status(404).json({ error: 'Task not found' })
  }
  res.status(204).send()
})

// ============================================
// SUBTASK ROUTES
// ============================================

// POST /api/tasks/:id/subtasks - Create subtask
app.post('/api/tasks/:id/subtasks', (req, res) => {
  const { title } = req.body
  
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' })
  }
  
  const task = db.getTaskById(parseInt(req.params.id))
  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }
  
  const subtask = db.createSubtask(parseInt(req.params.id), { title: title.trim() })
  res.status(201).json(subtask)
})

// PATCH /api/subtasks/:id/toggle - Toggle subtask completion
app.patch('/api/subtasks/:id/toggle', (req, res) => {
  const subtask = db.toggleSubtask(parseInt(req.params.id))
  if (!subtask) {
    return res.status(404).json({ error: 'Subtask not found' })
  }
  res.json(subtask)
})

// DELETE /api/subtasks/:id - Delete subtask
app.delete('/api/subtasks/:id', (req, res) => {
  const deleted = db.deleteSubtask(parseInt(req.params.id))
  if (!deleted) {
    return res.status(404).json({ error: 'Subtask not found' })
  }
  res.status(204).send()
})

// ============================================
// TAG ROUTES
// ============================================

// GET /api/tags - Fetch all tags
app.get('/api/tags', (req, res) => {
  const tags = db.getAllTags()
  res.json(tags)
})

// POST /api/tags - Create new tag
app.post('/api/tags', (req, res) => {
  const { name, color } = req.body
  
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' })
  }
  
  try {
    const tag = db.createTag({ name: name.trim(), color })
    res.status(201).json(tag)
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Tag already exists' })
    }
    throw err
  }
})

// DELETE /api/tags/:id - Delete tag
app.delete('/api/tags/:id', (req, res) => {
  const deleted = db.deleteTag(parseInt(req.params.id))
  if (!deleted) {
    return res.status(404).json({ error: 'Tag not found' })
  }
  res.status(204).send()
})

// POST /api/tasks/:id/tags/:tagId - Add tag to task
app.post('/api/tasks/:id/tags/:tagId', (req, res) => {
  const taskId = parseInt(req.params.id)
  const tagId = parseInt(req.params.tagId)
  
  const task = db.getTaskById(taskId)
  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }
  
  const tag = db.getTagById(tagId)
  if (!tag) {
    return res.status(404).json({ error: 'Tag not found' })
  }
  
  db.addTagToTask(taskId, tagId)
  res.json({ message: 'Tag added to task' })
})

// DELETE /api/tasks/:id/tags/:tagId - Remove tag from task
app.delete('/api/tasks/:id/tags/:tagId', (req, res) => {
  const removed = db.removeTagFromTask(
    parseInt(req.params.id), 
    parseInt(req.params.tagId)
  )
  if (!removed) {
    return res.status(404).json({ error: 'Tag assignment not found' })
  }
  res.status(204).send()
})

// ============================================
// COMMENT ROUTES
// ============================================

// POST /api/tasks/:id/comments - Create comment
app.post('/api/tasks/:id/comments', (req, res) => {
  const { text } = req.body
  
  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Text is required' })
  }
  
  const task = db.getTaskById(parseInt(req.params.id))
  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }
  
  const comment = db.createComment(parseInt(req.params.id), { text: text.trim() })
  res.status(201).json(comment)
})

// DELETE /api/comments/:id - Delete comment
app.delete('/api/comments/:id', (req, res) => {
  const deleted = db.deleteComment(parseInt(req.params.id))
  if (!deleted) {
    return res.status(404).json({ error: 'Comment not found' })
  }
  res.status(204).send()
})

// ============================================
// STATS & HEALTH
// ============================================

// GET /api/stats - Get statistics
app.get('/api/stats', (req, res) => {
  const stats = db.getStats()
  res.json(stats)
})

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🚀 Backend server running on port ${PORT}                      ║
║                                                               ║
║   Projects:                                                   ║
║   • GET/POST      /api/projects                               ║
║   • GET/PUT/DEL   /api/projects/:id                           ║
║                                                               ║
║   Tasks:                                                      ║
║   • GET/POST      /api/tasks                                  ║
║   • GET/PUT/DEL   /api/tasks/:id                              ║
║   • PATCH         /api/tasks/:id/toggle                       ║
║                                                               ║
║   Subtasks:                                                   ║
║   • POST          /api/tasks/:id/subtasks                     ║
║   • PATCH         /api/subtasks/:id/toggle                    ║
║   • DELETE        /api/subtasks/:id                           ║
║                                                               ║
║   Tags:                                                       ║
║   • GET/POST      /api/tags                                   ║
║   • DELETE        /api/tags/:id                               ║
║   • POST/DEL      /api/tasks/:id/tags/:tagId                  ║
║                                                               ║
║   Comments:                                                   ║
║   • POST          /api/tasks/:id/comments                     ║
║   • DELETE        /api/comments/:id                           ║
║                                                               ║
║   Other:                                                      ║
║   • GET           /api/stats                                  ║
║   • GET           /api/health                                 ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `)
})
