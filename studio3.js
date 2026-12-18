'use strict';
const hub=$('hub'),view=$('view3'),uid=()=>crypto.randomUUID(),cats='Humor absurdo|Relacionamentos|Indignação|Fofocas e segredos|Família|Dinheiro e dívidas|Emocionantes|Mistérios|Dilemas morais|Trabalho|Vizinhos|Casamentos|Escola|Idosos e tecnologia|Animais|Constrangimentos|Manipulação|Segredos do passado|Sobrenatural|Vinganças|Redes sociais|Golpes|Plantões|Coincidências|Datas comemorativas'.split('|')
function el(p,type,t=''){let n=document.createElement(type);n.textContent=t;p.append(n);return n}
function btn(p,t,f){let b=el(p,'button',t);b.onclick=async()=>{if(active||batchRunning)return;try{await f()}catch(e){alert(e.message)}};return b}
function select(p,opts,v){let s=el(p,'select');for(let o of opts)s.add(new Option(o,o));s.value=v||opts[0];return s}
function input(p,ph,v='',type='text'){let n=el(p,'input');n.type=type;n.placeholder=n.title=ph;n.value=v;return n}
const guide=el($('phoneWrap'),'div');guide.id='safeLayer';guide.hidden=true;$('safe').onchange=()=>guide.hidden=!$('safe').checked
for(let t of ['IMPACTO','PAUSA=0.8','RAPIDO','LENTO','RESPOSTA=1','APAGADA','REACAO=😂','AUDIO=0:14','LIGACAO=Chamada de vídeo perdida','DIA=Ontem','HORA=14:05','STATUS=digitando…','EVENTO'])$('marks').add(new Option('['+t+']'))
$('insertMark').onclick=()=>{let s=$('script');s.setRangeText(val('marks'),s.selectionStart,s.selectionEnd,'end');s.focus();draw();schedule()}
$('closeHub').onclick=()=>hub.close()
const db=new Promise((ok,no)=>{let q=indexedDB.open('chat-producoes-v3',1);q.onupgradeneeded=()=>q.result.createObjectStore('data');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})
async function io(key,v){let d=await db;return new Promise((ok,no)=>{let tx=d.transaction('data',v===undefined?'readonly':'readwrite'),s=tx.objectStore('data'),q=v===undefined?s.get(key):v===null?s.delete(key):s.put(v,key);tx.oncomplete=()=>ok(q.result);tx.onabort=()=>no(tx.error)})}
const encoded=new WeakMap()
function encode(im,limit=1920){if(!im)return null;if(!encoded.has(im)){let cv=document.createElement('canvas'),z=Math.min(1,limit/Math.max(im.width,im.height));cv.width=im.width*z;cv.height=im.height*z;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);encoded.set(im,cv.toDataURL('image/webp',.95))}return encoded.get(im)}
async function decode(src){if(!src)return null;let im=new Image();im.src=src;await im.decode();if(src.startsWith('data:'))encoded.set(im,src);return im}
let musicBank=[],musicReady=false;let library=[],bank=[],current={id:uid(),...(importedAvatarHints||{})},ready=false,queue=[],dirty=false
const videos=new Map()
function readCurrent(){
 if(batchIndex>=0){batchSave();return batchItems[batchIndex]}
 let x=current;Object.assign(x,{story:val('script'),name:val('name'),duration:+val('duration'),speed:+val('speed'),self:val('selfName'),keyword:val('keyword'),prior:+$('priorBubble').checked,avatar,requireAvatar:$('requireAvatar').checked,gaps:sharedTimeGaps?.story===val('script')?sharedTimeGaps.gaps:null});saveExtras(x);return x
}
function pack(x){
 x.id||=uid();let obj={...x,avatar:encode(x.avatar,400),pics:(x.pics||[]).map(([k,v])=>[k,encode(v)])}
 if(obj.musicId)obj.voice=null;let old=library.find(a=>a.id===x.id)
 if(old&&['story','avatar','duration','speed','presence','theme','prior','layout','name','pics'].some(k=>JSON.stringify(old[k])!==JSON.stringify(obj[k]))){obj.done=x.done=false;obj.zipped=x.zipped=false}
 return {...obj,updated:Date.now()}
}
async function unpack(x){return {...x,voice:musicBank.find(a=>a.id===x.musicId)?.file||x.voice,avatar:await decode(x.avatar),pics:await Promise.all((x.pics||[]).map(async([k,v])=>[k,await decode(v)]))}}
function schedule(){
 if(!ready||active||batchRunning)return
 dirty=true;$('saved').textContent='Alterações em memória · salve para manter'
}
$('save3').onclick=async()=>{
 if(!ready||active||batchRunning)return
 try{
 let x=readCurrent(),items=batchIndex>=0?batchItems:[x]
 for(let a of items){
 let obj=pack(a);obj.zipped=false
 let i=library.findIndex(z=>z.id===a.id)
 if(i<0)library.push(obj);else library[i]=obj
 }
 if(batchIndex>=0)queue=items.map(a=>a.id)
 await storeStudio();dirty=false;$('saved').textContent='Salvo neste navegador · '+items.length+' projeto(s)'
 }catch(e){$('saved').textContent='Não foi possível salvar · '+e.message}
}
document.addEventListener('input',e=>{if(!hub.contains(e.target))schedule()})
$('avatar').addEventListener('change',()=>{let x=batchIndex>=0?batchItems[batchIndex]:current;if(x){x.catalogAvatarId=null;x.avatarId=null}})
$('clearAvatar').addEventListener('click',()=>{let x=batchIndex>=0?batchItems[batchIndex]:current;if(x){x.catalogAvatarId=null;x.avatarId=null;schedule()}})
async function openItems(items,isQueue=false){
 if(!items.length)return
 if(dirty&&!confirm('Trocar de projeto sem salvar as alterações?'))return
 videos.clear();batchItems=await Promise.all(items.map(unpack));batchLoad(0);$('batchPanel').hidden=!isQueue
 if(!isQueue){current=batchItems[0];batchItems=[];batchIndex=-1}else batchRender()
 $('report').textContent='';hub.close();dirty=false;$('saved').textContent='Salvamento manual';if(isAutoPhoto())await autoAssignPhotos(false)
}
window.manageRow=(row,x,i)=>{
 btn(row,'Duplicar',()=>{batchSave();batchItems.splice(i+1,0,{...x,id:uid(),title:x.title+' (cópia)',done:false,metrics:null});if(batchIndex>i)batchIndex++;batchRender();schedule()})
 btn(row,'Retirar',()=>{batchSave();videos.delete(x.id);if(batchItems.length===1){current=x;batchIndex=-1;batchItems=[];queue=[];$('batchPanel').hidden=true}else{batchItems.splice(i,1);batchLoad(Math.max(0,batchIndex-(i<=batchIndex?1:0)))}batchRender();schedule()})
 btn(row,'Trocar foto',async()=>{if(!avatarCatalog.length){photos();hub.showModal();return}batchSave();batchLoad(i);await autoAssignPhotos(true);batchRender()});
 if(x.done)btn(row,'Refazer',()=>{x.done=false;videos.delete(x.id);batchRender();schedule()})
}
function normalized(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^[^:\n]+:|\[.*?\]/gm,'').match(/[a-z0-9]{3,}/g)||[]}
function similar(x){
 let a=new Set(normalized(x.story));return library.filter(y=>{if(y.id===x.id)return false;let b=new Set(normalized(y.story));return [...a].filter(w=>b.has(w)).length/Math.max(1,a.size,b.size)>.68||x.story===y.story})
}
function inspect(x){
 let lines=x.story.split(/\n/).filter(l=>l.trim()),t=x.duration/x.speed,w=[],bad=[],prev=-1
 if(lines.some(l=>!/^([^:]+):\s*\S/.test(l))||new Set(lines.map(l=>l.split(':')[0])).size<2)bad.push('Confira remetentes e mensagens')
 if(x.requireAvatar&&!x.avatar)bad.push('Falta foto do contato')
 if(t<60||t>90)w.push('Duração fora de 60–90 s')
 if(normalized(x.story).length/t>3.5)w.push('Leitura acelerada')
 if(lines.some(l=>l.length>230||/\S{30}/.test(l)))w.push('Balão longo ou palavra com risco de corte')
 if(lines.at(-1)?.length>115)w.push('Confira o fim na guia TikTok')
 for(let l of lines){if(l.includes('[DIA'))prev=-1;let h=l.match(/\[HORA=([^\]]+)/)?.[1];if(h){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(h)||h<prev)bad.push('Horário inválido ou fora de ordem');prev=h}}
 let sim=similar(x);if(sim.length)w.push('Semelhante a '+sim.slice(0,2).map(y=>y.title).join(', '))
 let hook=lines.slice(0,5).join(' '),score=[hook.length>60&&hook.length<290?20:10,/[?!]/.test(hook)?18:9,Math.min(20,Math.round(new Set(normalized(x.story)).size/4)),/mas |só que|descobri|menti|verdade|afinal/i.test(x.story)?18:8,lines.length>10&&lines.at(-1).length<78?19:8]
 return {bad:[...new Set(bad)],w,report:'Estimativa editorial '+Math.max(0,score.reduce((a,b)=>a+b)-sim.length*8)+'/100 · '+t.toFixed(1)+' s\nAbertura / curiosidade / variedade / virada / final (até 20)\n'+score.join('  ·  ')+'\n'+[...new Set([...bad,...w])].join('\n')}
}
$('audit').onclick=()=>$('report').textContent=inspect(readCurrent()).report
function auditBatch(){let errors=[],warn=[];for(let x of batchItems){let {bad,w}=inspect(x);if(bad.length)errors.push(x.title+' — '+bad.join(', '));if(w.length)warn.push(x.title+' — '+w.join(', '))}
 if(errors.length){$('batchStatus').textContent=errors.join(' • ');return false}
 if(warn.length)$('report').textContent=warn.join('\n');return true}
