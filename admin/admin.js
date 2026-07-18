// ==========================================
// ⚙️ CONFIGURATION (Replace with your details)
// ==========================================
const SUPABASE_URL = 'https://tfegdyduhcdmjqzqbdrg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRmZWdkeWR1aGNkbWpxenFiZHJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyMjA5NjUsImV4cCI6MjA5OTc5Njk2NX0.zhW7AW79ZP_FONKeIKD1zg0jhbALyHL9EqY5dayj-2Y';
const STORAGE_BUCKET_NAME = 'crochet-images';
const PRODUCTS_TABLE = 'crochets';
const ADMIN_EMAIL = 'admin@chefycrochets.com';
const ADMIN_PASSWORD = 'chefycrotchets@26!';
const INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 3;
const LOCKOUT_DURATION_MS = 30 * 1000;
// ==========================================

let supabaseClient = null;
let adminUnlocked = false;
let inactivityTimer = null;
let failedLoginAttempts = 0;
let loginLockedUntil = 0;

// DOM Elements
const loginWrapper = document.getElementById('login-wrapper');
const dashboardWrapper = document.getElementById('dashboard-wrapper');
const loginForm = document.getElementById('login-form');
const loginEmail = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');

const adminUserEmail = document.getElementById('admin-user-email');
const btnLogout = document.getElementById('btn-logout');

const productForm = document.getElementById('product-form');
const prodTitle = document.getElementById('prod-title');
const prodDescription = document.getElementById('prod-description');
const prodPrice = document.getElementById('prod-price');
const prodWhatsapp = document.getElementById('prod-whatsapp');
const prodCustomizationNote = document.getElementById('prod-customization-note');
const prodImage = document.getElementById('prod-image');

const fileUploadZone = document.getElementById('file-upload-zone');
const uploadZoneContent = document.getElementById('upload-zone-content');
const imagePreviewContainer = document.getElementById('image-preview-container');
const imagePreview = document.getElementById('image-preview');
const btnRemovePreview = document.getElementById('btn-remove-preview');

const uploadProgressContainer = document.getElementById('upload-progress-container');
const uploadProgressBar = document.getElementById('upload-progress-bar');
const btnSubmitProduct = document.getElementById('btn-submit-product');

const productCount = document.getElementById('product-count');
const listLoading = document.getElementById('list-loading');
const listEmpty = document.getElementById('list-empty');
const productsListGrid = document.getElementById('products-list-grid');
const toastContainer = document.getElementById('toast-container');

// State Variables
let currentFile = null;

async function ensureAdminSession() {
    const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();
    if (sessionError) throw sessionError;
    if (session) return session;

    return { user: { email: ADMIN_EMAIL } };
}

// Initialize Supabase Client
function init() {
    if (!SUPABASE_URL || SUPABASE_URL === 'YOUR_SUPABASE_URL' || !SUPABASE_ANON_KEY || SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY') {
        showToast('Please configure your SUPABASE_URL and SUPABASE_ANON_KEY at the top of admin.js', 'error');
        return;
    }

    try {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
                detectSessionInUrl: false
            }
        });
        setupAuthListener();
        setupEventListeners();
        setupInactivityLock();
        hideAdminDashboard();
    } catch (e) {
        console.error('Supabase initialization failed:', e);
        showToast('Failed to connect to Supabase. Check credentials.', 'error');
    }
}

function showAdminDashboard(email) {
    loginWrapper.classList.add('hidden');
    dashboardWrapper.classList.remove('hidden');
    adminUserEmail.textContent = email;
    adminUnlocked = true;
    resetInactivityTimer();
    loadProducts();
}

function hideAdminDashboard() {
    adminUnlocked = false;
    clearTimeout(inactivityTimer);
    inactivityTimer = null;
    loginWrapper.classList.remove('hidden');
    dashboardWrapper.classList.add('hidden');
    productsListGrid.innerHTML = '';
}

