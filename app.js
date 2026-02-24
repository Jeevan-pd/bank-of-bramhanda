// Bank of Bramhanda - Banking Application
// Complete frontend banking system with all features

// ==================== STATE MANAGEMENT ====================
const state = {
    currentUser: JSON.parse(localStorage.getItem('bob_user')) || null,
    accounts: JSON.parse(localStorage.getItem('bob_accounts')) || [],
    transactions: JSON.parse(localStorage.getItem('bob_transactions')) || [],
    loans: JSON.parse(localStorage.getItem('bob_loans')) || [],
    currentLoanType: null
};

// Initialize sample data if empty
function initializeSampleData() {
    if (state.accounts.length === 0) {
        // Create a sample account
        const sampleAccount = {
            id: 'BR' + Date.now(),
            accountNumber: 'BR' + Math.random().toString(36).substr(2, 10).toUpperCase(),
            firstName: 'Demo',
            lastName: 'User',
            email: 'demo@bankofbramhanda.com',
            phone: '9876543210',
            address: '123 Banking Street, Financial District',
            accountType: 'savings',
            password: 'demo123',
            balance: 50000,
            savings: 50000,
            createdAt: new Date().toISOString()
        };
        state.accounts.push(sampleAccount);
        
        // Add sample transactions
        const sampleTransactions = [
            {
                id: 'TXN' + Date.now(),
                accountId: sampleAccount.id,
                type: 'deposit',
                amount: 50000,
                description: 'Initial deposit',
                date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                balance: 50000
            },
            {
                id: 'TXN' + (Date.now() + 1),
                accountId: sampleAccount.id,
                type: 'withdraw',
                amount: 5000,
                description: 'ATM Withdrawal',
                date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                balance: 45000
            },
            {
                id: 'TXN' + (Date.now() + 2),
                accountId: sampleAccount.id,
                type: 'deposit',
                amount: 10000,
                description: 'Salary Credit',
                date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                balance: 55000
            },
            {
                id: 'TXN' + (Date.now() + 3),
                accountId: sampleAccount.id,
                type: 'withdraw',
                amount: 5000,
                description: 'Shopping',
                date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                balance: 50000
            }
        ];
        state.transactions = sampleTransactions;
        saveData();
    }
}

function saveData() {
    localStorage.setItem('bob_accounts', JSON.stringify(state.accounts));
    localStorage.setItem('bob_transactions', JSON.stringify(state.transactions));
    localStorage.setItem('bob_loans', JSON.stringify(state.loans));
    if (state.currentUser) {
        localStorage.setItem('bob_user', JSON.stringify(state.currentUser));
    }
}

// ==================== NAVIGATION ====================
function showPage(pageName) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageName + '-page').classList.add('active');
    
    if (pageName === 'dashboard') {
        loadDashboard();
    }
}

function showDashboardSection(sectionName) {
    document.querySelectorAll('.dashboard-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById('section-' + sectionName).classList.add('active');
    
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.closest('.menu-item').classList.add('active');
    
    if (sectionName === 'deposit') {
        loadDepositForm();
    } else if (sectionName === 'withdraw') {
        loadWithdrawForm();
    } else if (sectionName === 'balance') {
        loadBalance();
    } else if (sectionName === 'history') {
        loadTransactionHistory();
    }
}

// ==================== TOAST NOTIFICATIONS ====================
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 
                 type === 'error' ? 'exclamation-circle' : 
                 type === 'warning' ? 'exclamation-triangle' : 'info-circle';
    
    toast.innerHTML = `<i class="fas fa-${icon}"></i> ${message}`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==================== AUTHENTICATION ====================
document.getElementById('login-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const loginId = document.getElementById('login-id').value;
    const password = document.getElementById('login-password').value;
    
    const user = state.accounts.find(acc => 
        (acc.email === loginId || acc.accountNumber === loginId) && acc.password === password
    );
    
    if (user) {
        state.currentUser = user;
        localStorage.setItem('bob_user', JSON.stringify(user));
        showToast('Login successful! Welcome back.');
        showPage('dashboard');
    } else {
        showToast('Invalid credentials. Please try again.', 'error');
    }
});

