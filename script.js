// =============================================
// KONFIGURASI FIREBASE
// =============================================
const firebaseConfig = {
    apiKey: "AIzaSyAmmpzGWPBCoBwM0Fs02vpMy7N1zWEK7NB",
    authDomain: "fishit-shop.firebaseapp.com",
    projectId: "fishit-shop", 
    storageBucket: "fishit-shop.firebasestorage.app",
    messagingSenderId: "117587659998",
    appId: "1:117587659998:web:d71fbf7491e9141edf464f"
};

// Inisialisasi Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Data produk
const products = [
    {
        id: 1,
        name: "1m koin via mitos",
        description: "1m koin",
        price: 15000,
        image: "mitos.jpeg",
        stock: 10
    },
    {
        id: 2,
        name: "joki astral rod",
        description: "astral rod",
        price: 15000,
        image: "Astral.jpg",
        stock: 5
    },
    {
        id: 3,
        name: "joki ares rod",
        description: "ares rod",
        price: 25000,
        image: "Ares.jpg",
        stock: 8
    },
    {
        id: 4,
        name: "ghostfhin (wajib punya ares)",
        description: "ghostfhin",
        price: 60000,
        image: "ghsfin.jpg",
        stock: 3
    },
    {
        id: 5,
        name: "El maja",
        description: "Maja",
        price: 40000,
        image: "maja.jpeg",
        stock: 7
    },
    {
        id: 6,
        name: "afk 1hari",
        description: "afk per 1hari",
        price: 10000,
        image: "afk.png",
        stock: 20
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
let currentTransactionId = null;

// Inisialisasi website
document.addEventListener('DOMContentLoaded', function() {
    // Coba load produk dari Firebase, jika tidak berhasil gunakan data lokal
    if (typeof db !== 'undefined') {
        loadProductsFromFirebase();
    } else {
        loadProducts();
    }
    
    // Setup event listeners
    setupEventListeners();
});

// =============================================
// FUNGSI FIREBASE
// =============================================

// Load produk dari Firebase
async function loadProductsFromFirebase() {
    try {
        console.log("Memuat produk dari Firebase...");
        const snapshot = await db.collection('products').get();
        
        if (!snapshot.empty) {
            const firebaseProducts = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            // Update products array dengan data dari Firebase
            products.length = 0; // Clear array
            firebaseProducts.forEach(prod => products.push(prod));
        }
        
        loadProducts();
        console.log("Produk berhasil dimuat dari Firebase");
        
    } catch (error) {
        console.error("Error loading products from Firebase:", error);
        console.log("Menggunakan data produk lokal...");
        loadProducts();
    }
}

// Simpan transaksi ke Firebase
async function saveTransactionToFirebase(productData) {
    try {
        const transactionData = {
            product_id: productData.id,
            product_name: productData.name,
            username: username,
            amount: productData.price,
            status: 'pending',
            created_at: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        const docRef = await db.collection('transactions').add(transactionData);
        console.log("Transaksi tersimpan dengan ID:", docRef.id);
        return docRef.id;
        
    } catch (error) {
        console.error("Error saving transaction:", error);
        return null;
    }
}

// Update status transaksi di Firebase
async function updateTransactionStatus(transactionId, status) {
    try {
        await db.collection('transactions').doc(transactionId).update({
            status: status,
            updated_at: firebase.firestore.FieldValue.serverTimestamp()
        });
        return true;
    } catch (error) {
        console.error("Error updating transaction:", error);
        return false;
    }
}

// Update stok produk di Firebase
async function updateProductStock(productId, newStock) {
    try {
        await db.collection('products').doc(productId).update({
            stock: newStock
        });
        return true;
    } catch (error) {
        console.error('Error updating stock:', error);
        return false;
    }
}

// =============================================
// FUNGSI UTAMA
// =============================================

// Fungsi untuk memuat produk ke halaman
function loadProducts() {
    productsContainer.innerHTML = '';
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='https://cdn-icons-png.flaticon.com/512/2748/2748558.png'">
            </div>
            <div class="product-details">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-meta">
                    <div class="price">Rp ${product.price.toLocaleString('id-ID')}</div>
                    ${product.stock !== undefined ? `<div class="stock">Stok: ${product.stock}</div>` : ''}
                </div>
                <button class="btn-primary" data-id="${product.id}" ${product.stock === 0 ? 'disabled' : ''}>
                    ${product.stock === 0 ? 'Habis' : 'Beli Sekarang'}
                </button>
            </div>
        `;
        
        productsContainer.appendChild(productCard);
    });
    
    // Tambahkan event listener untuk tombol beli
    document.querySelectorAll('.product-card .btn-primary:not(:disabled)').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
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
        closeAllModals();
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
    selectedProduct = products.find(product => product.id == productId);
    
    if (selectedProduct) {
        document.getElementById('modal-img').src = selectedProduct.image;
        document.getElementById('modal-title').textContent = selectedProduct.name;
        document.getElementById('modal-description').textContent = selectedProduct.description;
        document.getElementById('modal-price').textContent = `Rp ${selectedProduct.price.toLocaleString('id-ID')}`;
        
        // Tampilkan info stok jika ada
        const existingStockInfo = document.querySelector('.stock-info');
        if (existingStockInfo) {
            existingStockInfo.remove();
        }
        
        if (selectedProduct.stock !== undefined) {
            const stockInfo = document.createElement('div');
            stockInfo.className = 'stock-info';
            stockInfo.innerHTML = `Stok tersisa: <strong>${selectedProduct.stock}</strong>`;
            stockInfo.style.marginBottom = '15px';
            stockInfo.style.padding = '8px 12px';
            stockInfo.style.backgroundColor = selectedProduct.stock < 3 ? '#ffe6e6' : '#e6ffe6';
            stockInfo.style.borderRadius = '5px';
            stockInfo.style.border = selectedProduct.stock < 3 ? '1px solid #ffcccc' : '1px solid #ccffcc';
            
            document.querySelector('.modal-details').insertBefore(
                stockInfo, 
                document.querySelector('.form-group')
            );
        }
        
        // Reset form
        document.getElementById('username').value = '';
        
        productModal.style.display = 'block';
    }
}

// Fungsi untuk memproses pembelian
async function processPurchase() {
    username = document.getElementById('username').value.trim();
    
    if (!username) {
        alert('Masukkan username Roblox Anda!');
        return;
    }
    
    if (!selectedProduct) {
        alert('Produk tidak ditemukan!');
        return;
    }
    
    // Cek stok jika ada
    if (selectedProduct.stock !== undefined && selectedProduct.stock <= 0) {
        alert('Maaf, stok produk ini habis!');
        return;
    }
    
    // Simpan transaksi ke Firebase jika tersedia
    if (typeof db !== 'undefined') {
        currentTransactionId = await saveTransactionToFirebase(selectedProduct);
        if (!currentTransactionId) {
            alert('Gagal menyimpan transaksi. Coba lagi!');
            return;
        }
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
async function confirmPayment() {
    // Tampilkan loading
    qrisModal.style.display = 'none';
    loading.style.display = 'flex';
    
    try {
        // Simulasi proses pembayaran
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Update status transaksi di Firebase jika ada
        if (typeof db !== 'undefined' && currentTransactionId) {
            const success = await updateTransactionStatus(currentTransactionId, 'completed');
            
            if (success && selectedProduct.stock !== undefined) {
                // Kurangi stok produk di Firebase
                await updateProductStock(selectedProduct.id, selectedProduct.stock - 1);
                
                // Update stok di array lokal
                selectedProduct.stock -= 1;
            }
        }
        
        // Tampilkan pesan sukses
        loading.style.display = 'none';
        successMessage.style.display = 'flex';
        
        // Refresh tampilan produk untuk update stok
        loadProducts();
        
    } catch (error) {
        console.error('Payment error:', error);
        loading.style.display = 'none';
        alert('Terjadi kesalahan saat memproses pembayaran!');
        qrisModal.style.display = 'block';
    }
}

// Fungsi untuk menutup semua modal
function closeAllModals() {
    productModal.style.display = 'none';
    qrisModal.style.display = 'none';
    loading.style.display = 'none';
    successMessage.style.display = 'none';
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