const express = require("express");
const router = express.Router();
const upload = require("../../config/upload");
const { getAdmin, getVendor } = require("../../config/getUser");
const product = require("../../controllers/admin/product");

// Import verifyToken function
const verifyToken = require("../../config/jwt");
router.post("/admin/products/import", upload.single("file"), product.bulkImportProducts);
router.post("/admin/products/upload-images", upload.array("images", 10), product.uploadMultipleImages);
router.get("/sync-pos-stock", async (req, res) => {
  try {
    await getAdmin(req, res); 
    const result = await syncPosStock();
    res.status(200).json({
      success: true,
      message: "POS stock synced successfully",
      data: result,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
// Admin routes
router.post("/admin/products", verifyToken, product.createProductByAdmin);
router.get("/admin/products", verifyToken, product.getProductsByAdmin);
router.get("/admin/products/:slug", verifyToken, product.getOneProductByAdmin);
router.put("/admin/products/:slug", verifyToken, product.updateProductByAdmin);
router.delete(
  "/admin/products/:slug",
  verifyToken,
  product.deletedProductByAdmin
);

module.exports = router;
