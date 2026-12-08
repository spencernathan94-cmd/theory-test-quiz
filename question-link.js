export function questionUrl(base,id){
 const url=new URL(base);
 url.search='';
 url.hash='q='+encodeURIComponent(id);
 return url.href;
}

export function linkedQuestion(url){
 const hash=new URL(url).hash;
 if(!hash.startsWith('#q='))return null;
 try{return decodeURIComponent(hash.slice(3));}catch{return null;}
}
