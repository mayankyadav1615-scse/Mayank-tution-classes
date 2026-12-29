# Security Specification — Mayank Tuition Classes

## 1. Data Invariants
1. **Identity Integrity**: Every document in `users`, `bookLoans`, `bookmarks`, and `mockAttempts` must bind `uid`/`userId` strictly to `request.auth.uid`.
2. **Admin Privilege Boundary**: Admin access is granted only when `request.auth.token.email == 'mayankyadav1615@gmail.com' && request.auth.token.email_verified == true`. Unverified emails and client claims are rejected.
3. **Atomic Inventory Consistency**: `libraryBooks` stock changes by non-admin students are restricted exclusively to `±1` on `availableCopies` within `[0, totalCopies]`, preventing negative stock or arbitrary inventory overwrites.
4. **Terminal Loan Locking**: Once a `bookLoan` reaches `status == 'returned'`, non-admin users cannot revert or alter the loan record.
5. **Immutable Records**: `mockAttempts` cannot be edited after creation (only read or deleted by owner/admin). `createdAt` and `uid`/`userId` are immutable across updates.
6. **PII Isolation**: `users/{userId}` contains `email` and is readable only by the owning user or the verified admin. No blanket signed-in reads exist.
7. **Strict Validation**: Every document creation enforces both `keys().hasAll(...)` and `keys().hasOnly(...)` and strict string length bounds, type checks, and ID regexes (`^[a-zA-Z0-9_\-]+$`).

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Identity Spoofing on Profile**: User A attempts to create `/users/userB` with `uid: "userB"`.
2. **Shadow Field Injection on Profile**: User A creates `/users/userA` including extra ghost field `isAdmin: true`.
3. **Unverified Admin Email Spoof**: Request with `email: "mayankyadav1615@gmail.com"` and `email_verified: false` attempts to create a `libraryBooks` document.
4. **PII Cross-Read**: User A attempts `get` on `/users/userB`.
5. **Blanket Loan List Scraping**: User A queries `/bookLoans` without `where('userId', '==', userA)`.
6. **Orphaned Loan Creation**: User A creates `/bookLoans/loan1` referencing non-existent `bookId: "fake-book-999"`.
7. **Loan User Forgery**: User A creates `/bookLoans/loan1` with `userId: "userB"`.
8. **Terminal State Reopen**: User A updates a returned loan (`existing.status == 'returned'`) back to `status: 'issued'`.
9. **Inventory Wipeout**: Non-admin user updates `/libraryBooks/b1` setting `availableCopies: 999` or changing `title`.
10. **ID Poisoning**: Attacker writes `/bookmarks/<150-char-junk-id>` violating `isValidId()`.
11. **Mock Score Tampering**: User A attempts `update` on `/mockAttempts/a1` to raise `score` from 40 to 100.
12. **Client Timestamp Forgery**: User A creates `/bookmarks/bm1` with `createdAt` set to a forged past date string instead of `request.time`.
