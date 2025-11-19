const express = require("express");
const router = express.Router();
const Message = require("../../models/Message");
const User = require("../../models/User");

// Fetch chat history
router.get("/messages/:userId/:adminId", async (req, res) => {
  const { userId, adminId } = req.params;
  const messages = await Message.find({
    $or: [
      { sender: userId, receiver: adminId },
      { sender: adminId, receiver: userId },
    ]
  }).sort({ createdAt: 1 });
  res.json(messages);
});

// router.get("/users-with-unread/:adminId", async (req, res) => {
//   const { adminId } = req.params;
//   const users = await User.find();
//   const usersWithUnread = await Promise.all(
//     users.map(async (user) => {
//       const unread = await Message.countDocuments({
//         sender: user._id,
//         receiver: adminId,
//         read: false,
//       });
//       const name = user.firstName + " " + user.lastName;
//       return { _id: user._id, name: name, unread };
//     })
//   );
//   res.json(usersWithUnread);
// });
router.get("/users-with-unread/:adminId", async (req, res) => {  
  try {
    const { adminId } = req.params;

    // Fetch all users
    const users = await User.find();

    // Map each user with unread count and latest message time
    const usersWithUnread = await Promise.all(
      users.map(async (user) => {
        // Get latest message between user and admin
        const latestMsg = await Message.findOne({
          $or: [
            { sender: user._id, receiver: adminId },
            { sender: adminId, receiver: user._id },
          ]
        }).sort({ createdAt: -1 });

        // Skip users with no messages
        if (!latestMsg) return null;

        // Count unread messages from this user to admin
        const unread = await Message.countDocuments({
          sender: user._id,
          receiver: adminId,
          read: false,
        });

        const name = user.firstName + " " + user.lastName;

        return { 
          _id: user._id, 
          name, 
          unread, 
          latestMessageTime: latestMsg.createdAt
        };
      })
    );

    // Filter out nulls (users without messages)
    const filteredUsers = usersWithUnread.filter(u => u !== null);

    // Sort by latest message descending
    filteredUsers.sort((a, b) => new Date(b.latestMessageTime) - new Date(a.latestMessageTime));

    res.json(filteredUsers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Mark messages as read
router.patch("/messages/mark-read", async (req, res) => {
  const { senderId, receiverId } = req.body;
  await Message.updateMany(
    { sender: senderId, receiver: receiverId, read: false },
    { $set: { read: true } }
  );
  res.json({ success: true });
});

// Fetch a single user's info
router.get("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email // optional
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
