
// ExpenseFlow - Personal Expense Tracker

let transactions = [];
let editingId = null;

try {
    const savedData = JSON.parse(
        localStorage.getItem("expenseTransactions")
    );

    transactions = Array.isArray(savedData) ? savedData : [];
} catch (error) {
    transactions = [];
}

// HTML Elements
const transactionForm = document.getElementById("transactionForm");
const transactionType = document.getElementById("transactionType");
const transactionTitle = document.getElementById("transactionTitle");
const transactionAmount = document.getElementById("transactionAmount");
const transactionCategory = document.getElementById("transactionCategory");
const transactionDate = document.getElementById("transactionDate");

const transactionList = document.getElementById("transactionList");

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const categoryFilter = document.getElementById("categoryFilter");

const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");
const themeToggle = document.getElementById("themeToggle");

// Save Transactions
function saveTransactions() {
    localStorage.setItem(
        "expenseTransactions",
        JSON.stringify(transactions)
    );

    displayTransactions();
}

// Show Today's Date
function showDate() {
    document.getElementById("todayDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
}

// Set Default Transaction Date
function setDefaultDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    transactionDate.value = `${year}-${month}-${day}`;
}

// Format Currency
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(amount);
}

// Add or Update Transaction
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const type = transactionType.value;
    const title = transactionTitle.value.trim();
    const amount = Number(transactionAmount.value);
    const category = transactionCategory.value;
    const date = transactionDate.value;

    if (!title || !category || !date || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details.");
        return;
    }

    if (title.length > 80) {
        alert("Description must be less than 80 characters.");
        return;
    }

    if (editingId !== null) {
        const transaction = transactions.find(t => t.id === editingId);

        if (transaction) {
            transaction.type = type;
            transaction.title = title;
            transaction.amount = amount;
            transaction.category = category;
            transaction.date = date;
        }

    } else {
        const newTransaction = {
            id: Date.now().toString() +
                Math.random().toString(16).slice(2),
            type: type,
            title: title,
            amount: amount,
            category: category,
            date: date
        };

        transactions.push(newTransaction);
    }

    resetForm();
    saveTransactions();
});

// Reset Form
function resetForm() {
    editingId = null;
    transactionForm.reset();

    transactionType.value = "expense";

    submitBtn.textContent = "+ Add Transaction";
    cancelEdit.hidden = true;

    setDefaultDate();
}

// Edit Transaction
function editTransaction(id) {
    const transaction = transactions.find(t => t.id === id);

    if (!transaction) return;

    editingId = id;

    transactionType.value = transaction.type;
    transactionTitle.value = transaction.title;
    transactionAmount.value = transaction.amount;
    transactionCategory.value = transaction.category;
    transactionDate.value = transaction.date;

    submitBtn.textContent = "Update Transaction";
    cancelEdit.hidden = false;

    transactionForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// Cancel Editing
cancelEdit.addEventListener("click", resetForm);

// Delete Transaction
function deleteTransaction(id) {
    if (confirm("Are you sure you want to delete this transaction?")) {
        transactions = transactions.filter(t => t.id !== id);

        if (editingId === id) {
            resetForm();
        }

        saveTransactions();
    }
}

// Update Category Filter
function updateCategoryFilter() {
    const selectedCategory = categoryFilter.value;

    const categories = [
        ...new Set(
            transactions
                .filter(t => t.type === "expense")
                .map(t => t.category)
                .filter(Boolean)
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

// Display Transactions
function displayTransactions() {
    transactionList.innerHTML = "";

    updateCategoryFilter();

    const searchText = searchInput.value.trim().toLowerCase();
    const selectedType = typeFilter.value;
    const selectedCategory = categoryFilter.value;

    const filteredTransactions = transactions
        .filter(transaction => {
            const matchesSearch =
                transaction.title.toLowerCase().includes(searchText) ||
                transaction.category.toLowerCase().includes(searchText);

            const matchesType =
                selectedType === "all" ||
                transaction.type === selectedType;

            const matchesCategory =
                selectedCategory === "all" ||
                (
                    transaction.type === "expense" &&
                    transaction.category === selectedCategory
                );

            return matchesSearch && matchesType && matchesCategory;
        })
        .sort((a, b) => b.date.localeCompare(a.date));

    if (filteredTransactions.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent =
            "No transactions found. Add a transaction or change your filters.";

        transactionList.appendChild(empty);
    }

    filteredTransactions.forEach(transaction => {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = transaction.title;

        const category = document.createElement("p");
        category.textContent = "Category: " + transaction.category;

        const date = document.createElement("p");
        date.textContent = "Date: " +
            new Date(transaction.date + "T00:00:00")
                .toLocaleDateString("en-IN");

        info.appendChild(title);
        info.appendChild(category);
        info.appendChild(date);

        const amount = document.createElement("div");
        amount.className = "transaction-amount " +
            (transaction.type === "income"
                ? "income-amount"
                : "expense-amount");

        amount.textContent =
            (transaction.type === "income" ? "+ " : "- ") +
            formatCurrency(transaction.amount);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () =>
            editTransaction(transaction.id)
        );

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () =>
            deleteTransaction(transaction.id)
        );

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        item.appendChild(info);
        item.appendChild(amount);
        item.appendChild(actions);

        transactionList.appendChild(item);
    });

    updateSummary();
}

// Update Financial Summary
function updateSummary() {
    const totalIncome = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = totalIncome - totalExpense;

    document.getElementById("totalIncome").textContent =
        formatCurrency(totalIncome);

    document.getElementById("totalExpense").textContent =
        formatCurrency(totalExpense);

    document.getElementById("balance").textContent =
        formatCurrency(balance);
}

// Search and Filters
searchInput.addEventListener("input", displayTransactions);
typeFilter.addEventListener("change", displayTransactions);
categoryFilter.addEventListener("change", displayTransactions);

// Dark Mode
function setTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);

    themeToggle.textContent =
        isDark ? "Light Mode" : "Dark Mode";

    localStorage.setItem(
        "expenseTheme",
        isDark ? "dark" : "light"
    );
}

themeToggle.addEventListener("click", function() {
    setTheme(!document.body.classList.contains("dark-mode"));
});

// Initial Load
setTheme(localStorage.getItem("expenseTheme") === "dark");

showDate();
setDefaultDate();
displayTransactions();
