const express = require('express')
const path = require('path')
const pool = require('./ds')
const cors = require('cors')
const multer = require('multer')

const app = express()

app.use (express.json())
app. use (express.static(path.join(__dirname, 'public')))
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5500']
}))

const upload = multer ({dest: '/uploads'})

app.post('/add-songs', upload.fields([
    { name: 'cover', maxCount:1},
    { name: 'tracks', maxCount:20}
]), async(req, res) => {

 const {albumTitle, artist} = req.body
 const coverFile = req.files.cover?.[0]
 const trackFiles = req.files.tracks || []


    if (!albumTitle || !artist){
        return res.status(400).json({error: "Artist and Album Title required"})
    }
    try{
        const [existing] = await pool.execute(
      'SELECT id FROM songs WHERE title = ?', [albumTitle] )
      console.log("ID count:", existing)
      console.log (albumTitle, artist, coverFile, trackFiles)



      if (existing.length > 0) {
    return res.status(409).json({ error: 'Album already exists' })
  }
  const newId = await pushqueries(albumTitle, artist, trackFiles, coverFile)
  console.log(newId)

  res.json({ success: true, id: newId })
    }
    catch (err){
        console.error(err)
        res.status(500).json ({error: 'Database error'})
    }
})


async function pushqueries (albumTitle, artist, trackFiles, coverFile){
const firstTrack = trackFiles[0]
const [inserts] = await pool.query(
    `INSERT INTO songs (title, artist, filePath, coverPath) VALUES (?,?,?,?)`,
    [albumTitle, artist, firstTrack.path, coverFile.path]
)
return inserts.insertId
}

app.listen(3000, ()=> console.log("Running at localhost:3000"))