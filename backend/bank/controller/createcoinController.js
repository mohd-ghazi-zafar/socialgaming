// controller/Bank/bankController.js
const crypto = require("crypto");
const {
    createBankEntry,
    getAllBankEntries,
    getBankEntriesByUserId,
    getBankEntryByUid,
    updateBankEntry,
    deleteBankEntry,
    getTotalBalance,
    getAgentCreatedCoins
} = require("../module/createcoinModule");

const ALLOWED_COIN_TYPES = ["gold", "silver"];
const ALLOWED_CREATED_BY = ["admin", "agent"];

const parsePositiveInt = (val) => {
    if (
        val === undefined ||
        val === null ||
        (typeof val !== "number" && typeof val !== "string") ||
        String(val).trim() === ""
    ) {
        return NaN;
    }
    const num = Number(val);
    return Number.isSafeInteger(num) && num > 0 ? num : NaN;
};

const parsePositiveRate = (val) => {
    if (
        val === undefined ||
        val === null ||
        (typeof val !== "number" && typeof val !== "string") ||
        String(val).trim() === ""
    ) {
        return NaN;
    }
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return NaN;
    const rounded = Number(num.toFixed(2));
    return rounded > 0 ? rounded : NaN;
};

const emitTotalBalanceUpdate = async (io) => {
    try {
        const totalBalance = await getTotalBalance();
        io.emit("bank_total_balance_updated", totalBalance);
    } catch (socketErr) {
        console.error("Failed to emit bank_total_balance_updated:", socketErr.message);
    }
};

