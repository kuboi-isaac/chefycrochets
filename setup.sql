-- 1. Create the crochets table
CREATE TABLE IF NOT EXISTS public.crochets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    price TEXT NOT NULL, -- e.g. "UGX 45,000"
    whatsapp_text TEXT,  -- e.g. "Hi! I want to order the Floral Summer Dress"
    image_url TEXT NOT NULL,
    customization_note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.crochets ADD COLUMN IF NOT EXISTS customization_note TEXT;

-- 2. Enable Row Level Security (RLS) on the table
ALTER TABLE public.crochets ENABLE ROW LEVEL SECURITY;

-- 3. Create table policies
DROP POLICY IF EXISTS "Allow public read access" ON public.crochets;
DROP POLICY IF EXISTS "Allow authenticated insert" ON public.crochets;
DROP POLICY IF EXISTS "Allow authenticated update" ON public.crochets;
DROP POLICY IF EXISTS "Allow authenticated delete" ON public.crochets;
DROP POLICY IF EXISTS "Allow anon and authenticated insert" ON public.crochets;
DROP POLICY IF EXISTS "Allow anon and authenticated update" ON public.crochets;
DROP POLICY IF EXISTS "Allow anon and authenticated delete" ON public.crochets;
DROP POLICY IF EXISTS "Allow anon and authenticated update 2" ON public.crochets;

-- Policy: Allow anyone (public/anonymous) to view the products
CREATE POLICY "Allow public read access"
ON public.crochets FOR SELECT
USING (true);

-- Policy: Allow anon and authenticated roles to insert new products
CREATE POLICY "Allow anon and authenticated insert"
ON public.crochets FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Policy: Allow anon and authenticated roles to update products
CREATE POLICY "Allow anon and authenticated update"
ON public.crochets FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- Policy: Allow anon and authenticated roles to delete products
CREATE POLICY "Allow anon and authenticated delete"
ON public.crochets FOR DELETE
TO anon, authenticated
USING (true);

-- 4. Create storage policies for 'crochet-images' bucket
-- Note: Make sure you have created the bucket 'crochet-images' in Supabase Storage dashboard first!
DROP POLICY IF EXISTS "Allow public read access to crochet-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated uploads to crochet-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated deletes from crochet-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon and authenticated uploads to crochet-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon and authenticated deletes from crochet-images" ON storage.objects;

-- Policy: Allow anyone to view images
CREATE POLICY "Allow public read access to crochet-images"
ON storage.objects FOR SELECT
USING (bucket_id = 'crochet-images');

-- Policy: Allow the local admin page (through the anon client) to upload images
CREATE POLICY "Allow anon and authenticated uploads to crochet-images"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'crochet-images');

-- Policy: Allow the local admin page (through the anon client) to delete images
CREATE POLICY "Allow anon and authenticated deletes from crochet-images"
ON storage.objects FOR DELETE
TO anon, authenticated
USING (bucket_id = 'crochet-images');
