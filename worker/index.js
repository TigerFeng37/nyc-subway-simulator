import shell from 'virtual:game-index'
const headers={
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
  'X-Robots-Tag':'noindex, nofollow',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()'
}
const json=data=>Response.json(data,{headers:{...headers,'Cache-Control':'no-store'}})

export default {
  async fetch(request,env){
    const {pathname}=new URL(request.url)
    if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}})
    if(pathname==='/api/health')return json({app:'NYC Subway Simulator',status:'ok'})
    if(pathname==='/'||pathname==='/index.html'){
      return new Response(request.method==='HEAD'?null:shell,{headers:{...headers,
        'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'}})
    }
    if(env?.ASSETS&&/^\/(assets|art|audio|data|materials|licenses|models\/trains)\/|^\/(models\/commuters\.(bin|webp)|mark\.svg|manifest\.webmanifest|robots\.txt)$/.test(pathname))return env.ASSETS.fetch(request)
    return new Response('Not found',{status:404,headers})
  }
}
