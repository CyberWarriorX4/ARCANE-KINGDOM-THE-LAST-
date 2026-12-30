// Accept only an authorized self-contained export. Never package a remote preview.
const fs=require('node:fs'),path=require('node:path')
function validate(html){
 if(!/<html\b/i.test(html)||!html.includes('window.arcaneBack=')||!html.includes('function localProgress('))throw Error('Expected a current Arcane Kingdom HTML export')
 if(/game-(?:asset|audio|font|model):\/\/|mable-mobile\.invalid|(?:src|href)\s*=\s*["']https?:\/\//i.test(html))throw Error('Offline media have not been resolved')
 if(!/data:image\//.test(html)||!html.includes('data:audio/')||!html.includes('CODEX_SPRITES')||!html.includes('frameWidth'))throw Error('Missing offline art, sound or atlas metadata')
 return true
}
if(require.main===module){
 const source=process.argv[2]
 if(!source)throw Error('Expected an offline HTML export path')
 const html=fs.readFileSync(source,'utf8')
 validate(html)
 const folder=path.join(__dirname,'desktop','web')
 fs.mkdirSync(folder,{recursive:true})
 fs.writeFileSync(path.join(folder,'index.html'),html)
}
module.exports=validate