document.getElementById('register-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('reg-firstname').value;
    const lastName = document.getElementById('reg-lastname').value;
    const email = document.getElementById('reg-email').value;
    const phone = document.getElementById('reg-phone').value;
    const accountType = document.getElementById('reg-account-type').value;
    const address = document.getElementById('reg-address').value;
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;
    
    if (password !== confirm) {
        showToast('Passwords do not match!', 'error');
        return;
    }
    
    if (state.accounts.find(acc => acc.email === email)) {
        showToast('Email already registered!', 'error');
        return;
    }
    
    const newAccount = {
        id: 'BR' + Date.now(),
        accountNumber: 'BR' + Math.random().toString(36).substr(2, 10).toUpperCase(),
        firstName,
        lastName,
        email,
        phone,
        accountType,
        address,
        password,
        balance: 0,
        savings: 0,
        createdAt: new Date().toISOString()
    };
    
    state.accounts.push(newAccount);
    state.currentUser = newAccount;
    saveData();
    
    showToast('Account created successfully! Welcome to Bank of Bramhanda.');
    showPage('dashboard');
});

function logout() {
    state.currentUser = null;
    localStorage.removeItem('bob_user');
    showToast('Logged out successfully');
    showPage('landing');
}

// ==================== DASHBOARD ====================
function loadDashboard() {
    if (!state.currentUser) return;
    
    document.getElementById('user-name').textContent = `Welcome, ${state.currentUser.firstName}`;
    document.getElementById('user-first-name').textContent = state.currentUser.firstName;
    document.getElementById('overview-balance').textContent = formatCurrency(state.currentUser.balance);
    document.getElementById('overview-savings').textContent = formatCurrency(state.currentUser.savings);
    
    // Count active loans
    const activeLoans = state.loans.filter(l => l.accountId === state.currentUser.id && l.status === 'pending').length;
    document.getElementById('overview-loans').textContent = activeLoans;
    
    // Update chart total
    document.getElementById('chart-total').textContent = formatCurrency(state.currentUser.balance);
    
    loadRecentTransactions();
}

function loadRecentTransactions() {
    const container = document.getElementById('recent-transactions-list');
    const userTransactions = state.transactions
        .filter(t => t.accountId === state.currentUser.id)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    if (userTransactions.length === 0) {
        container.innerHTML = '<p class="no-data" style="text-align: center; padding: 40px; color: #999;">No transactions yet</p>';
        return;
    }
    
    container.innerHTML = userTransactions.map(t => `
        <div class="transaction-row">
            <div class="transaction-left">
                <div class="transaction-icon-small ${t.type}">
                    <i class="fas fa-${t.type === 'deposit' ? 'arrow-down' : t.type === 'withdraw' ? 'arrow-up' : 'hand-holding-usd'}"></i>
                </div>
                <div class="transaction-info-small">
                    <span class="transaction-title">${capitalizeFirst(t.type)}</span>
                    <span class="transaction-date">${formatDate(t.date)}</span>
                </div>
            </div>
            <span class="transaction-amount-small ${t.type === 'deposit' ? 'credit' : 'debit'}">
                ${t.type === 'deposit' ? '+' : '-'}${formatCurrency(t.amount)}
            </span>
        </div>
    `).join('');
}

// ==================== DEPOSIT ====================
function loadDepositForm() {
    document.getElementById('deposit-account').value = state.currentUser.accountNumber;
    document.getElementById('deposit-name').value = `${state.currentUser.firstName} ${state.currentUser.lastName}`;
}

function processDeposit() {
    const amount = parseFloat(document.getElementById('deposit-amount').value);
    const method = document.getElementById('deposit-method').value;
    const remarks = document.getElementById('deposit-remarks').value;
    
    if (!amount || amount < 100) {
        showToast('Minimum deposit amount is ₹100', 'error');
        return;
    }
    
    // Update balance
    state.currentUser.balance += amount;
    state.currentUser.savings += amount;
    
    // Create transaction
    const transaction = {
        id: 'TXN' + Date.now(),
        accountId: state.currentUser.id,
        type: 'deposit',
        amount: amount,
        description: remarks || `Deposit via ${method}`,
        method: method,
        date: new Date().toISOString(),
        balance: state.currentUser.balance
    };
    
    state.transactions.push(transaction);
    
    // Update account in accounts array
    const accountIndex = state.accounts.findIndex(a => a.id === state.currentUser.id);
    state.accounts[accountIndex] = state.currentUser;
    
    saveData();
    
    showToast(`Successfully deposited ${formatCurrency(amount)}`);
    
    // Reset form
    document.getElementById('deposit-amount').value = '';
    document.getElementById('deposit-remarks').value = '';
    
    // Refresh dashboard data
    loadDashboard();
}

