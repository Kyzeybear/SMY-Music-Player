
const form = document.getElementById('album-upload-form')
console.log(form == null)
form.addEventListener('submit', async (e) => {
  e.preventDefault()

  const  formData = new FormData(e.target)
  console.log(formData.getAll('tracks'))
 
try{
  const res = await fetch ('http://localhost:3000/add-songs', {
    method: 'POST',
    body: formData
  })
if (!res.ok){
    console.error("Upload failed with ${res.status}")
}
else {
  location.reload()
}
const result =  await res.json()
console.log('Serve response:', result)
}
catch (err){
    console.error("Err submitting album :", err)
}

});
