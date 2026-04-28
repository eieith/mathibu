// ========== NAVIGATION MENU ==========
function toggleMenu() {
    const links = document.getElementById('navLinks');
    if (links) links.classList.toggle('active');
}

// ========== CART FUNCTIONS (UNIFIED) ==========
// SINGLE SOURCE OF TRUTH - using 'bean_cart' as key
function getCart() {
    const stored = localStorage.getItem('bean_cart');
    if (!stored) return [];
    try {
        return JSON.parse(stored);
    } catch(e) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem('bean_cart', JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const cartCountElements = document.querySelectorAll('#cart-count, .cart-count');
    cartCountElements.forEach(el => {
        if (el) el.innerText = totalItems;
    });
    // Also update any cart badge spans
    const badges = document.querySelectorAll('.cart-badge');
    badges.forEach(badge => {
        if (badge) badge.textContent = totalItems;
    });
}

// Add to cart from coffee page (with quantity)
function addToCart(productId, productName, productPrice) {
    let cart = getCart();
    const existing = cart.find(item => item.id === productId && item.type === 'coffee');
    if (existing) {
        existing.quantity = (existing.quantity || 1) + 1;
    } else {
        cart.push({ id: productId, name: productName, price: productPrice, quantity: 1, type: 'coffee' });
    }
    saveCart(cart);
    showToast(`✨ ${productName} added to cart!`);
}

function addToCartWithQty(productId, productName, productPrice) {
    const qtySelect = document.getElementById(`qty-${productId}`);
    const qty = qtySelect ? parseInt(qtySelect.value) : 1;
    let cart = getCart();
    const existing = cart.find(item => item.id === productId && item.type === 'coffee');
    if (existing) {
        existing.quantity = (existing.quantity || 1) + qty;
    } else {
        cart.push({ id: productId, name: productName, price: productPrice, quantity: qty, type: 'coffee' });
    }
    saveCart(cart);
    showToast(`✨ ${qty} × ${productName} added to cart!`);
}

// Equipment functions
function addEquipmentToCart(equipmentId, equipmentName, equipmentPrice) {
    let cart = getCart();
    const existing = cart.find(item => item.id === equipmentId && item.type === 'equipment');
    if (existing) {
        existing.quantity = (existing.quantity || 1) + 1;
    } else {
        cart.push({ id: equipmentId, name: equipmentName, price: equipmentPrice, quantity: 1, type: 'equipment' });
    }
    saveCart(cart);
    showToast(`✨ ${equipmentName} added to cart!`);
}

function addEquipmentToCartWithQty(equipmentId, name, price, qtyElementId) {
    const qtySelect = document.getElementById(qtyElementId);
    const qty = qtySelect ? parseInt(qtySelect.value) : 1;
    let cart = getCart();
    const existing = cart.find(item => item.id === equipmentId && item.type === 'equipment');
    if (existing) {
        existing.quantity = (existing.quantity || 1) + qty;
    } else {
        cart.push({ id: equipmentId, name: name, price: price, quantity: qty, type: 'equipment' });
    }
    saveCart(cart);
    showToast(`✨ ${qty} × ${name} added to cart!`);
}

// Remove item from cart
function removeFromCart(index) {
    let cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    displayCart();
}

// Update quantity
function updateQuantity(index, qty) {
    let cart = getCart();
    if (cart[index]) {
        cart[index].quantity = parseInt(qty);
        saveCart(cart);
        displayCart();
    }
}

// Clear entire cart
function clearCart() {
    if (confirm('Clear all items from your cart?')) {
        localStorage.removeItem('bean_cart');
        displayCart();
        updateCartCount();
    }
}

// DISCOUNT CODES
const validDiscounts = {
    'STUDENT15': 15,
    'WELCOME10': 10,
    'COFFEELOVER': 20
};
let appliedDiscount = 0;
let appliedCode = null;

function applyDiscount() {
    const codeInput = document.getElementById('discountCode');
    const discountMsg = document.getElementById('discountMessage');
    if (!codeInput) return;
    
    const code = codeInput.value.trim().toUpperCase();
    
    if (validDiscounts[code]) {
        appliedDiscount = validDiscounts[code];
        appliedCode = code;
        if (discountMsg) {
            discountMsg.innerHTML = `<span style="color: green;">✅ Discount ${appliedDiscount}% applied!</span>`;
        }
        displayCart();
    } else {
        appliedDiscount = 0;
        appliedCode = null;
        if (discountMsg) {
            discountMsg.innerHTML = `<span style="color: red;">❌ Invalid discount code. Try STUDENT15, WELCOME10, or COFFEELOVER</span>`;
        }
        displayCart();
    }
}

// DISPLAY CART PAGE
function displayCart() {
    const container = document.getElementById('cartContent');
    if (!container) return;
    
    let cart = getCart();
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-coffee fa-4x" style="color: var(--accent);"></i>
                <h3>Your cart is empty</h3>
                <p>Add some delicious coffee blends or brewing equipment to get started!</p>
                <a href="coffee.html" class="btn-main">Start Shopping</a>
            </div>
        `;
        return;
    }
    
    let subtotal = 0;
    let html = `<table class="cart-table"><thead><tr><th>Item</th><th>Price</th><th>Quantity</th><th>Total</th><th></th></tr></thead><tbody>`;
    
    cart.forEach((item, idx) => {
        const itemTotal = item.price * (item.quantity || 1);
        subtotal += itemTotal;
        html += `
            <tr>
                <td data-label="Item"><strong>${escapeHtml(item.name)}</strong><br><small>${item.type === 'equipment' ? 'Equipment' : (item.type === 'subscription' ? 'Subscription' : 'Coffee')}</small></td>
                <td data-label="Price">$${item.price.toFixed(2)}</td>
                <td data-label="Quantity"><input class="qty-input" type="number" min="1" value="${item.quantity || 1}" onchange="updateQuantity(${idx}, this.value)"></td>
                <td data-label="Total">$${itemTotal.toFixed(2)}</td>
                <td data-label=""><button class="remove-btn" onclick="removeFromCart(${idx})"><i class="fas fa-trash-alt"></i></button></td>
            </tr>
        `;
    });
    
    let discountAmount = 0;
    if (appliedDiscount > 0) {
        discountAmount = subtotal * (appliedDiscount / 100);
    }
    const total = subtotal - discountAmount;
    
    html += `</tbody></table>
        <div class="cart-summary">
            <h3>Order Summary</h3>
            <div class="summary-row"><span>Subtotal:</span> <span>$${subtotal.toFixed(2)}</span></div>
            ${appliedDiscount > 0 ? `<div class="summary-row"><span>Discount (${appliedDiscount}%):</span> <span style="color: green;">-$${discountAmount.toFixed(2)}</span></div>` : ''}
            <div class="discount-input">
                <input type="text" id="discountCode" placeholder="Enter discount code">
                <button class="btn-secondary" onclick="applyDiscount()">Apply</button>
            </div>
            <div id="discountMessage" style="font-size: 0.8rem; margin: 0.5rem 0;"></div>
            <div class="summary-row" style="font-size: 1.3rem; font-weight: bold; border-top: 2px solid var(--border); padding-top: 1rem;">
                <span>Total:</span> <span>$${total.toFixed(2)}</span>
            </div>
            <div class="cart-actions">
                <button class="btn-main" onclick="checkout()">Proceed to Checkout</button>
                <button class="btn-secondary" onclick="clearCart()">Clear Cart</button>
            </div>
        </div>`;
    
    container.innerHTML = html;
}

// CHECKOUT with Modal
function checkout() {
    let cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    let subtotal = cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
    let discountAmount = appliedDiscount > 0 ? subtotal * (appliedDiscount / 100) : 0;
    let finalTotal = subtotal - discountAmount;
    
    const modal = document.getElementById('checkoutModal');
    const modalTotal = document.getElementById('modalTotal');
    if (modalTotal) modalTotal.innerText = `$${finalTotal.toFixed(2)}`;
    if (modal) modal.classList.add('active');
}

function closeModal() {
    const modal = document.getElementById('checkoutModal');
    if (modal) modal.classList.remove('active');
    localStorage.removeItem('bean_cart');
    appliedDiscount = 0;
    appliedCode = null;
    displayCart();
    updateCartCount();
    alert('Thank you for your order! Your coffee journey begins soon.');
}

// ========== TOAST FUNCTION ==========
function showToast(msg, isError = false) {
    let toast = document.querySelector('.toast-msg');
    if (toast) toast.remove();
    const div = document.createElement('div');
    div.className = 'toast-msg';
    div.style.background = isError ? '#c0392b' : '#2c7a4d';
    div.innerHTML = `<i class="fas ${isError ? 'fa-exclamation-triangle' : 'fa-check-circle'}"></i> ${msg}`;
    document.body.appendChild(div);
    setTimeout(() => { if (div) div.remove(); }, 3500);
}

// ========== COFFEE PAGE RENDER ==========
// ========== COFFEE PAGE RENDER ==========
const coffeeProducts = [
    { id: 1, name: "Ethiopia Yirgacheffe", origin: "Single Origin", category: "single", description: "Delicate jasmine aroma with bright lemon and bergamot notes.", tasting: ["🍋 Bergamot", "🌸 Jasmine", "🍯 Honey"], brew: "Pour-over / Chemex", price: 14.99, img: "./img/cappuccino.png" },
    { id: 2, name: "Colombia Supremo", origin: "Single Origin", category: "single", description: "Well-balanced with notes of caramel, apple, and walnut.", tasting: ["🍎 Red Apple", "🥜 Walnut", "🍬 Caramel"], brew: "French Press / Drip", price: 13.99, img: "./img/mocha_coffee.png" },
    { id: 3, name: "Signature Dark Harmony", origin: "Unique Blend", category: "blend", description: "Bold, smoky blend with dark chocolate and toasted hazelnut.", tasting: ["🍫 Dark Choc", "🌰 Hazelnut", "🔥 Smoky"], brew: "Espresso / Moka Pot", price: 15.99, img: "./img/espresso.jpg" },
    { id: 4, name: "Costa Rica Honey Process", origin: "Single Origin", category: "single", description: "Honey sweetness, stone fruit, and sparkling acidity.", tasting: ["🍑 Peach", "🍯 Honey", "🍒 Cherry"], brew: "V60 / Aeropress", price: 16.99, img: "./img/Iced-Caramel-Latte.jpg" },
    { id: 5, name: "Espresso Romano", origin: "Espresso Blend", category: "espresso", description: "Traditional Italian roast with dark cocoa & lemon peel finish.", tasting: ["🍫 Cocoa", "🍋 Citrus", "🌿 Herbal"], brew: "Espresso Machine", price: 15.49, img: "./img/hazelnut_dream.jpg" },
    { id: 6, name: "Rwandan Moonlight", origin: "Single Origin", category: "single", description: "Silky smooth with wild berries, brown sugar, and vanilla.", tasting: ["🍇 Berries", "🍬 Brown Sugar", "🍦 Vanilla"], brew: "Pour-over / Siphon", price: 17.99, img: "./img/dark_roast.jpg" },
    { id: 7, name: "Caramel Brûlée Blend", origin: "Unique Blend", category: "blend", description: "Decadent dessert blend with butterscotch and toasted almond.", tasting: ["🍮 Butterscotch", "🌰 Almond", "🧈 Butter"], brew: "French Press / Drip", price: 14.49, img: "./img/matcha-latte.jpg" },
    { id: 8, name: "Velvet Latte", origin: "Signature Blend", category: "blend", description: "Smooth and creamy latte with a velvety texture and subtle sweetness.", tasting: ["☕ Velvety", "🥛 Creamy", "🍯 Sweet"], brew: "Espresso Machine", price: 16.49, img: "./img/valvet_latte.jpg" }
];

function renderProducts(filterCategory = "all", searchTerm = "") {
    const grid = document.getElementById("productGrid");
    if (!grid) return;
    
    let filtered = [...coffeeProducts];
    if (filterCategory !== "all") {
        filtered = filtered.filter(p => p.category === filterCategory);
    }
    if (searchTerm.trim() !== "") {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(term) ||
            p.origin.toLowerCase().includes(term) ||
            p.description.toLowerCase().includes(term) ||
            p.tasting.some(t => t.toLowerCase().includes(term)) ||
            p.brew.toLowerCase().includes(term)
        );
    }
    
    const countSpan = document.getElementById("resultsCount");
    if (countSpan) countSpan.innerText = `Showing ${filtered.length} products`;
    
    if (filtered.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:3rem;">✨ No coffees match your search. Try another keyword! ✨</div>`;
        return;
    }
    
    grid.innerHTML = filtered.map(product => `
        <div class="product-card" data-category="${product.category}">
            <div class="card-img">
                <img src="${product.img}" alt="${product.name}" onerror="this.src='https://placehold.co/400x300?text=Coffee'">
            </div>
            <div class="card-details">
                <h3 class="product-title">${escapeHtml(product.name)}</h3>
                <span class="origin"><i class="fas fa-globe"></i> ${product.origin}</span>
                <p class="description">${escapeHtml(product.description)}</p>
                <div class="tasting-notes">${product.tasting.map(note => `<span>${escapeHtml(note)}</span>`).join('')}</div>
                <div class="brew-method"><i class="fas fa-mug-hot"></i> Recommended: ${escapeHtml(product.brew)}</div>
                <div class="price">$${product.price.toFixed(2)}</div>
                <div class="order-controls">
                    <select class="qty-select" id="qty-${product.id}">
                        ${[1,2,3,4,5].map(n => `<option value="${n}">${n}</option>`).join('')}
                    </select>
                    <button class="add-btn" onclick="addToCartWithQty(${product.id}, '${product.name.replace(/'/g, "\\'")}', ${product.price})"><i class="fas fa-cart-plus"></i> Add</button>
                </div>
            </div>
        </div>
    `).join('');
}
// product card end
function handleSearchAndFilter() {
    const searchInput = document.getElementById("searchInput");
    const activeFilter = document.querySelector(".filter-btn.active");
    const currentFilter = activeFilter ? activeFilter.getAttribute("data-filter") : "all";
    const searchTerm = searchInput ? searchInput.value : "";
    renderProducts(currentFilter, searchTerm);
}

