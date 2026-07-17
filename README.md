# 🧶 Chefy Crochets - Catalog & Admin Dashboard

This is a complete, production-ready website solution for **Chefy Crochets**, customized specifically with your soft warm pink pastel theme and optimized for handmade embroidery. 

The project is split into a **Public Catalog website** (for customers) and a **Password-Protected Admin Dashboard** (for you to upload and delete products).

---

## 📂 Project Directory Structure

- `public/index.html` — The main public catalog. Completely self-contained (HTML, CSS, JS), making it incredibly easy to deploy.
- `admin/`
  - `index.html` — Login screen and management forms.
  - `admin-style.css` — High-fidelity slate-dark panel styling.
  - `admin.js` — Auth, Storage, and Database logic.
- `setup.sql` — SQL queries to run in your Supabase dashboard to set up database tables and security policies.

---

## 🚀 Setup Instructions

### Step 1: Create a Supabase Project
1. Visit [supabase.com](https://supabase.com) and create a free project.

### Step 2: Run setup.sql
1. In your Supabase Dashboard sidebar, click the **SQL Editor** (looks like `>_`).
2. Click **New Query**.
3. Copy the contents of the [setup.sql](setup.sql) file and paste them into the SQL editor.
4. Click **Run** in the top right. This creates the `crochets` table and configures Row Level Security.

### Step 3: Create a Storage Bucket
1. In the Supabase sidebar, click **Storage** (box icon).
2. Click **New Bucket**.
3. Set the name to exactly: **`crochet-images`**
4. Enable the **Public bucket** toggle (so customers can view the pictures).
5. Click **Create bucket**.

### Step 4: Turn on Email Sign-In and Create Admin Login
1. Go to **Authentication** (user icon in the sidebar) > **Providers** > **Email**.
2. Make sure it is Enabled. You can disable "Confirm email" to make logging in easier.
3. Click **Save**.
4. Now, go to the **Users** tab (under Authentication).
5. Click **Add User** > **Create User**.
6. Enter the email and password you want to use to log into your admin portal.
7. Click **Create User**.

### Step 5: Configure API Keys in Code
Get your **Project URL** and **API Anon Key** from your Supabase Dashboard under **Project Settings** (gear icon) > **API**.

1. **Configure the Public Catalog:**
   Open [public/index.html](public/index.html) and locate the `<script>` block near the bottom. Replace:
   - `YOUR_SUPABASE_URL` with your Supabase URL.
   - `YOUR_SUPABASE_ANON_KEY` with your Supabase Anon Key.
   - `2567XXXXXXXX` with your WhatsApp phone number (with Uganda country code `256`, e.g., `256701234567`).

2. **Configure the Admin Panel:**
   Open [admin/admin.js](admin/admin.js) and locate the CONFIGURATION block at the top. Replace:
   - `YOUR_SUPABASE_URL` with your Supabase URL.
   - `YOUR_SUPABASE_ANON_KEY` with your Supabase Anon key.

---

## 💻 Running & Deploying

### Running Locally
To test the site, you can open [public/index.html](public/index.html) and [admin/index.html](admin/index.html) directly in any web browser. 

Alternatively, serve them over a local dev server:
```bash
python -m http.server 8000
```

### Deploying the Public Catalog
Since `public/index.html` is a single static file, you can upload it for free to:
- **Netlify** (Just drag-and-drop the `public` folder onto Netlify's app dashboard).
- **Vercel** (Connect your GitHub repo and select the `public` folder as root).
- **GitHub Pages** (Enable it in your repo settings).

### Hosting the Admin Panel
- **Option A (Secure Local Admin):** Keep the `admin` folder on your local computer. Simply open `admin/index.html` in your browser whenever you want to add or delete crochet items. Since the credentials are secure and require password authentication, this is a highly secure workflow that keeps your admin panel hidden from the internet.
- **Option B (Publicly Hosted Admin):** You can upload the `admin` folder to Netlify/Vercel (e.g. at `admin.yourdomain.com`). Because it is protected by Supabase Auth, only you will be able to log in and upload pictures.
