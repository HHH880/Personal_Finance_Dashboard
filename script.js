// --- Undo/Redo and Plan Management ---
let history = [];
let future = [];
let plans = JSON.parse(localStorage.getItem('pf_plans') || '{}');

function getCurrentState() {
	return {
		expenses: JSON.parse(JSON.stringify(expensesData)),
		income: JSON.parse(JSON.stringify(incomeData)),
		savings: JSON.parse(JSON.stringify(savingsData))
	};
}

function setState(state) {
	expensesData = JSON.parse(JSON.stringify(state.expenses));
	incomeData = JSON.parse(JSON.stringify(state.income));
	savingsData = JSON.parse(JSON.stringify(state.savings));
	saveAllData();
	renderAll();
}

function pushHistory() {
	history.push(getCurrentState());
	if (history.length > 100) history.shift();
	future = [];
}

function undo() {
	if (history.length > 0) {
		future.push(getCurrentState());
		const prev = history.pop();
		setState(prev);
	}
}

function redo() {
	if (future.length > 0) {
		history.push(getCurrentState());
		const next = future.pop();
		setState(next);
	}
}

function clearAll() {
	pushHistory();
	expensesData = [];
	incomeData = [];
	savingsData = [];
	saveAllData();
	renderAll();
}

function savePlan() {
	const name = prompt('Enter a name for this plan:');
	if (name) {
		plans[name] = getCurrentState();
		localStorage.setItem('pf_plans', JSON.stringify(plans));
		updatePlansList();
		alert('Plan saved!');
	}
}

function loadPlan() {
	const select = document.getElementById('plans-list');
	const name = select.value;
	if (name && plans[name]) {
		pushHistory();
		setState(plans[name]);
	}
}

function updatePlansList() {
	const select = document.getElementById('plans-list');
	select.innerHTML = '';
	Object.keys(plans).forEach(name => {
		const opt = document.createElement('option');
		opt.value = name;
		opt.textContent = name;
		select.appendChild(opt);
	});
}

function renderAll() {
	renderBarChart(expensesData, '#expenses-chart', 'category', 'amount', 'Expenses by Category');
	renderBarChart(incomeData, '#income-chart', 'source', 'amount', 'Income Sources');
	renderSavingsChart(savingsData, '#savings-chart');
	updateAddToSavingsSelect();
}

function updateAddToSavingsSelect() {
	const select = document.getElementById('add-to-savings-select');
	if (!select) return;
	select.innerHTML = '';
	savingsData.forEach((goal, idx) => {
		const opt = document.createElement('option');
		opt.value = idx;
		opt.textContent = `${goal.goal} (Saved: ${goal.saved} / ${goal.target})`;
		select.appendChild(opt);
	});
}


// Local Storage Keys
const EXPENSES_KEY = 'pf_expenses';
const INCOME_KEY = 'pf_income';
const SAVINGS_KEY = 'pf_savings';
// Removed CURRENCY_KEY

// Load from localStorage or use defaults
let expensesData = JSON.parse(localStorage.getItem(EXPENSES_KEY)) || [
	{ category: 'Food', amount: 300 },
	{ category: 'Rent', amount: 900 },
	{ category: 'Utilities', amount: 150 },
	{ category: 'Transport', amount: 100 },
	{ category: 'Entertainment', amount: 120 }
];
let incomeData = JSON.parse(localStorage.getItem(INCOME_KEY)) || [
	{ source: 'Salary', amount: 2000 },
	{ source: 'Freelance', amount: 500 },
	{ source: 'Investments', amount: 200 }
];
let savingsData = JSON.parse(localStorage.getItem(SAVINGS_KEY)) || [
	{ goal: 'Emergency Fund', saved: 1200, target: 2000 },
	{ goal: 'Vacation', saved: 400, target: 1000 },
	{ goal: 'New Laptop', saved: 300, target: 1200 }
];
// Removed currencySymbol

function saveAllData() {
	localStorage.setItem(EXPENSES_KEY, JSON.stringify(expensesData));
	localStorage.setItem(INCOME_KEY, JSON.stringify(incomeData));
	localStorage.setItem(SAVINGS_KEY, JSON.stringify(savingsData));
}

// --- Currency logic fully removed ---

