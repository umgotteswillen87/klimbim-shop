# Security Model – klimbim-shop.com

## Principle: Default Deny

Everything is locked down unless explicitly allowed. Shop catalog is public-read, everything else requires authentication.

## Edge Function Classification

| Function | Access Level | Auth Method |
|---|---|---|
| `live-price` | Public | No auth (price proxy) |
| `auth-email-hook` | System | Supabase hook (no user auth) |
| `generate-blog-article` | Admin-only | JWT + role check |
| `import-sales-csv` | Admin-only | JWT + role check |
| `export-books-csv` | Admin-only | JWT + role check |
| `compare-buyback-prices` | Admin-only | JWT + role check |
| `scrape-single-book` | Admin-only | JWT + role check |
| `sync-fundstuecke-books` | Admin-only | JWT + role check |
| `sync-books-v2` | Service-only | Service role key |
| `enrich-book-details` | Service-only | Service role key |
| `extract-bookbot-queue` | Service-only | Service role key |
| `fetch-ovp-price` | Service-only | Service role key |
| `sync-vinted-items` | Service-only | Service role key |
| `blog-cleanup` | Service-only | Service role key |

## Database Security (RLS)

### Public Read Tables (SELECT for anon+authenticated)
- `books_v2`, `authors`, `authors_with_counts`, `book_series`, `conditions`, `languages`
- `prop_node_labels`, `navigation_items`, `blog_articles` (published only), `blog_categories`, `blog_authors`
- `bookbot_image_srcset`, `old_book_availability`, `old_new_books`, `marketplace_items`
- `book_reviews`, `book_ratings`, `book_comments`, `blog_comments`
- `settings`, `cron_jobs`, `category_overrides` (read-only for non-admin)

### User-Private Tables
- `favorites`: owner only (auth.uid() = user_id)
- `purchases`: owner + admin
- `wishlist`: owner only
- `book_views`: insert by anyone (tracking), select by owner + admin

### Admin-Only Tables (read + write)
- `sales`, `bookbot_raw`, `sync_queue`, `bookbot_category_mapping`

## Key Security Measures

1. **No debug output in production**: `live-price` strips all internal data (selectors, raw HTML, cache internals)
2. **CSV import validation**: Max 2MB, max 5000 rows, formula injection protection, strict schema validation
3. **Service role key never in frontend**: Only used in edge functions server-side
4. **SECURITY INVOKER views**: `authors_with_counts` uses `security_invoker = true`
5. **Shared auth helpers**: `_shared/auth.ts` provides `requireAuth()`, `requireAdmin()`, `requireServiceRole()`

## Accepted Risks

- `pg_net` extension in `public` schema: Cannot be moved, no direct access from anon/authenticated
- `live-price` is public (no auth): Rate limited by edge function infrastructure, domain-whitelisted

## Verification Checklist

1. Run Supabase linter: No SECURITY DEFINER views, no permissive write policies
2. Test edge functions: `curl` without auth → 401 for admin/service functions
3. Verify `live-price` response contains only: `success`, `price_cents`, `currency`, `source`, `fetched_at`, `error`
4. Check no service_role_key in frontend code
5. Verify RLS: anon cannot INSERT/UPDATE/DELETE on admin tables