// ========== BREWING PAGE EQUIPMENT RENDER ==========
const equipmentList = [
    { id: "eqp_1", name: "Italian Espresso Machine", desc: "15-bar pump pressure for authentic crema and rich crema.", tip: "Use fine grind and filtered water. Preheat your cup!", price: 299, img: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400" },
    { id: "eqp_2", name: "French Press 1L", desc: "Classic immersion brewer that delivers full-bodied, rich coffee.", tip: "Steep for 4 minutes, press slowly. Don't leave coffee sitting.", price: 39, img: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400" },
    { id: "eqp_3", name: "Pour-Over Gooseneck Kettle", desc: "Precision pouring for even extraction.", tip: "Heat water to 92°C for light roasts, 88°C for dark roasts.", price: 49, img: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400" },
    { id: "eqp_4", name: "Ceramic Burr Grinder", desc: "Consistent particle size for perfect extraction.", tip: "Clean burrs weekly to avoid stale coffee residue.", price: 89, img: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=400" }
];

function renderEquipment() {
    const grid = document.getElementById('equipGrid');
    if (!grid) return;
    grid.innerHTML = equipmentList.map(e => `
        <div class="equipment-card">
            <div class="equipment-img">
                <img src="${e.img}" alt="${e.name}" loading="lazy" onerror="this.src='https://placehold.co/400x250/f5ede4/5e3a2a?text=Coffee+Gear'">
            </div>
            <div class="equipment-info">
                <h3 class="equipment-title">${escapeHtml(e.name)}</h3>
                <div class="equipment-price">$${e.price.toFixed(2)}</div>
                <p class="equipment-desc">${escapeHtml(e.desc)}</p>
                <div class="tip-box"><i class="fas fa-lightbulb"></i> 💡 Pro Tip: ${escapeHtml(e.tip)}</div>
                <div class="order-controls">
                    <select class="qty-select" id="qty-${e.id}">
                        ${[1,2,3,4,5].map(n => `<option value="${n}">${n}</option>`).join('')}
                    </select>
                    <button class="add-btn" onclick="addEquipmentToCartWithQty('${e.id}', '${e.name.replace(/'/g, "\\'")}', ${e.price}, 'qty-${e.id}')"><i class="fas fa-cart-plus"></i> Add</button>
                </div>
            </div>
        </div>
    `).join('');
}

// ========== OFFERS PAGE VALIDATION & RECORDING ==========
const validOffers = {
    "STUDENT15": { name: "Student Discount 15% OFF", description: "15% off on any coffee beans or hot beverages (valid student ID required in-store)." },
    "HBD-HAVEN": { name: "Birthday Special - Free Pastry", description: "Free pastry of your choice. Valid on your birthday month." },
    "SILVER-BREW": { name: "Senior Citizens Special Rates", description: "30% off morning brews for 60+ guests. Just show ID." }
};

let recordedOffers = [];

function loadOfferRecords() {
    const stored = localStorage.getItem("beanboutique_offer_records");
    if (stored) {
        try {
            recordedOffers = JSON.parse(stored);
        } catch(e) { recordedOffers = []; }
    } else {
        recordedOffers = [];
    }
    renderOfferRecordList();
}

function saveOfferRecords() {
    localStorage.setItem("beanboutique_offer_records", JSON.stringify(recordedOffers));
    renderOfferRecordList();
}

function renderOfferRecordList() {
    const container = document.getElementById("recordListContainer");
    if (!container) return;
    if (recordedOffers.length === 0) {
        container.innerHTML = '<div style="color: #b08968; text-align: center; padding: 12px;">✨ No offers validated yet. Try a valid promo code!</div>';
        return;
    }
    let html = '';
    recordedOffers.slice().reverse().forEach(record => {
        const date = new Date(record.timestamp);
        const dateStr = date.toLocaleString();
        html += `
            <div class="record-item">
                <div><strong>${escapeHtml(record.code)}</strong> — ${escapeHtml(record.userName)}<br><small>${escapeHtml(record.offerName)} | ${dateStr}</small></div>
                <div><span class="valid-badge"><i class="fas fa-check-circle"></i> Valid</span></div>
            </div>
        `;
    });
    container.innerHTML = html;
}

function validateAndRecordOffer() {
    const codeInput = document.getElementById('promoCodeInput');
    const userName = document.getElementById('userNameInput')?.value.trim();
    const userEmail = document.getElementById('userEmailInput')?.value.trim();
    const rawCode = codeInput ? codeInput.value.trim().toUpperCase() : '';
    
    if (!userName || !userEmail) {
        showToast("❌ Please enter your name and email to validate offer.", true);
        return;
    }
    if (!userEmail.includes('@') || !userEmail.includes('.')) {
        showToast("❌ Please enter a valid email address.", true);
        return;
    }
    if (rawCode === "") {
        showToast("🔍 Please enter a promo code.", true);
        return;
    }
    
    const offerData = validOffers[rawCode];
    if (offerData) {
        const newRecord = {
            id: Date.now(),
            code: rawCode,
            userName: userName,
            userEmail: userEmail,
            offerName: offerData.name,
            description: offerData.description,
            timestamp: new Date().toISOString()
        };
        recordedOffers.push(newRecord);
        saveOfferRecords();
        showToast(`🎉 Valid offer! ${offerData.name} has been recorded.`, false);
        if (codeInput) codeInput.value = '';
        setTimeout(() => {
            alert(`✅ Offer Validated & Recorded!\n\nCode: ${rawCode}\nOffer: ${offerData.name}\nDetails: ${offerData.description}\n\nYour reward has been saved. Show this history at our store!`);
        }, 200);
    } else {
        showToast(`❌ "${rawCode}" is not a valid promo code. Please check and try again.`, true);
        if (codeInput) {
            codeInput.style.borderColor = '#e74c3c';
            setTimeout(() => { codeInput.style.borderColor = '#e2cfc0'; }, 800);
        }
    }
}

function clearOfferHistory() {
    if (confirm("Are you sure you want to clear all validated offer history? This cannot be undone.")) {
        recordedOffers = [];
        saveOfferRecords();
        showToast("🗑️ Offer history cleared.", false);
    }
}

function showPromoCode(code) {
    const codeInput = document.getElementById('promoCodeInput');
    if (codeInput) {
        codeInput.value = code;
        const validationSection = document.querySelector('.offer-validation-section');
        if (validationSection) validationSection.scrollIntoView({ behavior: 'smooth' });
        showToast(`✨ Promo code "${code}" pre-filled! Fill name & email and click Validate.`, false);
    } else {
        alert(`Promo Code: ${code}\n\nHead to the validation form to check and record this offer.`);
    }
}

function selectSubscription(plan) {
    let cart = getCart();
    const price = plan === 'Explorer' ? 19 : (plan === 'Connoisseur' ? 34 : 49);
    const subItem = {
        id: `sub_${plan.toLowerCase().replace(/\s/g,'')}`,
        name: `${plan} Coffee Subscription`,
        price: price,
        quantity: 1,
        type: 'subscription'
    };
    cart.push(subItem);
    saveCart(cart);
    showToast(`📦 ${plan} subscription added to cart!`, false);
}

// ========== EVENTS PAGE ==========
function initEventsPage() {
    const form = document.getElementById('eventRegistration');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const firstName = document.getElementById('firstName')?.value || '';
            const lastName = document.getElementById('lastName')?.value || '';
            const email = document.getElementById('regEmail')?.value || '';
            const eventSelect = document.getElementById('eventSelect')?.value || 'Event';
            if (firstName && email) {
                const replyDiv = document.getElementById('regReply');
                if (replyDiv) {
                    replyDiv.innerHTML = `<p style="color: green; background: #e8f5e9; padding: 1rem; border-radius: 20px;">✅ Thanks ${escapeHtml(firstName)}! You're registered for ${escapeHtml(eventSelect)}. A confirmation email has been sent to ${escapeHtml(email)}.</p>`;
                }
                form.reset();
            }
        });
    }
}

// ========== FOOTER SUBSCRIPTION ==========
function initFooterSubscribe() {
    const form = document.getElementById('footerSubscribe');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('subscriberEmail');
            const replyBox = document.getElementById('subscriptionReply');
            if (emailInput && emailInput.value && replyBox) {
                replyBox.style.display = 'block';
                setTimeout(() => { replyBox.style.display = 'none'; }, 3000);
                emailInput.value = '';
                showToast('Subscribed successfully! Welcome to Bean Boutique club.');
            }
        });
    }
}

