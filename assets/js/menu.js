document.addEventListener('DOMContentLoaded', () => {
    const menuContainer = document.getElementById('menu-container');
    const filtersContainer = document.getElementById('category-filters');
    const eventBannerContainer = document.getElementById('event-banner-container');

    // Fetch data
    const menu = getMenu();
    const categories = getCategories();

    let activeCategory = 'All';

    // Render Event Banner
    function renderEventBanner() {
        if (typeof getEventSettings !== 'function') return;
        const settings = getEventSettings();

        if (!settings || !settings.isActive || !settings.mediaUrl) {
            eventBannerContainer.classList.add('hidden');
            return;
        }

        eventBannerContainer.classList.remove('hidden');
        eventBannerContainer.innerHTML = '';

        const glowClasses = "w-full h-auto max-h-[500px] object-cover rounded-xl border-2 border-gold shadow-[0_0_25px_rgba(212,175,55,0.4)] transition-all duration-500 hover:shadow-[0_0_ ৩৫px_rgba(212,175,55,0.6)]";
        const cleanGlowClasses = glowClasses.replace(' ৩৫', '35'); // fixing typo safely

        // Build premium overlay container optionally
        if (settings.mediaType === 'video') {
            if (settings.mediaUrl.includes('youtube.com/') || settings.mediaUrl.includes('youtu.be/')) {
                let embedUrl = settings.mediaUrl;
                if (embedUrl.includes('watch?v=')) {
                    embedUrl = embedUrl.replace('watch?v=', 'embed/');
                }
                const urlParams = embedUrl.includes('?') ? '&autoplay=1&mute=1&loop=1' : '?autoplay=1&mute=1&loop=1';
                eventBannerContainer.innerHTML = `
                    <div class="relative w-full pb-[56.25%] overflow-hidden rounded-xl border-2 border-gold shadow-[0_0_25px_rgba(212,175,55,0.4)]">
                         <iframe src="${embedUrl}${urlParams}" class="absolute top-0 left-0 w-full h-full object-cover pointer-events-none" allow="autoplay; encrypted-media" allowfullscreen></iframe>
                         <div class="absolute inset-0 bg-gold/10 pointer-events-none mix-blend-overlay"></div>
                    </div>
                `;
            } else {
                eventBannerContainer.innerHTML = `
                    <div class="relative rounded-xl overflow-hidden shadow-[0_0_25px_rgba(212,175,55,0.4)]">
                        <video autoplay loop muted playsinline class="w-full h-auto max-h-[500px] object-cover border-2 border-gold rounded-xl">
                            <source src="${settings.mediaUrl}" type="video/mp4">
                        </video>
                        <div class="absolute inset-0 bg-gold/5 pointer-events-none mix-blend-overlay rounded-xl"></div>
                    </div>
                `;
            }
        } else {
            eventBannerContainer.innerHTML = `
                <div class="relative inline-block w-full">
                    <img src="${settings.mediaUrl}" alt="Special Event" class="${cleanGlowClasses}">
                </div>
            `;
        }
    }

    // Render filters
    function renderFilters() {
        filtersContainer.innerHTML = '';
        const allCategories = ['All', ...categories];

        allCategories.forEach(cat => {
            const btn = document.createElement('button');
            const isActive = cat === activeCategory;

            btn.className = `px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive
                ? 'bg-gold text-darker border border-gold'
                : 'bg-transparent text-gray-400 border border-gray-700 hover:border-gold hover:text-gold'
                }`;
            btn.textContent = cat;
            btn.onclick = () => {
                activeCategory = cat;
                renderFilters();
                renderMenu();
            };

            filtersContainer.appendChild(btn);
        });
    }

    // Render menu items
    function renderMenu() {
        menuContainer.innerHTML = '';

        const filteredCategories = activeCategory === 'All'
            ? categories
            : [activeCategory];

        let itemsRendered = 0;

        filteredCategories.forEach(category => {
            const items = menu.filter(m => m.category === category);

            if (items.length > 0) {
                const categorySection = document.createElement('div');
                categorySection.className = 'mb-16 slide-up';

                // Category Header
                categorySection.innerHTML = `
                    <div class="flex items-center mb-8">
                        <h2 class="text-3xl font-serif text-white tracking-wider">${category}</h2>
                        <div class="ml-6 h-[1px] flex-grow bg-gradient-to-r from-gold/40 to-transparent"></div>
                    </div>
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-10">
                        ${items.map(item => renderMenuItem(item)).join('')}
                    </div>
                `;

                menuContainer.appendChild(categorySection);
                itemsRendered += items.length;
            }
        });

        if (itemsRendered === 0) {
            menuContainer.innerHTML = `
                <div class="text-center py-20 text-gray-500 font-light slide-up">
                    <p>No items found in this category.</p>
                </div>
            `;
        }
    }

    // HTML for single menu item
    function renderMenuItem(item) {
        const outOfStock = item.status === 'Out of Stock';

        let orderButton = '';
        if (!outOfStock) {
            const message = `Hi LIYO Restaurant, I would like to order: ${item.name} (Rs. ${Number(item.price).toFixed(2)})`;
            const waLink = `https://wa.me/94788845041?text=${encodeURIComponent(message)}`;
            orderButton = `
                <div class="mt-4">
                    <a href="${waLink}" target="_blank" class="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe57] text-white px-4 py-2 rounded text-sm font-medium transition-all duration-300 hover:shadow-lg hover:shadow-[#25D366]/30">
                        <i class="fa-brands fa-whatsapp text-lg"></i> Order via WhatsApp
                    </a>
                </div>
            `;
        }

        let imageHtml = '';
        if (item.image) {
            imageHtml = `
                <div class="w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0 rounded-lg overflow-hidden border border-gold/20 shadow-[0_0_15px_rgba(212,175,55,0.1)] group-hover:border-gold/50 transition-colors duration-500">
                    <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                </div>
            `;
        }

        return `
            <div class="flex flex-col sm:flex-row gap-5 relative group bg-darkcard sm:bg-transparent p-4 sm:p-0 rounded-xl sm:rounded-none border border-gold/5 sm:border-transparent hover:bg-white/5 sm:hover:bg-transparent transition-colors ${outOfStock ? 'opacity-50' : ''}">
                ${imageHtml}
                <div class="flex flex-col justify-start flex-grow">
                    <div class="flex justify-between items-baseline mb-2">
                        <h3 class="text-xl font-serif text-gray-200 group-hover:text-gold transition-colors duration-300">
                            ${item.name}
                            ${outOfStock ? '<span class="ml-3 text-[10px] sm:text-xs uppercase tracking-widest text-red-400 font-sans font-medium px-2 py-1 border border-red-500/30 rounded inline-block align-middle">Out of Stock</span>' : ''}
                        </h3>
                        <div class="hidden sm:block mx-4 flex-grow border-b border-dotted border-gray-700 group-hover:border-gold/50 transition-colors duration-300"></div>
                        <p class="text-gold font-serif text-xl sm:text-2xl whitespace-nowrap ml-4 sm:ml-0">Rs. ${Number(item.price).toFixed(2)}</p>
                    </div>
                    <p class="text-sm text-gray-400 font-light pr-2 sm:pr-8 leading-relaxed mb-auto">${item.description}</p>
                    ${orderButton}
                </div>
            </div>
        `;
    }

    // Init
    renderEventBanner();
    if (menu.length > 0) {
        renderFilters();
        renderMenu();
    } else {
        menuContainer.innerHTML = '<p class="text-center text-gray-500 py-20">Menu database is empty.</p>';
    }
});
