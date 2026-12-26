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


async function reflectAlbums (){
  const albumRes = await fetch('/albums')
  if(!albumRes.ok) throw new Error(albumRes.status, 'Retrival error')
  album = await albumRes.json()
  console.log(album)
}


reflectAlbums()