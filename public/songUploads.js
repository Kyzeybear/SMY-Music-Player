document.addEventListener('submit', async (e) => {
  const form = e.target.closest('#albumForm');
  if (!form) return;
  e.preventDefault();

  try {
    const res = await fetch('/add-songs', { method: 'POST', body: new FormData(form) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    console.log('Saved, id:', data.id);
  } catch (err) {
    console.error(err);
  }
});
  const grid = document.getElementById("song-grid")
  const frag = document.createDocumentFragment();

  
  const songsById = {}
  const playList = []
 
  async function reflectSongs (e){
    
    try {
    const res = await fetch('/songs');   
    const songs = await res.json();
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
    card.innerHTML =  `<img src = "${song.coverPath}" loading = "lazy"> <button class = "songplayButton">▶︎</button><p>${song.title} - ${song.artist}</p>`
    frag.appendChild(card)
    })

    grid.appendChild(frag)
  
  } catch (err) {
    console.error(err);
  }
  }

  grid.addEventListener('click', (e) =>{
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