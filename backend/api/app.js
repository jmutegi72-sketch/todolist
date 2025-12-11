
const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

// ===== CORS MIDDLEWARE - MUST BE FIRST =====
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    next();
});

// Parse JSON bodies
app.use(express.json());

// File database path
const DB_FILE = path.join(__dirname, '../data.json');

// Load tasks
function loadData() {
    try {
        if (!fs.existsSync(DB_FILE)) {
            console.log('data.json not found, creating empty array');
            return [];
        }
        const data = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error loading data:', error);
        return [];
    }
}

// Save tasks
function saveData(data) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
        console.log('Data saved successfully');
    } catch (error) {
        console.error('Error saving data:', error);
    }
}

// GET all todos
app.get('/todos', (req, res) => {
    console.log('GET /todos');
    const todos = loadData();
    res.json(todos);
});

// CREATE todo
app.post('/todos', (req, res) => {
    console.log('POST /todos', req.body);
    const todos = loadData();
    
    const newTodo = {
        id: Date.now(),
        title: req.body.title,
        completed: false,
        reminder: req.body.reminder || null,
        createdAt: new Date().toISOString()
    };
    
    todos.push(newTodo);
    saveData(todos);
    
    console.log('Todo created:', newTodo);
    res.json(newTodo);
});

// UPDATE todo
app.put('/todos/:id', (req, res) => {
    console.log('PUT /todos/' + req.params.id, req.body);
    const todos = loadData();
    const id = Number(req.params.id);
    const todo = todos.find(t => t.id === id);
    
    if (!todo) {
        return res.status(404).json({ error: "Todo not found" });
    }
    
    todo.title = req.body.title ?? todo.title;
    todo.reminder = req.body.reminder ?? todo.reminder;
    
    saveData(todos);
    res.json(todo);
});

// MARK AS COMPLETED
app.patch('/todos/:id/complete', (req, res) => {
    console.log('PATCH /todos/' + req.params.id + '/complete');
    const todos = loadData();
    const id = Number(req.params.id);
    const todo = todos.find(t => t.id === id);
    
    if (!todo) {
        return res.status(404).json({ error: "Todo not found" });
    }
    
    todo.completed = true;
    saveData(todos);
    res.json(todo);
});

// DELETE todo
app.delete('/todos/:id', (req, res) => {
    console.log('DELETE /todos/' + req.params.id);
    let todos = loadData();
    const id = Number(req.params.id);
    const initialLength = todos.length;
    
    todos = todos.filter(t => t.id !== id);
    
    if (todos.length === initialLength) {
        return res.status(404).json({ error: "Todo not found" });
    }
    
    saveData(todos);
    res.json({ message: "Todo deleted" });
});

// Health check endpoint
app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'Todo API is running' });
});

module.exports = app;