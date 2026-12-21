const User = require("../models/User");

// GET /api/providers/profile
const getProviderProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("+tel");

    if (!user || user.role !== "provider") {
      return res.status(404).json({
        message: "Provider profile not found",
      });
    }

    return res.json({
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        userName: user.userName,
        email: user.email,
        tel: user.tel,
        city: user.city || "",
        providerType: user.providerType,
        vehicleType: user.vehicleType,
        vehicle: user.vehicle || "",
        profilePicture: user.profilePicture || "",
        description: user.description || "",
        businessName: user.businessName || "",
        verificationStatus: user.verificationStatus,
        rating: user.rating,
        totalReviews: user.totalReviews,
        completedTrips: user.completedTrips,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Get provider profile error:", error);

    return res.status(500).json({
      message: "Could not retrieve provider profile",
    });
  }
};

// PUT /api/providers/profile
const updateProviderProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("+tel");

    if (!user || user.role !== "provider") {
      return res.status(404).json({
        message: "Provider profile not found",
      });
    }

    const allowedFields = [
      "firstName",
      "lastName",
      "tel",
      "city",
      "description",
      "businessName",
      "vehicle",
      "profilePicture",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    }

    await user.save();

    return res.json({
      message: "Profile updated successfully",
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        userName: user.userName,
        email: user.email,
        tel: user.tel,
        city: user.city || "",
        providerType: user.providerType,
        vehicleType: user.vehicleType,
        vehicle: user.vehicle || "",
        profilePicture: user.profilePicture || "",
        description: user.description || "",
        businessName: user.businessName || "",
        verificationStatus: user.verificationStatus,
        rating: user.rating,
        totalReviews: user.totalReviews,
        completedTrips: user.completedTrips,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Update provider profile error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Could not update provider profile",
    });
  }
};

module.exports = {
  getProviderProfile,
  updateProviderProfile,
};
