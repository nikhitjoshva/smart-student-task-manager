
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const deadlineInput = document.getElementById("deadlineInput");
const taskList = document.getElementById("taskList");

let tasks = JSON.parse(localStorage.getItem("studyTasks")) || [];
let currentFilter = "all";

// Display today's date
document.getElementById("today").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Add a new task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();
    const deadline = deadlineInput.value;

    if (!title || !deadline) return;

    if (deadline < new Date().toLocaleDateString("en-CA")) {
        alert("Please choose today or a future deadline.");
        return;
    }

    const task = {
        id: Date.now(),
        title: title,
        deadline: deadline,
        completed: false
    };

    tasks.push(task);
    saveTasks();

    taskInput.value = "";
    deadlineInput.value = "";

    renderTasks();
});

// Save tasks in browser storage
function saveTasks() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

// Display tasks
function renderTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "pending") return !task.completed;
        if (currentFilter === "completed") return task.completed;
        return true;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty">No tasks found. Add a new task!</p>';
    }

    filteredTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = `task-item ${task.completed ? "done" : ""}`;

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const deadline = document.createElement("p");
        deadline.textContent =
            "Deadline: " + new Date(task.deadline + "T00:00:00")
                .toLocaleDateString("en-IN");

        info.appendChild(title);
        info.appendChild(deadline);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent =
            task.completed ? "Undo" : "Complete";

        completeButton.addEventListener("click", () => {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        });

        actions.appendChild(completeButton);
        actions.appendChild(deleteButton);

        item.appendChild(info);
        item.appendChild(actions);

        taskList.appendChild(item);
    });

    updateStats();
}

// Update dashboard statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("progressText").textContent =
        progress + "%";

    document.getElementById("progressFill").style.width =
        progress + "%";
}

// Filter buttons
document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelector(".filter.active")
            .classList.remove("active");

        button.classList.add("active");
        currentFilter = button.dataset.filter;

        renderTasks();
    });
});

// Initial display
renderTasks();
