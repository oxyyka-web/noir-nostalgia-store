// ============================================
// SUPABASE CONNECTION
// ============================================
const SUPABASE_URL = 'https://lsxvawladgmwlyhtizsa.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_yXeD_9TDajjqEKXYs_Meuw_nj84MBGN';

let supabaseClient = null;
if (window.supabase) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('✅ Supabase client initialized');
} else {
    console.warn('⚠️ Supabase SDK not loaded — using local data');
}

// ============================================
// PRODUCT DATA (fallback if Supabase is unavailable)
// ============================================
let productsData = [
  {
    id: 'prod-01',
    name: 'Leica M3 Classic',
    price: 1450,
    image: 'assets/product1.png',
    desc: 'The pinnacle of analog rangefinder design. Crafted with relentless precision, this timeless tool represents an era where mechanical perfection met photographic artistry. Excellent for both collectors and active street photographers seeking an authentic tactile experience.'
  },
  {
    id: 'prod-02',
    name: 'Underwood No. 5',
    price: 320,
    image: 'assets/typewriter.png',
    desc: 'Considered the most successful typewriter design in history. Its exposed mechanics, satisfying keystrokes, and heavy cast-iron frame evoke the golden age of literature. A beautiful display piece that still invites you to write your masterpiece.'
  },
  {
    id: 'prod-03',
    name: 'Heritage Leather Satchel',
    price: 285,
    image: 'https://images.unsplash.com/photo-1549439602-43ebca2327af?q=80&w=1000&auto=format&fit=crop',
    desc: 'Hand-stitched from full-grain vintage leather, designed to weather gorgeously with every passing decade. Featuring solid brass hardware and an unlined interior that exposes raw craftsmanship. An essential companion for the sophisticated traveler.'
  },
  {
    id: 'prod-04',
    name: 'Oyster Perpetual Vintage',
    price: 3200,
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=1000&auto=format&fit=crop',
    desc: 'A horological masterpiece featuring an automatic mechanical movement and a beautifully aged dial. Strikingly minimal, it commands respect quietly. It is a timeless heirloom designed to transcend passing fads and remain perpetually elegant.'
  },
  {
    id: 'prod-05',
    name: 'Aviator Sunglasses',
    price: 150,
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=1000&auto=format&fit=crop',
    desc: 'Original 1970s deadstock aviators with pristine gold frames and rich gradient lenses. True timeless cool.'
  },
  {
    id: 'prod-06',
    name: 'Analog Turntable',
    price: 850,
    image: 'https://images.unsplash.com/photo-1461360228754-6e81c478b882?q=80&w=1000&auto=format&fit=crop',
    desc: 'High-fidelity audio meets mid-century modern design. A restored classic turntable with a warm, analog soul.'
  },
  {
    id: 'prod-07',
    name: 'Brass Compass',
    price: 95,
    image: 'https://images.unsplash.com/photo-1529336953128-a85760f58cb5?q=80&w=1000&auto=format&fit=crop',
    desc: 'A heavy, solid brass pocket compass. Essential for the explorer who refuses to rely entirely on digital signals.'
  },
  {
    id: 'prod-08',
    name: 'Fountain Pen',
    price: 210,
    image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?q=80&w=1000&auto=format&fit=crop',
    desc: 'A meticulously crafted fountain pen with an 18k gold nib. Brings the art of handwritten correspondence back to life.'
  }
];

// ============================================
// UI FEEDBACK: Toasts
// ============================================
function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = msg;
    
    container.appendChild(toast);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideDownFade 0.4s forwards';
        setTimeout(() => toast.remove(), 400);
    }, 2800);
}

