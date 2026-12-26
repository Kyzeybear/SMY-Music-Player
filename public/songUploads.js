  const grid = document.getElementById("song-grid")
  const frag = document.createDocumentFragment();
  const browseGrid = document.getElementById("browseAll-grid")
  
  const songsById = {}
  const playList = []
 
  async function reflectSongs (e){
    
    try {
    const res = await fetch('/songs');   
    const songs = await res.json();
    frag.replaceChildren();
    playList.length = 0
    songs.forEach((song, index) => {
      
      const songDict = {
      title: song?.title,
      artist: song?.artist,
      src: song?.filePath, 
      srcImg: song?.coverPath

    } 

    songsById[index] = songDict
    playList.push(songDict)


    const card =  document.createElement('div')    
    card.className =  'song-card'
    card.dataset.id = index
    card.innerHTML =  `<img src = "${song.coverPath}" loading = "lazy"> <button class = "songplayButton">▶︎</button><p>${song.title}
    </p><p>${song.artist}</p>`
    frag.appendChild(card)
    })

    document.getElementById("song-grid")?.appendChild(frag.cloneNode(true))
    document.getElementById("browseAll-grid")?.appendChild(frag.cloneNode(true)) || console.log("nul node")
  
  } catch (err) {
    console.error(err);
  }
  }

  document.addEventListener('click', (e) =>{
      const card = e.target.closest('.song-card')
      const songButton = e.target.closest('.songplayButton')
      if (!songButton) return
    console.log(card.dataset.id, songsById[card.dataset.id])
    const song = songsById[card.dataset.id]
    if (!song) return
    console.log([songsById])
    setPlaylist(playList)
    playSong(card.dataset.id)
    renderTrack()
    setQueue()
      

    }) 

  reflectSongs()