// ==================== WITHDRAW ====================
function loadWithdrawForm() {
    document.getElementById('withdraw-account').value = state.currentUser.accountNumber;
    document.getElementById('withdraw-balance').value = formatCurrency(state.currentUser.balance);
}

function processWithdrawal() {
    const amount = parseFloat(document.getElementById('withdraw-amount').value);
    const method = document.getElementById('withdraw-method').value;
    const remarks = document.getElementById('withdraw-remarks').value;
    
    if (!amount || amount < 100) {
        showToast('Minimum withdrawal amount is ₹100', 'error');
        return;
    }
    
    if (amount > state.currentUser.balance) {
        showToast('Insufficient balance!', 'error');
        return;
    }
    
    // Update balance
    state.currentUser.balance -= amount;
    state.currentUser.savings -= amount;
    
    // Create transaction
    const transaction = {
        id: 'TXN' + Date.now(),
        accountId: state.currentUser.id,
        type: 'withdraw',
        amount: amount,
        description: remarks || `Withdrawal via ${method}`,
        method: method,
        date: new Date().toISOString(),
        balance: state.currentUser.balance
    };
    
    state.transactions.push(transaction);
    
    // Update account
    const accountIndex = state.accounts.findIndex(a => a.id === state.currentUser.id);
    state.accounts[accountIndex] = state.currentUser;
    
    saveData();
    
    showToast(`Successfully withdrawn ${formatCurrency(amount)}`);
    
    // Reset form
    document.getElementById('withdraw-amount').value = '';
    document.getElementById('withdraw-remarks').value = '';
    document.getElementById('withdraw-balance').value = formatCurrency(state.currentUser.balance);
    
    loadDashboard();
}

// ==================== BALANCE ====================
function loadBalance() {
    document.getElementById('balance-name').textContent = `${state.currentUser.firstName} ${state.currentUser.lastName}`;
    document.getElementById('balance-account').textContent = state.currentUser.accountNumber;
    document.getElementById('balance-type').textContent = capitalizeFirst(state.currentUser.accountType) + ' Account';
    document.getElementById('balance-amount').textContent = formatCurrency(state.currentUser.balance);
    document.getElementById('balance-updated').textContent = new Date().toLocaleString();
}

function refreshBalance() {
    loadBalance();
    showToast('Balance refreshed');
}

// ==================== LOAN APPLICATION ====================
const loanRates = {
    personal: { rate: 10.5, maxAmount: 1000000 },
    home: { rate: 8.5, maxAmount: 5000000 },
    vehicle: { rate: 9.5, maxAmount: 2000000 },
    business: { rate: 11, maxAmount: 10000000 }
};