// ============================================
// LOAD PRODUCTS FROM SUPABASE
// ============================================
async function loadProducts() {
    if (!supabaseClient) return; // No Supabase — keep hardcoded data

    try {
        const { data, error } = await supabaseClient
            .from('products')
            .select('*');

        if (error) {
            console.error('❌ Supabase fetch error:', error.message);
            showToast('Failed to load products. Using local data.');
            renderHomepageGrid();
            renderStoreGrid();
            return; // Fallback to hardcoded
        }

        if (!data || data.length === 0) {
            console.warn('⚠️ No products in Supabase — using local data');
            showToast('Failed to load products. Using local data.');
            renderHomepageGrid();
            renderStoreGrid();
            return;
        }

        // Map Supabase columns to our internal format with validation
        productsData = data.map(p => ({
            id: p.id,
            name: p.name || 'Unknown Product',
            price: typeof p.price === 'number' ? p.price : 0,
            image: p.image || 'assets/placeholder.png', // Needs a fallback image
            desc: p.description || ''
        }));

        console.log(`✅ Loaded ${productsData.length} products from Supabase`);

        // Re-render the homepage grid with live data
        renderHomepageGrid();
        // Re-render the store modal grid  
        renderStoreGrid();

    } catch (err) {
        console.error('❌ Supabase connection failed:', err);
        showToast('Connection failed. Using local data.');
        // Re-render local data as fallback to clear skeletons
        renderHomepageGrid();
        renderStoreGrid();
    }
}

// Render Skeleton Initial State
function renderSkeletons() {
    const skeletonHtml = Array(4).fill(0).map((_, i) => `
        <div class="product-card skeleton d-delay-${i}">
            <div class="product-inner">
                <div class="product-img-wrapper"></div>
                <div class="product-info">
                    <span class="product-name"></span>
                    <span class="product-price"></span>
                </div>
            </div>
        </div>
    `).join('');
    
    const homeGrid = document.getElementById('homepage-grid');
    if (homeGrid) homeGrid.innerHTML = skeletonHtml;
    
    const storeGrid = document.getElementById('store-grid');
    if (storeGrid) storeGrid.innerHTML = skeletonHtml;
}

// ============================================
// SINGLE SOURCE OF TRUTH: Cart State Manager
// ============================================
// Every cart mutation flows through: mutate state → updateCart()
// updateCart() is the ONLY function that touches the DOM and localStorage.

let cartState = JSON.parse(localStorage.getItem('retroCart')) || [];

function updateCart() {
    // 1. Persist to localStorage
    localStorage.setItem('retroCart', JSON.stringify(cartState));

    // 2. Update nav badge
    const cartBtn = document.querySelector('.cart-btn');
    const totalCount = cartState.reduce((sum, item) => sum + item.quantity, 0);
    if(cartBtn) cartBtn.innerText = `Cart (${totalCount})`;

    // 3. Render cart items
    const cartItems = document.getElementById('cart-items');
    const subtotalEl = document.getElementById('cart-subtotal-val');
    const checkoutBtn = document.getElementById('checkout-btn');

    if (cartState.length === 0) {
        if(cartItems) cartItems.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
        if(subtotalEl) subtotalEl.innerText = '$0';
        // Disable checkout when empty
        if(checkoutBtn) {
            checkoutBtn.classList.add('disabled');
            checkoutBtn.setAttribute('aria-disabled', 'true');
        }
        return;
    }

    // Enable checkout when items exist
    if(checkoutBtn) {
        checkoutBtn.classList.remove('disabled');
        checkoutBtn.removeAttribute('aria-disabled');
    }

    let html = '';
    let totalValue = 0;
    cartState.forEach(item => {
        totalValue += (item.price * item.quantity);
        html += `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${item.price.toLocaleString()}</div>
                <div class="cart-item-actions">
                    <div class="qty-controls">
                        <button class="qty-btn" onclick="updateQty('${item.id}', -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
                    </div>
                    <button class="remove-btn" onclick="removeFromCart('${item.id}')">Remove</button>
                </div>
            </div>
        </div>
        `;
    });
    if(cartItems) cartItems.innerHTML = html;
    if(subtotalEl) subtotalEl.innerText = `$${totalValue.toLocaleString()}`;
}

// Keep legacy alias so existing calls don't break
const updateCartDOM = updateCart;
const saveCart = () => {}; // No-op — updateCart handles persistence

window.updateQty = (id, delta) => {
    const item = cartState.find(x => x.id === id);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
        window.removeFromCart(id);
    } else {
        updateCart();
    }
};

window.removeFromCart = (id) => {
    cartState = cartState.filter(x => x.id !== id);
    updateCart();
    showToast('Item removed from cart');
};

