const express = require('express');
const router = express.Router();
const Job = require('../models/job'); // Match the casing of Job.js
const { protect, authorize } = require('../middleware/authMiddleware');

// GET all jobs
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 }).populate('postedBy', 'name email');
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST a new job (Recruiters only)
router.post('/', protect, authorize('recruiter'), async (req, res) => {
  try {
    const { title, company, location, salary, description, skillsRequired } = req.body;

    if (!title || !company || !description || !skillsRequired) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const job = await Job.create({
      title,
      company,
      location,
      salary,
      description,
      skillsRequired,
      postedBy: req.user._id
    });

    res.status(201).json({ message: 'Job created successfully', job });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;