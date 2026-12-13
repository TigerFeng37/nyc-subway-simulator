// Builds the HTML shell served to browsers and link unfurlers.
// Link previews cannot run JavaScript, so the title, description and Open Graph
// tags must already be in the HTML. Text comes from src/page-meta.ts.

export const SITE_NAME='NYC Subway Simulator'
const ORIGIN='\u0000origin\u0000'

const escape=value=>String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')

/** Accepts either `{en:{...}}` or a flat `{title,description,social}` object. */
export function previewMeta(pageMeta){
  const meta=pageMeta?.en??pageMeta
  if(!meta?.title||!meta?.description)throw Error('pageMeta needs a title and description')
  return {title:meta.title,description:meta.description,social:meta.social||meta.description,locale:meta.locale||'en_US'}
}

/** Returns a function that renders the shell for one request origin. */
export function previewShell(shell,pageMeta){
  const meta=previewMeta(pageMeta)
  const tags=[
    ['name','description',meta.description],
    ['property','og:type','website'],
    ['property','og:site_name',SITE_NAME],
    ['property','og:title',meta.title],
    ['property','og:description',meta.social],
    ['property','og:locale',meta.locale],
    ['property','og:url',ORIGIN+'/'],
    ['name','twitter:card','summary'],
    ['name','twitter:title',meta.title],
    ['name','twitter:description',meta.social]
  ]
  const owned=new Set(tags.map(([,key])=>key))
  const html=shell
    .replace(/<html\b[^>]*>/i,tag=>/\blang=/.test(tag)?tag.replace(/\blang="[^"]*"/,'lang="en"'):tag.replace('<html','<html lang="en"'))
    .replace(/<title>[\s\S]*?<\/title>/i,'<title>'+escape(meta.title)+'</title>')
    .replace(/[ \t]*<meta\s+(?:name|property)="([^"]+)"[^>]*>\n?/gi,(tag,key)=>owned.has(key)?'':tag)
    .replace(/<\/title>\n?/i,end=>end+tags.map(([attr,key,value])=>`    <meta ${attr}="${key}" content="${escape(value)}">\n`).join(''))
    .replace(/alt="読み込み中"/,'alt="Loading"')
    .replace(/<noscript>[\s\S]*?<\/noscript>/i,'<noscript>Enable JavaScript to run the simulator.</noscript>')
  return origin=>html.replaceAll(ORIGIN,escape(origin))
}
