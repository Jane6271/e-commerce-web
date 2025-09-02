
(() => {
    const cart = [];
    const cartBtn = document.getElementById('cartBtn');
    const cartCount = document.getElementById('cartCount');
    const cartSidebar = document.getElementById('cartSidebar');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartItemsContainer = document.getElementById('cartItems');
    const totalPriceEl = document.getElementById('totalPrice');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const overlay = document.getElementById('overlay');
    const billingModal = document.getElementById('billingModal');
    const closeBillingBtn = document.getElementById('closeBillingBtn');
    const billingForm = document.getElementById('billingForm');

    function formatPrice(price) {
        return `$${price.toFixed(2)}`;
    }

    function updateCartCount() {
        const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (totalQty > 0) {
            cartCount.style.display = 'flex';
            cartCount.textContent = totalQty;
        } else {
            cartCount.style.display = 'none';
        }
    }

    function renderCart() {
        cartItemsContainer.innerHTML = '';
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align:center; color:#999; margin-top:2rem;">Your cart is empty.</p>';
            checkoutBtn.disabled = true;
            totalPriceEl.textContent = formatPrice(0);
            return;
        }
        checkoutBtn.disabled = false;
        cart.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.style = 'display:flex;gap:10px;margin-bottom:1rem;border-bottom:1px solid #eee;padding-bottom:1rem;';
            itemEl.innerHTML = `
          <img src="${item.image}" alt="${item.name}" style="width:60px;height:60px;object-fit:contain;border:1px solid #ddd;border-radius:5px;" />
          <div style="flex-grow:1;">
            <div style="font-weight:600;font-size:1rem;margin-bottom:0.25rem;">${item.name}</div>
            <div style="color:#e63946;font-weight:700;margin-bottom:0.25rem;">${formatPrice(item.price)}</div>
            <div style="display:flex;align-items:center;gap:5px;">
              <button aria-label="Decrease quantity" class="qty-decrease" data-id="${item.id}" style="background:#e63946;border:none;color:#fff;width:24px;height:24px;border-radius:3px;cursor:pointer;font-weight:700;line-height:1;">-</button>
              <span style="min-width:20px;text-align:center;display:inline-block;">${item.quantity}</span>
              <button aria-label="Increase quantity" class="qty-increase" data-id="${item.id}" style="background:#e63946;border:none;color:#fff;width:24px;height:24px;border-radius:3px;cursor:pointer;font-weight:700;line-height:1;">+</button>
            </div>
          </div>
          <div role="button" tabindex="0" aria-label="Remove item" class="cart-item-remove" data-id="${item.id}" style="cursor:pointer;color:#999;font-size:1.2rem;align-self:start;margin-left:5px;transition:color 0.3s;">&times;</div>
        `;
            cartItemsContainer.appendChild(itemEl);
        });
        updateTotalPrice();
    }

    function updateTotalPrice() {
        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        totalPriceEl.textContent = formatPrice(total);
    }

    function addToCart(product) {
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            existing.quantity++;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        updateCartCount();
        renderCart();
        openCart();
    }

    function removeFromCart(id) {
        const index = cart.findIndex(item => item.id === id);
        if (index !== -1) {
            cart.splice(index, 1);
            updateCartCount();
            renderCart();
        }
    }

    function changeQuantity(id, delta) {
        const item = cart.find(i => i.id === id);
        if (!item) return;
        item.quantity += delta;
        if (item.quantity < 1) {
            removeFromCart(id);
        } else {
            renderCart();
            updateCartCount();
        }
    }

    function openCart() {
        cartSidebar.style.right = '0';
        cartSidebar.setAttribute('aria-hidden', 'false');
        overlay.style.display = 'block';
        overlay.setAttribute('aria-hidden', 'false');
    }

    function closeCart() {
        cartSidebar.style.right = '-400px';
        cartSidebar.setAttribute('aria-hidden', 'true');
        overlay.style.display = 'none';
        overlay.setAttribute('aria-hidden', 'true');
    }

    function openBilling() {
        billingModal.style.display = 'flex';
        billingModal.setAttribute('aria-hidden', 'false');
        overlay.style.display = 'block';
        overlay.setAttribute('aria-hidden', 'false');
    }

    function closeBilling() {
        billingModal.style.display = 'none';
        billingModal.setAttribute('aria-hidden', 'true');
        overlay.style.display = 'none';
        overlay.setAttribute('aria-hidden', 'true');
    }

    function clearCart() {
        cart.length = 0;
        updateCartCount();
        renderCart();
    }

    // Add to Cart buttons
    document.querySelectorAll('.add-to-cart-btn, .flash-product button').forEach(btn => {
        btn.addEventListener('click', e => {
            let productCard = btn.closest('.product-card') || btn.closest('.flash-product');
            if (!productCard) return;
            const id = productCard.dataset.id || productCard.querySelector('img')?.src || Math.random().toString(36).substr(2, 9);
            const name = productCard.querySelector('.product-name, h3')?.textContent.trim() || 'Product';
            const priceText = productCard.querySelector('.price-new, .price, .text-red-600, .price-new')?.textContent || productCard.querySelector('.price')?.textContent || '$0';
            const price = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;
            const image = productCard.querySelector('img')?.src || '';
            addToCart({ id, name, price, image });
        });
    });

    // Cart sidebar buttons (delegated)
    cartItemsContainer.addEventListener('click', e => {
        if (e.target.classList.contains('qty-increase')) {
            changeQuantity(e.target.dataset.id, +1);
        } else if (e.target.classList.contains('qty-decrease')) {
            changeQuantity(e.target.dataset.id, -1);
        } else if (e.target.classList.contains('cart-item-remove')) {
            removeFromCart(e.target.dataset.id);
        }
    });

    cartItemsContainer.addEventListener('keydown', e => {
        if (e.target.classList.contains('cart-item-remove') && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            removeFromCart(e.target.dataset.id);
        }
    });

    cartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    overlay.addEventListener('click', () => {
        closeCart();
        closeBilling();
    });

    checkoutBtn.addEventListener('click', () => {
        closeCart();
        openBilling();
    });

    closeBillingBtn.addEventListener('click', closeBilling);

    billingForm.addEventListener('submit', e => {
        e.preventDefault();
        if (!billingForm.checkValidity()) {
            billingForm.reportValidity();
            return;
        }
        alert('Thank you for your order, ' + billingForm.fullName.value + '!\nTotal: ' + totalPriceEl.textContent);
        billingForm.reset();
        closeBilling();
        clearCart();
    });

    // Initialize cart count and render empty cart
    updateCartCount();
    renderCart();
})();



