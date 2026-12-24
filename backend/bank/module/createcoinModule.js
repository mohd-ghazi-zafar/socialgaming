// module/Bank/bankModule.js
const pool = require("../../config/connection"); // change to ../config/connection if placed directly in module/

// Convert BIGINT coin from string (pg default) to JS number
const formatBankRow = (row) => ({
    ...row,
    coin: Number(row.coin)
});

const formatTotalBalanceRow = (row) => ({
    id: row.id,
    admin_gold_coins: Number(row.admin_gold_coins),
    admin_silver_coins: Number(row.admin_silver_coins),
    admin_total_coins: Number(row.admin_total_coins),
    agent_gold_coins: Number(row.agent_gold_coins),
    agent_silver_coins: Number(row.agent_silver_coins),
    agent_total_coins: Number(row.agent_total_coins),
    total_gold_coins: Number(row.total_gold_coins),
    total_silver_coins: Number(row.total_silver_coins),
    total_coins: Number(row.total_coins),
    updated_at: row.updated_at
});

// =====================================================
// HELPER: LOCK & RECALCULATE BANK_TOTAL_BALANCE
// =====================================================
const lockTotalBalanceRow = async (client) => {
    await client.query(
        `INSERT INTO bank_total_balance (id) VALUES (1) ON CONFLICT (id) DO NOTHING`
    );
    await client.query(
        `SELECT id FROM bank_total_balance WHERE id = 1 FOR UPDATE`
    );
};

const recalculateTotalBalance = async (client) => {
    const result = await client.query(`
        UPDATE bank_total_balance b
        SET
            admin_gold_coins = totals.admin_gold_coins,
            admin_silver_coins = totals.admin_silver_coins,
            agent_gold_coins = totals.agent_gold_coins,
            agent_silver_coins = totals.agent_silver_coins,
            updated_at = CURRENT_TIMESTAMP
        FROM (
            SELECT
                COALESCE(SUM(CASE WHEN created_by = 'admin' AND coin_type = 'gold' THEN coin ELSE 0 END), 0)::BIGINT AS admin_gold_coins,
                COALESCE(SUM(CASE WHEN created_by = 'admin' AND coin_type = 'silver' THEN coin ELSE 0 END), 0)::BIGINT AS admin_silver_coins,
                COALESCE(SUM(CASE WHEN created_by = 'agent' AND coin_type = 'gold' THEN coin ELSE 0 END), 0)::BIGINT AS agent_gold_coins,
                COALESCE(SUM(CASE WHEN created_by = 'agent' AND coin_type = 'silver' THEN coin ELSE 0 END), 0)::BIGINT AS agent_silver_coins
            FROM bank
        ) AS totals
        WHERE b.id = 1
        RETURNING *;
    `);

    return formatTotalBalanceRow(result.rows[0]);
};

