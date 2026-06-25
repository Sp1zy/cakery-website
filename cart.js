// State Tracking Matrix array
let cart = [];

// DOM Elements Selection
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const closeCartBtn = document.getElementById('close-cart');
const cartNavButton = document.querySelector('.cart-nav-link'); 
const cartBadge = document.querySelector('.cart-badge');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartTotalPrice = document.getElementById('cart-total-price');
const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');

// Toggle Drawer UI Actions
function toggleCart() {
    cartDrawer.classList.toggle('open');
    cartOverlay.classList.toggle('open');
}

if(cartNavButton) cartNavButton.addEventListener('click', (e) => { e.preventDefault(); toggleCart(); });
closeCartBtn.addEventListener('click', toggleCart);
cartOverlay.addEventListener('click', toggleCart);

// Add Item Logic Event Trigger (Main product page button)
addToCartButtons.forEach(button => {
    button.addEventListener('click', () => {
        const id = button.getAttribute('data-id');
        const name = button.getAttribute('data-name');
        const price = parseFloat(button.getAttribute('data-price'));

        const existingItem = cart.find(item => item.id === id);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ id, name, price, quantity: 1 });
        }

        updateCartUI();
        
        // Auto-open drawer to show the product was added successfully
        cartDrawer.classList.add('open');
        cartOverlay.classList.add('open');
    });
});

// Change Quantity Functions via +/- Buttons
function changeQuantity(id, amount) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeFromCart(id);
    } else {
        updateCartUI();
    }
}

// Directly Update Quantity when user types in a specific number
function updateTypedQuantity(id, value) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    let newQty = parseInt(value);

    // If they delete everything or type 0, remove it. If they type a weird symbol, default to 1.
    if (isNaN(newQty) || newQty <= 0) {
        removeFromCart(id);
    } else {
        item.quantity = newQty;
        updateCartUI();
    }
}

// Remove Item Entirely Function
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

// Update the visual representation state
function updateCartUI() {
    // 1. Update Notification Badges counts
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if(cartBadge) cartBadge.textContent = totalItems;

    // 2. Clear out current items container layout
    cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-message">Your cart is empty.</p>';
        cartTotalPrice.textContent = '$0.00';
        return;
    }

    // 3. Render dynamically aggregated rows with editable inputs
    let runningTotal = 0;
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        runningTotal += itemTotal;

        const row = document.createElement('div');
        row.className = 'cart-item-row';
        row.innerHTML = `
            <div class="cart-item-info">
                <strong>${item.name}</strong>
                <span class="cart-item-single-price">$${item.price.toFixed(2)} each</span>
            </div>
            
            <div class="cart-item-controls">
                <div class="quantity-stepper">
                    <button class="stepper-btn" onclick="changeQuantity('${item.id}', -1)">-</button>
                    <!-- Upgraded to an input type number field for manual selection -->
                    <input type="number" 
                           class="stepper-input" 
                           value="${item.quantity}" 
                           min="1"
                           onchange="updateTypedQuantity('${item.id}', this.value)"
                           onfocus="this.select()"> <!-- Auto-highlights the number on click -->
                    <button class="stepper-btn" onclick="changeQuantity('${item.id}', 1)">+</button>
                </div>
                <span class="cart-item-total-price">$${itemTotal.toFixed(2)}</span>
                <button class="delete-item-btn" onclick="removeFromCart('${item.id}')">🗑️</button>
            </div>
        `;
        cartItemsContainer.appendChild(row);
    });

    // 4. Print running mathematical total output
    cartTotalPrice.textContent = `$${runningTotal.toFixed(2)}`;
}


// =======================================================
// THE WOW FACTOR: Click-to-Expand Product Modal Logic
// =======================================================

// Create the Modal HTML elements dynamically via JavaScript so you don't clutter your HTML file
const modalHtml = `
<div id="product-modal" class="product-modal">
    <div class="modal-content">
        <button id="close-modal" class="close-modal-btn">&times;</button>
        <div class="modal-body-layout">
            <div class="modal-left-img">
                <img id="modal-img" src="" alt="">
            </div>
            <div class="modal-right-info">
                <h2 id="modal-title">Product Name</h2>
                <span id="modal-price" class="modal-price-tag">$0.00</span>
                <h3>Ingredients & Details</h3>
                <p id="modal-description">Loading description...</p>
            </div>
        </div>
    </div>
</div>
<div id="modal-overlay" class="modal-overlay"></div>
`;

