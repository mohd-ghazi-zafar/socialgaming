// module/Bank/bankModule.js
const crypto = require("crypto");
const pool = require("../../config/connection"); // change to ../config/connection if placed directly in module/

// =====================================================
// FORMATTERS (BIGINT -> JS number safely within MAX_SAFE_INTEGER)
// =====================================================
const formatBankRow = (row) => ({
    ...row,
    coin: Number(row.coin)
});

const formatCentralDepositRow = (row) => ({
    id: row.id,
    deposited_gold_coins: Number(row.deposited_gold_coins),
    deposited_silver_coins: Number(row.deposited_silver_coins),
    deposited_total_coins: Number(row.deposited_total_coins),
    updated_at: row.updated_at
});

const formatCoinRateRow = (row) => ({
    id: row.id,
    rate_uid: row.rate_uid,
    coin_type: row.coin_type,
    currency: row.currency,
    rate_per_coin: row.rate_per_coin,
    is_active: row.is_active,
    set_by: row.set_by,
    effective_from: row.effective_from,
    effective_to: row.effective_to,
    note: row.note,
    created_at: row.created_at
});

// =====================================================
// LOCK & DEPOSIT SYNC HELPERS
// =====================================================
const getAdminMintedTotals = async (client) => {
    const res = await client.query(`
        SELECT
            COALESCE(SUM(CASE WHEN created_by = 'admin' AND coin_type = 'gold' THEN coin ELSE 0 END), 0)::BIGINT AS deposited_gold_coins,
            COALESCE(SUM(CASE WHEN created_by = 'admin' AND coin_type = 'silver' THEN coin ELSE 0 END), 0)::BIGINT AS deposited_silver_coins
        FROM bank
    `);
    return res.rows[0];
};

const applyDepositedTotals = async (client, totals) => {
    const result = await client.query(
        `UPDATE central_bank_deposit
         SET
            deposited_gold_coins = $1::BIGINT,
            deposited_silver_coins = $2::BIGINT,
            updated_at = CURRENT_TIMESTAMP
         WHERE id = 1
         RETURNING *`,
        [totals.deposited_gold_coins, totals.deposited_silver_coins]
    );
    return formatCentralDepositRow(result.rows[0]);
};

const lockCentralDepositRow = async (client) => {
    await client.query(
        `INSERT INTO central_bank_deposit (id) VALUES (1) ON CONFLICT (id) DO NOTHING`
    );
    const res = await client.query(
        `SELECT * FROM central_bank_deposit WHERE id = 1 FOR UPDATE`
    );
    return res.rows[0];
};

const recalculateCentralDeposit = async (client) => {
    const totals = await getAdminMintedTotals(client);
    return applyDepositedTotals(client, totals);
};

