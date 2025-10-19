const express = require('express');
const router = express();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { Result } = require('express-validator');

const cors = require('cors')

router.options('*', cors())

router.post('/profile', cors(), async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;

    // Validate input
    if (!email || !oldPassword || !newPassword) {
      return res.status(400).json({ error: "Email, old password, and new password are required." });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    // Compare old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Incorrect old password." });
    }

    // Hash new password
    const newHashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    const updateResult = await User.updateOne(
      { email },
      { password: newHashedPassword }
    );

    if (updateResult.modifiedCount === 0) {
      return res.status(500).json({ error: "Password not updated. Try again later." });
    }

    res.status(200).json({ msg: "Password successfully changed." });
  } catch (error) {
    console.error("Error updating password:", error);
    res.status(500).json({ error: "An error occurred while changing the password." });
  }
});

module.exports = router