async function updateCurrencySymbol(symbol) {
// Removed orphaned code from previous currency logic

	// Y axis label removed

	// Animated bars
	svg.selectAll('.bar')
		.data(data, d => d[xKey])
		.join(
			enter => enter.append('rect')
				.attr('class', 'bar')
				.attr('x', d => x(d[xKey]))
				.attr('y', y(0))
				.attr('width', x.bandwidth())
				.attr('height', 0)
				.attr('fill', '#4F8A8B')
				.call(enter => enter.transition().duration(700)
					.attr('y', d => y(d[yKey]))
					.attr('height', d => y(0) - y(d[yKey]))
				),
			update => update
				.call(update => update.transition().duration(700)
					.attr('y', d => y(d[yKey]))
					.attr('height', d => y(0) - y(d[yKey]))
				),
			exit => exit
				.call(exit => exit.transition().duration(500)
					.attr('y', y(0))
					.attr('height', 0)
					.remove())
		);

	// Add value labels
		svg.selectAll('.bar-label')
			.data(data, d => d[xKey])
			.join('text')
			.attr('class', 'bar-label')
			.attr('x', d => x(d[xKey]) + x.bandwidth() / 2)
			.attr('y', d => y(d[yKey]) - 8)
			.attr('text-anchor', 'middle')
			.attr('font-size', '13px')
			.attr('fill', '#357376')
			.text(d => `${d[yKey]}`);

	svg.append('text')
		.attr('x', width / 2)
		.attr('y', margin.top - 10)
		.attr('text-anchor', 'middle')
		.attr('font-size', '16px')
		.attr('fill', '#333')
		.text(label);
}


// Animated Savings Chart
function renderSavingsChart(data, selector) {
	const width = 480;
	const height = 320;
	const margin = { top: 40, right: 30, bottom: 60, left: 70 };

		d3.select(selector).selectAll('*').remove();
		const svg = d3.select(selector)
			.append('svg')
			.attr('width', width)
			.attr('height', height)
			.style('opacity', 0)
			.transition()
			.duration(500)
			.style('opacity', 1)
			.selection();

	const x = d3.scaleBand()
		.domain(data.map(d => d.goal))
		.range([margin.left, width - margin.right])
		.padding(0.2);

	const y = d3.scaleLinear()
		.domain([0, d3.max(data, d => d.target) * 1.1 || 1])
		.range([height - margin.bottom, margin.top]);

	svg.append('g')
		.attr('transform', `translate(0,${height - margin.bottom})`)
		.call(d3.axisBottom(x));

	svg.append('g')
		.attr('transform', `translate(${margin.left},0)`)
		.call(d3.axisLeft(y));

	// Y axis label removed

	// Target bars
	svg.selectAll('.bar-target')
		.data(data, d => d.goal)
		.join(
			enter => enter.append('rect')
				.attr('class', 'bar-target')
				.attr('x', d => x(d.goal))
				.attr('y', d => y(0))
				.attr('width', x.bandwidth())
				.attr('height', 0)
				.call(enter => enter.transition().duration(700)
					.attr('y', d => y(d.target))
					.attr('height', d => y(0) - y(d.target))
				),
			update => update
				.call(update => update.transition().duration(700)
					.attr('y', d => y(d.target))
					.attr('height', d => y(0) - y(d.target))
				),
			exit => exit
				.call(exit => exit.transition().duration(500)
					.attr('y', y(0))
					.attr('height', 0)
					.remove())
		);

	// Saved bars
	svg.selectAll('.bar-saved')
		.data(data, d => d.goal)
		.join(
			enter => enter.append('rect')
				.attr('class', 'bar-saved')
				.attr('x', d => x(d.goal))
				.attr('y', d => y(0))
				.attr('width', x.bandwidth())
				.attr('height', 0)
				.call(enter => enter.transition().duration(700)
					.attr('y', d => y(d.saved))
					.attr('height', d => y(0) - y(d.saved))
				),
			update => update
				.call(update => update.transition().duration(700)
					.attr('y', d => y(d.saved))
					.attr('height', d => y(0) - y(d.saved))
				),
			exit => exit
				.call(exit => exit.transition().duration(500)
					.attr('y', y(0))
					.attr('height', 0)
					.remove())
		);

	// Add value labels for saved
		svg.selectAll('.bar-saved-label')
			.data(data, d => d.goal)
			.join('text')
			.attr('class', 'bar-saved-label')
			.attr('x', d => x(d.goal) + x.bandwidth() / 2)
			.attr('y', d => y(d.saved) - 8)
			.attr('text-anchor', 'middle')
			.attr('font-size', '13px')
			.attr('fill', '#357376')
			.text(d => `${d.saved}`);

	svg.append('text')
		.attr('x', width / 2)
		.attr('y', margin.top - 10)
		.attr('text-anchor', 'middle')
		.attr('font-size', '16px')
		.attr('fill', '#333')
		.text('Savings Goals Progress');
}


