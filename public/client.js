const API_URL = '';

// State
let token = localStorage.getItem('auth_token');
let user = JSON.parse(localStorage.getItem('user') || 'null');
let currentItems = new Map(); // Store items for easy access

// DOM Elements
const authSection = document.getElementById('authSection');
const dashboardSection = document.getElementById('dashboardSection');
const logoutBtn = document.getElementById('logoutBtn');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const authMessage = document.getElementById('authMessage');
const itemsList = document.getElementById('itemsList');
const itemModal = document.getElementById('itemModal');
const itemForm = document.getElementById('itemForm');
const modalTitle = document.getElementById('modalTitle');
const closeModal = document.querySelector('.close-modal');

// Init
function init() {
    if (token) {
        showDashboard();
    } else {
        showAuth();
    }
    setupEventListeners();
}

function setupEventListeners() {
    // Auth Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            const targetId = e.target.dataset.target;
            loginForm.classList.toggle('hidden', targetId !== 'loginForm');
            signupForm.classList.toggle('hidden', targetId !== 'signupForm');
            authMessage.textContent = '';
            authMessage.className = 'message';
        });
    });

    // Login
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        await handleAuth('/auth/login', { email, password });
    });

    // Signup
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        await handleAuth('/auth/signup', { email, password });
    });

    // Logout
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        token = null;
        user = null;
        showAuth();
    });

    // Create Item Button
    document.getElementById('createItemBtn').addEventListener('click', () => {
        openModal();
    });

    // View Toggles
    document.getElementById('gridViewBtn').addEventListener('click', () => {
        itemsList.className = 'items-grid';
        document.getElementById('gridViewBtn').classList.add('active');
        document.getElementById('listViewBtn').classList.remove('active');
    });

    document.getElementById('listViewBtn').addEventListener('click', () => {
        itemsList.className = 'items-list';
        document.getElementById('listViewBtn').classList.add('active');
        document.getElementById('gridViewBtn').classList.remove('active');
    });

    // Modal Close
    closeModal.addEventListener('click', () => {
        closeModalFunc();
    });

    window.addEventListener('click', (e) => {
        if (e.target === itemModal) closeModalFunc();
    });

    // Items List Delegation (Fix for Edit button)
    itemsList.addEventListener('click', (e) => {
        const target = e.target;
        
        // Handle Edit
        const editBtn = target.closest('.edit-btn');
        if (editBtn) {
            const id = editBtn.dataset.id;
            const item = currentItems.get(id);
            if (item) {
                openModal(item.id, item.title, item.content);
            }
            return;
        }
        
        // Handle Delete
        const deleteBtn = target.closest('.delete-btn');
        if (deleteBtn) {
            const id = deleteBtn.dataset.id;
            const card = deleteBtn.closest('.item-card');
            deleteItem(id, card);
            return;
        }
    });

    // Create/Edit Item Submit
    itemForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('itemId').value;
        const title = document.getElementById('itemTitle').value;
        const content = document.getElementById('itemContent').value;
        
        if (id) {
            await updateItem(id, { title, content });
        } else {
            await createItem({ title, content });
        }
    });
}

// Auth Functions
async function handleAuth(endpoint, data) {
    try {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await res.json();
        
        if (!res.ok) throw new Error(result.error?.message || 'Authentication failed');
        
        token = result.token;
        user = result.user;
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        showDashboard();
    } catch (err) {
        showMessage(err.message, 'error');
    }
}

function showAuth() {
    authSection.classList.remove('hidden');
    dashboardSection.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    itemsList.innerHTML = '';
}

function showDashboard() {
    authSection.classList.add('hidden');
    dashboardSection.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    fetchItems();
}

function showMessage(msg, type) {
    authMessage.textContent = msg;
    authMessage.className = `message ${type}`;
}

// Items Functions
async function fetchItems() {
    try {
        const res = await fetch(`${API_URL}/items`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.status === 401) return logoutBtn.click();
        
        const data = await res.json();
        renderItems(data.items);
    } catch (err) {
        console.error('Failed to fetch items', err);
    }
}

function renderItems(items) {
    currentItems.clear();
    itemsList.innerHTML = items.map((item, index) => {
        currentItems.set(item.id, item);
        // Stagger animation via inline style if needed, but CSS nth-child handles first 5
        const delay = index * 0.05;
        return `
        <div class="item-card" style="animation-delay: ${delay}s">
            <h3>${escapeHtml(item.title)}</h3>
            <div class="content">${escapeHtml(item.content)}</div>
            <div class="item-actions">
                <button class="icon-action-btn edit-btn" data-id="${item.id}" title="Edit"><i class="fas fa-pen"></i></button>
                <button class="icon-action-btn delete-btn" data-id="${item.id}" title="Delete"><i class="fas fa-trash-alt"></i></button>
            </div>
        </div>
        `;
    }).join('');
}

async function createItem(data) {
    try {
        const res = await fetch(`${API_URL}/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        
        if (!res.ok) throw new Error('Failed to create item');
        
        closeModalFunc();
        fetchItems();
    } catch (err) {
        alert(err.message);
    }
}

async function updateItem(id, data) {
    try {
        const res = await fetch(`${API_URL}/items/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        
        if (!res.ok) throw new Error('Failed to update item');
        
        closeModalFunc();
        fetchItems();
    } catch (err) {
        alert(err.message);
    }
}

async function deleteItem(id, cardElement) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    // Animation
    if (cardElement) {
        cardElement.classList.add('deleting');
    }

    // Wait for animation
    await new Promise(resolve => setTimeout(resolve, 400));
    
    try {
        const res = await fetch(`${API_URL}/items/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!res.ok) throw new Error('Failed to delete item');
        
        fetchItems();
    } catch (err) {
        alert(err.message);
        if (cardElement) cardElement.classList.remove('deleting');
    }
};

// Modal Functions
function openModal(id = '', title = '', content = '') {
    const isEdit = !!id;
    modalTitle.textContent = isEdit ? 'Edit Item' : 'Create Item';
    document.getElementById('itemId').value = id;
    document.getElementById('itemTitle').value = title;
    document.getElementById('itemContent').value = content;
    
    itemModal.classList.remove('hidden');
    // Force reflow
    void itemModal.offsetWidth;
    itemModal.classList.add('visible');
}

function closeModalFunc() {
    itemModal.classList.remove('visible');
    setTimeout(() => {
        itemModal.classList.add('hidden');
        document.getElementById('itemForm').reset();
    }, 300); // Match transition duration
}

function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Start
init();