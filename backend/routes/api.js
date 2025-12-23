const express = require('express');
const router = express.Router();
const store = require('../games_store');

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

// GET /api/history - returns saved game history
router.get('/history', async (req, res) => {
  try {
    const history = await store.getAll();
    res.json({ history });
  } catch (err) {
    console.error('Failed to read history:', err);
    res.status(500).json({ error: 'Failed to read history' });
  }
});

// POST /api/history - save a game result
router.post('/history', async (req, res) => {
  try {
    const { winner, roomId, player1, player2, timestamp } = req.body;

    if (!winner) {
      return res.status(400).json({ error: 'winner is required' });
    }

    const entry = {
      winner,
      roomId: roomId || null,
      player1: player1 || null,
      player2: player2 || null,
      timestamp: timestamp || Date.now()
    };

    const saved = await store.add(entry);
    res.status(201).json(saved);
  } catch (err) {
    console.error('Failed to save history entry:', err);
    res.status(500).json({ error: 'Failed to save history' });
  }
});

// POST /api/bot-history - compatibility endpoint used by BotGame (optional)
router.post('/bot-history', async (req, res) => {
  try {
    const { winner, timestamp } = req.body;
    if (!winner) return res.status(400).json({ error: 'winner is required' });

    const entry = { winner, roomId: null, player1: 'bot', player2: 'player', timestamp: timestamp || Date.now() };
    const saved = await store.add(entry);
    res.status(201).json(saved);
  } catch (err) {
    console.error('Failed to save bot history:', err);
    res.status(500).json({ error: 'Failed to save bot history' });
  }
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