/* contact.js — public route for contact form submissions */
const express = require('express');
const Contact = require('../models/Contact');
const router = express.Router();

// POST /api/contact — save a new contact message
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    const contact = new Contact({ name, email, subject, message });
    await contact.save();
    return res.status(201).json({ message: 'Message received! We\'ll get back to you within 24 hours.' });
  } catch (err) {
    console.error('Contact save error:', err);
    return res.status(500).json({ message: 'Failed to send message. Please try again.' });
  }
});

module.exports = router;
