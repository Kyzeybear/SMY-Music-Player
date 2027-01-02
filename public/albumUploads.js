genreInput = document.getElementById('genreInput')
genreFrag = document.createDocumentFragment()
genreGrid = document.getElementById("Genre-Grid")
songInput = document.getElementById("songInput")
songGrid = document.getElementById("songName-Grid")

songFrag = document.createDocumentFragment()

document.getElementById("genreSubmitButton").addEventListener('click', ()=>{
if (!genreInput.reportValidity()) return
   const inputCount = Math.min(Number(genreInput.value),5)
   genreGrid.replaceChildren()

   for(i=0; i<inputCount; i++){
    genreInputs = document.createElement('input')
    
    genreInputs.type = 'text'
    genreInputs.maxLength = 10
    genreInputs.name  = 'Genre'
    genreInputs.placeholder = 'Enter A Genre'
    genreInputs.required = true
    
    genreFrag.appendChild(genreInputs)
   }
   document.getElementById("Genre-Grid")?.appendChild(genreFrag)

})



document.getElementById("songsSubmitButton").addEventListener('click', ()=>{
if(!songInput.reportValidity())return
const songCount = Math.min(Number(songInput.value), 20)
songGrid.replaceChildren()

for(let i=0; i<songCount; i++){
songDiv = document.createElement('div')
songNameInput = document.createElement('input')
songFileInput = document.createElement('input')

songNameInput.type = 'text'
songNameInput.maxLength = 20
songNameInput.name = `items[${i}][title]`
songNameInput.placeholder = 'Enter A Song'
songNameInput.required = true

songFileInput.type = 'file'
songFileInput.name = `items[${i}][track]`
songFileInput.accept = 'audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac'
songFileInput.required = true

songDiv.append(songNameInput, songFileInput);

songFrag.appendChild(songDiv)
}
document.getElementById("songName-Grid").appendChild(songFrag)
})



document.addEventListener('submit', async (e) => {
  const form = e.target.closest('#album-upload-form');
  if (!form) return;
  e.preventDefault();
  try {
    const res = await fetch('/add-album', { 
        method: 'POST',
        body: new FormData(form) 
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    else{
    console.log('Saved, id:', data.id);
    console.log('Serve response:', result)
    }
  } catch (err) {
    console.error(err);
  }
  location.reload()
});

document.addEventListener('submit', async(e)=>{
  e.preventDefault()
 let albumSubmitButton = e.target.closest('#album-upload-form')

 if (!albumSubmitButton) return

  const res = await fetch('/albums')
  albums = await res.json()
  
      const albumPlaylist = albums.map((album) => {

      return album.tracksPath.map((track) => {
      const index = albums.indexOf(album);
  
      return {
      title: track.title,
      albumTitle: album.albumTitle,
      artist: album.albumArtist,
      src: track.url,
      srcImg: album.coversPath,
      artistImg: album.artistImgPath,
      albumIndex: index
      }
      
    }
    
  )


})

albumfrag = document.createDocumentFragment()
hoverDiv = document.querySelector('.thickHoverDisplayWrapped')
hoverBoxFrag = document.createDocumentFragment()
songNamesFrag = document.createDocumentFragment()
songNameList = document.querySelector('.list')
albumDiv = document.querySelector('.poppingAlbumsImgWrapper')
async function reflectAlbums(e){
try{
albumPlaylist.forEach((album,index) => {

  hoverBox = document.createElement('div')
  hoverBox.class = 'thickHoverDisplay'
  hoverBoxFrag.append(hoverBox)

songName = document.createElement('li')
album.forEach(track => {
  songName.textContent = `${track.src}`
  songName.dataset.albumID = index
  songNamesFrag.append(songName)
});


 albumCard = document.createElement('div')
 albumCard.class = 'albumCard'
 albumCard.dataset.albumID = index
 albumCard.dataset.albumTitle = album.albumTitle
 albumCard.dataset.viewHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
    <link rel="stylesheet" href = "oliviaDeanAlbum.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Libre+Baskerville:ital,wght@0,400..700;1,400..700&family=Raleway:ital,wght@0,100..900;1,100..900&family=Source+Code+Pro:ital,wght@0,200..900;1,200..900&display=swap" rel="stylesheet">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Isometra&family=Libre+Baskerville:ital,wght@0,400..700;1,400..700&family=Raleway:ital,wght@0,100..900;1,100..900&family=Source+Code+Pro:ital,wght@0,200..900;1,200..900&display=swap" rel="stylesheet">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Boldonse&family=Isometra&family=Libre+Baskerville:ital,wght@0,400..700;1,400..700&family=Raleway:ital,wght@0,100..900;1,100..900&family=Rubik+Mono+One&family=Source+Code+Pro:ital,wght@0,200..900;1,200..900&family=Ultra&display=swap" rel="stylesheet">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Boldonse&family=Isometra&family=Libre+Baskerville:ital,wght@0,400..700;1,400..700&family=Outfit:wght@100..900&family=Raleway:ital,wght@0,100..900;1,100..900&family=Rubik+Mono+One&family=Source+Code+Pro:ital,wght@0,200..900;1,200..900&family=Ultra&display=swap" rel="stylesheet">

<script src="oliviaDeanAlbum.js" defer></script>
<script src = "oliviaDeanAlbum2.js" defer></script>
</head>
 
<body>
<div id = "isNotArtOfLoving"></div>  
<div class = "everythingButFixed">

<div class = "pageWrapperFull">
    <div class = "top">
  <div class = "topImg"> <img src=${album.srcImg}>
<button class = "playButton">▶︎</button>
</div>
<div class = "albumText">
<div class="albumTitle"><span><h1>${album.albumTitle}</div>
<div class="albumArtistTitle"><h1>${album.artist}</h1></div>

</div>
</div>
    
 <div class = "allList">

<div class = "listWrapped">
  <ol class = "list">
  </ol>
  </div>

  <div class = "listTimeWrapped">
  <ol class = "timeList">
  </ol>
  </div>
    <div class = "thickHoverDisplayWrapped">
        //thickhover
      </div>

  </div>
<button id="expandButton">Expand ⤢</button>
  </div>
</div>
</div>
<div class = "sideBox"></div>
   </div>
</div>
</header> 
</div>
</body>
</html>` 
 albumCard.innerHTML = `<img src = "${album.srcImg}" loading = "lazy"><p>${album.albumTitle}
    </p><p>${album.artist}</p>`

albumfrag.append(albumCard)
}); 
albumDiv.append(albumfrag)



} catch (err) {
    console.error(err);
  }

}
 }) 

document.addEventListener('click', (e)=>{
  const albumCard = e.target.closest('.albumCard')
  if (!albumCard) return 

  albumRender(`${albumCard.dataset.albumTitle} - Album`, albumCard.dataset.viewHtml)
  setPlaylist(albumPlaylist[albumCard.dataset.albumID])
  if(hoverDiv) hoverDiv.append(hoverBoxFrag)
  if(songNameList) songNameList.append(songNamesFrag)
  
})

reflectAlbums()





