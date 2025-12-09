import Database from 'better-sqlite3'
import { readFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Initialize database
const db = new Database(join(__dirname, '..', 'data.db'))
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

// Run schema
const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8')
db.exec(schema)

// ============================================
// PROJECTS
// ============================================

export const getAllProjects = () => {
  return db.prepare('SELECT * FROM projects ORDER BY created_at').all()
}

export const getProjectById = (id) => {
  return db.prepare('SELECT * FROM projects WHERE id = ?').get(id)
}

export const createProject = ({ name, color }) => {
  const stmt = db.prepare('INSERT INTO projects (name, color) VALUES (?, ?)')
  const result = stmt.run(name, color || '#2D5A4A')
  return getProjectById(result.lastInsertRowid)
}

export const updateProject = (id, { name, color }) => {
  const project = getProjectById(id)
  if (!project) return null
  
  const stmt = db.prepare('UPDATE projects SET name = ?, color = ? WHERE id = ?')
  stmt.run(name ?? project.name, color ?? project.color, id)
  return getProjectById(id)
}

export const deleteProject = (id) => {
  const stmt = db.prepare('DELETE FROM projects WHERE id = ?')
  return stmt.run(id).changes > 0
}

// ============================================
// TASKS
// ============================================

export const getAllTasks = (projectId = null) => {
  let query = `
    SELECT t.*, 
           GROUP_CONCAT(DISTINCT tg.tag_id) as tag_ids
    FROM tasks t
    LEFT JOIN task_tags tg ON t.id = tg.task_id
  `
  
  if (projectId) {
    query += ' WHERE t.project_id = ?'
  }
  
  query += ' GROUP BY t.id ORDER BY t.created_at DESC'
  
  const tasks = projectId 
    ? db.prepare(query).all(projectId) 
    : db.prepare(query).all()
  
  // Enrich tasks with subtasks, tags, and comments
  return tasks.map(task => enrichTask(task))
}

export const getTaskById = (id) => {
  const task = db.prepare(`
    SELECT t.*, 
           GROUP_CONCAT(DISTINCT tg.tag_id) as tag_ids
    FROM tasks t
    LEFT JOIN task_tags tg ON t.id = tg.task_id
    WHERE t.id = ?
    GROUP BY t.id
  `).get(id)
  
  if (!task) return null
  return enrichTask(task)
}

const enrichTask = (task) => {
  // Get subtasks
  const subtasks = db.prepare('SELECT * FROM subtasks WHERE task_id = ? ORDER BY created_at').all(task.id)
  
  // Get tags
  const tags = task.tag_ids 
    ? db.prepare(`SELECT * FROM tags WHERE id IN (${task.tag_ids})`).all()
    : []
  
  // Get comments
  const comments = db.prepare('SELECT * FROM comments WHERE task_id = ? ORDER BY created_at DESC').all(task.id)
  
  return {
    ...task,
    completed: Boolean(task.completed),
    subtasks,
    tags,
    comments,
    tag_ids: undefined // Remove raw tag_ids
  }
}

export const createTask = ({ project_id, title, description, priority, due_date }) => {
  const stmt = db.prepare(`
    INSERT INTO tasks (project_id, title, description, priority, due_date)
    VALUES (?, ?, ?, ?, ?)
  `)
  const result = stmt.run(
    project_id || 1, 
    title, 
    description || '', 
    priority || 2, 
    due_date || null
  )
  return getTaskById(result.lastInsertRowid)
}

export const updateTask = (id, { title, description, completed, priority, due_date, project_id }) => {
  const task = getTaskById(id)
  if (!task) return null
  
  const stmt = db.prepare(`
    UPDATE tasks 
    SET title = ?, description = ?, completed = ?, priority = ?, due_date = ?, project_id = ?
    WHERE id = ?
  `)
  stmt.run(
    title ?? task.title,
    description ?? task.description,
    completed !== undefined ? (completed ? 1 : 0) : (task.completed ? 1 : 0),
    priority ?? task.priority,
    due_date !== undefined ? due_date : task.due_date,
    project_id ?? task.project_id,
    id
  )
  return getTaskById(id)
}

export const toggleTask = (id) => {
  const task = db.prepare('SELECT completed FROM tasks WHERE id = ?').get(id)
  if (!task) return null
  
  const stmt = db.prepare('UPDATE tasks SET completed = ? WHERE id = ?')
  stmt.run(task.completed ? 0 : 1, id)
  return getTaskById(id)
}

export const deleteTask = (id) => {
  const stmt = db.prepare('DELETE FROM tasks WHERE id = ?')
  return stmt.run(id).changes > 0
}

// ============================================
// SUBTASKS
// ============================================

export const createSubtask = (taskId, { title }) => {
  const stmt = db.prepare('INSERT INTO subtasks (task_id, title) VALUES (?, ?)')
  const result = stmt.run(taskId, title)
  return db.prepare('SELECT * FROM subtasks WHERE id = ?').get(result.lastInsertRowid)
}

export const toggleSubtask = (id) => {
  const subtask = db.prepare('SELECT completed FROM subtasks WHERE id = ?').get(id)
  if (!subtask) return null
  
  const stmt = db.prepare('UPDATE subtasks SET completed = ? WHERE id = ?')
  stmt.run(subtask.completed ? 0 : 1, id)
  return db.prepare('SELECT * FROM subtasks WHERE id = ?').get(id)
}

export const deleteSubtask = (id) => {
  const stmt = db.prepare('DELETE FROM subtasks WHERE id = ?')
  return stmt.run(id).changes > 0
}

// ============================================
// TAGS
// ============================================

export const getAllTags = () => {
  return db.prepare('SELECT * FROM tags ORDER BY name').all()
}

export const getTagById = (id) => {
  return db.prepare('SELECT * FROM tags WHERE id = ?').get(id)
}

export const createTag = ({ name, color }) => {
  const stmt = db.prepare('INSERT INTO tags (name, color) VALUES (?, ?)')
  const result = stmt.run(name, color || '#E85D3B')
  return getTagById(result.lastInsertRowid)
}

export const deleteTag = (id) => {
  const stmt = db.prepare('DELETE FROM tags WHERE id = ?')
  return stmt.run(id).changes > 0
}

export const addTagToTask = (taskId, tagId) => {
  try {
    const stmt = db.prepare('INSERT OR IGNORE INTO task_tags (task_id, tag_id) VALUES (?, ?)')
    stmt.run(taskId, tagId)
    return true
  } catch {
    return false
  }
}

export const removeTagFromTask = (taskId, tagId) => {
  const stmt = db.prepare('DELETE FROM task_tags WHERE task_id = ? AND tag_id = ?')
  return stmt.run(taskId, tagId).changes > 0
}

// ============================================
// COMMENTS
// ============================================

export const createComment = (taskId, { text }) => {
  const stmt = db.prepare('INSERT INTO comments (task_id, text) VALUES (?, ?)')
  const result = stmt.run(taskId, text)
  return db.prepare('SELECT * FROM comments WHERE id = ?').get(result.lastInsertRowid)
}

export const deleteComment = (id) => {
  const stmt = db.prepare('DELETE FROM comments WHERE id = ?')
  return stmt.run(id).changes > 0
}

// ============================================
// STATS
// ============================================

export const getStats = () => {
  const total = db.prepare('SELECT COUNT(*) as count FROM tasks').get().count
  const completed = db.prepare('SELECT COUNT(*) as count FROM tasks WHERE completed = 1').get().count
  const pending = total - completed
  
  return {
    total,
    completed,
    pending,
    completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
  }
}

export default db

