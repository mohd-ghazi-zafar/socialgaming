// controller/CreateCoin/createcoinController.js
const crypto = require("crypto");
const {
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
} = require("../module/createcoinModule");

const ALLOWED_COIN_TYPES = ["gold", "silver"];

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

const parseCurrency = (val, defaultVal = "SAR") => {
    if (val === undefined || val === null || String(val).trim() === "") {
        return defaultVal;
    }
    const code = String(val).trim().toUpperCase();
    return /^[A-Z]{2,10}$/.test(code) ? code : null;
};

const parseIdempotencyKey = (req) => {
    const raw = req.body?.idempotency_key ?? req.headers["idempotency-key"];
    if (raw === undefined || raw === null || String(raw).trim() === "") return null;
    return String(raw).trim().slice(0, 120);
};

const parseNote = (val) => {
    if (val === undefined || val === null || String(val).trim() === "") return null;
    return String(val).trim().slice(0, 255);
};

const requireAdmin = (req, res, actionText) => {
    const userIdNum = parsePositiveInt(req.user?.id);
    if (Number.isNaN(userIdNum)) {
        res.status(401).json({
            success: false,
            message: "Valid user id not found in token"
        });
        return null;
    }

    const role = String(req.user?.role || "").trim().toLowerCase();
    if (role !== "admin") {
        res.status(403).json({
            success: false,
            message: `Only admin can ${actionText}`
        });
        return null;
    }

    return userIdNum;
};

// =====================================================
// STAGE 1: COIN GENERATION ONLY + CENTRAL BANK DEPOSIT
// =====================================================

