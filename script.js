// Data produk (dalam implementasi nyata, data ini akan diambil dari database)
const products = [
    {
        id: 1,
        name: "1m koin via mitos",
        description: "1m koin",
        price: 15000,
        image: "mitos.jpeg"
    },
    {
        id: 2,
        name: "joki astral rod",
        description: "astral rod",
        price: 15000,
        image: "Astral.jpg"
    },
    {
        id: 3,
        name: "joki ares rod",
        description: "ares rod",
        price:25000,
        image: "Ares.jpg"
    },
    {
        id: 4,
        name: "ghostfhin (wajib punya ares)",
        description: "ghostfhin",
        price: 60000,
        image: "ghsfin.jpg"
    },
    {
        id: 5,
        name: "El maja",
        description: "Maja",
        price: 40000,
        image: "maja.jpeg"
    },
    {
        id: 6,
        name: "afk 1hari",
        description: "afk per 1hari",
        price: 10000,
        image: "afk.png"
    }
];

// Elemen DOM
const productsContainer = document.getElementById('products-container');
const productModal = document.getElementById('product-modal');
const qrisModal = document.getElementById('qris-modal');
const loading = document.getElementById('loading');
const successMessage = document.getElementById('success-message');
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

// Variabel untuk menyimpan data sementara
let selectedProduct = null;
let username = '';

// Inisialisasi website
document.addEventListener('DOMContentLoaded', function() {
    // Load produk
    loadProducts();
    
    // Setup event listeners
    setupEventListeners();
});

// Fungsi untuk memuat produk ke halaman
function loadProducts() {
    productsContainer.innerHTML = '';
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-details">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="price">Rp ${product.price.toLocaleString('id-ID')}</div>
                <button class="btn-primary" data-id="${product.id}">Beli Sekarang</button>
            </div>
        `;
        
        productsContainer.appendChild(productCard);
    });
    
    // Tambahkan event listener untuk tombol beli
    document.querySelectorAll('.product-card .btn-primary').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            openProductModal(productId);
        });
    });
}

// Fungsi untuk setup event listeners
function setupEventListeners() {
    // Toggle menu mobile
    navToggle.addEventListener('click', function() {
        navMenu.classList.toggle('active');
    });
    
    // Tutup modal saat klik close
    document.querySelectorAll('.close-modal').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            closeAllModals();
        });
    });
    
    // Tutup modal saat klik di luar konten modal
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
    
    // Tombol beli sekarang di modal produk
    document.getElementById('buy-now').addEventListener('click', function() {
        processPurchase();
    });
    
    // Tombol konfirmasi pembayaran
    document.getElementById('confirm-payment').addEventListener('click', function() {
        confirmPayment();
    });
    
    // Tombol tutup pesan sukses
    document.getElementById('close-success').addEventListener('click', function() {
        successMessage.style.display = 'none';
    });
    
    // Smooth scroll untuk navigasi
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                // Tutup menu mobile jika terbuka
                navMenu.classList.remove('active');
                
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Fungsi untuk membuka modal produk
function openProductModal(productId) {
    selectedProduct = products.find(product => product.id === productId);
    
    if (selectedProduct) {
        document.getElementById('modal-img').src = selectedProduct.image;
        document.getElementById('modal-title').textContent = selectedProduct.name;
        document.getElementById('modal-description').textContent = selectedProduct.description;
        document.getElementById('modal-price').textContent = `Rp ${selectedProduct.price.toLocaleString('id-ID')}`;
        
        // Reset form
        document.getElementById('username').value = '';
        
        productModal.style.display = 'block';
    }
}

// Fungsi untuk memproses pembelian
function processPurchase() {
    username = document.getElementById('username').value.trim();
    
    if (!username) {
        alert('Masukkan username Roblox Anda!');
        return;
    }
    
    // Tutup modal produk dan buka modal pembayaran
    productModal.style.display = 'none';
    openQRISModal();
}

// Fungsi untuk membuka modal pembayaran QRIS
function openQRISModal() {
    document.getElementById('payment-item').textContent = `Item: ${selectedProduct.name}`;
    document.getElementById('payment-amount').textContent = `Jumlah: Rp ${selectedProduct.price.toLocaleString('id-ID')}`;
    document.getElementById('payment-username').textContent = `Username: ${username}`;
    
    qrisModal.style.display = 'block';
}

// Fungsi untuk konfirmasi pembayaran
function confirmPayment() {
    // Tampilkan loading
    qrisModal.style.display = 'none';
    loading.style.display = 'flex';
    
    // Simulasi proses pembayaran (dalam implementasi nyata, ini akan berkomunikasi dengan server)
    setTimeout(function() {
        // Sembunyikan loading
        loading.style.display = 'none';
        
        // Tampilkan pesan sukses
        successMessage.style.display = 'flex';
        
        // Reset data
        selectedProduct = null;
        username = '';
    }, 3000);
}

// Fungsi untuk menutup semua modal
function closeAllModals() {
    productModal.style.display = 'none';
    qrisModal.style.display = 'none';
    loading.style.display = 'none';
}

// Animasi scroll untuk navbar
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.boxShadow = 'none';
    }
});