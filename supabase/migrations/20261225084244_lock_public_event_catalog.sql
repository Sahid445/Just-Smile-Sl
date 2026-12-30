/*
# Lock the JUST SMILE public event catalog

1. Scope
- Applies to `event_categories` and `events` created by the public catalog migration.

2. Security changes
- Revoke INSERT, UPDATE, and DELETE from anonymous and authenticated visitors.
- Keep SELECT access for the public catalog because published events and categories are intentionally public.
- Preserve the existing row-level policies that only expose published events.

3. Important notes
- Event creation and catalog management remain server-controlled until organizer and administrator permissions are implemented.
- No rows, columns, or relationships are removed.
*/

REVOKE INSERT, UPDATE, DELETE ON public.event_categories FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.events FROM anon, authenticated;
