const defaultMenu = [
    { id: '1', name: 'Truffle Arancini', category: 'Appetizers', price: 1800, description: 'Crispy risotto balls with black truffle and mozzarella.', status: 'Available', image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?q=80&w=2000&auto=format&fit=crop' },
    { id: '2', name: 'Wagyu Beef Tartare', category: 'Appetizers', price: 2600, description: 'Hand-cut wagyu beef, quail egg, capers, toasted brioche.', status: 'Available' },
    { id: '3', name: 'Lobster Ravioli', category: 'Main Course', price: 4200, description: 'Handmade ravioli, Maine lobster, saffron cream sauce.', status: 'Available' },
    { id: '4', name: 'Filet Mignon', category: 'Main Course', price: 5500, description: '8oz center-cut filet, garlic herb butter, asparagus.', status: 'Available', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=2000&auto=format&fit=crop' },
    { id: '5', name: 'Gold Leaf Chocolate Dome', category: 'Desserts', price: 2200, description: 'Valrhona chocolate mousse, raspberry center, 24k gold leaf.', status: 'Available' },
    { id: '6', name: 'Artisan Cheese Board', category: 'Desserts', price: 2400, description: 'Chef\'s selection of cheeses, honey comb, candied nuts.', status: 'Available' },
    { id: '7', name: 'Signature Espresso Martini', category: 'Beverages', price: 1600, description: 'Vodka, fresh espresso, coffee liqueur, vanilla bean.', status: 'Available' },
    { id: '8', name: 'Vintage Pinot Noir', category: 'Beverages', price: 14000, description: 'Sonoma Coast, elegant red fruit, silky finish.', status: 'Out of Stock' }
];

const defaultOrders = [
    { id: 'ORD-1001', customerName: 'James Bond', items: ['1', '4', '7'], total: 8900, status: 'Delivered', date: new Date().toISOString() },
    { id: 'ORD-1002', customerName: 'Sarah Connor', items: ['3', '5'], total: 6400, status: 'Preparing', date: new Date().toISOString() },
    { id: 'ORD-1003', customerName: 'Bruce Wayne', items: ['2', '4', '8'], total: 22100, status: 'Pending', date: new Date().toISOString() }
];

const defaultEventSettings = {
    isActive: false,
    mediaType: 'image',
    mediaUrl: ''
};

// Initialize DB
function initDB() {
    if (!localStorage.getItem('liyo_menu')) {
        localStorage.setItem('liyo_menu', JSON.stringify(defaultMenu));
    }
    if (!localStorage.getItem('liyo_orders')) {
        localStorage.setItem('liyo_orders', JSON.stringify(defaultOrders));
    }
    if (!localStorage.getItem('liyo_events')) {
        localStorage.setItem('liyo_events', JSON.stringify(defaultEventSettings));
    }
}

// Menu Functions
function getMenu() {
    return JSON.parse(localStorage.getItem('liyo_menu')) || [];
}

function saveMenu(menu) {
    localStorage.setItem('liyo_menu', JSON.stringify(menu));
}

function getCategories() {
    return ['Appetizers', 'Main Course', 'Desserts', 'Beverages'];
}

// Order Functions
function getOrders() {
    return JSON.parse(localStorage.getItem('liyo_orders')) || [];
}

function saveOrders(orders) {
    localStorage.setItem('liyo_orders', JSON.stringify(orders));
}

// Event Functions
function getEventSettings() {
    return JSON.parse(localStorage.getItem('liyo_events')) || defaultEventSettings;
}

function saveEventSettings(settings) {
    localStorage.setItem('liyo_events', JSON.stringify(settings));
}

// Run init on load
initDB();