function resetInactivityTimer() {
    clearTimeout(inactivityTimer);
    if (!adminUnlocked) return;
    inactivityTimer = setTimeout(() => {
        lockAdmin('Session locked due to inactivity. Please sign in again.');
    }, INACTIVITY_TIMEOUT_MS);
}

function lockAdmin(message = 'Session locked. Please sign in again.') {
    hideAdminDashboard();
    loginForm.reset();
    showToast(message, 'info');
}

function setupInactivityLock() {
    const activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    activityEvents.forEach((eventName) => {
        document.addEventListener(eventName, resetInactivityTimer, { passive: true });
    });
}

// Listen to Auth State Changes (Login/Logout Session state)
function setupAuthListener() {
    if (!supabaseClient?.auth) return;

    supabaseClient.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') {
            lockAdmin('You were signed out. Please sign in again.');
        } else if (session && adminUnlocked) {
            showAdminDashboard(session.user.email);
        }
    });
}

// Set up UI Event Listeners
function setupEventListeners() {
    // Auth Form
    loginForm.addEventListener('submit', handleLogin);
    btnLogout.addEventListener('click', handleLogout);
    
    // File upload preview
    prodImage.addEventListener('change', handleFileSelect);
    btnRemovePreview.addEventListener('click', removeFileSelection);
    
    // Product creation form
    productForm.addEventListener('submit', handleProductSubmit);
}

// Handle Admin Sign In
async function handleLogin(e) {
    e.preventDefault();
    const email = loginEmail.value.trim();
    const password = loginPassword.value.trim();

    const now = Date.now();
    if (loginLockedUntil > now) {
        const remainingSeconds = Math.ceil((loginLockedUntil - now) / 1000);
        showToast(`Too many failed attempts. Try again in ${remainingSeconds}s.`, 'error');
        return;
    }

    if (loginLockedUntil && loginLockedUntil <= now) {
        loginLockedUntil = 0;
        failedLoginAttempts = 0;
    }

    const isAdminCredentials = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD;

    if (!isAdminCredentials) {
        failedLoginAttempts += 1;
        if (failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
            loginLockedUntil = Date.now() + LOCKOUT_DURATION_MS;
            failedLoginAttempts = 0;
            showToast('Too many failed attempts. Please wait 30 seconds before trying again.', 'error');
            loginForm.reset();
            return;
        }
        showToast('Only the configured admin credentials are accepted.', 'error');
        return;
    }

    try {
        await supabaseClient.auth.signInWithPassword({ email, password });
    } catch (error) {
        console.warn('Supabase auth was unavailable or the admin user is not present; continuing with the local admin gate.', error);
    }

    failedLoginAttempts = 0;
    loginLockedUntil = 0;
    showAdminDashboard(email);
    loginForm.reset();
    showToast('Signed in successfully!', 'success');
}

// Handle Admin Sign Out
async function handleLogout() {
    if (!adminUnlocked) {
        hideAdminDashboard();
        loginForm.reset();
        return;
    }

    try {
        await supabaseClient.auth.signOut();
    } catch (error) {
        console.warn('Supabase sign-out was skipped; clearing the local admin lock instead.', error);
    }

    failedLoginAttempts = 0;
    loginLockedUntil = 0;
    hideAdminDashboard();
    loginForm.reset();
    showToast('Signed out successfully.', 'success');
}

// Handle Image Selection and Render Preview
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        showToast('Please select image files only.', 'error');
        removeFileSelection();
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showToast('File size must be under 10MB.', 'error');
        removeFileSelection();
        return;
    }

    currentFile = file;
    const reader = new FileReader();
    reader.onload = (event) => {
        imagePreview.src = event.target.result;
        uploadZoneContent.classList.add('hidden');
        imagePreviewContainer.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
}

// Clear Image Selection
function removeFileSelection(e) {
    if (e) e.stopPropagation();
    currentFile = null;
    prodImage.value = '';
    imagePreview.src = '';
    imagePreviewContainer.classList.add('hidden');
    uploadZoneContent.classList.remove('hidden');
}

