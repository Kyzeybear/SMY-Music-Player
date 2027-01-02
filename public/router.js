let viewBox = document.getElementById('view')
let topBox = document.querySelector('.fixedTopWrapped')
let ablbumPageLoaded = false
history.replaceState({ pageName: 'home', isAlbumPage: false }, "", "")

const routeMap = new Map()
routeMap.set('home', document.createElement('div'))
let currentPage = 'home'

const pageConfig = {
    fileUploads: { display: 'flex' }
}

function showPage (pageName, html){
    let currentPageContainer = routeMap.get(currentPage)
    currentPageContainer.replaceChildren(...viewBox.childNodes)

    let targetPageContainer = routeMap.get(pageName)
    let firstRoute = !targetPageContainer
    if(firstRoute){
        targetPageContainer  = document.createElement('div')
        targetPageContainer.innerHTML = html
        routeMap.set(pageName,targetPageContainer)
    }
    viewBox.replaceChildren(...targetPageContainer.childNodes)
    viewBox.style.display = pageConfig[pageName]?.display ?? ''
viewBox.classList.toggle('uploads-active', pageName === 'fileUploads')
    window.scrollTo(0, 0)
    currentPage = pageName
    return firstRoute


}



let albumScriptLoaded = false;
let isUploadPage = false;
let isBrowseAllPage = false

function createScript (scriptId, scriptSrc, onReady){
    if(document.getElementById(scriptId)){
        onReady?.();
        return;
    }
    
    const script = document.createElement('script');
    script.id = scriptId;
    script.src = scriptSrc;
    script.onload = () => {
    };
    script.onerror = () => {
        script.remove();
        console.error('Could not load script');
    }
    document.body.appendChild(script);
}
function loadAlbumScript(pageName) {
     if (pageName ==  "album"){
        createScript('olivia-dean-script','oliviaDeanAlbum.js',() =>{
         })
        albumScriptLoaded = true
    }
    else if (pageName ==  "fileUploads"){
        createScript('file-uploads-script','fileUploads.js')
    }
     else if (pageName.includes('Album')){
        createScript('olivia-dean-script','oliviaDeanAlbum.js',() =>{
         })
        albumScriptLoaded = true
    }
    else {
        createScript(`${pageName}-script`, `${pageName}.js`)
    }

}
let browseLoadCount = 1
function albumRender(pageName, html){
    const isNewAlbumPage = showPage(pageName, html);
    if (isNewAlbumPage) loadAlbumScript(pageName);
    if(pageName.includes("BrowseAll") && browseLoadCount<2 ) reflectSongs(), browseLoadCount++;
    if(pageName) {
    const albumStatus = pageName.includes('album')
    history.pushState({ pageName: pageName, isAlbumPage: albumStatus }, "", `#${pageName}`);   
    }
    viewBox.style.display = 'flex';
     window.scrollTo(0, 0);
}

document.addEventListener('click',(e)=>{

const deanImage = e.target.closest('#oliviaDeanAlbumPage')

    if (!deanImage) return;
    if(ablbumPageLoaded) return;
    ablbumPageLoaded = true;
    fetch('OliviaDeanAlbum.html')
        .then (response => response.text())
        .then (html => albumRender('album',html))
        .catch (err => console.log('error caught', err))

    
})
document.addEventListener('click', (e)=>{
const headerTag = e.target.closest('#smy1')

if(!headerTag) return;

ablbumPageLoaded = false
isUploadPage = false;
e.preventDefault()
history.pushState({ pageName: 'home', isAlbumPage: false }, "", "#/")
showPage('home')


document.addEventListener('click',()=>{
    if (ablbumPageLoaded){
        oliviaDeanPlaylist = oliviaDeanAlbum
    }
    oliviaDeanPlaylist = BeabadoobeePylonAlbum
})


})
document.addEventListener('click', (e)=>{
const buttonTag = e.target.closest('#fileUploadsButton')
if (!buttonTag) return;
isUploadPage = true 
fetch('fileUploads.html')
        .then (response => response.text())
        .then (html => albumRender('fileUploads',html))
        .catch (err => console.log('error caught', err))




})

document.addEventListener('click', (e)=> {
 const albumUploads = e.target.closest('#albumUploadsButton')
 if(!albumUploads) return 

 isUploadPage = true 
fetch('albumUploads.html')
        .then (response => response.text())
        .then (html => albumRender('albumUploads',html))
        .catch (err => console.log('error caught', err))


})



document.addEventListener('click', (e)=>{
const browseAllButton = e.target.closest('.browseAll')
if (!browseAllButton) return;
isBrowseAllPage = true 
fetch('BrowseAll.html')
        .then (response => response.text())
        .then (html => albumRender('BrowseAll',html))
        .catch (err => console.log('error caught', err))




})

document.addEventListener('click', (e)=>{
const browseButton = e.target.closest('#fileBrowseButton')
if (!browseButton) return;

ablbumPageLoaded = false
isUploadPage = false;
e.preventDefault()
history.pushState({ pageName: 'home', isAlbumPage: false }, "", "#/")
showPage('home')
window.scrollTo(0, 2248)




})


window.addEventListener('popstate', e=>{
    if (!e.state?.pageName) return;
    console.log(e.state.pageName)
    showPage(e.state.pageName); 
    ablbumPageLoaded = e.state.isAlbumPage;
    
})

