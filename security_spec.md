# Security Specification — Zane Malik Safaris

## 1. Data Invariants
- Public catalog collections (`tours`, `destinations`, `stories`, `settings`) are readable by visitors and writable exclusively by verified admins (`isAdmin()`).
- Traveler planning inquiries (`inquiries`) contain PII (`name`, `contact`, `notes`). Any visitor may `create` a single new inquiry with `status == 'new'`, server timestamps, and strict key/size validation. Nobody except a verified admin may `get`, `list`, `update`, or `delete` inquiries.
- Every document ID on single-doc operations passes `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
- Admin elevation requires either verified bootstrap email `ngatiabrian78@gmail.com` (`email_verified == true`) or an existing `/admins/{request.auth.uid}` document. Client code can never write to `/admins`.
- Every timestamp field (`createdAt`, `updatedAt`) is strictly enforced against `request.time`. `createdAt` is immutable on update.
- Arrays (`highlights`, `itinerary`) are strictly bounded in size (`.size() <= 8` and `.size() <= 14`) with element-type checks when non-empty.

## 2. Dirty Dozen Adversarial Payloads
1. **Unverified admin spoof**: `token.email = "ngatiabrian78@gmail.com"`, `email_verified = false` creating a tour -> `PERMISSION_DENIED`.
2. **Non-admin tour write**: Signed-in regular user creating `/tours/mara-fake` -> `PERMISSION_DENIED`.
3. **Shadow field injection on tour**: Admin sending extra `isVerified: true` on `/tours/new` -> `PERMISSION_DENIED`.
4. **Shadow field injection on inquiry**: Visitor sending `adminNote: "free trip"` or `status: "quoted"` on `/inquiries/inq1` -> `PERMISSION_DENIED`.
5. **PII scrape attempt**: Unauthenticated or non-admin user running `list` or `get` on `/inquiries` -> `PERMISSION_DENIED`.
6. **ID poisoning**: Creating `/tours/` with 200-char ID or invalid characters (`$bad/id`) -> `PERMISSION_DENIED`.
7. **Timestamp forgery**: Creating inquiry with client-supplied `createdAt: "2020-01-01"` -> `PERMISSION_DENIED`.
8. **Immutable field tampering**: Admin updating `/tours/mara` with modified `createdAt` -> `PERMISSION_DENIED`.
9. **Oversized payload DoS**: Creating inquiry with 5,000-char `notes` -> `PERMISSION_DENIED`.
10. **Invalid enum category**: Creating tour with `category: "Space Flight"` -> `PERMISSION_DENIED`.
11. **Unbounded array injection**: Creating tour with 50 items in `itinerary` -> `PERMISSION_DENIED`.
12. **Self-admin privilege escalation**: Signed-in user creating `/admins/{uid}` -> `PERMISSION_DENIED`.

## 3. Red Team Audit Summary
- Global safety net `match /{document=**} { allow read, write: if false; }` is the first rule block.
- `isValidId()` guards every single-document operation (`get`, `create`, `update`, `delete`), never `list`.
- No `incoming()` or `request.resource` inside `read` or `delete`.
- All `allow update` rules open with `isValid[Entity](incoming())` and constrain mutated fields via `affectedKeys().hasOnly(...)`.
- `inquiries` `allow create` is intentionally open to visitors submitting a quote request so the booking flow works without forcing a traveler account, while all reads/lists/updates/deletes are strictly locked to `isAdmin()`.
