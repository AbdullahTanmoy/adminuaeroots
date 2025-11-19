const express = require("express");
const router = express.Router();
// const  getPoints  = require("../controllers/points");
const verifyToken = require("../config/jwt");
const {
  getPoints,
  getPointsByAdmin,
  deletePoints,
} = require("../controllers/points");

router.get("/points", verifyToken, getPoints);
router.get("/admin/points", verifyToken, getPointsByAdmin);
router.delete("/admin/points/:id", verifyToken, deletePoints);

module.exports = router;
