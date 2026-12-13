const express = require('express')
const path = require('path')
const pool = require('./ds')
const cors = require('cors')
const multer = require('multer')
const { uploadFile, deleteFile, publicUrl } = require('./r2')

const app = express()

app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5500'] }))
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024, files: 21 },
  fileFilter: (req, file, cb) => {
    const ok = file.mimetype.startsWith('audio/') || file.mimetype.startsWith('image/')
    cb(ok ? null : new Error('Only audio and image files are allowed'), ok)
  }
})

async function pushqueries(albumTitle, artist, trackKey, coverKey) {
  const [inserts] = await pool.execute(
    'INSERT INTO songs (title, artist, filePath, coverPath) VALUES (?, ?, ?, ?)',
    [albumTitle, artist, trackKey, coverKey]
  )
  return inserts.insertId
}

app.get('/songs', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, title, artist, filePath, coverPath FROM songs')
    res.json(rows.map(r => ({
      ...r,
      filePath: publicUrl(r.filePath),
      coverPath: publicUrl(r.coverPath),
    })))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
})

app.post('/add-songs', upload.fields([
  { name: 'cover', maxCount: 1 },
  { name: 'tracks', maxCount: 20 }
]), async (req, res) => {
  const { albumTitle, artist } = req.body || {}

  if (!albumTitle || !artist) {
    return res.status(400).json({ error: 'Artist and Album Title required' })
  }

  const coverFile = req.files?.cover?.[0]
  const firstTrack = req.files?.tracks?.[0]

  if (!firstTrack) {
    return res.status(400).json({ error: 'At least one track is required' })
  }

  const uploadedKeys = []  
  try {
    const [existing] = await pool.execute(
      'SELECT id FROM songs WHERE title = ?', [albumTitle]
    )
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Album already exists' })
    }

    const coverKey = coverFile ? await uploadFile(coverFile, 'covers') : null
    if (coverKey) uploadedKeys.push(coverKey)

    const trackKey = await uploadFile(firstTrack, 'tracks')
    uploadedKeys.push(trackKey)

    const newId = await pushqueries(albumTitle, artist, trackKey, coverKey)
    res.json({ success: true, id: newId })
  } catch (err) {
    console.error(err)
    await Promise.all(uploadedKeys.map(k => deleteFile(k).catch(() => {})))
    res.status(500).json({ error: 'Upload failed' })
  }
})

app.use((err, req, res, next) => {
  console.error(err)
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message })
  }
  res.status(500).json({ error: err.message })
})


app.get('/songs/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, title, artist, filePath, coverPath FROM songs WHERE id = ?',
      [req.params.id]
    )
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Song not found' })
    }
    const song = rows[0]
    res.json({
      ...song,
      filePath: publicUrl(song.filePath),
      coverPath: publicUrl(song.coverPath),
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
})
app.listen(3000, () => console.log('Running at localhost:3000'))