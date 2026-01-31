// DOM Elements
const expenseForm = document.getElementById("expense-form");
const expenseNameInput = document.getElementById("expense-name");
const expenseAmountInput = document.getElementById("expense-amount");
const expenseFriendSelect = document.getElementById("expense-friend");
const expenseCategorySelect = document.getElementById("expense-category");
const expenseList = document.getElementById("expense-list");
const totalAmountEl = document.getElementById("total-amount");
const perPersonTotalsEl = document.getElementById("per-person-totals");
const balancesEl = document.getElementById("balances");

// Users
let friends = JSON.parse(localStorage.getItem("users")) || [
    "User 1",
    "User 2",
    "User 3",
    "User 4"
];

// Expenses
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

// Init
updateUserDropdown();
renderExpenses();

// Add Expense
expenseForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = expenseNameInput.value.trim();
    const amount = Number(expenseAmountInput.value);
    const friend = expenseFriendSelect.value;
    const category = expenseCategorySelect.value;

    if (!name || !friend || !category || amount <= 0) return;

    expenses.push({
        id: Date.now(),
        name,
        amount,
        friend,
        category
    });

    saveAndRender();
    expenseForm.reset();
});

// Render Expenses
function renderExpenses() {
    expenseList.innerHTML = "";
    let total = 0;
    let perPersonTotals = {};
    friends.forEach(u => perPersonTotals[u] = 0);

    expenses.forEach(expense => {
        total += expense.amount;
        perPersonTotals[expense.friend] += expense.amount;

        const li = document.createElement("li");
        li.innerHTML = `
            <span>${expense.name} - ₹${expense.amount} (${expense.friend})</span>
            <div>
                <button class="edit-btn" onclick="editExpense(${expense.id})">Edit</button>
                <button class="delete-btn" onclick="deleteExpense(${expense.id})">X</button>
            </div>
        `;
        expenseList.appendChild(li);
    });

    totalAmountEl.textContent = total;

    perPersonTotalsEl.innerHTML = "";
    balancesEl.innerHTML = "";

    const equalShare = total / friends.length;

    for (const user in perPersonTotals) {
        const spent = perPersonTotals[user];
        const balance = spent - equalShare;

        const span1 = document.createElement("span");
        span1.textContent = `${user}: ₹${spent}`;
        perPersonTotalsEl.appendChild(span1);

        const span2 = document.createElement("span");
        span2.textContent = `${user} ${balance >= 0 ? "gets back" : "owes"} ₹${Math.abs(balance).toFixed(2)}`;
        balancesEl.appendChild(span2);
    }
}

// Delete Expense
function deleteExpense(id) {
    expenses = expenses.filter(e => e.id !== id);
    saveAndRender();
}

// Edit Expense
function editExpense(id) {
    const expense = expenses.find(e => e.id === id);
    if (!expense) return;

    expenseNameInput.value = expense.name;
    expenseAmountInput.value = expense.amount;
    expenseFriendSelect.value = expense.friend;
    expenseCategorySelect.value = expense.category;

    deleteExpense(id);
}

// Save & Render
function saveAndRender() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
    renderExpenses();
}

// Rename Users
function saveUserNames() {
    friends = friends.map((user, index) => {
        const input = document.getElementById(`rename-${index}`);
        return input.value.trim() || user;
    });

    localStorage.setItem("users", JSON.stringify(friends));
    updateUserDropdown();
    renderExpenses();
}

// Update Dropdown
function updateUserDropdown() {
    expenseFriendSelect.innerHTML = `<option value="" disabled selected>Who paid?</option>`;
    friends.forEach(user => {
        const option = document.createElement("option");
        option.value = user;
        option.textContent = user;
        expenseFriendSelect.appendChild(option);
    });
}