// Submit Product Form: Upload image + Write Database record
async function handleProductSubmit(e) {
    e.preventDefault();
    if (!currentFile) {
        showToast('Please select a product image.', 'error');
        return;
    }

    const title = prodTitle.value.trim();
    const description = prodDescription.value.trim();
    const price = prodPrice.value.trim();
    const customizationNote = prodCustomizationNote.value.trim();
    
    // Auto-generate WhatsApp message if blank
    let whatsappText = prodWhatsapp.value.trim();
    if (!whatsappText) {
        whatsappText = `Hi! I want to order the ${title} (${price})`;
    }

    btnSubmitProduct.disabled = true;
    uploadProgressContainer.classList.remove('hidden');
    uploadProgressBar.style.width = '20%'; // Indeterminate start

    const fileExt = currentFile.name.split('.').pop();
    const sanitizedTitle = title.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
    const uniquePath = `${sanitizedTitle}_${Date.now()}.${fileExt}`;

    try {
        await ensureAdminSession();

        // Step 1: Upload picture to Supabase Storage Bucket 'crochet-images'
        const { data: uploadData, error: uploadError } = await supabaseClient.storage
            .from(STORAGE_BUCKET_NAME)
            .upload(uniquePath, currentFile, {
                cacheControl: '3600',
                upsert: false
            });

        if (uploadError) throw uploadError;
        
        uploadProgressBar.style.width = '60%';

        // Step 2: Retrieve Public CDN URL of image
        const { data: urlData } = supabaseClient.storage
            .from(STORAGE_BUCKET_NAME)
            .getPublicUrl(uniquePath);

        const imageUrl = urlData.publicUrl;

        // Step 3: Insert item details into public.crochets database table
        const { error: dbError } = await supabaseClient
            .from(PRODUCTS_TABLE)
            .insert([{
                title,
                description,
                price,
                whatsapp_text: whatsappText,
                image_url: imageUrl,
                customization_note: customizationNote
            }]);

        if (dbError) {
            // Clean up uploaded image if DB write failed
            await supabaseClient.storage.from(STORAGE_BUCKET_NAME).remove([uniquePath]);
            if (dbError.message?.includes('row-level security policy')) {
                throw new Error('Your Supabase RLS policy is blocking the insert. Run the SQL in setup.sql and make sure the admin user is authenticated.');
            }
            throw dbError;
        }

        uploadProgressBar.style.width = '100%';
        showToast('Product published to catalog!', 'success');
        
        // Reset form
        setTimeout(() => {
            productForm.reset();
            removeFileSelection();
            uploadProgressContainer.classList.add('hidden');
            btnSubmitProduct.disabled = false;
            loadProducts();
        }, 800);

    } catch (error) {
        console.error('Publishing error details:', error);
        showToast(`Failed to publish: ${error.message || 'Check connection settings and SQL table creation'}`, 'error');
        uploadProgressContainer.classList.add('hidden');
        btnSubmitProduct.disabled = false;
    }
}

// Load Products List in Dashboard
async function loadProducts() {
    listLoading.classList.remove('hidden');
    productsListGrid.classList.add('hidden');
    listEmpty.classList.add('hidden');
    
    try {
        const { data, error } = await supabaseClient
            .from('crochets')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        
        productCount.textContent = `${data.length} item${data.length !== 1 ? 's' : ''}`;
        listLoading.classList.add('hidden');

        if (data.length === 0) {
            listEmpty.classList.remove('hidden');
            return;
        }

        renderProductsList(data);
    } catch (error) {
        console.error('Error fetching list:', error);
        showToast('Failed to load items. Verify tables and SQL policies.', 'error');
        listLoading.classList.add('hidden');
        listEmpty.classList.remove('hidden');
    }
}

