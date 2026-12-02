# Supabase setup

1. Create a Supabase project.
2. Run `supabase/migrations/202612020001_initial.sql` in the SQL editor or through Supabase CLI.
3. Copy the project URL and keys into local environment variables.
4. Never place `SUPABASE_SERVICE_ROLE_KEY` in frontend JavaScript.
5. Create one admin profile and assign the `admin` role before exposing an admin interface.
6. Add product files only to the private `digistore-product-files` bucket.
7. Generate download URLs only through a server-side route after validating ownership and payment status.

The migration enables RLS for customer-owned records and published products. Admin mutations should use a protected server role and must never be trusted to the browser.
