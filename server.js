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

async function pushqueries(albumTitle, artist, trackKey, coverKey, ) {
  const [inserts] = await pool.execute(
    'INSERT INTO songs (title, artist, filePath, coverPath) VALUES (?, ?, ?, ?)',
    [albumTitle, artist, trackKey, coverKey]
  )
  return inserts.insertId
}

async function pushAlbumQueries(albumTitle, artist, trackKey, coverKey, genres, artistImg) {
  const [inserts] = await pool.execute(
    'INSERT INTO albums (albumTitle, albumArtist, albumTracksPath, albumCoverPath, albumGenres, albumArtistImg) VALUES (?, ?, ?, ?, ?, ?)',
    [albumTitle, artist, trackKey, coverKey, genres, artistImg]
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

app.post('/add-albums', upload.any(), async(req,res)=>{

  const uploadedTrackKeys = []
  const uploadedCoverKeys = []
  const uploadedArtistImgKeys = []
  try { 
  const uploadedAlbumTitle = req.body['album-Title']|| null
  const uploadedArtistName = req.body['album-Artist-Name'] || null
  const albumCoverFile = req.files.find(f  => f.fieldname === 'album-Cover-Img') || null
  const albumArtistImgFile = req.files.find(f => f.fieldname === 'album-Artist-Img') || null
  const items = req.body.items || []
  const tracks = req.files.filter(f => f.fieldname.endsWith('[track]'))
  const Genre = req.body['Genre'] || null


      const songs = tracks.map(file => {
      const match = file.fieldname.match(/^items\[(\d+)\]\[track\]$/)
      const index = Number(match[1])

      return {
        title: items[index]?.title,
        file: file
      }
    })

   if (songs.length === 0) {
    return res.status(400).json({ error: 'At least one track is required' })
  }


    const [albumExisting] = await pool.execute(
      'SELECT albumID FROM albums WHERE albumTitle = ?', [uploadedAlbumTitle]
    )
    if (albumExisting.length > 0) {
      return res.status(409).json({ error: 'Album already exists' })
    }
    const albumCoverKey = albumCoverFile? await uploadFile(albumCoverFile, 'albumCovers') : null
    if (albumCoverKey) uploadedCoverKeys.push(albumCoverKey)
      
    for(const song of songs) {
    const albumTrackKey = await uploadFile(song.file, 'AlbumTracks')
    uploadedTrackKeys.push({key: albumTrackKey, title: song.title})
    }

    const ArtistImgKey = albumArtistImgFile? await uploadFile(albumArtistImgFile, 'ArtistImg'): null
    uploadedArtistImgKeys.push(ArtistImgKey)
    
    const newAlbumID = await pushAlbumQueries(uploadedAlbumTitle, uploadedArtistName, uploadedTrackKeys, albumCoverKey, Genre, ArtistImgKey)
      res.json({ success: true, id: newAlbumID })
  } catch (err) {
    console.error(err)
    const allKeys = [...uploadedTrackKeys, ...uploadedCoverKeys, ...uploadedArtistImgKeys]
    await Promise.all(allKeys.map(k => deleteFile(k).catch(() => {})))
    res.status(500).json({ error: 'Upload failed' })
  }
  })


 app.get('/albums', async (req, res)=>{

   try {
    const [albums] = await pool.execute('SELECT * FROM albums')
    res.json(albums?.map (r => {const isUrlPath = Array.isArray(r.albumTracksPath)
      let urlPath = ''
      if(isUrlPath != true) urlPath = JSON.parse(r.albumTracksPath); 
      else {
          urlPath = r.albumTracksPath
      }
     
     return {
      ...r,
      tracksPath: (urlPath).map(song => ({
          title: song.title,
          url: publicUrl(song.key)
      })
        
      ),
      coversPath: publicUrl(r.albumCoverPath),
      artistImgPath: publicUrl(r.albumArtistImg)
    }} ))
   }
   catch (err) {
    console.error(err.message)
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message })
  }
  res.status(500).json({ error: err.message })
   }

 })
  




app.listen(3000, () => console.log('Running at localhost:3000'))