// ========== ESCAPE HTML HELPER ==========
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ========== HOMEPAGE FUNCTIONS ==========
let slideIndex = 0;

function showSlides() {
    let slides = document.querySelectorAll('.slide');
    slides.forEach(s => s.style.display = 'none');
    slideIndex++;
    if (slideIndex > slides.length) { slideIndex = 1; }
    if (slides[slideIndex - 1]) {
        slides[slideIndex - 1].style.display = 'block';
    }
    setTimeout(showSlides, 2000);
}

function closeHomeModal() {
    const modal = document.getElementById("popup");
    if (modal) modal.style.display = "none";
}

function validateAndSubmit() {
    const emailInput = document.getElementById("emailInput");
    const errorMsg = document.getElementById("error-msg");
    const emailValue = emailInput.value;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (emailPattern.test(emailValue)) {
        if (errorMsg) errorMsg.style.display = "none";
        if (emailInput) emailInput.style.borderColor = "#d7ccc8";
        alert("Thank you! Your 10% discount code has been sent to " + emailValue);
        closeHomeModal();
    } else {
        if (errorMsg) errorMsg.style.display = "block";
        if (emailInput) {
            emailInput.style.borderColor = "#d32f2f";
            emailInput.focus();
        }
    }
}

function initHomepage() {
    const ctaBtn = document.querySelector('.hero .btn-main');
    if (ctaBtn) {
        ctaBtn.addEventListener('click', () => {
            window.location.href = 'coffee.html';
        });
    }
    
    setTimeout(() => {
        const modal = document.getElementById("popup");
        if (modal) modal.style.display = "flex";
    }, 3000);
    
    window.onclick = function(event) {
        const modal = document.getElementById("popup");
        if (event.target == modal && modal) {
            closeHomeModal();
        }
    };
}