// Inject the modal elements into the bottom of the body
document.body.insertAdjacentHTML('beforeend', modalHtml);

// Grab the newly created elements
const productModal = document.getElementById('product-modal');
const modalOverlay = document.getElementById('modal-overlay');
const closeModalBtn = document.getElementById('close-modal');
const modalImg = document.getElementById('modal-img');
const modalTitle = document.getElementById('modal-title');
const modalPrice = document.getElementById('modal-price');
const modalDescription = document.getElementById('modal-description');

// Object containing custom ingredients descriptions for your cakes
const productDetailsMap = {
    "classic-vanilla": "Organic Madagascar vanilla bean sponge cake, whipped buttercream frosting, topped with edible white pearls. Contains wheat, dairy, and eggs.",
    "sprinkled-delight": "Rich vanilla cake infused with rainbow confetti sprinkles, smooth cream cheese icing, and crispy sugar crystals. Contains wheat and dairy.",
    "salted-caramel": "Dark chocolate base filled with a liquid homemade salted caramel core, frosted with salted caramel buttercream. Contains dairy.",
    "red-clouds": "Light velvet cake topped with fresh raspberry-infused meringue clouds and micro-shaved white chocolate. Nut-free.",
    "candy-dream": "Sweet strawberry sponge layer cake decorated with crushed candy canes, marshmallow fluff, and sweet glaze.",
    "raspberry-ripple": "Buttery pound cake with fresh raspberry coulis ripples swirled inside, light vanilla glaze accenting the crust.",
    "chocolate-delight": "Triple-decker premium Belgian chocolate sponge, dark chocolate ganache filling, and cacao dusting.",
    "red-velvet": "Traditional buttermilk cocoa red velvet cake base with dense whipped cream cheese frosting peaks.",
    "elegant-white": "Four-tier classic wedding cake. Layers of almond chiffon cake and vanilla bean pastry cream, sealed with crisp white fondant.",
    "floral-cascade": "Zesty lemon elderflower sponge cake tiers decorated with organic, hand-picked edible cascade roses and sweet vanilla glaze.",
    "rustic-naked": "Traditional crumb-coat naked wedding cake featuring alternate layers of spiced carrot cake, walnuts, and cinnamon cream icing.",
    "modern-geometric": "Rich marble sponge cake featuring intricate hand-painted geometric gold marble lines across modern angular fondant plates.",
    "golden-glamour": "Decadent dark chocolate mousse layers covered in edible 24-karat gold leaf foil, premium visual showstopper.",
    "vintage-lace": "Chai-spiced sponge cake detailed with exquisite piped Royal Icing lace patterns mimicking vintage embroidery.",
    "crimson-luxury": "Deep dark red chocolate velvet layers packed with black cherry compote and frosted in dark chocolate buttercream.",
    "minimalist-chic": "Ultra-clean coconut lime sponge cake layers with a sharp, smooth satin finish frosting for contemporary design appeal."
};

// Add click listeners to all product images to open the modal
document.querySelectorAll('.product-card img').forEach(img => {
    img.style.cursor = 'pointer'; // Makes mouse show pointer finger over image
    
    img.addEventListener('click', () => {
        // Find the button inside the same product card to extract data info
        const card = img.closest('.product-card');
        const btn = card.querySelector('.add-to-cart-btn');
        
        // SAFETY CHECK FIX: Fallback values if the script checks it on an empty cart state
        let id = "generic";
        let name = card.querySelector('h3') ? card.querySelector('h3').textContent : "Delicious Pastry";
        let price = "0.00";
        
        // If the button exists, grab the real e-commerce data attributes
        if (btn) {
            id = btn.getAttribute('data-id') || "generic";
            name = btn.getAttribute('data-name') || name;
            price = btn.getAttribute('data-price') || "0.00";
        }
        
        // Update modal elements dynamically
        modalImg.src = img.src;
        modalImg.alt = name;
        modalTitle.textContent = name;
        modalPrice.textContent = `$${parseFloat(price).toFixed(2)}`;
        
        // Pull description from our dictionary map or provide a generic fallback
        modalDescription.textContent = productDetailsMap[id] || "Handcrafted fresh daily with premium premium organic ingredients. Nut-free and customizable upon request.";
        
        // Open the modal views
        productModal.classList.add('active');
        modalOverlay.classList.add('active');
    });
});

// Close Modal Functions
function closeModal() {
    productModal.classList.remove('active');
    modalOverlay.classList.remove('active');
}

closeModalBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', closeModal);