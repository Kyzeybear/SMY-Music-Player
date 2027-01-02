(function () {




let listName = document.querySelector('.timeList')
const playButton = document.querySelector('.playButton')
const backgroundBoxes = document.querySelector('.thic                       kHoverDisplayWrapped')
const rows =  Array.from(backgroundBoxes?.children ?? []);
const rowColor = 'rgba(68, 68, 68, 0.29)'
const rowColorTrans = 'rgba(139, 28, 28, 0)'
console.log(rows)

playButton?.addEventListener('click', () =>{
window.musicFunctions.setPlaylist(window.songs.oliviaDeanAlbum)
window.musicFunctions.playSong(0)
window.musicFunctions.renderTrack()
setRowchange()
setQueue()

})
backgroundBoxes?.addEventListener ('click', (e) =>{
    if(!document.getElementById("isNotArtOfLoving")) setPlaylist(oliviaDeanAlbum)
    const boxClicked = e.target
    renderTrack()
    playSong(rows.indexOf(boxClicked))
    setRowchange()
    setQueue()
})

function setRowchange (currentIndex = window.songs.currentIndex) {
    rows.forEach((element, index) => {
        if (index == currentIndex && currentPlaylist == oliviaDeanAlbum) element.style.backgroundColor = rowColor
        else element.style.backgroundColor = rowColorTrans
    })
}

oliviaDeanAlbum?.forEach((song, index) => {
let song1 = new Audio(song.src)
let art1 = listName?.children[index]



song1?.addEventListener('loadedmetadata', () => {
let dura = song1.duration
    const m = Math.floor(dura / 60)
    const s = String(Math.floor(dura % 60)).padStart(2, '0')

art1.textContent = `${m}: ${s}` 

})
})


window.deanFunctions = {setRowchange}
    

})();

