// controller/bannerController.js
const {
    createBanner,
    getAllBanners,
    getBannerById,
    updateBanner,
    deleteBanner
} = require("../module/bannerModule");


// =====================================================
// 1. CREATE BANNER (ADMIN)
// POST /api/banners
// =====================================================
const addBanner = async (req, res) => {
    try {
        const { title, description, position, is_active } = req.body;

        if (!title || !position) {
            return res.status(400).json({
                message: "Title and position are required"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Banner image is required"
            });
        }

        // Build full banner image URL using base URL
        const baseUrl = `${req.protocol}://${req.get("host")}`;
        const bannerImageUrl = `${baseUrl}/uploads/banners/${req.file.filename}`;

        const parsedActive =
            is_active !== undefined
                ? is_active === true || is_active === "true"
                : true;

        const newBanner = await createBanner({
            title: title.trim(),
            description: description ? description.trim() : null,
            position: position.trim(),
            banner_image: bannerImageUrl,
            is_active: parsedActive
        });

        const io = req.app.get("io");
        if (io) {
            io.emit("banner_created", newBanner);
        }

        return res.status(201).json({
            message: "Banner created successfully",
            banner: newBanner
        });
    } catch (err) {
        console.error("addBanner error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 2. GET ALL BANNERS (OPTIONAL ?position=...&is_active=true)
// GET /api/banners
// =====================================================
const viewAllBanners = async (req, res) => {
    try {
        const { position, is_active } = req.query;
        const filters = {};

        if (position) {
            filters.position = position.trim();
        }

        if (is_active !== undefined) {
            filters.is_active = is_active === "true";
        }

        const banners = await getAllBanners(filters);

        return res.status(200).json({
            message: "Banners fetched successfully",
            count: banners.length,
            banners
        });
    } catch (err) {
        console.error("viewAllBanners error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 3. GET SINGLE BANNER BY ID
// GET /api/banners/:id
// =====================================================
const viewBannerById = async (req, res) => {
    try {
        const bannerId = req.params.id?.trim();

        if (!bannerId) {
            return res.status(400).json({
                message: "Banner ID is required"
            });
        }

        const banner = await getBannerById(bannerId);

        if (!banner) {
            return res.status(404).json({
                message: "Banner not found"
            });
        }

        return res.status(200).json({
            message: "Banner fetched successfully",
            banner
        });
    } catch (err) {
        console.error("viewBannerById error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 4. UPDATE BANNER (ADMIN)
// PUT /api/banners/:id
// =====================================================
const editBanner = async (req, res) => {
    try {
        const bannerId = req.params.id?.trim();

        if (!bannerId) {
            return res.status(400).json({
                message: "Banner ID is required"
            });
        }

        const updateData = { ...req.body };

        if (updateData.title) {
            updateData.title = updateData.title.trim();
        }

        if (updateData.description !== undefined) {
            updateData.description = updateData.description
                ? updateData.description.trim()
                : null;
        }

        if (updateData.position) {
            updateData.position = updateData.position.trim();
        }

        if (updateData.is_active !== undefined) {
            updateData.is_active =
                updateData.is_active === true || updateData.is_active === "true";
        }

        // Update banner image path using base URL if new file uploaded via Multer
        if (req.file) {
            const baseUrl = `${req.protocol}://${req.get("host")}`;
            updateData.banner_image = `${baseUrl}/uploads/banners/${req.file.filename}`;
        }

        const updatedBanner = await updateBanner(bannerId, updateData);

        if (!updatedBanner) {
            return res.status(404).json({
                message: "Banner not found"
            });
        }

        const io = req.app.get("io");
        if (io) {
            io.emit("banner_updated", updatedBanner);
        }

        return res.status(200).json({
            message: "Banner updated successfully",
            banner: updatedBanner
        });
    } catch (err) {
        console.error("editBanner error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 5. DELETE BANNER (ADMIN)
// DELETE /api/banners/:id
// =====================================================
const removeBanner = async (req, res) => {
    try {
        const bannerId = req.params.id?.trim();

        if (!bannerId) {
            return res.status(400).json({
                message: "Banner ID is required"
            });
        }

        const deletedBanner = await deleteBanner(bannerId);

        if (!deletedBanner) {
            return res.status(404).json({
                message: "Banner not found"
            });
        }

        const io = req.app.get("io");
        if (io) {
            io.emit("banner_deleted", { id: deletedBanner.id });
        }

        return res.status(200).json({
            message: "Banner deleted successfully",
            banner: deletedBanner
        });
    } catch (err) {
        console.error("removeBanner error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


module.exports = {
    addBanner,
    viewAllBanners,
    viewBannerById,
    editBanner,
    removeBanner
};