function showSlide(index) {
    slides.forEach((slide, i) => {
        slide.classList.toggle("active", i === index);
    });
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % slides.length;
    showSlide(currentSlide);
}

function prevSlide() {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    showSlide(currentSlide);
}

// Optional: Auto slide every 5 seconds
setInterval(nextSlide, 5000);
let currentSlide = 0;
const slides = document.querySelectorAll("#slider .slide");

function showSlide(index) {
    slides.forEach((slide, i) => {
        slide.classList.toggle("active", i === index);
    });
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % slides.length;
    showSlide(currentSlide);
}

function prevSlide() {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    showSlide(currentSlide);
}

// Optional: Auto slide every 5 seconds
setInterval(nextSlide, 5000);
document.addEventListener('DOMContentLoaded', function () {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.slider-dot');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    let currentSlide = 0;
    let slideInterval;

    // Function to show specific slide
    function showSlide(index) {
        // Remove active class from all slides and dots
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));

        // Add active class to current slide and dot
        slides[index].classList.add('active');
        dots[index].classList.add('active');

        currentSlide = index;
    }

    // Function to go to next slide
    function nextSlide() {
        let nextIndex = (currentSlide + 1) % slides.length;
        showSlide(nextIndex);
    }

    // Function to go to previous slide
    function prevSlide() {
        let prevIndex = (currentSlide - 1 + slides.length) % slides.length;
        showSlide(prevIndex);
    }

    // Start automatic sliding
    function startSlider() {
        slideInterval = setInterval(nextSlide, 5000); // Change slide every 5 seconds
    }

    // Stop automatic sliding
    function stopSlider() {
        clearInterval(slideInterval);
    }

    // Event listeners for navigation buttons
    nextBtn.addEventListener('click', function () {
        stopSlider();
        nextSlide();
        startSlider();
    });

    prevBtn.addEventListener('click', function () {
        stopSlider();
        prevSlide();
        startSlider();
    });

    // Event listeners for dots
    dots.forEach((dot, index) => {
        dot.addEventListener('click', function () {
            stopSlider();
            showSlide(index);
            startSlider();
        });
    });

    // Pause slider on hover
    const sliderContainer = document.querySelector('.slider-container');
    sliderContainer.addEventListener('mouseenter', stopSlider);
    sliderContainer.addEventListener('mouseleave', startSlider);

    // Touch events for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    sliderContainer.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].screenX;
        stopSlider();
    });

    sliderContainer.addEventListener('touchend', function (e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
        startSlider();
    });

    function handleSwipe() {
        const swipeThreshold = 50;

        if (touchEndX < touchStartX - swipeThreshold) {
            nextSlide(); // Swipe left - next slide
        }

        if (touchEndX > touchStartX + swipeThreshold) {
            prevSlide(); // Swipe right - previous slide
        }
    }

    // Keyboard navigation
    document.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') {
            nextSlide();
        } else if (e.key === 'ArrowLeft') {
            prevSlide();
        }
    });

    // Start the slider automatically
    startSlider();

    // Responsive adjustments
    function handleResize() {
        // You can add responsive adjustments here if needed
    }

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial call
});
//add to favouite//
document.querySelectorAll('.heart').forEach(heart => {
    heart.addEventListener('click', () => {
        heart.classList.toggle('liked');
    });
});