// =====================================================
// CREATE BANK & BANK_TOTAL_BALANCE TABLES
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS bank (
                id SERIAL PRIMARY KEY,
                bank_uid VARCHAR(50) UNIQUE NOT NULL,
                user_id INT NOT NULL,
                coin_type VARCHAR(20) NOT NULL
                    CHECK (coin_type IN ('gold', 'silver')),
                created_by VARCHAR(20) NOT NULL
                    CHECK (created_by IN ('admin', 'agent')),
                coin BIGINT NOT NULL CHECK (coin > 0),
                rate_per_coin NUMERIC(12, 2) NOT NULL CHECK (rate_per_coin > 0),
                total_amount NUMERIC(24, 2) GENERATED ALWAYS AS (coin * rate_per_coin) STORED,
                created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `);

        // Migrate existing table if created earlier with created_for
        await pool.query(`
            DO $$
            BEGIN
                IF EXISTS (
                    SELECT 1 FROM information_schema.columns
                    WHERE table_schema = current_schema()
                      AND table_name = 'bank'
                      AND column_name = 'created_for'
                ) AND NOT EXISTS (
                    SELECT 1 FROM information_schema.columns
                    WHERE table_schema = current_schema()
                      AND table_name = 'bank'
                      AND column_name = 'created_by'
                ) THEN
                    ALTER TABLE bank RENAME COLUMN created_for TO created_by;
                END IF;
            END $$;
        `);

        await pool.query(`
            DROP INDEX IF EXISTS idx_bank_created_for;
            CREATE INDEX IF NOT EXISTS idx_bank_user_id ON bank (user_id);
            CREATE INDEX IF NOT EXISTS idx_bank_coin_type ON bank (coin_type);
            CREATE INDEX IF NOT EXISTS idx_bank_created_by ON bank (created_by);
        `);

        // Separate table storing total coins created by admin, agent, and combined total
        await pool.query(`
            CREATE TABLE IF NOT EXISTS bank_total_balance (
                id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
                admin_gold_coins BIGINT NOT NULL DEFAULT 0 CHECK (admin_gold_coins >= 0),
                admin_silver_coins BIGINT NOT NULL DEFAULT 0 CHECK (admin_silver_coins >= 0),
                admin_total_coins BIGINT GENERATED ALWAYS AS (admin_gold_coins + admin_silver_coins) STORED,
                agent_gold_coins BIGINT NOT NULL DEFAULT 0 CHECK (agent_gold_coins >= 0),
                agent_silver_coins BIGINT NOT NULL DEFAULT 0 CHECK (agent_silver_coins >= 0),
                agent_total_coins BIGINT GENERATED ALWAYS AS (agent_gold_coins + agent_silver_coins) STORED,
                total_gold_coins BIGINT GENERATED ALWAYS AS (admin_gold_coins + agent_gold_coins) STORED,
                total_silver_coins BIGINT GENERATED ALWAYS AS (admin_silver_coins + agent_silver_coins) STORED,
                total_coins BIGINT GENERATED ALWAYS AS (admin_gold_coins + admin_silver_coins + agent_gold_coins + agent_silver_coins) STORED,
                updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Remove amount columns if bank_total_balance was created with the earlier schema
        await pool.query(`
            ALTER TABLE bank_total_balance
                DROP COLUMN IF EXISTS total_amount,
                DROP COLUMN IF EXISTS admin_total_amount,
                DROP COLUMN IF EXISTS agent_total_amount;
        `);

        // Seed row id=1 and sync totals from any existing rows in bank
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            await lockTotalBalanceRow(client);
            await recalculateTotalBalance(client);
            await client.query("COMMIT");
        } catch (syncErr) {
            await client.query("ROLLBACK");
            throw syncErr;
        } finally {
            client.release();
        }

        console.log("Bank and bank_total_balance tables ready");
    } catch (err) {
        console.error("Error creating bank tables:", err.message);
    }
})();

