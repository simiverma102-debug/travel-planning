
import { useEffect, useState } from 'react';

const API_URL = 'http://127.0.0.1:5000';

const chartColors = [
  '#4E8D68',
  '#82B6A0',
  '#E6B86A',
  '#A7A0C8',
  '#D98E83',
  '#78A6C8',
  '#B0A080',
  '#8D9B78',
];

function BudgetTab({ trip }) {
  const [budgetData, setBudgetData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const [expenseForm, setExpenseForm] = useState({
    description: '',
    category_id: '',
    amount: '',
    expense_date: new Date().toISOString().slice(0, 10),
  });

  const [newCategory, setNewCategory] = useState('');
  const [expandedCategories, setExpandedCategories] = useState({});

  // Load budget information
  async function loadBudget() {
    try {
      setError('');

      const response = await fetch(
        `${API_URL}/api/trips/${trip.id}/budget`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load budget.');
      }

      setBudgetData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBudget();
  }, [trip.id]);

  const budget = budgetData?.budget;
  const categories = budgetData?.categories || [];
  const expenses = budgetData?.expenses || [];

  const totalSpent = Number(budget?.total_spent || 0);
  const totalBudget = Number(budget?.total_budget || 0);
  const remaining = Number(budget?.remaining || 0);

  const currency = budget?.currency || trip.currency;

  function formatMoney(amount) {
    return `${currency} ${Number(amount || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  function toggleCategory(categoryId) {
  setExpandedCategories((previous) => ({
    ...previous,
    [categoryId]: !previous[categoryId],
    }));
  }

  function handleAddExpense(category) {
  setEditingExpense(null);

  setExpenseForm({
    description: '',
    category_id: String(category.id),
    amount: '',
    expense_date: new Date().toISOString().slice(0, 10),
  });

  setShowExpenseForm(true);
  }

  // Add or update an expense
  async function handleExpenseSubmit(event) {
    event.preventDefault();

    const expenseData = {
      ...expenseForm,
      category_id: Number(expenseForm.category_id),
      amount: Number(expenseForm.amount),
    };

    const url = editingExpense
      ? `${API_URL}/api/trips/${trip.id}/budget/expenses/${editingExpense.id}`
      : `${API_URL}/api/trips/${trip.id}/budget/expenses`;

    try {
      const response = await fetch(url, {
        method: editingExpense ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expenseData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to save expense.');
      }

      setExpenseForm({
        description: '',
        category_id: '',
        amount: '',
        expense_date: new Date().toISOString().slice(0, 10),
      });

      setEditingExpense(null);
      setShowExpenseForm(false);
      await loadBudget();
    } catch (err) {
      setError(err.message);
    }
  }

  // Prepare an expense for editing
  function handleEditExpense(expense) {
    setEditingExpense(expense);

    setExpenseForm({
      description: expense.description,
      category_id: String(expense.category_id),
      amount: String(expense.amount),
      expense_date: expense.expense_date,
    });

    setShowExpenseForm(true);
  }

  // Delete an expense
  async function handleDeleteExpense(expenseId) {
    if (!window.confirm('Are you sure you want to delete this expense?')) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/trips/${trip.id}/budget/expenses/${expenseId}`,
        { method: 'DELETE' }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to delete expense.');
      }

      await loadBudget();
    } catch (err) {
      setError(err.message);
    }
  }

  // Add a category
  async function handleAddCategory(event) {
    event.preventDefault();

    if (!newCategory.trim()) return;

    try {
      const response = await fetch(
        `${API_URL}/api/trips/${trip.id}/budget/categories`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: newCategory.trim() }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to add category.');
      }

      setNewCategory('');
      await loadBudget();
    } catch (err) {
      setError(err.message);
    }
  }

  // Rename a category
  async function handleRenameCategory(category) {
    const updatedName = window.prompt(
      'Enter the new category name:',
      category.name
    );

    if (updatedName === null || !updatedName.trim()) return;

    try {
      const response = await fetch(
        `${API_URL}/api/trips/${trip.id}/budget/categories/${category.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: updatedName.trim() }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to rename category.');
      }

      await loadBudget();
    } catch (err) {
      setError(err.message);
    }
  }

  // Delete a category
  async function handleDeleteCategory(category) {
    if (!window.confirm(`Delete the "${category.name}" category?`)) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/trips/${trip.id}/budget/categories/${category.id}`,
        { method: 'DELETE' }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to delete category.');
      }

      await loadBudget();
    } catch (err) {
      setError(err.message);
    }
  }

  // Cancel expense editing
  function cancelExpenseForm() {
    setShowExpenseForm(false);
    setEditingExpense(null);

    setExpenseForm({
      description: '',
      category_id: '',
      amount: '',
      expense_date: new Date().toISOString().slice(0, 10),
    });
  }

  if (loading) {
    return <div className="budget-tab">Loading your budget...</div>;
  }

  if (error && !budgetData) {
    return (
      <div className="budget-tab">
        <p className="budget-error">{error}</p>
        <button onClick={loadBudget}>Try again</button>
      </div>
    );
  }

  // Pie chart calculations
  const chartTotal = categories.reduce(
    (sum, category) => sum + Number(category.spent || 0),
    0
  );

  const circumference = 2 * Math.PI * 45;
  let chartOffset = 0;

  return (
    <div className="budget-tab">
      <div className="budget-heading">
        <div>
          <h2>Budget Planner 💰</h2>
          <p>Track your spending for {trip.destination}.</p>
        </div>
      </div>

      {error && <p className="budget-error">{error}</p>}

      {/* Budget summary */}
      <div className="budget-summary-grid">
        <div className="budget-summary-card">
          <span>Total Budget</span>
          <h3>{formatMoney(totalBudget)}</h3>
        </div>

        <div className="budget-summary-card">
          <span>Total Spent</span>
          <h3>{formatMoney(totalSpent)}</h3>
        </div>

        <div className="budget-summary-card">
          <span>Remaining</span>
          <h3 className={remaining < 0 ? 'budget-over' : 'budget-positive'}>
            {formatMoney(remaining)}
          </h3>
        </div>
      </div>

      {/* Main budget layout */}
      <div className="budget-main-grid">

        {/* Left side */}
        <div className="budget-expenses-panel">

          <div className="budget-panel-heading">
            <h3>Expense Categories</h3>
          </div>

          <div className="budget-category-list">
            {categories.map((category, index) => {
              const categoryExpenses = expenses.filter(
                (expense) => expense.category_id === category.id
              );

              const isExpanded = expandedCategories[category.id];

              return (
                <div className="budget-category-group" key={category.id}>
                  {/* Category heading */}
                  <div className="budget-category-row">
                    <button
                      type="button"
                      className="budget-category-toggle"
                      onClick={() => toggleCategory(category.id)}
                    >
                      <span
                        className="budget-category-dot"
                        style={{
                          backgroundColor:
                            chartColors[index % chartColors.length],
                        }}
                      />

                      <span>{category.name}</span>

                      <span className="budget-category-count">
                        ({categoryExpenses.length})
                      </span>

                      <span className="budget-category-arrow">
                        {isExpanded ? '⌄' : '›'}
                      </span>
                    </button>

                    <strong>{formatMoney(category.spent)}</strong>
                    <button
                      type="button"
                      className="budget-add-category-expense"
                      onClick={() => handleAddExpense(category)}
                    >
                      + Add
                    </button>
                    <div className="budget-category-actions">
                      <button
                        type="button"
                        title="Rename category"
                        onClick={() => handleRenameCategory(category)}
                      >
                        ✏️
                      </button>

                      <button
                        type="button"
                        title="Delete category"
                        onClick={() => handleDeleteCategory(category)}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  {/* Expenses inside the category */}
                  {isExpanded && (
                    <div className="budget-category-expenses">
                      {categoryExpenses.length === 0 ? (
                        <p className="budget-empty">
                          No expenses in this category yet.
                        </p>
                      ) : (
                        categoryExpenses.map((expense) => (
                          <div className="budget-expense-row" key={expense.id}>
                            <div className="budget-expense-info">
                              <strong>{expense.description}</strong>
                              <span>{expense.expense_date}</span>
                            </div>

                            <strong>{formatMoney(expense.amount)}</strong>

                            <div className="budget-category-actions">
                              <button
                                type="button"
                                title="Edit expense"
                                onClick={() => handleEditExpense(expense)}
                              >
                                ✏️
                              </button>

                              <button
                                type="button"
                                title="Delete expense"
                                onClick={() => handleDeleteExpense(expense.id)}
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>   

        {/* Right side: Pie chart */}
        <div className="budget-chart-panel">
          <h3>Spending Breakdown</h3>
          <p>See where your money is going.</p>

          <div className="budget-pie-chart">
            <svg viewBox="0 0 120 120" role="img" aria-label="Expense breakdown chart">
              <circle
                cx="60"
                cy="60"
                r="45"
                fill="none"
                stroke="#E8EDE8"
                strokeWidth="18"
              />

              {chartTotal > 0 &&
                categories.map((category, index) => {
                  const amount = Number(category.spent || 0);
                  const segmentLength =
                    (amount / chartTotal) * circumference;

                  const offset = chartOffset;
                  chartOffset += segmentLength;

                  if (amount <= 0) return null;

                  return (
                    <circle
                      key={category.id}
                      cx="60"
                      cy="60"
                      r="45"
                      fill="none"
                      stroke={chartColors[index % chartColors.length]}
                      strokeWidth="18"
                      strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
                      strokeDashoffset={-offset}
                      transform="rotate(-90 60 60)"
                    />
                  );
                })}

              <text
                x="60"
                y="56"
                textAnchor="middle"
                className="budget-chart-total"
              >
                {formatMoney(totalSpent)}
              </text>

              <text
                x="60"
                y="68"
                textAnchor="middle"
                className="budget-chart-label"
              >
                Total spent
              </text>
            </svg>
          </div>

          {chartTotal === 0 && (
            <p className="budget-empty">
              Your chart will appear when you add expenses.
            </p>
          )}

          <div className="budget-chart-legend">
            {categories.map((category, index) => (
              <div className="budget-legend-row" key={category.id}>
                <span>
                  <i
                    style={{
                      backgroundColor:
                        chartColors[index % chartColors.length],
                    }}
                  />
                  {category.name}
                </span>

                <strong>{formatMoney(category.spent)}</strong>
              </div>
            ))}
          </div>

          <div className="budget-progress">
            <div className="budget-progress-heading">
              <span>Budget used</span>
              <strong>
                {totalBudget > 0
                  ? `${Math.round((totalSpent / totalBudget) * 100)}%`
                  : '0%'}
              </strong>
            </div>

            <div className="budget-progress-track">
              <div
                className="budget-progress-fill"
                style={{
                  width: `${
                    totalBudget > 0
                      ? Math.min((totalSpent / totalBudget) * 100, 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
      

      {/* Add / Edit expense form */}
      {showExpenseForm && (
        <div className="budget-form-overlay">
          <form
            className="budget-expense-form"
            onSubmit={handleExpenseSubmit}
          >
            <h3>
              {editingExpense ? 'Edit Expense' : 'Add New Expense'}
            </h3>

            <label>Expense description</label>
            <input
              type="text"
              required
              value={expenseForm.description}
              onChange={(event) =>
                setExpenseForm({
                  ...expenseForm,
                  description: event.target.value,
                })
              }
              placeholder="e.g. Flight ticket"
            />

            <label>Amount ({currency})</label>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              value={expenseForm.amount}
              onChange={(event) =>
                setExpenseForm({
                  ...expenseForm,
                  amount: event.target.value,
                })
              }
              placeholder="Enter amount"
            />

            <label>Expense date</label>
            <input
              type="date"
              required
              value={expenseForm.expense_date}
              onChange={(event) =>
                setExpenseForm({
                  ...expenseForm,
                  expense_date: event.target.value,
                })
              }
            />

            <div className="budget-form-actions">
              <button type="button" onClick={cancelExpenseForm}>
                Cancel
              </button>

              <button type="submit" className="primary-button">
                {editingExpense ? 'Save Changes' : 'Add Expense'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
export default BudgetTab;
