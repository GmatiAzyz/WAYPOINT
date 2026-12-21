
const User = require('../models/User')


// GET /api/users
const getUsers = async (req, res) => {
    try {
        const users = await User.find()
        res.json(users)
        
    } catch (error) {
        res.status(500).json({message: error.message})
    }
}

// GET /api/users/:id
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return  res.status(404).json({message: "User not found!"})
       }
        res.json(user);
        
    } catch (error) {
        res.status(400).json({ message: "Invalid user id!" });  
    }
}


// PUT /api/users/:id  (admin only)
const updateUser = async (req, res) => {
  try {
    // only these fields can be changed through this route
    const allowed = ["firstName", "lastName", "city", "status", "role", "providerType"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after",
      runValidators: true,
    });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid user id" });
    }
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/users/:id  (admin only)
const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot delete your own account" });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User deleted" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid user id" });
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUsers, getUserById, updateUser, deleteUser };


