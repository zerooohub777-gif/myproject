const express = require('express');
const router = express.Router();

// GET /api/data
router.get('/data', (req, res) => {
  res.json({
    data: [
      { id: 1, name: 'Item 1', description: 'First item' },
      { id: 2, name: 'Item 2', description: 'Second item' },
      { id: 3, name: 'Item 3', description: 'Third item' }
    ]
  });
});

// POST /api/data
router.post('/data', (req, res) => {
  const { name, description } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const newItem = {
    id: Date.now(),
    name,
    description: description || '',
    created: new Date().toISOString()
  };

  res.status(201).json(newItem);
});

// PUT /api/data/:id
router.put('/data/:id', (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  // In a real app, you'd update the item in a database
  const updatedItem = {
    id: parseInt(id),
    name: name || 'Updated Item',
    description: description || '',
    updated: new Date().toISOString()
  };

  res.json(updatedItem);
});

// DELETE /api/data/:id
router.delete('/data/:id', (req, res) => {
  const { id } = req.params;

  // In a real app, you'd delete the item from a database
  res.json({ message: `Item ${id} deleted successfully` });
});

module.exports = router;