let writer=null,parts=[],position=0
async function startZip(){
 if(!$('zipMode').checked||!$('diskZip').checked||!window.showSaveFilePicker)return true
 try{
 let handle=await window.showSaveFilePicker({suggestedName:'Chat-Studio.zip',types:[{description:'ZIP',accept:{'application/zip':['.zip']}}]})
 writer=await handle.createWritable();parts=[];position=0;videos.clear();return true
 }catch(e){$('batchStatus').textContent=e.name==='AbortError'?'Seleção cancelada.':'Desative a gravação direta para baixar pelo navegador.';return false}
}
async function keepVideo(blob){let x=batchItems[batchIndex];x.id||=uid();videos.set(x.id,blob);x.zipped=true
 if(writer){x.done=true;await downloadZip(true);videos.clear()}}
async function downloadZip(append=false){
 const table=Array.from({length:256},(_,v)=>{for(let i=0;i<8;i++)v=(v>>>1)^((v&1)?0xedb88320:0);return v})
 let files=[],dir=writer?parts:[],pos=writer?position:0,ds=dir.reduce((a,v)=>a+v.byteLength,0),n=dir.length/2
 for(let x of batchItems){if(!x.done||!x.zipped||!videos.has(x.id))continue;let blob=videos.get(x.id);if(!blob)throw Error('Use Refazer para incluir '+x.title+' no ZIP')
 let crc=-1;for(let off=0;off<blob.size;off+=1048576){for(let b of new Uint8Array(await blob.slice(off,off+1048576).arrayBuffer()))crc=table[(crc^b)&255]^(crc>>>8)}
 let name=new TextEncoder().encode((++n)+'-'+x.title.replace(/[^a-z0-9À-ÿ _-]/gi,'').slice(0,100)+'.mp4'),h=new DataView(new ArrayBuffer(30)),d=new DataView(new ArrayBuffer(46))
 h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,2048,true);h.setUint16(12,33,true);h.setUint32(14,~crc,true);h.setUint32(18,blob.size,true);h.setUint32(22,blob.size,true);h.setUint16(26,name.length,true)
 d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);new Uint8Array(d.buffer).set(new Uint8Array(h.buffer,4),6);d.setUint32(42,pos,true)
 files.push(h,name,blob);dir.push(d,name);pos+=30+name.length+blob.size;ds+=46+name.length
 if(pos+ds>=4294967295)throw Error('Divida o lote em ZIPs menores que 4 GB')
 }
 if(append){for(let piece of files)await writer.write(piece);position=pos;return}
 let end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);for(let i of [8,10])end.setUint16(i,n,true);end.setUint32(12,ds,true);end.setUint32(16,pos,true)
 if(writer){for(let piece of [...dir,end])await writer.write(piece);await writer.close();writer=null;parts=[];return}
 if(!n)return;let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([...files,...dir,end],{type:'application/zip'}));a.download='Chat-Studio.zip';a.click();videos.clear();setTimeout(()=>URL.revokeObjectURL(a.href),12000)
}
function libraryView(){
 view.replaceChildren();let chosen=new Set(),search=input(view,'Buscar título ou data'),filter=select(view,['Todos','Favoritos','Exportados','Pendentes','Publicados',...cats]),sort=select(view,['Recentes','Duração','Visualizações','Retenção'])
 btn(view,'Montar lote',()=>openItems(library.filter(x=>chosen.has(x.id)),true))
 btn(view,'Retomar fila ('+queue.length+')',()=>openItems(queue.map(k=>library.find(x=>x.id===k)).filter(Boolean),true))
 btn(view,'Limpar MP4 locais',async()=>{
 if(!confirm('Excluir os vídeos temporários? Os roteiros, fotos e resultados serão mantidos. Para baixar outro ZIP, será necessário renderizar de novo.'))return
 videos.clear();for(let x of library){await io('mp4-'+x.id,null);x.zipped=false}
 for(let x of [current,...batchItems])x.zipped=false
 await storeStudio();libraryView()
 })
 btn(view,'Novo projeto',()=>openItems([{id:uid(),name:'Contato',story:'A: \nB: ',title:'',speed:1.65,duration:132,prior:1,requireAvatar:true,self:'',keyword:''}]))
 let list=el(view,'div')
 function show(){
 list.replaceChildren()
 let f=filter.value,rank=x=>[x.updated,x.duration/x.speed,x.metrics?.views||0,x.metrics?.ret||0][sort.selectedIndex]
 for(let x of [...library].sort((a,b)=>rank(b)-rank(a))){
 let date=new Date(x.updated).toLocaleDateString('pt-BR')
 if(!(x.title+' '+date).toLowerCase().includes(search.value.toLowerCase())||!(f==='Todos'||f===x.cat||f==='Favoritos'&&x.star||f==='Exportados'&&x.done||f==='Pendentes'&&!x.done||f==='Publicados'&&x.metrics))continue
 let row=el(list,'article'),check=input(row,'Incluir no lote','','checkbox');check.style.width='auto';check.checked=chosen.has(x.id);check.onchange=()=>check.checked?chosen.add(x.id):chosen.delete(x.id)
 el(row,'b',x.title+' · '+Math.round(x.duration/x.speed)+' s');el(row,'small','  '+date+' · '+(x.done?'Exportado':'Pendente')+'\n')
 let category=select(row,['Categoria',...cats],x.cat);category.onchange=()=>{x.cat=category.value;sync(x)}
 btn(row,x.star?'★':'☆',()=>{x.star=!x.star;sync(x);show()});btn(row,'Editar',()=>openItems([x]))
 btn(row,'Duplicar',()=>openItems([{...x,id:uid(),title:x.title+' (cópia)',metrics:null,done:false}]))
 btn(row,'Excluir',async()=>{if(x.id===readCurrent().id||batchItems.some(a=>a.id===x.id))throw Error('Abra outro projeto e retire este da fila antes de excluir.');if(confirm('Excluir '+x.title+' e seu MP4 local?')){library=library.filter(a=>a.id!==x.id);queue=queue.filter(id=>id!==x.id);await io('mp4-'+x.id,null);await storeStudio();show()}})
 let details=el(row,'details');el(details,'summary','Roteiro e resultados');el(details,'small',x.story);el(details,'p','Visualizações · Retenção média (%) · Comentários')
 let fields=['views','ret','comments'].map(k=>input(details,k,x.metrics?.[k]??'','number'))
 btn(details,'Registrar publicação',()=>{if(fields.some(n=>!n.value||+n.value<0))throw Error('Preencha os três valores');x.metrics={views:+fields[0].value,ret:+fields[1].value,comments:+fields[2].value};sync(x);show()})
 }
 }
 search.oninput=filter.onchange=sort.onchange=show;show()
}
function sync(x){x.updated=Date.now();for(let a of [current,...batchItems])if(a.id===x.id)Object.assign(a,{star:x.star,cat:x.cat,metrics:x.metrics});schedule();return storeStudio()}
function photos(){
 view.replaceChildren();renderCatalogPanel(view);let kind=select(view,['Geral','Homens jovens','Mulheres jovens','Pais','Mães','Avós','Casais','Animais','Paisagens','Outros']),file=input(view,'Fotos','','file');file.multiple=true;file.accept='image/*'
 file.onchange=async()=>{for(let f of file.files){let u=URL.createObjectURL(f);try{bank.push({kind:kind.value,src:encode(await decode(u),400),used:0})}finally{URL.revokeObjectURL(u)}}await storeStudio();photos()}
 btn(view,'Distribuir fotos na fila',async()=>{let pool=bank.filter(a=>kind.value==='Geral'||kind.value===a.kind);if(!pool.length||!batchItems.length)throw Error('Abra um lote e escolha uma categoria com fotos.');batchSave();let stamp=Date.now();for(let x of batchItems)if(!x.avatar&&x.requireAvatar){
 let category=/avó|avô|vó |vô /i.test(x.name)?'Avós':/mãe|mamãe/i.test(x.name)?'Mães':/pai|papai/i.test(x.name)?'Pais':null
 let preferred=pool.filter(a=>a.kind===category),a=(preferred.length?preferred:pool).sort((a,b)=>a.used-b.used)[0];x.avatar=await decode(a.src);a.used=++stamp}batchLoad(batchIndex);batchRender();await storeStudio();hub.close()})
 el(view,'p','Escolha a categoria antes de importar. A distribuição prioriza as fotos menos recentes e preserva as já escolhidas.')
 for(let a of bank){let row=el(view,'article');el(row,'img').src=a.src;el(row,'b',' '+a.kind);btn(row,'Usar',async()=>{avatarSeq++;avatar=await decode(a.src);let x=batchIndex>=0?batchItems[batchIndex]:current;x.catalogAvatarId=null;x.avatarId=null;a.used=Date.now();await storeStudio();batchRender();hub.close();draw()});btn(row,'Remover',async()=>{bank.splice(bank.indexOf(a),1);await storeStudio();photos()})}
}
function winners(){return library.filter(x=>x.metrics).sort((a,b)=>b.metrics.ret-a.metrics.ret||b.metrics.views-a.metrics.views)}
function analytics(){
 view.replaceChildren();let rows=winners();el(view,'p','Informe os resultados na Biblioteca, em Roteiro e resultados. Médias simples por grupo. Amostras pequenas exigem cautela.')
 let dim=select(view,['Categoria','Contato','Duração','Tema','Velocidade','Abertura','Final','Linguagem']),list=el(view,'div')
 function calc(){list.replaceChildren();let groups=new Map()
 for(let x of rows){let k=[x.cat||'Sem categoria',x.name,Math.round(x.duration/x.speed/5)*5+' s',x.theme,x.speed+'×',x.story.split('\n')[0],x.story.trim().split('\n').at(-1),/porra|caralho|merda|fod[ae]/i.test(x.story)?'Com palavrão':'Sem palavrão'][dim.selectedIndex];if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x)}
 for(let [k,a] of groups){let mean=f=>Math.round(a.reduce((s,x)=>s+x.metrics[f],0)/a.length);el(list,'article',k+' · '+a.length+' vídeo(s) · '+mean('views')+' views · '+mean('ret')+'% retenção · '+mean('comments')+' comentários')}
 }
 dim.onchange=calc;calc()
}
function generator(){
 view.replaceChildren();let top=winners(),x=readCurrent();el(view,'p','Planeje a seleção aqui e copie o pedido para o chat. A geração criativa acontece na conversa.')
 let cat=select(view,['Diversificar',...cats]),count=input(view,'Quantidade',60,'number'),mode=select(view,['Novas histórias','Três aberturas A/B/C','Desenvolver mantendo 5 mensagens']),out=el(view,'textarea');out.style.height='245px'
 function build(){let n=Math.max(1,Math.min(100,+count.value||1)),a=Math.floor(n*.5),b=Math.floor(n*.25),d=Math.round(n/12)
 out.value=['Chat Studio V3 · '+cat.value,mode.selectedIndex===0?'Crie '+n+' opções separadas por tema, com título, sinopse, contato à esquerda, balão anterior e cinco mensagens exatas. '+(top.length?'Use '+a+' inspiradas nas melhores, '+b+' variações, '+(n-a-b-d)+' temas novos e '+d+' experimentais. Referências por retenção: '+top.slice(0,6).map(y=>[y.cat,y.title,y.metrics.ret+'%'].join(' ')).join(' / '):'Diversifique os temas e conflitos.'):mode.value+' para '+x.title+'\n'+x.story,
 'Dê nota editorial /100 por impacto, curiosidade, identificação, comentários e virada. Varie idade, vocabulário, pontuação, erros, emojis e ritmo. Conflito imediato, revelações progressivas, mudança de perspectiva e desfechos variados (humor, indignação, emoção, surpresa, dilema, realismo, inquietação, circular ou aberto). Evite fórmulas e pedidos de comentário. Preserve as cinco mensagens aprovadas e remetentes ao desenvolver. Use horários contextuais, 1080×1920, 1.65×, 75–83 s efetivos. Links #story e #batch para 3 ou mais histórias. Inclua avatarProfile explícito conforme o contato fictício à esquerda (pai, mãe, irmã, irmão, tia, tio, avó mulher, avó homem, amiga, amigo, namorada, namorado, esposa, marido, chefe, saúde, motorista, manicure, restaurante, empresa, desconhecido, mulher jovem, mulher adulta, homem jovem, homem adulto etc.). Não atribua profissão real à pessoa retratada. O site selecionará fotos do catálogo local. Marcadores após remetente: [PAUSA=0.8] [IMPACTO] [LENTO] [RAPIDO] [RESPOSTA=1] [REACAO=😂] [HORA=15:02] [DIA=Hoje] [APAGADA] [STATUS=online].',
 'Evite repetir premissas, ganchos e finais destes projetos:',...library.slice(-40).map(y=>y.title+' / '+y.story.split('\n')[0]+' / '+y.story.trim().split('\n').at(-1))].join('\n')}
 cat.onchange=count.oninput=mode.onchange=build;build();btn(view,'Copiar pedido V3',async()=>{out.select();await navigator.clipboard.writeText(out.value);$('saved').textContent='Pedido copiado'})
}
for(let [label,f] of Object.entries({'Biblioteca':libraryView,'Fotos':photos,'Músicas':musicPanel,'Resultados':analytics,'Gerador V3':generator}))btn($('nav3'),label,f)
$('openHub').onclick=async()=>{if(active||batchRunning||!ready)return;libraryView();hub.showModal()}
$('storyGenerate').addEventListener('click',()=>{if(active)return;$('projectTitle').value=val('storyKind')+' · '+val('name');schedule()})
$('autoPhoto').onchange=()=>{try{localStorage.setItem('chat-avatar-auto-v1',isAutoPhoto()?'1':'0')}catch{}catalogStatus();if(isAutoPhoto())autoAssignPhotos(false)}
$('batchAutoPhotos').onclick=()=>{if(!ready||active||batchRunning)return;if(!avatarCatalog.length){photos();hub.showModal();return}autoAssignPhotos(false)}
$('autoCurrentPhoto').onclick=()=>{if(!ready||active||batchRunning)return;if(!avatarCatalog.length){photos();hub.showModal();return}autoAssignPhotos(true)}
$('openAvatarCatalog').onclick=()=>{if(!ready||active||batchRunning)return;photos();hub.showModal()}
;(async()=>{let data=await io('studio');if(data)({library,bank,queue}=data);rememberLocal();await loadAvatarCatalog();await loadMusicBank();ready=true;if(batchItems.length)batchRender();$('saved').textContent='Salvamento manual · '+library.length+' projetos locais';if(isAutoPhoto()&&(batchItems.length||importedAvatarHints))await autoAssignPhotos(false);if(batchItems.length||importedAvatarHints)assignMusic(false)})().catch(e=>{$('saved').textContent=e.message;ready=true})
$('voice').onchange=()=>{musicItem().musicId=null;musicItem().musicOff=true;voiceFile=$('voice').files[0]||null;$('voiceInfo').textContent=voiceFile?.name||'';schedule()}
$('removeVoice').onclick=()=>{musicItem().musicId=null;musicItem().musicOff=true;voiceFile=null;$('voice').value='';$('voiceInfo').textContent='';schedule()}
async function voiceTrack(seconds){
 if(!voiceFile)return null
 let context=new OfflineAudioContext(1,Math.ceil(seconds*48000),48000)
 let source=context.createBufferSource();source.buffer=await context.decodeAudioData(await voiceFile.arrayBuffer());connectMusic(source,context,context.destination,seconds);source.start(Math.max(0,+val('voiceStart')||0))
 return (await context.startRendering()).getChannelData(0)
}
async function audioMux(mux,pcm){
 if(!pcm)return
 if(!window.AudioEncoder)throw Error('AAC indisponível. Use exportação convencional.')
 let failure,enc=new AudioEncoder({output:(chunk,meta)=>mux.addAudioChunk(chunk,meta),error:e=>failure=e})
 try{
 enc.configure({codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:1,bitrate:96000})
 for(let i=0;i<pcm.length;i+=1024){
 if(failure)throw failure
 let data=pcm.subarray(i,i+1024),sample=new AudioData({format:'f32',numberOfFrames:data.length,numberOfChannels:1,sampleRate:48000,timestamp:Math.round(i*1e6/48000),data})
 enc.encode(sample);sample.close();if(enc.encodeQueueSize>60)await new Promise(ok=>setTimeout(ok,5))
 }
 await enc.flush();if(failure)throw failure
 }finally{if(enc.state!=='closed')enc.close()}
}
async function playVoice(stream){
 if(!voiceFile)return
 let ctx=voiceAudio=new AudioContext(),source=ctx.createBufferSource()
 await ctx.resume();source.buffer=await ctx.decodeAudioData(await voiceFile.arrayBuffer())
 if(stream){let out=ctx.createMediaStreamDestination();connectMusic(source,ctx,out,effectiveSeconds());stream.addTrack(out.stream.getAudioTracks()[0])}else connectMusic(source,ctx,ctx.destination,effectiveSeconds())
 source.start(ctx.currentTime+Math.max(0,+val('voiceStart')||0))
}
function recordExport(){let x=readCurrent();x.done=true;x.zipped=false;batchRender()}
// Merge independent editor tabs inside one IndexedDB transaction.
let knownProjects=new Set(),knownPhotos=new Set(),priorQueue=''
function rememberLocal(){
 knownProjects=new Set(library.map(x=>x.id));knownPhotos=new Set(bank.map(a=>a.src));priorQueue=JSON.stringify(queue)
}
async function storeStudio(){
 let d=await db
 return new Promise((ok,no)=>{
 let tx=d.transaction('data','readwrite'),s=tx.objectStore('data'),r=s.get('studio')
 r.onsuccess=()=>{
 let other=r.result
 if(other){
 let remote=new Map(other.library.map(x=>[x.id,x]))
 library=library.map(x=>remote.get(x.id)?.updated>x.updated?remote.get(x.id):x)
 for(let x of other.library)if(!knownProjects.has(x.id)&&!library.some(a=>a.id===x.id))library.push(x)
 for(let a of other.bank)if(!knownPhotos.has(a.src)&&!bank.some(x=>x.src===a.src))bank.push(a)
 if(batchIndex<0&&JSON.stringify(queue)===priorQueue)queue=other.queue
 }
 rememberLocal();s.put({library,bank,queue},'studio')
 }
 tx.oncomplete=()=>ok();tx.onabort=()=>no(tx.error)
 })
}

