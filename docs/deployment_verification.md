# Deployment Verification

1. Apply all Supabase migrations in order.
2. Confirm RLS is enabled on every public table.
3. Confirm public/anon roles cannot insert quarter results directly.
4. Confirm only authenticated users can execute the Assessment submission RPC.
5. Configure Supabase Site URL and redirect URLs to production Vercel domain.
6. Enable email confirmation if desired; test password reset.
7. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel.
8. Deploy preview environment first.
9. Run the smoke checklist with one instructor and two student accounts.
10. Complete one full eight-quarter Assessment.
11. Download both CSV exports.
12. Open the final report on desktop and mobile.
13. Verify one Practice game from a second device.
14. Only after this, invite pilot students.
