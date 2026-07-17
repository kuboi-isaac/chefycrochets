# 🧶 Chefy Crochets - Catalog & Admin Dashboard

This is a complete, production-ready website solution for **Chefy Crochets**, customized specifically with your soft warm pink pastel theme and optimized for handmade embroidery.

The project is split into a **Public Catalog website** (for customers) and a **Password-Protected Admin Dashboard** (for you to publish, edit, and delete products).

## ✨ Current Features
- Public product catalog with animated, polished cards.
- Product detail modal with a separated photo panel and content panel.
- Small image gallery inside each detail view so multiple photos can be shown per item.
- Customization note section in the detail modal for personalization options.
- Admin sign-in and dashboard access protected by Supabase Auth.
- Admin ability to publish new products with image upload to Supabase Storage.
- Admin ability to edit existing products directly from the catalog list.
- Admin ability to delete products and remove the matching stored image.
- WhatsApp order links generated per product for quick customer outreach.

---

## 📂 Project Directory Structure

- [public/index.html](public/index.html) — The public catalog, detail modal, product card UI, and WhatsApp actions.
- [admin/index.html](admin/index.html) — Login screen and the admin publishing/editing dashboard forms.
- [admin/admin-style.css](admin/admin-style.css) — Styling for the admin portal and catalog management cards.
- [admin/admin.js](admin/admin.js) — Supabase Auth, image upload, database insert/update/delete logic, and dashboard interactions.
- [setup.sql](setup.sql) — SQL for creating the `crochets` table, enabling RLS, and adding the required policies.

---

## 🚀 Setup Instructions

### Step 1: Create a Supabase Project
1. Visit [supabase.com](https://supabase.com) and create a free project.

### Step 2: Run setup.sql
1. In your Supabase Dashboard sidebar, click the **SQL Editor** (looks like `>_`).
2. Click **New Query**.
3. Copy the contents of the [setup.sql](setup.sql) file and paste them into the SQL editor.
4. Click **Run** in the top right. This creates the `crochets` table, adds the `customization_note` column, and configures Row Level Security.

> If the table already exists, the script will still add the missing `customization_note` column and recreate the policies safely.

### Step 3: Create a Storage Bucket
1. In the Supabase sidebar, click **Storage** (box icon).
2. Click **New Bucket**.
3. Set the name to exactly: **`crochet-images`**
4. Enable the **Public bucket** toggle (so customers can view the pictures).
5. Click **Create bucket**.

> The upload flow in [admin/admin.js](admin/admin.js) expects this bucket name exactly.

### Step 4: Turn on Email Sign-In and Create Admin Login
1. Go to **Authentication** (user icon in the sidebar) > **Providers** > **Email**.
2. Make sure it is Enabled. You can disable "Confirm email" to make logging in easier.
3. Click **Save**.
4. Now, go to the **Users** tab (under Authentication).
5. Click **Add User** > **Create User**.
6. Enter the email and password you want to use to log into your admin portal.
7. Click **Create User**.

> The admin dashboard uses the signed-in Supabase user’s session for inserting, updating, and deleting product rows.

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
Since [public/index.html](public/index.html) is a single static file, you can upload it for free to:
- **Netlify** (Just drag-and-drop the [public](public) folder onto Netlify's app dashboard).
- **Vercel** (Connect your GitHub repo and select the [public](public) folder as root).
- **GitHub Pages** (Enable it in your repo settings and use the [public](public) folder as the deployed site content).

### GitHub Pages setup for this repo
1. Push the current repo to GitHub.
2. In GitHub, open your repository and go to **Settings** → **Pages**.
3. Under **Source**, choose **GitHub Actions**.
4. The workflow file [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) will publish the contents of [public](public) automatically whenever you push to `main`.
5. Once the action finishes, your public catalog will be available at:
   `https://<your-github-username>.github.io/<your-repo-name>/`

> This keeps [public/index.html](public/index.html) as the public landing page while leaving [admin/index.html](admin/index.html) in the repository as a separate admin page.

### Hosting the Admin Panel
- **Option A (Secure Local Admin):** Keep the `admin` folder on your local computer. Simply open [admin/index.html](admin/index.html) in your browser whenever you want to add, edit, or delete crochet items. Since the credentials are secure and require password authentication, this is a highly secure workflow that keeps your admin panel hidden from the internet.
- **Option B (Publicly Hosted Admin):** You can upload the `admin` folder to Netlify/Vercel (e.g. at `admin.yourdomain.com`). Because it is protected by Supabase Auth, only you will be able to log in and upload pictures.

---

## 🛠️ Admin Workflow Notes
### Publishing a product
1. Sign in to the admin dashboard.
2. Fill in the title, description, price, optional WhatsApp message, customization note, and upload an image.
3. Click **Publish Crochet Design**.
4. The image is uploaded to the Supabase Storage bucket and the record is inserted into the `crochets` table.

### Editing an existing product
1. In the right-hand catalog list, click **Edit** on the desired product card.
2. Update the title, description, price, WhatsApp text, or customization note.
3. Click **Save** to write the updates back to the `crochets` row.

### Deleting a product
1. Click **Delete** on the product card.
2. Confirm the prompt.
3. The database row is removed and the stored image is deleted from Supabase Storage when possible.

---

## 📌 Notes for the Public Detail Modal
The public detail modal now includes:
- a large product image preview
- a compact thumbnail gallery for multiple images per item
- a dedicated customization note section
- a WhatsApp CTA that opens a prefilled order message
- close controls for keyboard, click-away, and button dismissal

These behaviors are implemented in [public/index.html](public/index.html) and rely on the product fields `image_url`, `whatsapp_text`, and `customization_note`.

---

## ✅ Summary of Files Updated
- [public/index.html](public/index.html) — public catalog, detail modal, gallery, and customization note support.
- [admin/index.html](admin/index.html) — new admin form fields for customization notes and publishing.
- [admin/admin.js](admin/admin.js) — Supabase auth, image upload, insert, update, and delete logic.
- [admin/admin-style.css](admin/admin-style.css) — styling for the new admin editing UI and detail modal components.
- [setup.sql](setup.sql) — table creation, RLS policies, and `customization_note` support.