// =====================================================
// CREATE TABLES & SAFE MIGRATIONS
// =====================================================
(async () => {
    try {
        // 1. STAGE 1 — Admin coin generation log (NO pricing columns here)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS bank (
                id SERIAL PRIMARY KEY,
                bank_uid VARCHAR(50) UNIQUE NOT NULL,
                idempotency_key VARCHAR(120) UNIQUE DEFAULT NULL,
                user_id INT NOT NULL,
                coin_type VARCHAR(20) NOT NULL
                    CHECK (coin_type IN ('gold', 'silver')),
                created_by VARCHAR(20) NOT NULL DEFAULT 'admin'
                    CHECK (created_by = 'admin'),
                coin BIGINT NOT NULL CHECK (coin > 0),
                note VARCHAR(255) DEFAULT NULL,
                created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `);

        // Migrate older bank table schemas (rename created_for, drop pricing columns)
        await pool.query(`
            DO $$
            DECLARE
                r RECORD;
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

                ALTER TABLE bank
                    ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(120) UNIQUE DEFAULT NULL,
                    ADD COLUMN IF NOT EXISTS note VARCHAR(255) DEFAULT NULL;

                ALTER TABLE bank
                    DROP COLUMN IF EXISTS total_amount,
                    DROP COLUMN IF EXISTS rate_per_coin;

                ALTER TABLE bank ALTER COLUMN created_by SET DEFAULT 'admin';

                FOR r IN
                    SELECT conname
                    FROM pg_constraint
                    WHERE conrelid = 'bank'::regclass
                      AND contype = 'c'
                      AND conname <> 'chk_bank_created_by_admin_only'
                      AND pg_get_constraintdef(oid) LIKE '%created_by%'
                LOOP
                    EXECUTE format('ALTER TABLE bank DROP CONSTRAINT %I', r.conname);
                END LOOP;

                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint
                    WHERE conrelid = 'bank'::regclass
                      AND conname = 'chk_bank_created_by_admin_only'
                ) THEN
                    ALTER TABLE bank
                        ADD CONSTRAINT chk_bank_created_by_admin_only
                        CHECK (created_by = 'admin') NOT VALID;
                END IF;

                IF NOT EXISTS (SELECT 1 FROM bank WHERE created_by <> 'admin') THEN
                    ALTER TABLE bank VALIDATE CONSTRAINT chk_bank_created_by_admin_only;
                END IF;
            END $$;
        `);

        await pool.query(`
            DROP INDEX IF EXISTS idx_bank_created_for;
            CREATE INDEX IF NOT EXISTS idx_bank_user_id ON bank (user_id);
            CREATE INDEX IF NOT EXISTS idx_bank_coin_type ON bank (coin_type);
            CREATE INDEX IF NOT EXISTS idx_bank_created_by ON bank (created_by);
        `);

        // 2. STAGE 1 — Centralized bank deposit (single reserve row id = 1, deposited totals only)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS central_bank_deposit (
                id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
                deposited_gold_coins BIGINT NOT NULL DEFAULT 0 CHECK (deposited_gold_coins >= 0),
                deposited_silver_coins BIGINT NOT NULL DEFAULT 0 CHECK (deposited_silver_coins >= 0),
                deposited_total_coins BIGINT GENERATED ALWAYS AS (deposited_gold_coins + deposited_silver_coins) STORED,
                updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Clean up Stage 3 distribution columns if central_bank_deposit was created earlier
        await pool.query(`
            ALTER TABLE central_bank_deposit
                DROP CONSTRAINT IF EXISTS chk_cbd_dist_gold_lte_deposited,
                DROP CONSTRAINT IF EXISTS chk_cbd_dist_silver_lte_deposited;
        `);

        await pool.query(`
            ALTER TABLE central_bank_deposit
                DROP COLUMN IF EXISTS available_total_coins,
                DROP COLUMN IF EXISTS available_silver_coins,
                DROP COLUMN IF EXISTS available_gold_coins,
                DROP COLUMN IF EXISTS distributed_total_coins,
                DROP COLUMN IF EXISTS distributed_silver_coins,
                DROP COLUMN IF EXISTS distributed_gold_coins;
        `);

        // 3. STAGE 2 — Separate Coin Rates table (active rate + full price history)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS coin_rates (
                id SERIAL PRIMARY KEY,
                rate_uid VARCHAR(50) UNIQUE NOT NULL,
                coin_type VARCHAR(20) NOT NULL
                    CHECK (coin_type IN ('gold', 'silver')),
                currency VARCHAR(10) NOT NULL DEFAULT 'SAR'
                    CHECK (currency = UPPER(TRIM(currency)) AND LENGTH(currency) >= 2),
                rate_per_coin NUMERIC(12, 2) NOT NULL CHECK (rate_per_coin > 0),
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                set_by INT DEFAULT NULL,
                effective_from TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
                effective_to TIMESTAMPTZ DEFAULT NULL,
                note VARCHAR(255) DEFAULT NULL,
                created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (set_by) REFERENCES users(id) ON DELETE SET NULL
            );
        `);

        // Only one active rate allowed per (coin_type, currency); past rates remain for audit
        await pool.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS idx_coin_rates_active_unique
                ON coin_rates (coin_type, currency)
                WHERE is_active = TRUE;
            CREATE INDEX IF NOT EXISTS idx_coin_rates_lookup
                ON coin_rates (coin_type, currency, effective_from DESC);
        `);

        // Seed and sync central_bank_deposit id = 1
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            await lockCentralDepositRow(client);
            await recalculateCentralDeposit(client);
            await client.query("COMMIT");
        } catch (syncErr) {
            await client.query("ROLLBACK");
            throw syncErr;
        } finally {
            client.release();
        }

        console.log("Bank, central_bank_deposit, and coin_rates tables ready");
    } catch (err) {
        console.error("Error creating bank tables:", err.message);
    }
})();

// =====================================================
// STAGE 1: COIN GENERATION ONLY (NO PRICING)
// =====================================================

// 1. Create / mint coins -> adds directly to central_bank_deposit
const createBankEntry = async ({
    bank_uid = `BANK-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    idempotency_key = null,
    user_id,
    coin_type,
    coin,
    note = null
}) => {
    const coinsBig = BigInt(coin);
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        if (idempotency_key) {
            const existingRes = await client.query(
                `SELECT * FROM bank WHERE idempotency_key = $1 LIMIT 1`,
                [idempotency_key]
            );
            if (existingRes.rows.length > 0) {
                const depositRes = await client.query(
                    `SELECT * FROM central_bank_deposit WHERE id = 1 LIMIT 1`
                );
                await client.query("ROLLBACK");
                return {
                    idempotent_replay: true,
                    entry: formatBankRow(existingRes.rows[0]),
                    central_deposit: depositRes.rows[0]
                        ? formatCentralDepositRow(depositRes.rows[0])
                        : null
                };
            }
        }

        await lockCentralDepositRow(client);

        const result = await client.query(
            `INSERT INTO bank (
                bank_uid, idempotency_key, user_id, coin_type, created_by, coin, note
            )
            VALUES ($1, $2, $3, $4, 'admin', $5::BIGINT, $6)
            RETURNING *`,
            [bank_uid, idempotency_key, user_id, coin_type, coinsBig.toString(), note]
        );

        const centralDeposit = await recalculateCentralDeposit(client);
        await client.query("COMMIT");

        return {
            idempotent_replay: false,
            entry: formatBankRow(result.rows[0]),
            central_deposit: centralDeposit
        };
    } catch (err) {
        await client.query("ROLLBACK");

        if (
            err.code === "23505" &&
            idempotency_key &&
            String(err.constraint || "").includes("idempotency_key")
        ) {
            const existingRes = await pool.query(
                `SELECT * FROM bank WHERE idempotency_key = $1 LIMIT 1`,
                [idempotency_key]
            );
            if (existingRes.rows.length > 0) {
                const depositRes = await pool.query(
                    `SELECT * FROM central_bank_deposit WHERE id = 1 LIMIT 1`
                );
                return {
                    idempotent_replay: true,
                    entry: formatBankRow(existingRes.rows[0]),
                    central_deposit: depositRes.rows[0]
                        ? formatCentralDepositRow(depositRes.rows[0])
                        : null
                };
            }
        }

        throw err;
    } finally {
        client.release();
    }
};

