const { getDB } = require('../config/db');

exports.getContentBySlug = async (req, res) => {
  try {
    const db = getDB();
    const content = await db.get(`SELECT * FROM content WHERE slug = ?`, [req.params.slug]);
    
    if (!content) return res.status(404).json({ error: 'Content block not found' });
    
    content.contentBlocks = JSON.parse(content.contentBlocks);
    content.metadata = content.metadata ? JSON.parse(content.metadata) : {};
    
    res.json(content);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAllContent = async (req, res) => {
  try {
    const db = getDB();
    const contents = await db.all(`SELECT * FROM content ORDER BY updatedAt DESC`);
    
    const formatted = contents.map(c => ({
      ...c,
      contentBlocks: JSON.parse(c.contentBlocks),
      metadata: c.metadata ? JSON.parse(c.metadata) : {}
    }));
    
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.upsertContent = async (req, res) => {
  try {
    const { slug, title, contentType, contentBlocks, metadata } = req.body;
    const db = getDB();
    const userId = req.user.id;

    const blocksString = JSON.stringify(contentBlocks);
    const metaString = JSON.stringify(metadata || {});

    const existing = await db.get(`SELECT id FROM content WHERE slug = ?`, [slug]);

    if (existing) {
      await db.run(
        `UPDATE content SET title = ?, contentType = ?, contentBlocks = ?, metadata = ?, updatedBy = ?, updatedAt = CURRENT_TIMESTAMP WHERE slug = ?`,
        [title, contentType || 'section', blocksString, metaString, userId, slug]
      );
    } else {
      await db.run(
        `INSERT INTO content (slug, title, contentType, contentBlocks, metadata, updatedBy) VALUES (?, ?, ?, ?, ?, ?)`,
        [slug, title, contentType || 'section', blocksString, metaString, userId]
      );
    }

    const updatedContent = await db.get(`SELECT * FROM content WHERE slug = ?`, [slug]);
    updatedContent.contentBlocks = JSON.parse(updatedContent.contentBlocks);
    updatedContent.metadata = JSON.parse(updatedContent.metadata);

    res.json({ message: 'Content saved successfully', updatedContent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};