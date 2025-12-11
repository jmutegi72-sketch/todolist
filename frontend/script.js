const API = "http://localhost:4000";  
// later: "https://your-vercel-domain.vercel.app"

async function getTodos() {
    const res = await fetch(`${API}/todos`);
    const todos = await res.json();

    const list = document.getElementById("todo-list");
    list.innerHTML = "";

    todos.forEach(todo => {
        list.innerHTML += `
            <div style="margin-bottom:10px">
                <input type="checkbox" ${todo.completed ? "checked" : ""} onclick="markCompleted(${todo.id})">
                <strong>${todo.title}</strong> 
                <small>${todo.reminder ? "(" + todo.reminder + ")" : ""}</small>

                <button onclick="editTodo(${todo.id})">Edit</button>
                <button onclick="deleteTodo(${todo.id})">Delete</button>
            </div>
        `;
    });
}

async function addTodo() {
    const title = document.getElementById('todo-input').value;
    const reminder = document.getElementById('todo-reminder').value;

    await fetch(`${API}/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, reminder })
    });

    getTodos();
}

async function deleteTodo(id) {
    await fetch(`${API}/todos/${id}`, { method: "DELETE" });
    getTodos();
}

async function markCompleted(id) {
    await fetch(`${API}/todos/${id}/complete`, { method: "PATCH" });
    getTodos();
}

async function editTodo(id) {
    const newTitle = prompt("Enter new title");

    if (!newTitle) return;

    await fetch(`${API}/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle })
    });

    getTodos();
}

getTodos();