// Render Products Grid list inside Dashboard
function renderProductsList(products) {
    productsListGrid.innerHTML = '';
    productsListGrid.classList.remove('hidden');

    products.forEach(prod => {
        const card = document.createElement('div');
        card.className = 'product-row-card';
        card.innerHTML = `
            <div class="product-row-main">
                <img src="${prod.image_url}" alt="${prod.title}" onerror="this.src='https://via.placeholder.com/80x60?text=Error'">
                <div class="product-row-info">
                    <h4 class="product-row-title">${prod.title}</h4>
                    <p class="product-row-desc">${prod.description || ''}</p>
                    <span class="product-row-price">${prod.price}</span>
                </div>
            </div>
            <div class="product-actions">
                <button class="btn btn-secondary btn-sm btn-edit" type="button">Edit</button>
                <button class="btn btn-danger btn-sm btn-delete" data-id="${prod.id}" data-url="${prod.image_url}" type="button">
                    Delete
                </button>
            </div>
            <form class="product-edit-form hidden">
                <div class="product-edit-grid">
                    <div class="full-width">
                        <label class="help-text" for="edit-title-${prod.id}">Title</label>
                        <input id="edit-title-${prod.id}" name="title" value="${(prod.title || '').replace(/"/g, '&quot;')}" required>
                    </div>
                    <div class="full-width">
                        <label class="help-text" for="edit-description-${prod.id}">Description</label>
                        <textarea id="edit-description-${prod.id}" name="description">${(prod.description || '').replace(/"/g, '&quot;')}</textarea>
                    </div>
                    <div>
                        <label class="help-text" for="edit-price-${prod.id}">Price</label>
                        <input id="edit-price-${prod.id}" name="price" value="${(prod.price || '').replace(/"/g, '&quot;')}" required>
                    </div>
                    <div>
                        <label class="help-text" for="edit-whatsapp-${prod.id}">WhatsApp text</label>
                        <input id="edit-whatsapp-${prod.id}" name="whatsapp_text" value="${(prod.whatsapp_text || '').replace(/"/g, '&quot;')}">
                    </div>
                    <div class="full-width">
                        <label class="help-text" for="edit-customization-${prod.id}">Customization note</label>
                        <textarea id="edit-customization-${prod.id}" name="customization_note">${(prod.customization_note || '').replace(/"/g, '&quot;')}</textarea>
                    </div>
                    <div class="full-width">
                        <label class="help-text" for="edit-image-${prod.id}">Change photo (optional)</label>
                        <input id="edit-image-${prod.id}" class="edit-image-input" name="image_file" type="file" accept="image/*">
                        <img class="edit-image-preview" src="${prod.image_url}" alt="${prod.title}" onerror="this.src='https://via.placeholder.com/80x60?text=Error'">
                    </div>
                </div>
                <div class="product-edit-actions">
                    <button class="btn btn-secondary btn-sm btn-cancel-edit" type="button">Cancel</button>
                    <button class="btn btn-primary btn-sm btn-save-edit" type="submit">Save</button>
                </div>
            </form>
        `;

        const btnEdit = card.querySelector('.btn-edit');
        const editForm = card.querySelector('.product-edit-form');
        const cancelBtn = card.querySelector('.btn-cancel-edit');
        const editImageInput = card.querySelector('.edit-image-input');
        const editImagePreview = card.querySelector('.edit-image-preview');

        btnEdit.addEventListener('click', () => {
            document.querySelectorAll('.product-edit-form').forEach(form => form.classList.add('hidden'));
            editForm.classList.remove('hidden');
        });

        cancelBtn.addEventListener('click', () => {
            editForm.classList.add('hidden');
        });

        editImageInput?.addEventListener('change', (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            if (!file.type.startsWith('image/')) {
                showToast('Please select image files only.', 'error');
                editImageInput.value = '';
                return;
            }
            if (file.size > 10 * 1024 * 1024) {
                showToast('File size must be under 10MB.', 'error');
                editImageInput.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = (loadEvent) => {
                editImagePreview.src = loadEvent.target.result;
            };
            reader.readAsDataURL(file);
        });

        editForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const formData = new FormData(editForm);
            const imageFile = editImageInput?.files?.[0] || null;
            await handleUpdateProduct(prod.id, {
                title: formData.get('title').toString().trim(),
                description: formData.get('description').toString().trim(),
                price: formData.get('price').toString().trim(),
                whatsapp_text: formData.get('whatsapp_text').toString().trim(),
                customization_note: formData.get('customization_note').toString().trim()
            }, imageFile, prod.image_url);
        });

        const btnDelete = card.querySelector('.btn-delete');
        btnDelete.addEventListener('click', () => {
            handleDeleteProduct(prod.id, prod.image_url, prod.title);
        });

        productsListGrid.appendChild(card);
    });
}

