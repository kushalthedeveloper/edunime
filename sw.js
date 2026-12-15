const CACHE_NAME = "edunime-shell-v4";
const APP_SHELL = [
 "./index.html","./account.html","./dashboard.html","./study-planner.html","./syllabus.html","./library.html","./practice.html","./flashcards.html","./scholarships.html","./pathways.html","./mock-tests.html","./saved.html",
 "./lesson.html","./learning.html","./resources.html","./contact.html","./offline.html",
 "./styles.css","./platform.css","./library.js","./practice.js","./flashcards.js","./scholarships.js","./mock-tests.js","./saved.js","./resources.js","./app-init.js","./script.js","./learning.css","./lesson.css","./learning.js","./lesson.js","./progress.js",
 "./features.js","./dashboard.js","./admin.js","./admin.html","./study-planner.js","./syllabus.js","./lesson-sync.js",
 "./supabase-client.js","./supabase-config.js","./admin.html","./manifest.webmanifest","./icon.svg"
];
self.addEventListener("install", event => {
 event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
 event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("edunime-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(request.mode==="navigate"){
  event.respondWith(fetch(request).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}
   return response;
  }).catch(async()=>{
   const cached=await caches.match(request);
   return cached||await caches.match("./offline.html")||Response.error();
  }));
  return;
 }
 event.respondWith(caches.match(request).then(cached=>{
  const network=fetch(request).then(response=>{
   if(response.ok)caches.open(CACHE_NAME).then(cache=>cache.put(request,response.clone()));
   return response;
  }).catch(()=>cached);
  return cached||network;
 }));
});