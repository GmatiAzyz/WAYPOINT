const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/Auth");
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/UserControllers");

router.use(protect, authorize("admin"));

router.get("/", getUsers);
router.get("/:id", getUserById);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

module.exports = router;