async function handleUpdateProduct(id, updates, imageFile = null, existingImageUrl = null) {
    try {
        await ensureAdminSession();

        let finalUpdates = { ...updates };

        if (imageFile) {
            const fileExt = imageFile.name.split('.').pop();
            const sanitizedTitle = (updates.title || 'product').replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
            const uniquePath = `${sanitizedTitle}_${Date.now()}.${fileExt}`;

            const { error: uploadError } = await supabaseClient.storage
                .from(STORAGE_BUCKET_NAME)
                .upload(uniquePath, imageFile, {
                    cacheControl: '3600',
                    upsert: false
                });

            if (uploadError) throw uploadError;

            const { data: urlData } = supabaseClient.storage
                .from(STORAGE_BUCKET_NAME)
                .getPublicUrl(uniquePath);

            finalUpdates.image_url = urlData.publicUrl;

            const oldFileName = existingImageUrl?.split(`/${STORAGE_BUCKET_NAME}/`)[1] || null;
            if (oldFileName) {
                try {
                    await supabaseClient.storage.from(STORAGE_BUCKET_NAME).remove([oldFileName]);
                } catch (storageError) {
                    console.warn('Could not remove old product image:', storageError);
                }
            }
        }

        const { error } = await supabaseClient
            .from(PRODUCTS_TABLE)
            .update(finalUpdates)
            .eq('id', id);

        if (error) throw error;
        showToast('Product updated successfully.', 'success');
        loadProducts();
    } catch (error) {
        console.error('Update failed:', error);
        showToast(`Failed to update product: ${error.message}`, 'error');
    }
}

// Delete item database row and delete corresponding storage file
async function handleDeleteProduct(id, imageUrl, title) {
    if (!confirm(`Are you sure you want to remove "${title}" from the catalog?`)) {
        return;
    }

    try {
        await ensureAdminSession();

        // Step 1: Extract storage file name from URL path
        // Url format: https://.../storage/v1/object/public/crochet-images/filename.jpg
        const urlParts = imageUrl.split(`/${STORAGE_BUCKET_NAME}/`);
        const fileName = urlParts.length > 1 ? urlParts[1] : null;

        // Step 2: Delete DB Row
        const { error: dbError } = await supabaseClient
            .from(PRODUCTS_TABLE)
            .delete()
            .eq('id', id);

        if (dbError) throw dbError;

        // Step 3: Delete storage asset if filename was parsed successfully
        if (fileName) {
            const { error: storageError } = await supabaseClient.storage
                .from(STORAGE_BUCKET_NAME)
                .remove([fileName]);
                
            if (storageError) {
                console.warn('Storage deletion failed, but DB record was deleted:', storageError);
            }
        }

        showToast('Crochet item deleted successfully.', 'success');
        loadProducts();
    } catch (error) {
        console.error('Deletion failed:', error);
        showToast(`Failed to delete item: ${error.message}`, 'error');
    }
}

// Show Toast Alerts
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('removing');
        toast.addEventListener('transitionend', () => {
            toast.remove();
        });
    }, 4000);
}

// Start
document.addEventListener('DOMContentLoaded', init);