// 2. Get all admin mint entries
const getAllBankEntries = async ({
    user_id,
    coin_type,
    limit = 20,
    offset = 0
} = {}) => {
    const conditions = [`created_by = 'admin'`];
    const values = [];

    if (user_id !== undefined && user_id !== null) {
        values.push(user_id);
        conditions.push(`user_id = $${values.length}`);
    }
    if (coin_type) {
        values.push(String(coin_type).trim().toLowerCase());
        conditions.push(`LOWER(coin_type) = LOWER($${values.length})`);
    }

    const whereClause = `WHERE ${conditions.join(" AND ")}`;

    values.push(limit);
    const limitIdx = values.length;
    values.push(offset);
    const offsetIdx = values.length;

    const result = await pool.query(
        `SELECT *
         FROM bank
         ${whereClause}
         ORDER BY created_at DESC, id DESC
         LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        values
    );

    return result.rows.map(formatBankRow);
};

// 3. Get mint entries by admin user_id (+ summary)
const getBankEntriesByUserId = async (user_id) => {
    const entriesRes = await pool.query(
        `SELECT *
         FROM bank
         WHERE user_id = $1 AND created_by = 'admin'
         ORDER BY created_at DESC, id DESC`,
        [user_id]
    );

    const summaryRes = await pool.query(
        `SELECT
            COALESCE(SUM(CASE WHEN coin_type = 'gold' THEN coin ELSE 0 END), 0)::BIGINT AS gold_coins,
            COALESCE(SUM(CASE WHEN coin_type = 'silver' THEN coin ELSE 0 END), 0)::BIGINT AS silver_coins,
            COALESCE(SUM(coin), 0)::BIGINT AS total_coins
         FROM bank
         WHERE user_id = $1 AND created_by = 'admin'`,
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

// 4. Get single mint entry by bank_uid
const getBankEntryByUid = async (bank_uid) => {
    const result = await pool.query(
        `SELECT * FROM bank WHERE bank_uid = $1 LIMIT 1`,
        [bank_uid]
    );
    return result.rows[0] ? formatBankRow(result.rows[0]) : null;
};

// 5. Update mint entry (quantity / type / note only — NO pricing)
const updateBankEntry = async (bank_uid, { coin_type, coin, note = null }) => {
    const coinsBig = BigInt(coin);
    const client = await pool.connect();

    try {
        await client.query("BEGIN");
        await lockCentralDepositRow(client);

        const existingRes = await client.query(
            `SELECT * FROM bank WHERE bank_uid = $1 FOR UPDATE`,
            [bank_uid]
        );
        if (existingRes.rows.length === 0) {
            await client.query("ROLLBACK");
            return { error: "NOT_FOUND" };
        }
        if (existingRes.rows[0].created_by !== "admin") {
            await client.query("ROLLBACK");
            return { error: "LEGACY_ENTRY_IMMUTABLE" };
        }

        const result = await client.query(
            `UPDATE bank
             SET
                coin_type = $1,
                coin = $2::BIGINT,
                note = $3,
                updated_at = CURRENT_TIMESTAMP
             WHERE bank_uid = $4
             RETURNING *`,
            [coin_type, coinsBig.toString(), note, bank_uid]
        );

        const centralDeposit = await recalculateCentralDeposit(client);
        await client.query("COMMIT");

        return {
            entry: formatBankRow(result.rows[0]),
            central_deposit: centralDeposit
        };
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

// 6. Delete mint entry
const deleteBankEntry = async (bank_uid) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");
        await lockCentralDepositRow(client);

        const existingRes = await client.query(
            `SELECT * FROM bank WHERE bank_uid = $1 FOR UPDATE`,
            [bank_uid]
        );
        if (existingRes.rows.length === 0) {
            await client.query("ROLLBACK");
            return { error: "NOT_FOUND" };
        }
        if (existingRes.rows[0].created_by !== "admin") {
            await client.query("ROLLBACK");
            return { error: "LEGACY_ENTRY_IMMUTABLE" };
        }

        const result = await client.query(
            `DELETE FROM bank WHERE bank_uid = $1 RETURNING *`,
            [bank_uid]
        );

        const centralDeposit = await recalculateCentralDeposit(client);
        await client.query("COMMIT");

        return {
            entry: formatBankRow(result.rows[0]),
            central_deposit: centralDeposit
        };
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

// 7. Get centralized bank deposit (deposited coin counts only)
const getCentralDeposit = async () => {
    const result = await pool.query(
        `SELECT * FROM central_bank_deposit WHERE id = 1 LIMIT 1`
    );
    if (result.rows.length > 0) {
        return formatCentralDepositRow(result.rows[0]);
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await lockCentralDepositRow(client);
        const synced = await recalculateCentralDeposit(client);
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
// STAGE 2: SEPARATE COIN PRICING (AFTER GENERATION)
// =====================================================

// 8. Set / update active rate per coin (archives previous rate automatically)
const setCoinRate = async ({
    rate_uid = `RATE-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    coin_type,
    currency = "SAR",
    rate_per_coin,
    set_by = null,
    note = null
}) => {
    const normalizedCoinType = String(coin_type).trim().toLowerCase();
    const normalizedCurrency = String(currency || "SAR").trim().toUpperCase();
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        await client.query(
            `SELECT pg_advisory_xact_lock(hashtext($1))`,
            [`coin_rate:${normalizedCoinType}:${normalizedCurrency}`]
        );

        const prevRes = await client.query(
            `UPDATE coin_rates
             SET is_active = FALSE,
                 effective_to = CURRENT_TIMESTAMP
             WHERE coin_type = $1
               AND currency = $2
               AND is_active = TRUE
             RETURNING *`,
            [normalizedCoinType, normalizedCurrency]
        );

        const insertRes = await client.query(
            `INSERT INTO coin_rates (
                rate_uid, coin_type, currency, rate_per_coin, is_active, set_by, note
            )
            VALUES ($1, $2, $3, $4::NUMERIC(12, 2), TRUE, $5, $6)
            RETURNING *`,
            [
                rate_uid,
                normalizedCoinType,
                normalizedCurrency,
                rate_per_coin,
                set_by,
                note
            ]
        );

        await client.query("COMMIT");

        return {
            rate: formatCoinRateRow(insertRes.rows[0]),
            previous_rate: prevRes.rows[0] ? formatCoinRateRow(prevRes.rows[0]) : null
        };
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

// 9. Get all active coin rates (optional coin_type / currency filters)
const getActiveCoinRates = async ({ coin_type, currency } = {}) => {
    const conditions = [`is_active = TRUE`];
    const values = [];

    if (coin_type) {
        values.push(String(coin_type).trim().toLowerCase());
        conditions.push(`LOWER(coin_type) = LOWER($${values.length})`);
    }
    if (currency) {
        values.push(String(currency).trim().toUpperCase());
        conditions.push(`currency = $${values.length}`);
    }

    const result = await pool.query(
        `SELECT *
         FROM coin_rates
         WHERE ${conditions.join(" AND ")}
         ORDER BY currency ASC, coin_type ASC`,
        values
    );

    return result.rows.map(formatCoinRateRow);
};

// 10. Get single active rate for a coin type & currency
const getActiveRateForCoin = async (coin_type, currency = "SAR") => {
    const normalizedCoinType = String(coin_type).trim().toLowerCase();
    const normalizedCurrency = String(currency || "SAR").trim().toUpperCase();

    const result = await pool.query(
        `SELECT *
         FROM coin_rates
         WHERE coin_type = $1
           AND currency = $2
           AND is_active = TRUE
         LIMIT 1`,
        [normalizedCoinType, normalizedCurrency]
    );

    return result.rows[0] ? formatCoinRateRow(result.rows[0]) : null;
};

// 11. Get full rate change history
const getCoinRateHistory = async ({
    coin_type,
    currency,
    limit = 20,
    offset = 0
} = {}) => {
    const conditions = [];
    const values = [];

    if (coin_type) {
        values.push(String(coin_type).trim().toLowerCase());
        conditions.push(`LOWER(coin_type) = LOWER($${values.length})`);
    }
    if (currency) {
        values.push(String(currency).trim().toUpperCase());
        conditions.push(`currency = $${values.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    values.push(limit);
    const limitIdx = values.length;
    values.push(offset);
    const offsetIdx = values.length;

    const result = await pool.query(
        `SELECT *
         FROM coin_rates
         ${whereClause}
         ORDER BY effective_from DESC, id DESC
         LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        values
    );

    return result.rows.map(formatCoinRateRow);
};

// 12. Dynamic central deposit valuation calculated using current active rates
const getCentralDepositValuation = async (currency = "SAR") => {
    const normalizedCurrency = String(currency || "SAR").trim().toUpperCase();

    await getCentralDeposit();

    const result = await pool.query(
        `SELECT
            d.*,
            rg.rate_uid AS gold_rate_uid,
            rg.rate_per_coin AS gold_rate_per_coin,
            rg.effective_from AS gold_rate_effective_from,
            rs.rate_uid AS silver_rate_uid,
            rs.rate_per_coin AS silver_rate_per_coin,
            rs.effective_from AS silver_rate_effective_from,
            CASE WHEN rg.rate_per_coin IS NOT NULL
                 THEN (d.deposited_gold_coins * rg.rate_per_coin)::NUMERIC(24, 2)
                 ELSE NULL END AS deposited_gold_value,
            CASE WHEN rs.rate_per_coin IS NOT NULL
                 THEN (d.deposited_silver_coins * rs.rate_per_coin)::NUMERIC(24, 2)
                 ELSE NULL END AS deposited_silver_value,
            CASE WHEN rg.rate_per_coin IS NOT NULL AND rs.rate_per_coin IS NOT NULL
                 THEN ((d.deposited_gold_coins * rg.rate_per_coin) + (d.deposited_silver_coins * rs.rate_per_coin))::NUMERIC(24, 2)
                 ELSE NULL END AS deposited_total_value
         FROM central_bank_deposit d
         LEFT JOIN coin_rates rg
             ON rg.coin_type = 'gold' AND rg.currency = $1 AND rg.is_active = TRUE
         LEFT JOIN coin_rates rs
             ON rs.coin_type = 'silver' AND rs.currency = $1 AND rs.is_active = TRUE
         WHERE d.id = 1
         LIMIT 1`,
        [normalizedCurrency]
    );

    const row = result.rows[0];

    return {
        currency: normalizedCurrency,
        central_deposit: formatCentralDepositRow(row),
        active_rates: {
            gold: row.gold_rate_uid
                ? {
                      rate_uid: row.gold_rate_uid,
                      rate_per_coin: row.gold_rate_per_coin,
                      effective_from: row.gold_rate_effective_from
                  }
                : null,
            silver: row.silver_rate_uid
                ? {
                      rate_uid: row.silver_rate_uid,
                      rate_per_coin: row.silver_rate_per_coin,
                      effective_from: row.silver_rate_effective_from
                  }
                : null
        },
        valuation: {
            deposited_gold_value: row.deposited_gold_value,
            deposited_silver_value: row.deposited_silver_value,
            deposited_total_value: row.deposited_total_value
        }
    };
};

module.exports = {
    // Stage 1: Generation only + Central Deposit
    createBankEntry,
    getAllBankEntries,
    getBankEntriesByUserId,
    getBankEntryByUid,
    updateBankEntry,
    deleteBankEntry,
    getCentralDeposit,
    // Stage 2: Separate Pricing + Live Valuation
    setCoinRate,
    getActiveCoinRates,
    getActiveRateForCoin,
    getCoinRateHistory,
    getCentralDepositValuation
};