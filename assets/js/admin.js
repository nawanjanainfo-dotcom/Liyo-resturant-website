// Tab Navigation
function switchTab(tabId) {
    // Hide all tabs
    document.querySelectorAll('.tab-pane').forEach(tab => {
        tab.classList.add('hidden');
    });

    // Deactivate all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active', 'text-gold', 'bg-gold/5', 'border-gold');
        btn.classList.add('text-gray-400', 'border-transparent');
    });

    // Show selected tab
    document.getElementById(`tab-${tabId}`).classList.remove('hidden');

    // Activate clicked nav button (we use event target or generic matching)
    const activeBtn = document.querySelector(`.nav-btn[href="#${tabId}"]`);
    if (activeBtn) {
        activeBtn.classList.remove('text-gray-400', 'border-transparent');
        activeBtn.classList.add('active', 'text-gold', 'bg-gold/5', 'border-gold');
    }

    // Refresh specific tab data
    if (tabId === 'dashboard') renderDashboard();
    if (tabId === 'orders') renderOrders();
    if (tabId === 'inventory') renderInventory();
    if (tabId === 'events') renderEvents();
}

function logout() {
    sessionStorage.removeItem('liyo_admin_auth');
    window.location.href = 'admin-login.html';
}

// Format numbers
const formatCurrency = (num) => `Rs. ${Number(num).toFixed(2)}`;
const formatDate = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

// ---------------- DASHBOARD ----------------

function renderDashboard() {
    const orders = getOrders();

    // Calculate stats
    const today = new Date().toISOString().split('T')[0];

    let totalSales = 0;
    let pendingCount = 0;

    orders.forEach(o => {
        if (o.date.startsWith(today) && o.status !== 'Pending') {
            totalSales += Number(o.total);
        }
        if (o.status === 'Pending') pendingCount++;
    });

    document.getElementById('stat-sales').textContent = formatCurrency(totalSales);
    document.getElementById('stat-orders').textContent = orders.length;
    document.getElementById('stat-pending').textContent = pendingCount;

    // Recent Activity (last 5)
    const recentOrders = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    const tbody = document.querySelector('#recent-activity-table tbody');
    tbody.innerHTML = '';

    recentOrders.forEach(o => {
        const statusColors = {
            'Pending': 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
            'Preparing': 'text-blue-400 bg-blue-400/10 border-blue-400/20',
            'Delivered': 'text-green-400 bg-green-400/10 border-green-400/20'
        };

        tbody.innerHTML += `
            <tr class="hover:bg-white/5 transition-colors">
                <td class="px-6 py-4 font-mono text-xs text-gray-400">${o.id}</td>
                <td class="px-6 py-4 text-gray-200">${o.customerName}</td>
                <td class="px-6 py-4">
                    <span class="px-3 py-1 text-xs rounded-full border ${statusColors[o.status]}">${o.status}</span>
                </td>
                <td class="px-6 py-4 font-serif text-gold text-right">${formatCurrency(o.total)}</td>
            </tr>
        `;
    });
}

// ---------------- ORDERS ----------------

function renderOrders() {
    const orders = [...getOrders()].sort((a, b) => new Date(b.date) - new Date(a.date));
    const tbody = document.querySelector('#full-orders-table tbody');
    tbody.innerHTML = '';

    orders.forEach(o => {
        const getStatusOptions = (curr) => {
            const statuses = ['Pending', 'Preparing', 'Delivered'];
            return statuses.map(s => `<option value="${s}" ${s === curr ? 'selected' : ''} class="bg-dark text-white">${s}</option>`).join('');
        };

        tbody.innerHTML += `
            <tr class="hover:bg-white/5 transition-colors">
                <td class="px-6 py-4 font-mono text-xs text-gray-400">${o.id}</td>
                <td class="px-6 py-4 text-gray-200">${o.customerName}</td>
                <td class="px-6 py-4 text-gray-400 text-xs">${o.items.length} items</td>
                <td class="px-6 py-4 text-gray-400 text-xs">${formatDate(o.date)}</td>
                <td class="px-6 py-4 font-serif text-gold text-right">${formatCurrency(o.total)}</td>
                <td class="px-6 py-4 text-center">
                    <select onchange="updateOrderStatus('${o.id}', this.value)" class="bg-darker border border-gray-700 text-gray-300 text-xs rounded py-1 px-2 focus:outline-none focus:border-gold">
                        ${getStatusOptions(o.status)}
                    </select>
                </td>
            </tr>
        `;
    });
}