// 1. Generate Coins & Add to Central Bank Deposit (Admin Only — No Pricing Here)
// POST /api/bank
const addBankEntry = async (req, res) => {
    try {
        const adminId = requireAdmin(req, res, "generate coins");
        if (adminId === null) return;

        const { coin_type, coin, note } = req.body || {};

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
                message: "coin must be a positive integer (e.g., 5000)"
            });
        }

        const bank_uid = `BANK-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

        const result = await createBankEntry({
            bank_uid,
            idempotency_key: parseIdempotencyKey(req),
            user_id: adminId,
            coin_type: normalizedCoinType,
            coin: coinNum,
            note: parseNote(note)
        });

        if (result.idempotent_replay) {
            return res.status(200).json({
                success: true,
                idempotent_replay: true,
                message: "Coin generation request already processed",
                data: {
                    entry: result.entry,
                    central_deposit: result.central_deposit
                }
            });
        }

        const io = req.app.get("io");
        if (io) {
            io.emit("bank_entry_created", result.entry);
            io.emit("central_deposit_updated", result.central_deposit);
        }

        return res.status(201).json({
            success: true,
            idempotent_replay: false,
            message: `${coinNum} ${normalizedCoinType} coins generated and added to central bank deposit`,
            data: {
                entry: result.entry,
                central_deposit: result.central_deposit
            }
        });
    } catch (err) {
        console.error("addBankEntry error:", err.message);

        if (err.code === "23503") {
            return res.status(404).json({
                success: false,
                message: "Referenced user_id does not exist"
            });
        }
        if (err.code === "23514") {
            return res.status(400).json({
                success: false,
                message: "Constraint check failed: only admin can generate valid coin entries"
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
            message: "Failed to generate coins",
            error: err.message
        });
    }
};

// 2. View Central Bank Deposit (Admin Only)
// GET /api/bank/deposit
const viewCentralDeposit = async (req, res) => {
    try {
        const adminId = requireAdmin(req, res, "view the central bank deposit");
        if (adminId === null) return;

        const deposit = await getCentralDeposit();

        return res.status(200).json({
            success: true,
            message: "Central bank deposit fetched successfully",
            data: deposit
        });
    } catch (err) {
        console.error("viewCentralDeposit error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch central bank deposit",
            error: err.message
        });
    }
};

// 3. View All Admin Mint Entries (Admin Only)
// GET /api/bank?user_id=&coin_type=&limit=20&offset=0
const viewAllBankEntries = async (req, res) => {
    try {
        const adminId = requireAdmin(req, res, "view bank generation entries");
        if (adminId === null) return;

        const { user_id, coin_type } = req.query;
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

        if (coin_type && !ALLOWED_COIN_TYPES.includes(String(coin_type).trim().toLowerCase())) {
            return res.status(400).json({
                success: false,
                message: `coin_type must be one of: ${ALLOWED_COIN_TYPES.join(", ")}`
            });
        }

        const entries = await getAllBankEntries({
            user_id: userIdFilter,
            coin_type,
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            message: "Bank generation entries fetched successfully",
            count: entries.length,
            data: entries
        });
    } catch (err) {
        console.error("viewAllBankEntries error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch bank generation entries",
            error: err.message
        });
    }
};

// 4. View Generation Entries by Admin User ID (Admin Only)
// GET /api/bank/user/:user_id
const viewBankEntriesByUser = async (req, res) => {
    try {
        const adminId = requireAdmin(req, res, "view user generation entries");
        if (adminId === null) return;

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
            message: "Admin generation entries fetched successfully",
            data: result
        });
    } catch (err) {
        console.error("viewBankEntriesByUser error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch admin generation entries",
            error: err.message
        });
    }
};

// 5. Get Single Generation Entry by BANK_UID (Admin Only)
// GET /api/bank/:bank_uid
const viewBankEntryByUid = async (req, res) => {
    try {
        const adminId = requireAdmin(req, res, "view bank generation entries");
        if (adminId === null) return;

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

// 6. Update Generation Entry (Admin Only — Quantity / Type / Note Only)
// PUT /api/bank/:bank_uid
const editBankEntry = async (req, res) => {
    try {
        const adminId = requireAdmin(req, res, "update bank generation entries");
        if (adminId === null) return;

        const { bank_uid } = req.params;
        const body = req.body || {};

        const existing = await getBankEntryByUid(bank_uid);
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Bank entry not found"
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

        const coinNum =
            body.coin !== undefined ? parsePositiveInt(body.coin) : existing.coin;
        if (Number.isNaN(coinNum)) {
            return res.status(400).json({
                success: false,
                message: "coin must be a positive integer"
            });
        }

        const result = await updateBankEntry(bank_uid, {
            coin_type: coinType,
            coin: coinNum,
            note: body.note !== undefined ? parseNote(body.note) : existing.note
        });

        if (result.error === "NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Bank entry not found"
            });
        }
        if (result.error === "LEGACY_ENTRY_IMMUTABLE") {
            return res.status(400).json({
                success: false,
                message: "Legacy non-admin bank entries cannot be modified"
            });
        }

        const io = req.app.get("io");
        if (io) {
            io.emit("bank_entry_updated", result.entry);
            io.emit("central_deposit_updated", result.central_deposit);
        }

        return res.status(200).json({
            success: true,
            message: "Bank entry updated successfully",
            data: result
        });
    } catch (err) {
        console.error("editBankEntry error:", err.message);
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

// 7. Delete Generation Entry (Admin Only)
// DELETE /api/bank/:bank_uid
const removeBankEntry = async (req, res) => {
    try {
        const adminId = requireAdmin(req, res, "delete bank generation entries");
        if (adminId === null) return;

        const result = await deleteBankEntry(req.params.bank_uid);

        if (result.error === "NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Bank entry not found"
            });
        }
        if (result.error === "LEGACY_ENTRY_IMMUTABLE") {
            return res.status(400).json({
                success: false,
                message: "Legacy non-admin bank entries cannot be deleted"
            });
        }

        const io = req.app.get("io");
        if (io) {
            io.emit("bank_entry_deleted", { bank_uid: result.entry.bank_uid });
            io.emit("central_deposit_updated", result.central_deposit);
        }

        return res.status(200).json({
            success: true,
            message: "Bank entry deleted successfully",
            data: result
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

// =====================================================
// STAGE 2: SEPARATE COIN PRICING & LIVE DEPOSIT VALUATION
// =====================================================

// 8. Set / Increase Coin Rate (Admin Only — Archives Previous Rate)
// POST /api/bank/rates
const updateCoinRate = async (req, res) => {
    try {
        const adminId = requireAdmin(req, res, "set or update coin rates");
        if (adminId === null) return;

        const { coin_type, currency = "SAR", rate_per_coin, note } = req.body || {};

        const normalizedCoinType = String(coin_type || "").trim().toLowerCase();
        if (!ALLOWED_COIN_TYPES.includes(normalizedCoinType)) {
            return res.status(400).json({
                success: false,
                message: `coin_type must be one of: ${ALLOWED_COIN_TYPES.join(", ")}`
            });
        }

        const normalizedCurrency = parseCurrency(currency, "SAR");
        if (!normalizedCurrency) {
            return res.status(400).json({
                success: false,
                message: "currency must be a valid 2-10 letter currency code (e.g., SAR, INR, USD)"
            });
        }

        const rateNum = parsePositiveRate(rate_per_coin);
        if (Number.isNaN(rateNum)) {
            return res.status(400).json({
                success: false,
                message: "rate_per_coin must be a positive number (e.g., 15)"
            });
        }

        const rate_uid = `RATE-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

        const result = await setCoinRate({
            rate_uid,
            coin_type: normalizedCoinType,
            currency: normalizedCurrency,
            rate_per_coin: rateNum,
            set_by: adminId,
            note: parseNote(note)
        });

        const io = req.app.get("io");
        if (io) {
            io.emit("coin_rate_updated", result);
        }

        return res.status(201).json({
            success: true,
            message: `Active ${normalizedCoinType} rate set to ${rateNum} ${normalizedCurrency} per coin`,
            data: result
        });
    } catch (err) {
        console.error("updateCoinRate error:", err.message);
        if (err.code === "22003") {
            return res.status(400).json({
                success: false,
                message: "rate_per_coin is out of range"
            });
        }
        return res.status(500).json({
            success: false,
            message: "Failed to set coin rate",
            error: err.message
        });
    }
};