if(!window.showSaveFilePicker)$('diskLabel').hidden=true


function musicItem(){return batchIndex>=0?batchItems[batchIndex]:current}
function musicCategory(t){t=String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return /mister|terror|suspense|sobrenatural|tensao|indignacao|traicao|segredo/.test(t)?'misteriosa':/emoc|triste|romance|saudade|comov/.test(t)?'emocional':/engrac|humor|comedia|absurd/.test(t)?'engracada':''}
function pickMusic(x){let cat=musicCategory(x.musicCategory||x.cat)||musicCategory(x.title)||'misteriosa';let pool=musicBank.filter(a=>a.cat===cat);return pool[Math.floor(Math.random()*pool.length)]}
function assignMusic(force=false){if(!musicReady||active||batchRunning)return;let items=batchIndex>=0?batchItems:[current];if(batchIndex>=0)batchSave();for(let x of items){if(!force&&(x.voice||x.musicId||x.musicOff))continue;let a=pickMusic(x);if(a){x.musicId=a.id;x.voice=a.file;x.musicOff=false;x.done=false;x.zipped=false}}if(batchIndex>=0){batchLoad(batchIndex);batchRender()}else{voiceFile=current.voice||voiceFile;$('voiceInfo').textContent=voiceFile?.name||''}schedule()}
function connectMusic(source,ctx,dest,seconds){let x=musicItem();if(!x.musicId){source.connect(dest);return}source.loop=true;let g=ctx.createGain(),v=Math.max(0,Math.min(1,Number(x.musicVolume??.65))),start=ctx.currentTime+Math.max(0,+val('voiceStart')||0),end=ctx.currentTime+seconds;g.gain.setValueAtTime(v,start);if(end>start+1){g.gain.setValueAtTime(v,end-.7);g.gain.linearRampToValueAtTime(0,end)}source.connect(g);g.connect(dest)}
async function loadMusicBank(){musicBank=await io('music-bank-v1')||[];musicReady=true;let b=document.createElement('button');b.textContent='Banco de músicas';$('openAvatarCatalog').after(b);b.onclick=()=>{if(!active&&!batchRunning){musicPanel();hub.showModal()}}}
function musicPanel(){view.replaceChildren();el(view,'p',musicBank.length+' trilhas locais · importe o ZIP uma vez.');let f=input(view,'Importar ZIP ou áudios','','file');f.accept='.zip,audio/*,.mp3,.m4a,.wav';f.multiple=true;let status=el(view,'p');f.onchange=async()=>{try{let files=[];for(let a of f.files){if(a.name.toLowerCase().endsWith('.zip')){let {default:JSZip}=await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm');let z=await JSZip.loadAsync(a);for(let e of Object.values(z.files)){if(!e.dir&&/\.(mp3|m4a|wav|aac|ogg)$/i.test(e.name)){let name=e.name.split('/').pop();files.push(new File([await e.async('uint8array')],name,{type:'audio/'+(name.endsWith('.mp3')?'mpeg':name.endsWith('.m4a')?'mp4':name.split('.').pop())}))}}}else files.push(a)}for(let a of files){let cat=musicCategory(a.name);if(cat&&!musicBank.some(x=>x.id===a.name))musicBank.push({id:a.name,cat,file:a})}await io('music-bank-v1',musicBank);assignMusic(false);musicPanel()}catch(e){status.textContent=e.message}};btn(view,'Preencher trilhas do lote',()=>{assignMusic(false);hub.close()});let x=musicItem();let vol=input(view,'Volume (0 a 100)',Math.round((x.musicVolume??.65)*100),'number');vol.min=0;vol.max=100;vol.onchange=()=>{x.musicVolume=Math.max(0,Math.min(100,+vol.value))/100;x.done=false;schedule()};for(let a of musicBank){let row=el(view,'article');el(row,'b',a.file.name+' · '+a.cat);btn(row,'Usar nesta história',()=>{x.musicId=a.id;x.musicOff=false;x.voice=voiceFile=a.file;x.done=false;$('voiceInfo').textContent=a.file.name;schedule();hub.close()})}}
