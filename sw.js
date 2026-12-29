const prefix='daylight:'+self.registration.scope+':'
const cacheName=prefix+'v3'
const assets=['./','./index.html','./styles.css?v=3','./app.js','./landscape.js','./manifest.json','./icon-192.png','./icon-512.png']
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()){
      if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
    }
    await self.clients.claim()
  })())
})
const urls=new Set(assets.map(path=>new URL(path,self.location.href).href))
self.addEventListener('fetch',event=>{
  const request=event.request
  if(!urls.has(request.url)||request.method!=='GET')return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    try{
      const response=await fetch(request)
      if(response.ok)await cache.put(request,response.clone())
      return response
    }catch{
      return await cache.match(request)||Response.error()
    }
  })())
})