// 9. Get All Active Coin Rates
// GET /api/bank/rates?coin_type=&currency=
const viewActiveCoinRates = async (req, res) => {
    try {
        const { coin_type, currency } = req.query;

        if (coin_type && !ALLOWED_COIN_TYPES.includes(String(coin_type).trim().toLowerCase())) {
            return res.status(400).json({
                success: false,
                message: `coin_type must be one of: ${ALLOWED_COIN_TYPES.join(", ")}`
            });
        }

        let normalizedCurrency;
        if (currency !== undefined && String(currency).trim() !== "") {
            normalizedCurrency = parseCurrency(currency, null);
            if (!normalizedCurrency) {
                return res.status(400).json({
                    success: false,
                    message: "currency must be a valid 2-10 letter currency code"
                });
            }
        }

        const rates = await getActiveCoinRates({
            coin_type,
            currency: normalizedCurrency
        });

        return res.status(200).json({
            success: true,
            message: "Active coin rates fetched successfully",
            count: rates.length,
            data: rates
        });
    } catch (err) {
        console.error("viewActiveCoinRates error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch active coin rates",
            error: err.message
        });
    }
};

// 10. Get Single Active Rate for a Coin Type & Currency
// GET /api/bank/rates/:coin_type?currency=SAR
const viewSingleActiveCoinRate = async (req, res) => {
    try {
        const normalizedCoinType = String(req.params.coin_type || "").trim().toLowerCase();
        if (!ALLOWED_COIN_TYPES.includes(normalizedCoinType)) {
            return res.status(400).json({
                success: false,
                message: `coin_type must be one of: ${ALLOWED_COIN_TYPES.join(", ")}`
            });
        }

        const normalizedCurrency = parseCurrency(req.query.currency, "SAR");
        if (!normalizedCurrency) {
            return res.status(400).json({
                success: false,
                message: "currency must be a valid 2-10 letter currency code"
            });
        }

        const rate = await getActiveRateForCoin(normalizedCoinType, normalizedCurrency);
        if (!rate) {
            return res.status(404).json({
                success: false,
                message: `No active rate configured for ${normalizedCoinType} in ${normalizedCurrency}`
            });
        }

        return res.status(200).json({
            success: true,
            message: "Active coin rate fetched successfully",
            data: rate
        });
    } catch (err) {
        console.error("viewSingleActiveCoinRate error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch active coin rate",
            error: err.message
        });
    }
};

// 11. Get Coin Rate Change History (Admin Only)
// GET /api/bank/rates/history?coin_type=&currency=&limit=20&offset=0
const viewCoinRateHistory = async (req, res) => {
    try {
        const adminId = requireAdmin(req, res, "view coin rate history");
        if (adminId === null) return;

        const { coin_type, currency } = req.query;
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
        const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);

        if (coin_type && !ALLOWED_COIN_TYPES.includes(String(coin_type).trim().toLowerCase())) {
            return res.status(400).json({
                success: false,
                message: `coin_type must be one of: ${ALLOWED_COIN_TYPES.join(", ")}`
            });
        }

        let normalizedCurrency;
        if (currency !== undefined && String(currency).trim() !== "") {
            normalizedCurrency = parseCurrency(currency, null);
            if (!normalizedCurrency) {
                return res.status(400).json({
                    success: false,
                    message: "currency must be a valid 2-10 letter currency code"
                });
            }
        }

        const history = await getCoinRateHistory({
            coin_type,
            currency: normalizedCurrency,
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            message: "Coin rate history fetched successfully",
            count: history.length,
            data: history
        });
    } catch (err) {
        console.error("viewCoinRateHistory error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch coin rate history",
            error: err.message
        });
    }
};

// 12. Get Live Central Bank Deposit Valuation at Current Rates (Admin Only)
// GET /api/bank/deposit/valuation?currency=SAR
const viewCentralDepositValuation = async (req, res) => {
    try {
        const adminId = requireAdmin(req, res, "view central deposit valuation");
        if (adminId === null) return;

        const normalizedCurrency = parseCurrency(req.query.currency, "SAR");
        if (!normalizedCurrency) {
            return res.status(400).json({
                success: false,
                message: "currency must be a valid 2-10 letter currency code"
            });
        }

        const valuationData = await getCentralDepositValuation(normalizedCurrency);

        return res.status(200).json({
            success: true,
            message: "Central bank deposit valuation fetched successfully",
            data: valuationData
        });
    } catch (err) {
        console.error("viewCentralDepositValuation error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch central deposit valuation",
            error: err.message
        });
    }
};

module.exports = {
    // Stage 1: Generation only + Central Deposit
    addBankEntry,
    viewCentralDeposit,
    viewAllBankEntries,
    viewBankEntriesByUser,
    viewBankEntryByUid,
    editBankEntry,
    removeBankEntry,
    // Stage 2: Separate Pricing + Live Valuation
    updateCoinRate,
    viewActiveCoinRates,
    viewSingleActiveCoinRate,
    viewCoinRateHistory,
    viewCentralDepositValuation
};