// ========== SWIPER INITIALIZATION ==========
function initSwipers() {
    if (typeof Swiper !== 'undefined') {
        new Swiper('.specialSwiper', {
            loop: true, slidesPerView: 1, spaceBetween: 20,
            pagination: { el: '.swiper-pagination', clickable: true },
            autoplay: { delay: 3200, disableOnInteraction: false },
            breakpoints: { 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }
        });
        new Swiper('.hotSwiper', {
            slidesPerView: 1, spaceBetween: 24,
            navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
            autoplay: { delay: 2800, disableOnInteraction: false },
            breakpoints: { 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } },
            loop: true, speed: 550
        });
    }
}

// ========== PAGE INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    initSwipers();
    
    // Product page
    if (document.getElementById('productGrid')) {
        renderProducts('all', '');
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            let debounceTimer;
            searchInput.addEventListener('input', () => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => handleSearchAndFilter(), 200);
            });
        }
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                handleSearchAndFilter();
            });
        });
    }
    
    // Equipment page
    if (document.getElementById('equipGrid')) renderEquipment();
    
    // Cart page
    if (document.getElementById('cartContent')) displayCart();
    
    // Events page
    if (document.getElementById('eventRegistration')) initEventsPage();
    
    // Offers page
    if (document.querySelector('.offer-validation-section')) {
        loadOfferRecords();
        const validateBtn = document.getElementById('validateOfferBtn');
        if (validateBtn) validateBtn.addEventListener('click', validateAndRecordOffer);
        const clearBtn = document.getElementById('clearRecordsBtn');
        if (clearBtn) clearBtn.addEventListener('click', clearOfferHistory);
    }
    
    // Footer subscription
    initFooterSubscribe();
    
    // Homepage slideshow
    if (document.querySelector('.slide')) {
        showSlides();
        initHomepage();
    }
    
    // Update cart count on all pages
    updateCartCount();
    
    // Make global functions available
    window.toggleMenu = toggleMenu;
    window.addToCart = addToCart;
    window.addToCartWithQty = addToCartWithQty;
    window.addEquipmentToCart = addEquipmentToCart;
    window.addEquipmentToCartWithQty = addEquipmentToCartWithQty;
    window.removeFromCart = removeFromCart;
    window.updateQuantity = updateQuantity;
    window.clearCart = clearCart;
    window.applyDiscount = applyDiscount;
    window.checkout = checkout;
    window.closeModal = closeModal;
    window.closeHomeModal = closeHomeModal;
    window.validateAndSubmit = validateAndSubmit;
    window.showPromoCode = showPromoCode;
    window.selectSubscription = selectSubscription;
    window.displayCart = displayCart;
    window.validateAndRecordOffer = validateAndRecordOffer;
    window.clearOfferHistory = clearOfferHistory;
    
    // Cross-tab sync for cart
    window.addEventListener('storage', (event) => {
        if (event.key === 'bean_cart') {
            updateCartCount();
            if (document.getElementById('cartContent')) displayCart();
        }
    });
});