// Animated Bar Chart for Expenses and Income
function renderBarChart(data, selector, xKey, yKey, label) {
	const width = 480;
	const height = 320;
	const margin = { top: 40, right: 30, bottom: 60, left: 70 };

	d3.select(selector).selectAll('*').remove();
	const svg = d3.select(selector)
		.append('svg')
		.attr('width', width)
		.attr('height', height)
		.style('opacity', 0)
		.transition()
		.duration(500)
		.style('opacity', 1)
		.selection();

	const x = d3.scaleBand()
		.domain(data.map(d => d[xKey]))
		.range([margin.left, width - margin.right])
		.padding(0.2);

	const y = d3.scaleLinear()
		.domain([0, d3.max(data, d => d[yKey]) * 1.1 || 1])
		.range([height - margin.bottom, margin.top]);

	svg.append('g')
		.attr('transform', `translate(0,${height - margin.bottom})`)
		.call(d3.axisBottom(x));

	svg.append('g')
		.attr('transform', `translate(${margin.left},0)`)
		.call(d3.axisLeft(y));

	// Animated bars
	svg.selectAll('.bar')
		.data(data, d => d[xKey])
		.join(
			enter => enter.append('rect')
				.attr('class', 'bar')
				.attr('x', d => x(d[xKey]))
				.attr('y', y(0))
				.attr('width', x.bandwidth())
				.attr('height', 0)
				.attr('fill', '#4F8A8B')
				.call(enter => enter.transition().duration(700)
					.attr('y', d => y(d[yKey]))
					.attr('height', d => y(0) - y(d[yKey]))
				),
			update => update
				.call(update => update.transition().duration(700)
					.attr('y', d => y(d[yKey]))
					.attr('height', d => y(0) - y(d[yKey]))
				),
			exit => exit
				.call(exit => exit.transition().duration(500)
					.attr('y', y(0))
					.attr('height', 0)
					.remove())
		);

	// Add value labels
	svg.selectAll('.bar-label')
		.data(data, d => d[xKey])
		.join('text')
		.attr('class', 'bar-label')
		.attr('x', d => x(d[xKey]) + x.bandwidth() / 2)
		.attr('y', d => y(d[yKey]) - 8)
		.attr('text-anchor', 'middle')
		.attr('font-size', '13px')
		.attr('fill', '#357376')
		.text(d => `${d[yKey]}`);

	svg.append('text')
		.attr('x', width / 2)
		.attr('y', margin.top - 10)
		.attr('text-anchor', 'middle')
		.attr('font-size', '16px')
		.attr('fill', '#333')
		.text(label);
}


// Patch form handlers to always store in base currency
function setupFormHandlers() {
	// Add to Savings Goal
	document.getElementById('add-to-savings-form').addEventListener('submit', function(e) {
		e.preventDefault();
		const idx = parseInt(document.getElementById('add-to-savings-select').value);
		const addAmount = parseFloat(document.getElementById('add-to-savings-amount').value);
		if (!isNaN(idx) && !isNaN(addAmount) && addAmount > 0 && savingsData[idx]) {
			pushHistory();
			savingsData[idx].saved += addAmount;
			saveAllData();
			renderAll();
			this.reset();
		}
	});
	// Update add-to-savings select whenever a new goal is added
	document.getElementById('savings-form').addEventListener('submit', function(e) {
		e.preventDefault();
		const goal = document.getElementById('savings-goal').value.trim();
		const saved = parseFloat(document.getElementById('savings-saved').value);
		const target = parseFloat(document.getElementById('savings-target').value);
		if (goal && !isNaN(saved) && !isNaN(target) && saved >= 0 && target > 0) {
			pushHistory();
			savingsData.push({ goal, saved, target });
			saveAllData();
			renderAll();
			this.reset();
		}
	});
	// Expenses
	document.getElementById('expense-form').addEventListener('submit', function(e) {
		e.preventDefault();
		const category = document.getElementById('expense-category').value.trim();
		const amount = parseFloat(document.getElementById('expense-amount').value);
		if (category && !isNaN(amount) && amount > 0) {
			pushHistory();
			expensesData.push({ category, amount });
			saveAllData();
			renderAll();
			this.reset();
		}
	});
	// Income
	document.getElementById('income-form').addEventListener('submit', function(e) {
		e.preventDefault();
		const source = document.getElementById('income-source').value.trim();
		const amount = parseFloat(document.getElementById('income-amount').value);
		if (source && !isNaN(amount) && amount > 0) {
			pushHistory();
			incomeData.push({ source, amount });
			saveAllData();
			renderAll();
			this.reset();
		}
	});
	// Save as PDF
	document.getElementById('save-pdf-btn').onclick = () => {
		const dashboard = document.querySelector('.dashboard-container');
		const originalTitle = document.title;
		document.title = 'Personal Finance Dashboard';
		// Hide controls except dashboard for print
		const controls = document.querySelector('.dashboard-controls');
		controls.style.display = 'none';
		window.print();
		controls.style.display = '';
		document.title = originalTitle;
	};
	// Controls
	document.getElementById('undo-btn').onclick = () => undo();
	document.getElementById('redo-btn').onclick = () => redo();
	document.getElementById('clear-btn').onclick = () => clearAll();
	document.getElementById('save-plan-btn').onclick = () => savePlan();
	document.getElementById('load-plan-btn').onclick = () => loadPlan();
	updatePlansList();
}

// Render charts on page load
document.addEventListener('DOMContentLoaded', () => {
		renderAll();
		setupFormHandlers();
});
