const router = require('express').Router();
const Announcement = require('../models/Announcement');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

// Get all announcements (Employees see active, Admins see all)
router.get('/', verifyToken, async (req, res) => {
  try {
    const currentDate = new Date();
    let query = {};
    
    // Rule: Expired announcements must not be visible to employees
    // and the system must automatically filter them based on expiry date.
    if (req.user.role === 'EMPLOYEE') {
      query.expiryDate = { $gte: currentDate };
    }

    const announcements = await Announcement.find(query).sort({ createdAt: -1 });
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin creates an announcement
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { title, description, expiryDate } = req.body;
    
    const announcement = new Announcement({
      title,
      description,
      expiryDate: new Date(expiryDate),
      createdBy: req.user._id
    });

    const savedAnnouncement = await announcement.save();
    res.status(201).json(savedAnnouncement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin deletes an announcement
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Announcement not found' });
    res.json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
