import {createServer} from 'vite'

const port = Number(process.env.PORT || 5287)
const server = await createServer({
  configFile: false,
  server: {host:'127.0.0.1', port, strictPort:true},
  plugins: [{
    name: 'local-operations',
    configureServer(vite) {
      vite.middlewares.use((req, res, next) => {
        const path = req.url.split('?')[0]
        if (path !== '/api/health') return next()
        if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405, {Allow:'GET, HEAD'}).end()
        res.setHeader('Cache-Control','no-store')
        res.setHeader('Content-Type','application/json')
        res.end(JSON.stringify({app:'NYC Subway Simulator',status:'ok'}))
      })
    }
  }]
})
await server.listen()
server.printUrls()