function selectLoanType(type) {
    state.currentLoanType = type;
    
    document.querySelectorAll('.loan-type-card').forEach(card => {
        card.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
    
    document.getElementById('loan-application-form').style.display = 'block';
    document.getElementById('loan-form-title').textContent = capitalizeFirst(type) + ' Loan Application';
    document.getElementById('summary-rate').textContent = loanRates[type].rate + '%';
    
    // Scroll to form
    document.getElementById('loan-application-form').scrollIntoView({ behavior: 'smooth' });
}

// Calculate EMI when amount or tenure changes
document.getElementById('loan-amount')?.addEventListener('input', calculateLoanSummary);
document.getElementById('loan-tenure')?.addEventListener('change', calculateLoanSummary);

function calculateLoanSummary() {
    if (!state.currentLoanType) return;
    
    const amount = parseFloat(document.getElementById('loan-amount').value) || 0;
    const tenure = parseInt(document.getElementById('loan-tenure').value) || 12;
    const rate = loanRates[state.currentLoanType].rate;
    
    const monthlyRate = rate / 12 / 100;
    const emi = amount * monthlyRate * Math.pow(1 + monthlyRate, tenure) / (Math.pow(1 + monthlyRate, tenure) - 1);
    const totalPayable = emi * tenure;
    
    document.getElementById('summary-amount').textContent = formatCurrency(amount);
    document.getElementById('summary-emi').textContent = formatCurrency(emi) + '/month';
    document.getElementById('summary-total').textContent = formatCurrency(totalPayable);
}

function submitLoanApplication() {
    const amount = parseFloat(document.getElementById('loan-amount').value);
    const tenure = parseInt(document.getElementById('loan-tenure').value);
    const purpose = document.getElementById('loan-purpose').value;
    const income = parseFloat(document.getElementById('loan-income').value);
    
    if (!amount || !tenure || !purpose || !income) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    if (amount > loanRates[state.currentLoanType].maxAmount) {
        showToast(`Maximum loan amount is ${formatCurrency(loanRates[state.currentLoanType].maxAmount)}`, 'error');
        return;
    }
    
    const loanApplication = {
        id: 'LOAN' + Date.now(),
        accountId: state.currentUser.id,
        type: state.currentLoanType,
        amount: amount,
        tenure: tenure,
        purpose: purpose,
        monthlyIncome: income,
        interestRate: loanRates[state.currentLoanType].rate,
        status: 'pending',
        appliedAt: new Date().toISOString()
    };
    
    state.loans.push(loanApplication);
    saveData();
    
    showToast('Loan application submitted successfully! We will review and get back to you.', 'success');
    
    // Reset form
    document.getElementById('loan-amount').value = '';
    document.getElementById('loan-purpose').value = '';
    document.getElementById('loan-income').value = '';
    document.getElementById('loan-application-form').style.display = 'none';
    document.querySelectorAll('.loan-type-card').forEach(card => {
        card.classList.remove('selected');
    });
    state.currentLoanType = null;
}

// ==================== TRANSACTION HISTORY ====================
function loadTransactionHistory() {
    const list = document.getElementById('history-list');
    const userTransactions = state.transactions
        .filter(t => t.accountId === state.currentUser.id)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (userTransactions.length === 0) {
        list.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px;">No transactions found</td></tr>';
        return;
    }
    
    list.innerHTML = userTransactions.map(t => `
        <tr>
            <td>${formatDate(t.date)}</td>
            <td>${t.id}</td>
            <td>${capitalizeFirst(t.type)}</td>
            <td>${t.description}</td>
            <td class="${t.type === 'deposit' ? 'credit' : 'debit'}">
                ${t.type === 'deposit' ? '+' : '-'}${formatCurrency(t.amount)}
            </td>
            <td>${formatCurrency(t.balance)}</td>
        </tr>
    `).join('');
}

function filterTransactions() {
    const fromDate = document.getElementById('history-from').value;
    const toDate = document.getElementById('history-to').value;
    const type = document.getElementById('history-type').value;
    
    let filtered = state.transactions.filter(t => t.accountId === state.currentUser.id);
    
    if (fromDate) {
        filtered = filtered.filter(t => new Date(t.date) >= new Date(fromDate));
    }
    if (toDate) {
        filtered = filtered.filter(t => new Date(t.date) <= new Date(toDate));
    }
    if (type !== 'all') {
        filtered = filtered.filter(t => t.type === type);
    }
    
    const list = document.getElementById('history-list');
    
    if (filtered.length === 0) {
        list.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px;">No transactions found</td></tr>';
        return;
    }
    
    list.innerHTML = filtered.sort((a, b) => new Date(b.date) - new Date(a.date)).map(t => `
        <tr>
            <td>${formatDate(t.date)}</td>
            <td>${t.id}</td>
            <td>${capitalizeFirst(t.type)}</td>
            <td>${t.description}</td>
            <td class="${t.type === 'deposit' ? 'credit' : 'debit'}">
                ${t.type === 'deposit' ? '+' : '-'}${formatCurrency(t.amount)}
            </td>
            <td>${formatCurrency(t.balance)}</td>
        </tr>
    `).join('');
}

// ==================== UTILITY FUNCTIONS ====================
function formatCurrency(amount) {
    return '₹' + amount.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

function maskAccountNumber(accountNumber) {
    return accountNumber.substring(0, 4) + '****' + accountNumber.substring(accountNumber.length - 4);
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeSampleData();
    
    // Check if user is logged in
    if (state.currentUser) {
        showPage('dashboard');
    } else {
        showPage('landing');
    }
});
