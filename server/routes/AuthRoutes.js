const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getMe,
  changePassword,
  refresh,
  logout,
  logoutAll,
} = require("../controllers/AuthController");

const { protect } = require("../middleware/Auth");

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.post("/logout-all", protect, logoutAll);

router.get("/me", protect, getMe);
router.post("/change-password", protect, changePassword);

module.exports = router;
