const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/healthz', (req, res) => {
  res.json({
    ok: true,
    version: '1.0',
    uptime: process.uptime(),
  });
});

// ============================================
// API Endpoints
// ============================================

// POST /api/links - Create a new short link
app.post('/api/links', async (req, res) => {
  try {
    const { url, code } = req.body;

    // Validate URL
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'Valid URL is required' });
    }

    try {
      new URL(url);
    } catch {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // If code is provided, validate it
    let shortCode = code;
    if (shortCode) {
      if (!/^[A-Za-z0-9]{6,8}$/.test(shortCode)) {
        return res
          .status(400)
          .json({
            error: 'Code must be 6-8 alphanumeric characters',
          });
      }

      // Check if code already exists
      const existing = await db.query(
        'SELECT id FROM links WHERE code = $1',
        [shortCode]
      );
      if (existing.rows.length > 0) {
        return res.status(409).json({ error: 'Code already exists' });
      }
    } else {
      // Generate a random code
      shortCode = generateRandomCode();
    }

    // Insert into database
    const result = await db.query(
      'INSERT INTO links (code, target_url) VALUES ($1, $2) RETURNING *',
      [shortCode, url]
    );

    const link = result.rows[0];
    res.status(201).json({
      code: link.code,
      url: link.target_url,
      shortUrl: `${BASE_URL}/${link.code}`,
      createdAt: link.created_at,
      totalClicks: link.total_clicks,
      lastClicked: link.last_clicked,
    });
  } catch (err) {
    console.error('Error creating link:', err);
    res.status(500).json({ error: 'Failed to create link' });
  }
});

// GET /api/links - List all links
app.get('/api/links', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM links ORDER BY created_at DESC'
    );
    res.json(
      result.rows.map((link) => ({
        code: link.code,
        url: link.target_url,
        shortUrl: `${BASE_URL}/${link.code}`,
        createdAt: link.created_at,
        totalClicks: link.total_clicks,
        lastClicked: link.last_clicked,
      }))
    );
  } catch (err) {
    console.error('Error listing links:', err);
    res.status(500).json({ error: 'Failed to fetch links' });
  }
});

// GET /api/links/:code - Get stats for a specific code
app.get('/api/links/:code', async (req, res) => {
  try {
    const { code } = req.params;

    const result = await db.query(
      'SELECT * FROM links WHERE code = $1',
      [code]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Link not found' });
    }

    const link = result.rows[0];
    res.json({
      code: link.code,
      url: link.target_url,
      shortUrl: `${BASE_URL}/${link.code}`,
      createdAt: link.created_at,
      totalClicks: link.total_clicks,
      lastClicked: link.last_clicked,
    });
  } catch (err) {
    console.error('Error fetching link stats:', err);
    res.status(500).json({ error: 'Failed to fetch link stats' });
  }
});

// DELETE /api/links/:code - Delete a link
app.delete('/api/links/:code', async (req, res) => {
  try {
    const { code } = req.params;

    const result = await db.query('DELETE FROM links WHERE code = $1 RETURNING *', [code]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Link not found' });
    }

    res.json({ message: 'Link deleted successfully' });
  } catch (err) {
    console.error('Error deleting link:', err);
    res.status(500).json({ error: 'Failed to delete link' });
  }
});

// ============================================
// Redirect Endpoint (must be last)
// ============================================

// GET /:code - Redirect to original URL and increment clicks
app.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;

    // Validate code format
    if (!/^[A-Za-z0-9]{6,8}$/.test(code)) {
      return res.status(404).json({ error: 'Link not found' });
    }

    const result = await db.query(
      'SELECT * FROM links WHERE code = $1',
      [code]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Link not found' });
    }

    const link = result.rows[0];

    // Update click count and last clicked time
    await db.query(
      'UPDATE links SET total_clicks = total_clicks + 1, last_clicked = CURRENT_TIMESTAMP WHERE code = $1',
      [code]
    );

    // Perform redirect with 302 status
    res.redirect(302, link.target_url);
  } catch (err) {
    console.error('Error processing redirect:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// Error handling
// ============================================

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// ============================================
// Start server
// ============================================

async function start() {
  try {
    await db.initDatabase();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Base URL: ${BASE_URL}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();

// ============================================
// Utility functions
// ============================================

function generateRandomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let code = '';
  for (let i = 0; i < 7; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}