function addToCart(productId, btnElement) {
    const productDef = productsData.find(x => x.id === productId);
    if (!productDef) return;

    // Loading feedback on the button
    if(btnElement) {
        const originalText = btnElement.innerText;
        btnElement.innerText = 'Adding…';
        btnElement.style.pointerEvents = 'none';
        setTimeout(() => {
            btnElement.innerText = originalText;
            btnElement.style.pointerEvents = '';
        }, 600);
    }

    const existing = cartState.find(x => x.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cartState.push({ ...productDef, quantity: 1 });
    }
    updateCart();
    showToast(`${productDef.name} added to cart`);
}

function showToast(msg) {
    const toastContainer = document.getElementById('toast-container');
    if(!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = msg;
    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
    // Lenis Smooth Scroll
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smooth: true,
    });
    window.lenis = lenis; // Expose globally 

    // Global Mouse Tracker for Studio Spotlight Parallax
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    let spotlightX = mouseX;
    let spotlightY = mouseY;
    const spotlight = document.querySelector('.studio-spotlight');

    function raf(time) {
        lenis.raf(time);
        
        // Studio Spotlight Interpolation
        if (spotlight) {
            // Smooth lerp math
            spotlightX += (mouseX - spotlightX) * 0.1;
            spotlightY += (mouseY - spotlightY) * 0.1;
            spotlight.style.transform = `translate3d(calc(${spotlightX}px - 50%), calc(${spotlightY}px - 50%), 0)`;
        }
        
        // Physics Loop: Velocity Skew & Depth Parallax
        const velocity = window.lenis.velocity || 0;
        const skew = Math.max(-5, Math.min(5, velocity * 0.15)); // Skew limit
        
        document.querySelectorAll('.product-card').forEach(card => {
            // 1. Jelly Velocity Skew on entire wrapper
            card.style.transform = `skewY(${skew}deg)`;
            
            // 2. Deep Window Parallax on internal layer
            const rect = card.getBoundingClientRect();
            if(rect.top < window.innerHeight && rect.bottom > 0) {
                const center = rect.top + rect.height / 2;
                const screenCenter = window.innerHeight / 2;
                const diff = center - screenCenter;
                
                const parallaxLayer = card.querySelector('.parallax-layer');
                if(parallaxLayer) {
                    const yOffset = diff * 0.1; // 10% parallax shift
                    parallaxLayer.style.transform = `translateY(${yOffset}px)`;
                }
            }
        });

        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // 3. 3D Magnetic Tilt Initialization function
    window.init3DTilt = () => {
        document.querySelectorAll('.product-card').forEach(card => {
            const inner = card.querySelector('.product-inner');
            if(!inner) return;

            // Remove old listeners to prevent duplicates
            inner.onmousemove = null;
            inner.onmouseleave = null;

            inner.onmousemove = (e) => {
                const rect = inner.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const xNorm = (x / rect.width) * 2 - 1; 
                const yNorm = (y / rect.height) * 2 - 1; 

                const rotateX = yNorm * -12; // Modulate tilt severity
                const rotateY = xNorm * 12;

                inner.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
                
                const glare = inner.querySelector('.card-glare');
                if(glare) {
                    glare.style.opacity = '1';
                    glare.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,0.3) 0%, transparent 60%)`;
                }
            };

            inner.onmouseleave = () => {
                inner.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
                const glare = inner.querySelector('.card-glare');
                if(glare) glare.style.opacity = '0';
            };
        });
    };

    // Custom Cursor with Event Delegation (Performance fix)
    const cursor = document.querySelector('.custom-cursor');
    if(cursor) {
        document.addEventListener('mousemove', (e) => {
            cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
        });
        
        document.addEventListener('mouseover', (e) => {
            if (e.target.closest('a, button, .product-card, .close-btn, .qty-btn, .remove-btn')) {
                cursor.classList.add('hover');
            }
        });
        
        document.addEventListener('mouseout', (e) => {
            if (e.target.closest('a, button, .product-card, .close-btn, .qty-btn, .remove-btn')) {
                cursor.classList.remove('hover');
            }
        });
    }

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    window.observeElements = () => {
        const revealElements = document.querySelectorAll('.reveal-up, .curtain-reveal');
        revealElements.forEach(el => revealObserver.observe(el));
    };
    window.observeElements();

    const heroTitle = document.querySelector('.hero-title');
    const heroSubtitle = document.querySelector('.hero-subtitle');
    const heroBtn = document.querySelector('.hero-content .btn');

    if(heroTitle) {
        heroTitle.style.opacity = '0';
        heroTitle.style.transform = 'translateY(30px)';
        heroTitle.style.transition = 'all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) 0.2s';
    }
    
    if(heroSubtitle) {
        heroSubtitle.style.opacity = '0';
        heroSubtitle.style.transform = 'translateY(20px)';
        heroSubtitle.style.transition = 'all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) 0.4s';
    }
    
    if(heroBtn) {
        heroBtn.style.opacity = '0';
        heroBtn.style.transform = 'translateY(15px)';
        heroBtn.style.transition = 'all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) 0.6s';
    }

    setTimeout(() => {
        if(heroTitle) {
            heroTitle.style.opacity = '1';
            heroTitle.style.transform = 'translateY(0)';
        }
        if(heroSubtitle) {
            heroSubtitle.style.opacity = '0.9';
            heroSubtitle.style.transform = 'translateY(0)';
        }
        if(heroBtn) {
            heroBtn.style.opacity = '1';
            heroBtn.style.transform = 'translateY(0)';
        }
    }, 100);

    const exploreBtn = document.querySelector('a[href="#collection"]');
    if(exploreBtn) {
        exploreBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if(window.lenis) {
                window.lenis.scrollTo('#collection', { duration: 1.5, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
            }
        });
    }

    // --- UI Interactions ---

    const cartSidebar = document.getElementById('cart-sidebar');
    const accountModal = document.getElementById('account-modal');
    const productModal = document.getElementById('product-modal');
    const storyModal = document.getElementById('story-modal');
    const storeModal = document.getElementById('store-modal');
    const journalModal = document.getElementById('journal-modal');
    const sidebarOverlay = document.querySelector('.sidebar-overlay');
    
    // Global Close All
    window.closeAllModals = () => {
        if(cartSidebar) cartSidebar.classList.remove('active');
        if(accountModal) accountModal.classList.remove('active');
        if(productModal) productModal.classList.remove('active');
        if(storyModal) storyModal.classList.remove('active');
        if(storeModal) storeModal.classList.remove('active');
        if(journalModal) journalModal.classList.remove('active');
        if(sidebarOverlay) sidebarOverlay.classList.remove('active');
    };

    const accountBtn = document.querySelector('.account-btn');
    const theCartBtn = document.querySelector('.cart-btn');

    if(theCartBtn) {
        theCartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            cartSidebar.classList.add('active');
            sidebarOverlay.classList.add('active');
        });
    }

    if(document.getElementById('close-pdp')) {
        document.getElementById('close-pdp').addEventListener('click', (e) => {
            e.preventDefault();
            if(productModal) productModal.classList.remove('active');
        });
    }

    if(document.getElementById('close-story')) {
        document.getElementById('close-story').addEventListener('click', () => {
            if(storyModal) storyModal.classList.remove('active');
        });
    }

    if(document.getElementById('close-store')) {
        document.getElementById('close-store').addEventListener('click', () => {
            if(storeModal) storeModal.classList.remove('active');
        });
    }

    if(document.getElementById('close-account')) document.getElementById('close-account').addEventListener('click', closeAllModals);
    if(document.getElementById('close-cart')) document.getElementById('close-cart').addEventListener('click', closeAllModals);
    if(document.getElementById('close-pdp')) document.getElementById('close-pdp').addEventListener('click', closeAllModals);
    if(document.getElementById('close-story')) document.getElementById('close-story').addEventListener('click', closeAllModals);
    if(document.getElementById('close-journal')) document.getElementById('close-journal').addEventListener('click', closeAllModals);
    if(sidebarOverlay) sidebarOverlay.addEventListener('click', closeAllModals);

    const storyBtn = document.querySelector('.story-btn');
    if(storyBtn) {
        storyBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if(storyModal) storyModal.classList.add('active');
        });
    }

    // Homepage Product Card Quick Actions (dynamically rendered)
    function bindCardEvents(container) {
        const productModal = document.getElementById('product-modal');
        container.querySelectorAll('.product-card').forEach(card => {
            const quickAddBtn = card.querySelector('.btn-add');
            if(quickAddBtn) {
                quickAddBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    addToCart(card.dataset.id, e.target);
                });
            }
            
            card.addEventListener('click', (e) => {
                e.preventDefault();
                const productId = card.dataset.id;
                const product = productsData.find(x => x.id === productId);
                if(!product) return;

                // Populate Modal
                document.getElementById('pdp-image').src = product.image;
                document.getElementById('pdp-title').innerText = product.name;
                document.getElementById('pdp-price').innerText = `$${product.price.toLocaleString()}`;
                document.getElementById('pdp-desc').innerText = product.desc;
                
                const pdpAddBtn = document.getElementById('btn-add-pdp');
                pdpAddBtn.onclick = () => {
                    addToCart(product.id, pdpAddBtn);
                };

                // Show Modal
                productModal.classList.add('active');
            });
        });
    }

    // Shared card HTML template
    function buildCardHTML(product, index) {
        const delayClass = `d-delay-${index % 4}`;
        return `
            <a href="#" class="product-card reveal-up ${delayClass}" data-id="${product.id}">
                <div class="product-inner">
                    <div class="product-img-wrapper">
                        <div class="parallax-layer">
                            <img src="${product.image}" alt="${product.name}" class="product-img">
                        </div>
                        <div class="card-glare"></div>
                        <div class="product-overlay">
                            <span class="btn-add">Quick Add</span>
                        </div>
                    </div>
                    <div class="product-info">
                        <span class="product-name">${product.name}</span>
                        <span class="product-price">$${product.price.toLocaleString()}</span>
                    </div>
                </div>
            </a>
        `;
    }

    // Render Homepage Grid (first 4 products)
    window.renderHomepageGrid = () => {
        const grid = document.getElementById('homepage-grid');
        if(!grid) return;
        const displayProducts = productsData.slice(0, 4);
        grid.innerHTML = displayProducts.map((p, i) => buildCardHTML(p, i)).join('');
        bindCardEvents(grid);
        window.observeElements();
        window.init3DTilt();
    };

    // Render Store Modal Grid (all products)
    window.renderStoreGrid = () => {
        const grid = document.getElementById('store-grid');
        if(!grid) return;
        grid.innerHTML = productsData.map((p, i) => buildCardHTML(p, i)).join('');
        bindCardEvents(grid);
        window.observeElements();
        window.init3DTilt();
    };

    // --- Footer Interactions ---

    const subForm = document.getElementById('subscribe-form');
    if(subForm) {
        subForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = subForm.querySelector('input');
            if(input.value) {
                showToast('Thanks for subscribing!');
                input.value = '';
            }
        });
    }

    document.querySelectorAll('.store-btn-footer').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            if(storeModal) {
                 storeModal.classList.add('active');
            }
        });
    });

    document.querySelectorAll('.coming-soon-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const journalModal = document.getElementById('journal-modal');
            if(journalModal) journalModal.classList.add('active');
        });
    });

    // Journal Modal Close handler
    const closeJournal = document.getElementById('close-journal');
    if(closeJournal) {
        closeJournal.addEventListener('click', closeAllModals);
    }

    document.querySelectorAll('.story-btn-footer').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            if(storyModal) storyModal.classList.add('active');
        });
    });

    // View All Products Open
    const viewAllBtn = document.getElementById('view-all-btn');
    if(viewAllBtn) {
        viewAllBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if(storeModal) {
                 storeModal.classList.add('active');
            }
        });
    }
    
    // Account Modal Open
    const theNavAccountBtn = document.querySelector('.account-btn');
    if(theNavAccountBtn) {
        theNavAccountBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const accountModal = document.getElementById('account-modal');
            if(accountModal) accountModal.classList.add('active');
            const sidebarOverlay = document.querySelector('.sidebar-overlay');
            if(sidebarOverlay) sidebarOverlay.classList.add('active'); // show overlay to blur background
        });
    }
    
    // Account Sign In Form
    const accountForm = document.querySelector('.account-form');
    if(accountForm) {
        accountForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Stop page refresh
            window.closeAllModals();
            showToast('Successfully signed in.');
        });
    }

    // Fake Checkout Handler
    const checkoutBtn = document.getElementById('checkout-btn');
    if(checkoutBtn) {
        checkoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if(cartState.length === 0) return; // Hard block if empty
            showToast('This is a demo store — thanks for exploring!');
            window.closeAllModals();
        });
    }

    // Initial UI Setup
    updateCartDOM(); // initialize cart UI
    
    // Show Skeletons to prevent layout shift
    renderSkeletons();

    // Load products from Supabase (will re-render if successful, or fallback)
    loadProducts();
});
