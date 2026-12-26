
if (!window.__thisIsLikelyToBeFalse){
  window.__thisIsLikelyToBeFalse = true
document.addEventListener('submit', async (e) => {
 if (e.target.id !== 'song-upload-form') return
  e.preventDefault()
  const form = e.target

  if (form.dataset.busy) return 
  formData = new FormData(form)
  const button = form.querySelector('[type = "submit"]')
  if (button) button.disabled = true
  button.style.opacity = 0.8
  console.log(formData.getAll('tracks'))
 
try{
  const res = await fetch ('/add-songs', {
    method: 'POST',
    body: formData
  })
if (!res.ok){
    console.error("Upload failed with ${res.status}")
}
const result =  await res.json()
console.log('Serve response:', result)
location.reload()
}
catch (err){
    console.error("Err submitting album :", err)
}
finally {
  if (button) button.disabled = false
  button.style.opacity = 1
}

}); 
}

