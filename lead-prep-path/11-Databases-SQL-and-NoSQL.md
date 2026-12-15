## Contents

1. [Databases (SQL & NoSQL) Glossary](#databases-sql--nosql-glossary)
2. [SQL vs. NoSQL (Choosing the Right Database & Polyglot Persistence)](#sql-vs-nosql-choosing-the-right-database--polyglot-persistence)
3. [ACID Transactions, Isolation Levels & Concurrency Anomalies](#acid-transactions-isolation-levels--concurrency-anomalies)
4. [Database Indexing (B-Tree, Hash, Composite, GIN) & Query Plans (`EXPLAIN ANALYZE`)](#database-indexing-b-tree-hash-composite-gin--query-plans-explain-analyze)
5. [Normalization (1NF–3NF) vs. Denormalization & Zero-Downtime Migrations](#normalization-1nf3nf-vs-denormalization--zero-downtime-migrations)
6. [NoSQL Data Models (Document, Key-Value, Wide-Column, Graph) & Access-Pattern Design](#nosql-data-models-document-key-value-wide-column-graph--access-pattern-design)
7. [CAP Theorem, PACELC & BASE (Eventual vs. Strong Consistency)](#cap-theorem-pacelc--base-eventual-vs-strong-consistency)
8. [Scaling Databases (Connection Pooling, Read Replicas, Partitioning & Sharding)](#scaling-databases-connection-pooling-read-replicas-partitioning--sharding)
9. [N+1 Query Problem, Caching Strategies & Cache Invalidation](#n1-query-problem-caching-strategies--cache-invalidation)

---

### Databases (SQL & NoSQL) Glossary

- **ACID**: Atomicity, Consistency, Isolation, Durability—the four guarantees of reliable relational transactions.
- **BASE**: Basically Available, Soft state, Eventual consistency—the trade-off model favored by many horizontally scaled NoSQL stores.
- **B-Tree Index**: Balanced tree index structure supporting fast equality (`=`), range (`>`, `<`, `BETWEEN`), and sorted (`ORDER BY`) lookups in `O(log N)`.
- **Covering Index**: An index containing all columns needed by a query so the database answers directly from the index without reading table heap pages (Index-Only Scan).
- **MVCC (Multi-Version Concurrency Control)**: Stores multiple row snapshots so readers never block writers and writers never block readers (used by PostgreSQL).
- **Sharding**: Horizontal partitioning of rows across multiple independent database nodes using a shard key.
- **Read Replica**: Asynchronous read-only copy of a primary database used to offload read-heavy traffic and analytics.
- **Polyglot Persistence**: Using different database engines for different bounded contexts within one system (e.g., PostgreSQL for billing, Redis for sessions, Elasticsearch for search).
- **N+1 Query Problem**: Executing 1 query to fetch `N` parent rows followed by `N` separate queries to fetch each parent's child records.

---

### SQL vs. NoSQL (Choosing the Right Database & Polyglot Persistence)

**What is it?**
**Relational (SQL) databases** (PostgreSQL, MySQL, SQL Server) store structured data in normalized tables with strict schemas, foreign keys, `JOIN`s, and full ACID transactions. **NoSQL databases** (MongoDB, DynamoDB, Redis, Cassandra, Neo4j) trade rigid schemas and cross-table joins for flexible data models, horizontal sharding, and predictable low-latency access at massive scale.

**Why do we use it?**
Choosing a database by hype leads to painful migrations. As a Lead, you default to **PostgreSQL** for structured business domains with complex relationships and transactional integrity (orders, billing, RBAC), and adopt **NoSQL** selectively (Polyglot Persistence) when specific access patterns demand it—such as ultra-low-latency caching (Redis), flexible catalogs/profiles (MongoDB/Firestore), or high-write telemetry/time-series (Cassandra/DynamoDB).

#### Comparison: SQL vs. NoSQL

| Dimension | SQL (PostgreSQL / MySQL) | NoSQL (MongoDB / DynamoDB / Cassandra) |
| :--- | :--- | :--- |
| **Schema** | Strict schema-on-write | Flexible / schema-on-read |
| **Transactions** | Strong multi-row ACID | Single-document atomic; limited/costly multi-doc |
| **Queries** | Ad-hoc SQL, complex `JOIN`s, aggregations | Pre-designed around known access patterns |
| **Scaling** | Vertical + Read Replicas + Partitioning | Native horizontal sharding across nodes |
| **Best Fit** | Finance, ERP, SaaS core, relational integrity | Caching, IoT writes, catalogs, real-time feeds |

**Interview answer**
"I default to a relational database like PostgreSQL when data is structured, relationships matter, and ACID integrity is non-negotiable—such as orders, payments, or permissions. I introduce NoSQL via polyglot persistence only when a specific workload justifies it, like Redis for caching, MongoDB or DynamoDB for flexible high-throughput document access, or Cassandra for massive write-heavy telemetry."

---

### ACID Transactions, Isolation Levels & Concurrency Anomalies

**What is it?**
**ACID** guarantees that a transaction executes **Atomically** (all or nothing), preserves **Consistency** (constraints hold), runs in **Isolation** from concurrent transactions, and persists **Durably** once committed. SQL defines four **Isolation Levels** that trade concurrency throughput against three classic anomalies: **Dirty Reads** (reading uncommitted data), **Non-Repeatable Reads** (re-reading a row returns a different value), and **Phantom Reads** (re-running a range query returns newly inserted rows).

**Why do we use it?**
Default isolation (`Read Committed` in PostgreSQL) prevents dirty reads but still allows race conditions like double-spending a wallet balance if you read-then-update without locking (`SELECT ... FOR UPDATE`), optimistic locking (`version` column), or `Serializable` isolation.

#### Isolation Levels Matrix

| Isolation Level | Dirty Read | Non-Repeatable Read | Phantom Read | Performance Cost |
| :--- | :---: | :---: | :---: | :--- |
| **Read Uncommitted** | Possible | Possible | Possible | Lowest (rarely used) |
| **Read Committed** *(PG default)* | Prevented | Possible | Possible | Low |
| **Repeatable Read** *(MySQL default)* | Prevented | Prevented | Possible* | Medium |
| **Serializable** | Prevented | Prevented | Prevented | Highest (retries needed) |

**Interview answer**
"ACID transactions protect data integrity, while isolation levels balance concurrency against anomalies like dirty, non-repeatable, and phantom reads. Most production apps run on Read Committed or Repeatable Read with MVCC, and for critical invariants like inventory or wallet balances I explicitly use row locks (`SELECT FOR UPDATE`), optimistic concurrency (`version` checks), or atomic conditional updates."

---

### Database Indexing (B-Tree, Hash, Composite, GIN) & Query Plans (`EXPLAIN ANALYZE`)

**What is it?**
A **Database Index** is an auxiliary data structure (most commonly a **B-Tree**) that lets the engine locate rows in `O(log N)` instead of scanning the entire table (`Seq Scan`). Specialized indexes include **Hash** (exact equality), **Composite** (multi-column, governed by the **leftmost prefix rule**), **Partial** (indexing only active rows), and **GIN** (inverted index for JSONB and full-text search). **`EXPLAIN ANALYZE`** executes a query and reveals the actual planner steps, row estimates, index usage, and timing.

**Why do we use it?**
Missing or poorly ordered indexes are the #1 cause of production database CPU spikes. However, every index slows down `INSERT`/`UPDATE`/`DELETE` and consumes disk/RAM—so Leads index deliberately based on `pg_stat_statements` and `EXPLAIN ANALYZE` rather than indexing every column blindly.

**How it looks in practice**
```sql
-- Composite index follows leftmost prefix: helps (tenant_id) and (tenant_id, created_at)
CREATE INDEX CONCURRENTLY idx_orders_tenant_created
  ON orders (tenant_id, created_at DESC)
  WHERE status = 'ACTIVE';

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total FROM orders
WHERE tenant_id = 't-42' AND status = 'ACTIVE'
ORDER BY created_at DESC LIMIT 20;
```

**Interview answer**
"Indexes turn `O(N)` full table scans into `O(log N)` lookups using B-Tree, composite, partial, or GIN structures, at the cost of extra write overhead and storage. Before adding an index, I inspect slow queries with `EXPLAIN ANALYZE` and `pg_stat_statements`, respect the leftmost prefix rule on composite indexes, and always build indexes `CONCURRENTLY` in production so writes are not blocked."

---

### Normalization (1NF–3NF) vs. Denormalization & Zero-Downtime Migrations

**What is it?**
**Normalization** removes redundant data and update anomalies by organizing tables into **1NF** (atomic cells, no repeating groups), **2NF** (no partial dependency on a composite key), and **3NF** (no transitive dependency on non-key columns). **Denormalization** intentionally duplicates selected fields or precomputed aggregates (e.g., `order_total` or `author_name`) to eliminate expensive `JOIN`s on hot read paths. **Zero-Downtime Migrations** use the **Expand-and-Contract** pattern so old and new application code work safely during rolling deployments.

**Why do we use it?**
Normalized schemas keep writes clean and bug-free; selective denormalization unlocks read performance where profiling proves joins are a bottleneck. And destructive migrations (like `ALTER TABLE ... RENAME COLUMN` or `DROP COLUMN` in one step) immediately crash running pods during deployment.

**How it looks in practice**
```text
Expand-and-Contract Zero-Downtime Column Rename:
1. EXPAND:   Add `full_name` (nullable), dual-write `name` + `full_name`, backfill old rows
2. SWITCH:   Deploy app reading `full_name`, stop writing `name`
3. CONTRACT: Drop `name` column in a later cleanup migration
```

**Interview answer**
"I design core relational schemas to 3NF to prevent update anomalies, then denormalize selectively only when profiling proves a read path needs it. For production schema changes, I enforce Expand-and-Contract migrations so backward-compatible schema additions deploy first, code switches over safely, and old columns are dropped only after zero running instances depend on them."

---

### NoSQL Data Models (Document, Key-Value, Wide-Column, Graph) & Access-Pattern Design

**What is it?**
NoSQL is not one technology—it is four distinct data models optimized for different access patterns:
- **Document** (MongoDB, Cloud Firestore): Nested JSON/BSON documents ideal for aggregates read/written as one unit.
- **Key-Value** (Redis, DynamoDB): `O(1)` lookup by primary key for sessions, caches, rate limits, and high-throughput state.
- **Wide-Column** (Cassandra, Bigtable): Partitioned column families optimized for massive append-heavy time-series and telemetry writes.
- **Graph** (Neo4j, Amazon Neptune): Nodes and edges with native traversal for fraud rings, permissions hierarchies, and recommendation engines.

**Why do we use it?**
Unlike SQL (where you model entities first and write queries later), NoSQL requires **access-pattern-first modeling**: you design partition keys, sort keys, and embedded vs. referenced documents around the exact queries your application executes.

**Interview answer**
"NoSQL spans four families—Document, Key-Value, Wide-Column, and Graph—each built for specific query shapes. Unlike relational design, I model NoSQL schemas around known access patterns first, choosing partition keys carefully to avoid hot partitions and embedding data that is read together while referencing unbounded collections."

---

### CAP Theorem, PACELC & BASE (Eventual vs. Strong Consistency)

**What is it?**
The **CAP Theorem** states that in a distributed data store, when a **Network Partition (`P`)** occurs, the system must choose between **Consistency (`C`)** (every read sees the latest write or errors) and **Availability (`A`)** (every non-failing node returns a response, possibly slightly stale). **PACELC** extends CAP by adding that even **Else (`E`)** when there is no partition, systems still trade off **Latency (`L`)** vs. **Consistency (`C`)** (synchronous replication is consistent but slower; async is faster but eventually consistent).

**Why do we use it?**
Network partitions are inevitable in distributed cloud environments, so you cannot pick "CA" in a multi-node cluster—you choose **CP** for financial ledgers/inventory locks and **AP/BASE** for social feeds, catalogs, and analytics where staying online beats millisecond freshness.

**Interview answer**
"Because network partitions are unavoidable in distributed systems, CAP forces a choice between CP (strong consistency, rejecting writes/reads during splits—right for payments and locks) and AP (high availability with eventual consistency—right for feeds and catalogs). PACELC goes further: even during normal operation, synchronous replication trades higher latency for stronger consistency."

---

### Scaling Databases (Connection Pooling, Read Replicas, Partitioning & Sharding)

**What is it?**
Database scaling follows a disciplined progression from cheapest to most complex:
1. **Query & Index Optimization** (`EXPLAIN ANALYZE`, eliminating N+1).
2. **Connection Pooling** (PgBouncer, RDS Proxy) so thousands of app/serverless connections don't exhaust DB RAM.
3. **Caching** (Redis) for hot reads.
4. **Vertical Scaling & Read Replicas** (offload read queries; handle replication lag for read-your-own-writes).
5. **Table Partitioning** (splitting large tables by date/tenant inside one DB).
6. **Horizontal Sharding** (distributing rows across multiple DB clusters by shard key).

**Why do we use it?**
Jumping straight to sharding breaks cross-shard `JOIN`s, complicates distributed transactions, and makes resharding painful. Exhausting indexing, pooling, caching, and read replicas first solves 95% of real-world bottlenecks at a fraction of the operational cost.

**Interview answer**
"I scale databases incrementally before ever touching sharding: optimize queries and indexes first, add PgBouncer connection pooling and Redis caching, then offload reads to Read Replicas while routing write-after-read flows to the primary to avoid replication lag. Only when a single primary hits write or storage limits do I introduce table partitioning or horizontal sharding with a high-cardinality shard key."

---

### N+1 Query Problem, Caching Strategies & Cache Invalidation

**What is it?**
The **N+1 Query Problem** happens when an ORM fetches `N` parent records in 1 query and then lazily triggers `N` additional queries in a loop to load each child relation—fixed via eager `JOIN`s, batching (`WHERE id IN (...)`), or GraphQL **DataLoader**. **Caching Strategies** sit in front of the DB:
- **Cache-Aside (Lazy Loading)**: App checks Redis; on miss, reads DB and populates cache with TTL.
- **Write-Through**: App writes to cache and DB synchronously (fresh cache, higher write latency).
- **Write-Behind (Write-Back)**: App writes to cache and flushes asynchronously to DB (fastest writes, risk of data loss on crash).

**Why do we use it?**
Unchecked N+1 queries turn a single page load into 200 database round-trips, while poor caching causes stale data or **cache stampedes** (thundering herd when a hot key expires simultaneously—mitigated with TTL jitter, mutex locks, or background refresh).

**Interview answer**
"I eliminate N+1 queries using eager loading, `IN`-clause batching, or DataLoader, and inspect ORM SQL logs during PR reviews. For caching, I default to Cache-Aside in Redis with explicit TTLs plus jitter to prevent stampedes, and pair TTLs with event-driven key invalidation whenever data mutates."