function updateOrderStatus(id, newStatus) {
    const orders = getOrders();
    const index = orders.findIndex(o => o.id === id);
    if (index > -1) {
        orders[index].status = newStatus;
        saveOrders(orders);
        renderDashboard(); // Update stats background
    }
}

// ---------------- INVENTORY ----------------

function renderInventory() {
    const menu = getMenu();
    const tbody = document.querySelector('#inventory-table tbody');
    tbody.innerHTML = '';

    menu.forEach(item => {
        const outOfStock = item.status === 'Out of Stock';

        tbody.innerHTML += `
            <tr class="hover:bg-white/5 transition-colors ${outOfStock ? 'opacity-60' : ''}">
                <td class="px-6 py-4">
                    <p class="font-serif text-gray-200 text-lg">${item.name}</p>
                    <p class="text-xs text-gray-500 uppercase tracking-widest">${item.category}</p>
                </td>
                <td class="px-6 py-4 font-serif text-gold text-right text-lg">
                    ${formatCurrency(item.price)}
                </td>
                <td class="px-6 py-4 text-center">
                    <button onclick="toggleItemStatus('${item.id}')" class="px-3 py-1 text-xs rounded-full border transition-colors ${outOfStock
                ? 'text-red-400 bg-red-400/10 border-red-400/20 hover:border-red-400'
                : 'text-green-400 bg-green-400/10 border-green-400/20 hover:border-green-400'
            }">
                        ${item.status}
                    </button>
                </td>
                <td class="px-6 py-3 text-right">
                    <button onclick="editItem('${item.id}')" class="w-8 h-8 rounded bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-colors mr-2">
                        <i class="fa-solid fa-pen text-xs"></i>
                    </button>
                    <button onclick="deleteItem('${item.id}')" class="w-8 h-8 rounded bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-colors">
                        <i class="fa-solid fa-trash py-0 text-xs"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

function toggleItemStatus(id) {
    const menu = getMenu();
    const item = menu.find(m => m.id === id);
    if (item) {
        item.status = item.status === 'Available' ? 'Out of Stock' : 'Available';
        saveMenu(menu);
        renderInventory();
    }
}

function deleteItem(id) {
    if (confirm('Are you sure you want to delete this menu item?')) {
        let menu = getMenu();
        menu = menu.filter(m => m.id !== id);
        saveMenu(menu);
        renderInventory();
    }
}

// Form Handling
function openMenuModal() {
    resetForm();
}

function resetForm() {
    document.getElementById('item-id').value = '';
    document.getElementById('item-name').value = '';
    document.getElementById('item-category').value = 'Appetizers';
    document.getElementById('item-price').value = '';
    document.getElementById('item-description').value = '';
    document.getElementById('item-status').value = 'Available';
    document.getElementById('item-image-file').value = '';
    document.getElementById('item-image-url').value = '';

    document.getElementById('modal-title').textContent = 'Add Menu Item';
    document.getElementById('submit-btn').textContent = 'Save Item';
}

function editItem(id) {
    const item = getMenu().find(m => m.id === id);
    if (!item) return;

    document.getElementById('item-id').value = item.id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-category').value = item.category;
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-description').value = item.description;
    document.getElementById('item-status').value = item.status;
    document.getElementById('item-image-url').value = item.image || '';
    document.getElementById('item-image-file').value = '';

    document.getElementById('modal-title').textContent = 'Edit Menu Item';
    document.getElementById('submit-btn').textContent = 'Update Item';
}

function saveMenuItem(e) {
    e.preventDefault();

    const id = document.getElementById('item-id').value || Date.now().toString();
    const name = document.getElementById('item-name').value;
    const category = document.getElementById('item-category').value;
    const price = Number(document.getElementById('item-price').value);
    const description = document.getElementById('item-description').value;
    const status = document.getElementById('item-status').value;

    const fileInput = document.getElementById('item-image-file');
    let imageUrl = '';

    const finishSavingItem = (imgUrl) => {
        const newItem = { id, name, category, price, description, status, image: imgUrl };
        let menu = getMenu();
        if (document.getElementById('item-id').value) {
            const idx = menu.findIndex(m => m.id === id);
            if (idx > -1) menu[idx] = newItem;
        } else {
            menu.push(newItem);
        }
        saveMenu(menu);
        resetForm();
        renderInventory();
    };

    if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function (evt) {
            imageUrl = evt.target.result;
            finishSavingItem(imageUrl);
        };
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        imageUrl = document.getElementById('item-image-url').value;
        const existingItem = getMenu().find(m => m.id === id);
        if (!imageUrl && existingItem && existingItem.image) {
            imageUrl = existingItem.image;
        }
        finishSavingItem(imageUrl);
    }
}

// Initial load
document.addEventListener('DOMContentLoaded', () => {
    // Only load if authenticated (handled by inline script in head)
    if (sessionStorage.getItem('liyo_admin_auth') === 'true') {
        renderDashboard();
    }
});

// ---------------- EVENTS ----------------

function renderEvents() {
    if (typeof getEventSettings !== 'function') return;
    const settings = getEventSettings();
    document.getElementById('event-toggle').checked = settings.isActive;

    if (settings.mediaType === 'video') {
        document.querySelector('input[name="mediaType"][value="video"]').checked = true;
    } else {
        document.querySelector('input[name="mediaType"][value="image"]').checked = true;
    }

    toggleMediaInput();

    if (settings.mediaType === 'image') {
        document.getElementById('event-image-url').value = settings.mediaUrl || '';
    } else {
        document.getElementById('event-video-url').value = settings.mediaUrl || '';
    }
}

function toggleMediaInput() {
    const mediaType = document.querySelector('input[name="mediaType"]:checked').value;
    if (mediaType === 'video') {
        document.getElementById('image-input-container').classList.add('hidden');
        document.getElementById('video-input-container').classList.remove('hidden');
    } else {
        document.getElementById('image-input-container').classList.remove('hidden');
        document.getElementById('video-input-container').classList.add('hidden');
    }
}

function saveEventData(e) {
    e.preventDefault();
    const isActive = document.getElementById('event-toggle').checked;
    const mediaType = document.querySelector('input[name="mediaType"]:checked').value;

    let mediaUrl = '';
    if (mediaType === 'video') {
        mediaUrl = document.getElementById('event-video-url').value;
        finishSavingEvent(isActive, mediaType, mediaUrl);
    } else {
        // Check file input first
        const fileInput = document.getElementById('event-image-file');
        if (fileInput.files && fileInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function (evt) {
                mediaUrl = evt.target.result;
                finishSavingEvent(isActive, mediaType, mediaUrl);
            };
            reader.readAsDataURL(fileInput.files[0]);
        } else {
            mediaUrl = document.getElementById('event-image-url').value;
            finishSavingEvent(isActive, mediaType, mediaUrl);
        }
    }
}

function finishSavingEvent(isActive, mediaType, mediaUrl) {
    if (typeof saveEventSettings === 'function') {
        saveEventSettings({ isActive, mediaType, mediaUrl });
        alert('Event configuration saved successfully!');
    }
}
