# ADR-001: Track shared-expense payments as Share + Payment records

- **Status:** Accepted
- **Date:** 2026-11-25

## Context

When a cluster has a shared expense, each member owes part of it and pays that part back outside the app. Trackbar has no payment integration: no money moves through it. It only **records** what members owe and what they say they have paid.

The model has to support:

- **Partial payments:** a member can pay their part in several instalments.
- **Lead approval:** a member records a payment, and the cluster lead approves or rejects it. The lead can also record a payment on a member's behalf.
- **Corrections:** a payment recorded by mistake (e.g. a double tap) must be fixable.
- **Write-offs and reassignment** when a member leaves a cluster (domain model, Q5).
- **Concurrent edits:** a member and the lead may update the same share at about the same time.

The product does not need an audit or history feature. Users care about the current state: how much each member has paid and how much is outstanding.

## Options considered

**A. Share with a `paid` flag.** Simplest, but it only handles paying in full, once. It can't represent partial payments, a payment waiting for approval, or a write-off. Rejected.

**B. Share with running totals (`amountPaid`, `amountOwed`), updated in place.** Handles partial payments, but each new requirement needed its own workaround:

- "set" rather than "add" semantics, so a repeated request can't double-count
- a pending field for payments awaiting approval
- version numbers to avoid lost updates
- extra handling for write-offs

Storing both `amountPaid` and `amountOwed` also lets the two drift apart. Rejected because the workarounds together cost more than option C.

**C. Share + Payment records, balance derived.** One record per payment, and the balance is calculated from those records. Chosen.

## Decision

- A **Share** is the amount one member owes for one shared expense. Its amount and currency are fixed by the expense split.
- A **Payment** is one record of a member paying towards their Share. It has an amount, a currency, who recorded it, and a **status**:
  - `pending`: recorded by a member, waiting for the lead
  - `approved`: counted towards the share
  - `rejected`: refused by the lead, not counted
  - `voided`: recorded by mistake and cancelled, not counted
- **The outstanding balance is never stored.** It is always calculated: `share amount − sum of approved payments`.
- **Payments are not deleted or edited.** A mistaken payment is corrected by voiding it, and a correct one is recorded if needed. A payment's only change after creation is its status.
- When a lead records a payment on a member's behalf, it is created as `approved`.
- All payment changes go through one service, which the API, the background worker and the AI tools all use.

*Why void rather than delete:* the payment already has a status for approval, so `voided` is one more value rather than a new mechanism. Rows are never deleted, so a correction can't race with another update. This choice is reversible if it turns out to be unnecessary.

## Consequences

**Easier**
- Partial payments, approval and corrections need no extra fields on the Share.
- Two people adding payments at once don't conflict: each one inserts a new row, and nothing is overwritten.
- A double tap shows up as two visible payments. The member or the lead voids one.
- Write-offs and reassignment (Q5) can be modelled as payment-like records later, without changing the Share.
- The AI assistant can later explain *why* a balance is what it is.

**Harder**
- Every balance is calculated with a `SUM`. This is cheap at Trackbar's scale.
- Code must always filter by status. Counting a `pending`, `rejected` or `voided` payment is a bug, so balance calculation lives in one place and is covered by tests.

**Deliberately not built**
- No audit or history screens. The records exist, but the UI shows current state only (e.g. "Ben: £20 of £30 paid").
- No optimistic-concurrency version numbers for now.

## Revisit when

- Balance calculation becomes slow, e.g. a share with very many payments. The fix would be to cache a running total alongside the records, not to replace them.
- Write-offs or debt reassignment are designed. Decide whether they are Payments with a type, or a separate entity.
- Voided records turn out to be clutter that nobody needs. Switching to deletion is then possible.