// =====================================================
// 1. CREATE BANK ENTRY (AUTO-UPDATES BANK_TOTAL_BALANCE)
// =====================================================
const createBankEntry = async ({
    bank_uid,
    user_id,
    coin_type,
    created_by,
    coin,
    rate_per_coin
}) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await lockTotalBalanceRow(client);

        const result = await client.query(
            `INSERT INTO bank (bank_uid, user_id, coin_type, created_by, coin, rate_per_coin)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [bank_uid, user_id, coin_type, created_by, coin, rate_per_coin]
        );

        await recalculateTotalBalance(client);
        await client.query("COMMIT");

        return formatBankRow(result.rows[0]);
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

// =====================================================
// 2. GET ALL BANK ENTRIES (WITH OPTIONAL FILTERS)
// =====================================================
const getAllBankEntries = async ({
    user_id,
    coin_type,
    created_by,
    limit = 20,
    offset = 0
} = {}) => {
    const conditions = [];
    const values = [];

    if (user_id !== undefined && user_id !== null) {
        values.push(user_id);
        conditions.push(`user_id = $${values.length}`);
    }
    if (coin_type) {
        values.push(String(coin_type).trim().toLowerCase());
        conditions.push(`LOWER(coin_type) = LOWER($${values.length})`);
    }
    if (created_by) {
        values.push(String(created_by).trim().toLowerCase());
        conditions.push(`LOWER(created_by) = LOWER($${values.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    values.push(limit);
    const limitIdx = values.length;
    values.push(offset);
    const offsetIdx = values.length;

    const result = await pool.query(
        `SELECT *
         FROM bank
         ${whereClause}
         ORDER BY created_at DESC
         LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        values
    );

    return result.rows.map(formatBankRow);
};

// =====================================================
// 3. GET BANK ENTRIES BY USER ID (+ COIN TOTALS SUMMARY)
// =====================================================
const getBankEntriesByUserId = async (user_id) => {
    const entriesRes = await pool.query(
        `SELECT *
         FROM bank
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [user_id]
    );

    const summaryRes = await pool.query(
        `SELECT
            COALESCE(SUM(CASE WHEN coin_type = 'gold' THEN coin ELSE 0 END), 0)::BIGINT AS gold_coins,
            COALESCE(SUM(CASE WHEN coin_type = 'silver' THEN coin ELSE 0 END), 0)::BIGINT AS silver_coins,
            COALESCE(SUM(coin), 0)::BIGINT AS total_coins
         FROM bank
         WHERE user_id = $1`,
        [user_id]
    );

    const s = summaryRes.rows[0];

    return {
        user_id,
        summary: {
            gold_coins: Number(s.gold_coins),
            silver_coins: Number(s.silver_coins),
            total_coins: Number(s.total_coins)
        },
        entries: entriesRes.rows.map(formatBankRow)
    };
};

// =====================================================
// 4. GET SINGLE BANK ENTRY BY BANK_UID
// =====================================================
const getBankEntryByUid = async (bank_uid) => {
    const result = await pool.query(
        `SELECT * FROM bank WHERE bank_uid = $1 LIMIT 1`,
        [bank_uid]
    );
    return result.rows[0] ? formatBankRow(result.rows[0]) : null;
};

// =====================================================
// 5. UPDATE BANK ENTRY (AUTO-UPDATES BANK_TOTAL_BALANCE)
// =====================================================
const updateBankEntry = async (bank_uid, data) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await lockTotalBalanceRow(client);

        const result = await client.query(
            `UPDATE bank
             SET
                user_id = $1,
                coin_type = $2,
                created_by = $3,
                coin = $4,
                rate_per_coin = $5,
                updated_at = CURRENT_TIMESTAMP
             WHERE bank_uid = $6
             RETURNING *`,
            [
                data.user_id,
                data.coin_type,
                data.created_by,
                data.coin,
                data.rate_per_coin,
                bank_uid
            ]
        );

        if (result.rows.length === 0) {
            await client.query("ROLLBACK");
            return null;
        }

        await recalculateTotalBalance(client);
        await client.query("COMMIT");

        return formatBankRow(result.rows[0]);
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

// =====================================================
// 6. DELETE BANK ENTRY (AUTO-UPDATES BANK_TOTAL_BALANCE)
// =====================================================
const deleteBankEntry = async (bank_uid) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await lockTotalBalanceRow(client);

        const result = await client.query(
            `DELETE FROM bank WHERE bank_uid = $1 RETURNING *`,
            [bank_uid]
        );

        if (result.rows.length === 0) {
            await client.query("ROLLBACK");
            return null;
        }

        await recalculateTotalBalance(client);
        await client.query("COMMIT");

        return formatBankRow(result.rows[0]);
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

// =====================================================
// 7. GET TOTAL BALANCE (ADMIN, AGENT & COMBINED COINS)
// =====================================================
const getTotalBalance = async () => {
    const result = await pool.query(
        `SELECT * FROM bank_total_balance WHERE id = 1 LIMIT 1`
    );

    if (result.rows.length > 0) {
        return formatTotalBalanceRow(result.rows[0]);
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await lockTotalBalanceRow(client);
        const synced = await recalculateTotalBalance(client);
        await client.query("COMMIT");
        return synced;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

// =====================================================
// 8. GET TOTAL COINS CREATED BY A SPECIFIC AGENT
// =====================================================
const getAgentCreatedCoins = async (user_id) => {
    const result = await pool.query(
        `SELECT
            COALESCE(SUM(CASE WHEN coin_type = 'gold' THEN coin ELSE 0 END), 0)::BIGINT AS gold_coins,
            COALESCE(SUM(CASE WHEN coin_type = 'silver' THEN coin ELSE 0 END), 0)::BIGINT AS silver_coins,
            COALESCE(SUM(coin), 0)::BIGINT AS total_coins,
            COUNT(*)::INT AS total_entries
         FROM bank
         WHERE user_id = $1 AND created_by = 'agent'`,
        [user_id]
    );

    const s = result.rows[0];

    return {
        user_id: Number(user_id),
        created_by: "agent",
        gold_coins: Number(s.gold_coins),
        silver_coins: Number(s.silver_coins),
        total_coins: Number(s.total_coins),
        total_entries: Number(s.total_entries)
    };
};

module.exports = {
    createBankEntry,
    getAllBankEntries,
    getBankEntriesByUserId,
    getBankEntryByUid,
    updateBankEntry,
    deleteBankEntry,
    getTotalBalance,
    getAgentCreatedCoins
};