
// TaskFlow - Smart Task Management System

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("tasks"));
    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch (error) {
    tasks = [];
}

let editingTaskId = null;

// HTML Elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDescription = document.getElementById("taskDescription");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");
const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");
const priorityFilter = document.getElementById("priorityFilter");

const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");
const formTitle = document.getElementById("formTitle");
const themeToggle = document.getElementById("themeToggle");

// Normalize old saved tasks without deleting them
tasks = tasks.map(task => ({
    ...task,
    text: String(task.text || task.name || ""),
    description: String(task.description || ""),
    category: String(task.category || "").trim(),
    priority: ["Low", "Medium", "High"].includes(task.priority)
        ? task.priority
        : "Medium",
    dueDate: task.dueDate || "",
    completed: task.completed === true
}));

// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    displayTasks();
}

// Today's date
function showDate() {
    document.getElementById("todayDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
}

// Reset form
function resetTaskForm() {
    editingTaskId = null;
    taskForm.reset();

    formTitle.textContent = "Create New Task";
    submitBtn.textContent = "+ Add Task";
    cancelEdit.hidden = true;
}

// Add or Update Task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = taskInput.value.trim();
    const description = taskDescription.value.trim();
    const category = taskCategory.value.trim();
    const priority = taskPriority.value;
    const dueDate = taskDueDate.value;

    if (!name || !category) {
        alert("Please enter a task name and category.");
        return;
    }

    if (name.length > 100 || category.length > 40) {
        alert("Task name or category is too long.");
        return;
    }

    if (dueDate) {
        const selectedDate = new Date(dueDate + "T00:00:00");
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            alert("Please select today or a future due date.");
            return;
        }
    }

    if (editingTaskId !== null) {
        const task = tasks.find(t => t.id === editingTaskId);

        if (task) {
            task.text = name;
            task.description = description;
            task.category = category;
            task.priority = priority;
            task.dueDate = dueDate;
        }
    } else {
        tasks.push({
            id: Date.now().toString() +
                Math.random().toString(16).slice(2),
            text: name,
            description: description,
            category: category,
            priority: priority,
            dueDate: dueDate,
            completed: false
        });
    }

    resetTaskForm();
    saveTasks();
});

// Edit Task
function editTask(id) {
    const task = tasks.find(t => t.id === id);

    if (!task) return;

    editingTaskId = id;

    taskInput.value = task.text;
    taskDescription.value = task.description;
    taskCategory.value = task.category;
    taskPriority.value = task.priority;
    taskDueDate.value = task.dueDate;

    formTitle.textContent = "Edit Task";
    submitBtn.textContent = "Update Task";
    cancelEdit.hidden = false;

    taskForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// Cancel Edit
cancelEdit.addEventListener("click", resetTaskForm);

// Delete Task
function deleteTask(id) {
    if (confirm("Are you sure you want to delete this task?")) {
        tasks = tasks.filter(task => task.id !== id);

        if (editingTaskId === id) {
            resetTaskForm();
        }

        saveTasks();
    }
}

// Complete / Pending
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);

    if (task) {
        task.completed = !task.completed;
        saveTasks();
    }
}

// Update Category Filter
function updateCategoryFilter() {
    const selectedCategory = categoryFilter.value;

    const categories = [
        ...new Set(
            tasks.map(task =>
                String(task.category || "").trim()
            ).filter(Boolean)
        )
    ].sort((a, b) => a.localeCompare(b));

    categoryFilter.innerHTML =
        '<option value="all">All Categories</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });

    categoryFilter.value =
        categories.includes(selectedCategory)
            ? selectedCategory
            : "all";
}

// Display Tasks
function displayTasks() {
    taskList.innerHTML = "";

    updateCategoryFilter();

    const searchText = searchInput.value.trim().toLowerCase();
    const status = statusFilter.value;
    const category = categoryFilter.value;
    const priority = priorityFilter.value;

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.text.toLowerCase().includes(searchText) ||
            task.description.toLowerCase().includes(searchText) ||
            task.category.toLowerCase().includes(searchText);

        const matchesStatus =
            status === "all" ||
            (status === "completed" && task.completed) ||
            (status === "pending" && !task.completed);

        const matchesCategory =
            category === "all" ||
            task.category.trim() === category;

        const matchesPriority =
            priority === "all" ||
            task.priority === priority;

        return matchesSearch &&
            matchesStatus &&
            matchesCategory &&
            matchesPriority;
    });

    if (filteredTasks.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent =
            "No tasks found. Try adding or changing your filters.";

        taskList.appendChild(empty);
    }

    filteredTasks.forEach(task => {
        const card = document.createElement("div");
        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed");
        }

        const info = document.createElement("div");
        info.className = "task-info";

        const name = document.createElement("h3");
        name.className = "task-name";
        name.textContent = task.text;

        const description = document.createElement("p");
        description.className = "task-description";
        description.textContent =
            task.description || "No description";

        const meta = document.createElement("div");
        meta.className = "task-meta";

        const categoryTag = document.createElement("span");
        categoryTag.className = "task-tag";
        categoryTag.textContent = task.category;

        const priorityTag = document.createElement("span");
        priorityTag.className =
            "task-tag priority-" + task.priority.toLowerCase();
        priorityTag.textContent = task.priority + " Priority";

        const statusTag = document.createElement("span");
        statusTag.className = "task-tag";
        statusTag.textContent =
            task.completed ? "Completed" : "Pending";

        meta.appendChild(categoryTag);
        meta.appendChild(priorityTag);
        meta.appendChild(statusTag);

        if (task.dueDate) {
            const dueTag = document.createElement("span");
            dueTag.className = "task-tag";
            dueTag.textContent = "Due: " +
                new Date(
                    task.dueDate + "T00:00:00"
                ).toLocaleDateString("en-IN");

            meta.appendChild(dueTag);
        }

        info.appendChild(name);
        info.appendChild(description);
        info.appendChild(meta);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent =
            task.completed ? "Mark Pending" : "Complete";
        completeButton.addEventListener("click", () =>
            toggleTask(task.id)
        );

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () =>
            editTask(task.id)
        );

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () =>
            deleteTask(task.id)
        );

        actions.appendChild(completeButton);
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        card.appendChild(info);
        card.appendChild(actions);

        taskList.appendChild(card);
    });

    updateStatistics();
}

// Dashboard Statistics
function updateStatistics() {
    const total = tasks.length;
    const completed =
        tasks.filter(task => task.completed).length;
    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressText").textContent =
        percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";
}

// Search
searchInput.addEventListener("input", displayTasks);

// Filters
statusFilter.addEventListener("change", displayTasks);
categoryFilter.addEventListener("change", displayTasks);
priorityFilter.addEventListener("change", displayTasks);

// Dark Mode
function setTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);

    themeToggle.textContent =
        isDark ? "Light Mode" : "Dark Mode";

    localStorage.setItem(
        "taskflowTheme",
        isDark ? "dark" : "light"
    );
}

themeToggle.addEventListener("click", function() {
    setTheme(
        !document.body.classList.contains("dark-mode")
    );
});

// Load saved theme
setTheme(localStorage.getItem("taskflowTheme") === "dark");

// Initial Load
showDate();
displayTasks();