// =====================================================
// 1. CREATE BANK ENTRY (user_id & created_by from JWT)
// POST /api/bank
// =====================================================
const addBankEntry = async (req, res) => {
    try {
        const userIdNum = parsePositiveInt(req.user?.id);
        if (Number.isNaN(userIdNum)) {
            return res.status(401).json({
                success: false,
                message: "Valid user id not found in token"
            });
        }

        const createdByRole = String(req.user?.role || "").trim().toLowerCase();
        if (!ALLOWED_CREATED_BY.includes(createdByRole)) {
            return res.status(403).json({
                success: false,
                message: `Only ${ALLOWED_CREATED_BY.join(" or ")} role can create bank entries`
            });
        }

        const { coin_type, coin, rate_per_coin } = req.body || {};

        const normalizedCoinType = String(coin_type || "").trim().toLowerCase();
        if (!ALLOWED_COIN_TYPES.includes(normalizedCoinType)) {
            return res.status(400).json({
                success: false,
                message: `coin_type must be one of: ${ALLOWED_COIN_TYPES.join(", ")}`
            });
        }

        const coinNum = parsePositiveInt(coin);
        if (Number.isNaN(coinNum)) {
            return res.status(400).json({
                success: false,
                message: "coin must be a positive integer (e.g., 1000)"
            });
        }

        const rateNum = parsePositiveRate(rate_per_coin);
        if (Number.isNaN(rateNum)) {
            return res.status(400).json({
                success: false,
                message: "rate_per_coin must be a positive number (e.g., 10)"
            });
        }

        const bank_uid = `BANK-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

        const entry = await createBankEntry({
            bank_uid,
            user_id: userIdNum,
            coin_type: normalizedCoinType,
            created_by: createdByRole,
            coin: coinNum,
            rate_per_coin: rateNum
        });

        const io = req.app.get("io");
        if (io) {
            io.emit("bank_entry_created", entry);
            await emitTotalBalanceUpdate(io);
        }

        return res.status(201).json({
            success: true,
            message: "Bank entry created successfully",
            data: entry
        });
    } catch (err) {
        console.error("addBankEntry error:", err.message);

        if (err.code === "23503") {
            return res.status(404).json({
                success: false,
                message: "Referenced user_id does not exist"
            });
        }
        if (err.code === "22003") {
            return res.status(400).json({
                success: false,
                message: "Numeric value is out of range"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create bank entry",
            error: err.message
        });
    }
};

// =====================================================
// 2. GET ALL BANK ENTRIES
// GET /api/bank?user_id=&coin_type=&created_by=&limit=20&offset=0
// =====================================================
const viewAllBankEntries = async (req, res) => {
    try {
        const { user_id, coin_type, created_by } = req.query;
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
        const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);

        let userIdFilter;
        if (user_id !== undefined && String(user_id).trim() !== "") {
            userIdFilter = parsePositiveInt(user_id);
            if (Number.isNaN(userIdFilter)) {
                return res.status(400).json({
                    success: false,
                    message: "user_id query parameter must be a positive integer"
                });
            }
        }

        const entries = await getAllBankEntries({
            user_id: userIdFilter,
            coin_type,
            created_by,
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            message: "Bank entries fetched successfully",
            count: entries.length,
            data: entries
        });
    } catch (err) {
        console.error("viewAllBankEntries error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch bank entries",
            error: err.message
        });
    }
};

// =====================================================
// 3. GET ALL BANK ENTRIES FOR A SPECIFIC USER
// GET /api/bank/user/:user_id
// =====================================================
const viewBankEntriesByUser = async (req, res) => {
    try {
        const userIdNum = parsePositiveInt(req.params.user_id);
        if (Number.isNaN(userIdNum)) {
            return res.status(400).json({
                success: false,
                message: "Valid positive integer user_id is required"
            });
        }

        const result = await getBankEntriesByUserId(userIdNum);

        return res.status(200).json({
            success: true,
            message: "User bank entries fetched successfully",
            data: result
        });
    } catch (err) {
        console.error("viewBankEntriesByUser error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch user bank entries",
            error: err.message
        });
    }
};

// =====================================================
// 4. GET TOTAL BALANCE (ADMIN, AGENT & COMBINED COINS)
// GET /api/bank/total-balance
// =====================================================
const viewTotalBalance = async (req, res) => {
    try {
        const totalBalance = await getTotalBalance();

        return res.status(200).json({
            success: true,
            message: "Total bank balance fetched successfully",
            data: totalBalance
        });
    } catch (err) {
        console.error("viewTotalBalance error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch total bank balance",
            error: err.message
        });
    }
};

// =====================================================
// 5. GET TOTAL COINS CREATED BY AN AGENT
// GET /api/bank/agent/my-coins   (JWT user id)
// GET /api/bank/agent/:user_id   (specific agent user id)
// =====================================================
const viewAgentCreatedCoins = async (req, res) => {
    try {
        const isParamRoute = req.params.user_id !== undefined;
        const userIdNum = parsePositiveInt(isParamRoute ? req.params.user_id : req.user?.id);

        if (Number.isNaN(userIdNum)) {
            return res.status(isParamRoute ? 400 : 401).json({
                success: false,
                message: isParamRoute
                    ? "Valid positive integer user_id is required"
                    : "Valid user id not found in token"
            });
        }

        const result = await getAgentCreatedCoins(userIdNum);

        return res.status(200).json({
            success: true,
            message: "Agent created coins fetched successfully",
            data: result
        });
    } catch (err) {
        console.error("viewAgentCreatedCoins error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch agent created coins",
            error: err.message
        });
    }
};

// =====================================================
// 6. GET SINGLE BANK ENTRY BY BANK_UID
// GET /api/bank/:bank_uid
// =====================================================
const viewBankEntryByUid = async (req, res) => {
    try {
        const entry = await getBankEntryByUid(req.params.bank_uid);
        if (!entry) {
            return res.status(404).json({
                success: false,
                message: "Bank entry not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Bank entry fetched successfully",
            data: entry
        });
    } catch (err) {
        console.error("viewBankEntryByUid error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch bank entry",
            error: err.message
        });
    }
};

// =====================================================
// 7. UPDATE BANK ENTRY
// PUT /api/bank/:bank_uid
// =====================================================
const editBankEntry = async (req, res) => {
    try {
        const { bank_uid } = req.params;
        const body = req.body || {};

        const existing = await getBankEntryByUid(bank_uid);
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Bank entry not found"
            });
        }

        const userIdNum =
            body.user_id !== undefined ? parsePositiveInt(body.user_id) : existing.user_id;
        if (Number.isNaN(userIdNum)) {
            return res.status(400).json({
                success: false,
                message: "user_id must be a positive integer"
            });
        }

        const coinType =
            body.coin_type !== undefined
                ? String(body.coin_type).trim().toLowerCase()
                : existing.coin_type;
        if (!ALLOWED_COIN_TYPES.includes(coinType)) {
            return res.status(400).json({
                success: false,
                message: `coin_type must be one of: ${ALLOWED_COIN_TYPES.join(", ")}`
            });
        }

        const createdBy =
            body.created_by !== undefined
                ? String(body.created_by).trim().toLowerCase()
                : existing.created_by;
        if (!ALLOWED_CREATED_BY.includes(createdBy)) {
            return res.status(400).json({
                success: false,
                message: `created_by must be one of: ${ALLOWED_CREATED_BY.join(", ")}`
            });
        }

        const coinNum =
            body.coin !== undefined ? parsePositiveInt(body.coin) : existing.coin;
        if (Number.isNaN(coinNum)) {
            return res.status(400).json({
                success: false,
                message: "coin must be a positive integer"
            });
        }

        const rateNum =
            body.rate_per_coin !== undefined
                ? parsePositiveRate(body.rate_per_coin)
                : Number(existing.rate_per_coin);
        if (Number.isNaN(rateNum)) {
            return res.status(400).json({
                success: false,
                message: "rate_per_coin must be a positive number"
            });
        }

        const updated = await updateBankEntry(bank_uid, {
            user_id: userIdNum,
            coin_type: coinType,
            created_by: createdBy,
            coin: coinNum,
            rate_per_coin: rateNum
        });

        const io = req.app.get("io");
        if (io) {
            io.emit("bank_entry_updated", updated);
            await emitTotalBalanceUpdate(io);
        }

        return res.status(200).json({
            success: true,
            message: "Bank entry updated successfully",
            data: updated
        });
    } catch (err) {
        console.error("editBankEntry error:", err.message);

        if (err.code === "23503") {
            return res.status(404).json({
                success: false,
                message: "Referenced user_id does not exist"
            });
        }
        if (err.code === "22003") {
            return res.status(400).json({
                success: false,
                message: "Numeric value is out of range"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update bank entry",
            error: err.message
        });
    }
};

// =====================================================
// 8. DELETE BANK ENTRY
// DELETE /api/bank/:bank_uid
// =====================================================
const removeBankEntry = async (req, res) => {
    try {
        const deleted = await deleteBankEntry(req.params.bank_uid);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Bank entry not found"
            });
        }

        const io = req.app.get("io");
        if (io) {
            io.emit("bank_entry_deleted", { bank_uid: deleted.bank_uid });
            await emitTotalBalanceUpdate(io);
        }

        return res.status(200).json({
            success: true,
            message: "Bank entry deleted successfully",
            data: deleted
        });
    } catch (err) {
        console.error("removeBankEntry error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to delete bank entry",
            error: err.message
        });
    }
};

module.exports = {
    addBankEntry,
    viewAllBankEntries,
    viewBankEntriesByUser,
    viewTotalBalance,
    viewAgentCreatedCoins,
    viewBankEntryByUid,
    editBankEntry,
    removeBankEntry
};