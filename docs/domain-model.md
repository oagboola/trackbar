# Trackbar domain model

This describes the concepts, not the database. The terms here are the names used in code, the API and the UI.

## Glossary

| Term | Meaning |
| --- | --- |
| expense | Money spent on day-to-day items. Usually one-off. |
| bill | A recurring obligation with a cycle (e.g. rent, a subscription). Each period produces a **bill occurrence**. |
| share | The amount a member is supposed to pay for a cluster expense. |
| payment | A record that a member has paid some or all of their share. Trackbar only records payments; no money moves through the app. |
| cluster | A group of users who share expenses. |
| cluster lead | The member who manages a cluster's expenses, shares and payment approvals. |

## Entities

**User**: a person with a verified Trackbar account.
- *Lifecycle:* created at sign-up and verified by email. Can be deactivated.

**Cluster**: a group of users who share expenses.
- *Owner:* managed by its cluster lead (the creator by default, and the role can be reassigned).
- *Lifecycle:* created by a user, who becomes the lead. Can be archived. Never hard-deleted while it has expenses.

**Membership**: links a user to a cluster.
- *Lifecycle:* created when a user joins. Ended (not deleted) when they leave, so past shares still point to a valid member.

**PersonalExpense**: money spent by one user for themselves.
- *Owner:* the user.
- *Lifecycle:* created, edited and deleted freely by its owner.

**ClusterExpense**: money spent on behalf of a cluster, split into shares.
- *Owner:* the cluster. Created and managed by the lead.
- *Lifecycle:* created with its shares. Can be edited or deleted only while no approved payments exist against it (see Open questions).

**Share**: the amount one member is supposed to pay for one ClusterExpense.
- *Owner:* the cluster. Assigned to one member.
- *Lifecycle:* created when the lead splits the expense. Its outstanding amount is always calculated as share amount minus approved payments, never stored (ADR-001).

**Payment**: a record of a member paying towards their share.
- *Owner:* the cluster. Recorded by the member or the lead.
- *Lifecycle:* created as `pending` (by a member) or `approved` (by the lead). The lead approves or rejects it. A mistaken payment is `voided`, never edited or deleted (ADR-001).

**Bill**: a recurring obligation.
- *Owner:* a user (personal bill) or a cluster (cluster bill).
- *Lifecycle:* created with an amount, currency and cycle. Can be ended. Produces one **BillOccurrence** per period.

**BillOccurrence**: one period's instance of a bill, the thing that actually gets paid.
- *Lifecycle:* generated per period. For a cluster bill, the occurrence is split into shares like a ClusterExpense.

**Category**: a global label for expenses and bills.
- *Owner:* the system. Users can't create categories (Q7).

## Relationships

- A user has many memberships. A cluster has many memberships.
- A cluster has exactly one lead, who is one of its members.
- A user has many personal expenses and many personal bills.
- A cluster has many cluster expenses and many cluster bills.
- A cluster expense has one share per participating member.
- A share has many payments.
- A bill has many occurrences.
- Each expense and each bill has exactly one category.

## Invariants

- Every cluster has exactly one lead, and the lead is an active member.
- The shares of a cluster expense always add up exactly to the expense total.
- A share is only ever assigned to a member of the expense's cluster.
- A payment's currency always matches its share's currency, and a share's currency always matches its expense's currency.
- Only `approved` payments count towards a share. `pending`, `rejected` and `voided` payments never do.
- A payment's status only moves along `pending → approved`, `pending → rejected` or `approved → voided`.
- A bill has at most one occurrence per period.
- A personal expense is visible only to its owner. A cluster expense is visible only to members of its cluster.

## Questions to work through

1. **Are personal and cluster expenses the same entity or two different ones?** Two different entities (PersonalExpense and ClusterExpense). Keeping them separate avoids mixing personal and cluster finances. A user's total spending can still be aggregated across both. The cost is two tables and two code paths instead of one table with an owner marker.
2. **Who paid vs who owes what?** The cluster lead administers a cluster expense and decides how it is split into shares. Each member records payments towards their share, and the lead approves them. The lead can also record a payment on a member's behalf. Example: Ada pays the restaurant £90 for three people. Each share is £30. Ada's share is paid, and Ben's and Chi's are outstanding.
3. **What is a contribution?** The term was dropped. What it meant is covered by Payment (ADR-001).
4. **Is a recurring bill one thing or a definition plus occurrences?** One bill with occurrences. The occurrences get paid.
5. **What happens when a member leaves with money outstanding?** The cluster lead decides: write off the outstanding amount, reassign it to another member, or split it across the remaining members. The membership is ended, not deleted, so past records stay intact.
6. **Where does currency belong?** On each expense. A cluster can have expenses in different currencies. Each share and payment uses its expense's currency.
7. **Global or scoped categories?** Global, to keep things simple.

## Open questions

- **Who is owed?** In the restaurant example, Ada paid £90 but her share is only £30. Does Trackbar track that Ben and Chi owe *Ada* £30 each, or only that their shares are unpaid? This decides whether a ClusterExpense records who paid it.
- **When a cluster lead leaves:** the lead must hand the role to another member before leaving (this follows from the first invariant). What if they are the last member?
- **Can a member just leave?** Proposed: only once their shares are paid, or after the lead has resolved what's outstanding (Q5).
- **Write-offs and reassignment (Q5):** are these Payments with a type, or a separate entity? (ADR-001, "Revisit when")
- **Editing a cluster expense after payments:** if the total changes, how are shares recalculated, and what happens to an approved payment that now exceeds a share?
