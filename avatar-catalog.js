'use strict';
// Catalog is stored on this device only. The source photos never enter a URL or the server.
let avatarCatalog=[],photoUsage={},photoBusy=false,photoLoaded=false,singleAvatarHint=null;
const foldPhoto=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const photoRoles={
 'pai':['Homens adultos','Homens mais velhos'],'mae':['Mulheres adultas','Mulheres mais velhas'],
 'avo mulher':['Mulheres mais velhas','Mulheres adultas'],'avo homem':['Homens mais velhos','Homens adultos'],
 'irma':['Mulheres jovens','Mulheres adultas'],'irmao':['Homens jovens','Homens adultos'],
 'tia':['Mulheres adultas','Mulheres mais velhas'],'tio':['Homens adultos','Homens mais velhos'],
 'prima':['Mulheres jovens','Mulheres adultas'],'primo':['Homens jovens','Homens adultos'],
 'sogra':['Mulheres adultas','Mulheres mais velhas'],'sogro':['Homens adultos','Homens mais velhos'],
 'amiga':['Mulheres jovens','Mulheres adultas'],'amigo':['Homens jovens','Homens adultos'],
 'namorada':['Mulheres jovens','Mulheres adultas'],'namorado':['Homens jovens','Homens adultos'],
 'esposa':['Mulheres adultas','Mulheres jovens'],'marido':['Homens adultos','Homens jovens'],
 'vizinha':['Mulheres adultas','Mulheres jovens','Mulheres mais velhas'],'vizinho':['Homens adultos','Homens jovens','Homens mais velhos'],
 'colega mulher':['Mulheres jovens','Mulheres adultas'],'colega homem':['Homens jovens','Homens adultos'],
 'mulher jovem':['Mulheres jovens'],'mulher adulta':['Mulheres adultas'],'mulher mais velha':['Mulheres mais velhas'],
 'homem jovem':['Homens jovens'],'homem adulto':['Homens adultos'],'homem mais velho':['Homens mais velhos'],
 'casal':['Casais'],'familia':['Famílias'],'desconhecido':['Genéricos','Paisagens e objetos'],
 'crianca':['Genéricos','Ilustrações e símbolos'],'adolescente':['Genéricos','Ilustrações e símbolos'],
 'empresa':['Comércio e serviços','Genéricos'],'loja':['Comércio e serviços','Genéricos'],
 'animal':['Animais'],'paisagem':['Paisagens e objetos'],'ilustracao':['Ilustrações e símbolos'],
 'chefe':['Homens adultos','Mulheres adultas','Homens mais velhos','Mulheres mais velhas'],
 'profissional':['Homens adultos','Mulheres adultas','Homens jovens','Mulheres jovens'],
 'saude':['Mulheres adultas','Homens adultos','Mulheres jovens','Homens jovens'],
 'motorista':['Homens adultos','Homens jovens','Mulheres adultas','Mulheres jovens'],
 'restaurante':['Comércio e serviços','Genéricos'],
 'baba':['Mulheres adultas','Mulheres jovens'],'manicure':['Mulheres adultas','Mulheres jovens']
};
const roleContext=[
 [/^(vovo|vo lucia|vo cida|vo maria|vo ana|vo rosa|vovozinha|avo|vovó)\b/,'avo mulher'],
 [/^(vovo jose|vo joao|vo antonio|vovo homem|vovô|avo homem)\b/,'avo homem'],
 [/^(pai|papai|paizao)\b/,'pai'],[/^(mae|mamae|maezinha)\b/,'mae'],
 [/^(irmao|mano)\b/,'irmao'],[/^(irma|mana)\b/,'irma'],
 [/^tio\b/,'tio'],[/^tia\b/,'tia'],[/^primo\b/,'primo'],[/^prima\b/,'prima'],
 [/^sogro\b/,'sogro'],[/^sogra\b/,'sogra'],[/^amigo\b/,'amigo'],[/^amiga\b/,'amiga'],
 [/^(esposo|marido)\b/,'marido'],[/^esposa\b/,'esposa'],[/^(namorado|noivo|ex namorado)\b/,'namorado'],[/^(namorada|noiva|ex namorada)\b/,'namorada'],
 [/^vizinho\b/,'vizinho'],[/^vizinha\b/,'vizinha'],[/^(filho|filha|pedrinho|neto|neta|crianca)\b/,'crianca'],
 [/^(chefe|gerente|diretor|diretora|patrao|patroa)\b/,'chefe'],[/^(medico|medica|enfermeiro|enfermeira|dentista|doutor|doutora)\b/,'saude'],
 [/^(motorista|taxista|uber)\b/,'motorista'],[/^(baba)\b/,'baba'],[/^manicure\b/,'manicure'],
 [/^(confeitaria|cafeteria|padaria|restaurante|lanchonete|pizzaria)\b/,'restaurante'],
 [/^(empresa|loja|atendimento|clinica|escola|suporte|recepcao)\b/,'empresa'],
 [/^(numero desconhecido|desconhecido|desconhecida|sem nome|anonimo)\b/,'desconhecido']
];
const knownMale = new Set('andre antonio arthur bruno caio carlos daniel davi diego eduardo felipe gabriel guilherme gustavo henrique joao jose julio leonardo lucas luiz marcelo marcos matheus miguel paulo pedro rafael renato ricardo roberto rodrigo thiago vitor vinicius'.split(' '));
const knownFemale = new Set('aline amanda ana beatriz bia bruna camila carol carolina cida clara cristina daniela debora elaine fernanda gabi gabriela helena isabela julia juliana larissa lara leticia luana lucia luiza manu manuela marcela maria mariana marina natalia patricia paula priscila renata sabrina sandra sofia vanessa vitoria'.split(' '));
function profilePhoto(x){
 const hint=foldPhoto(x.avatarProfile);
 const alias={'avo':'avo mulher','vovo':'avo mulher','vovo homem':'avo homem','homens jovens':'homem jovem','homens adultos':'homem adulto','mulheres jovens':'mulher jovem','mulheres adultas':'mulher adulta','mulheres mais velhas':'mulher mais velha','homens mais velhos':'homem mais velho','medico':'saude','medica':'saude','advogado':'profissional','advogada':'profissional','noiva':'namorada','noivo':'namorado','irma mais velha':'irma','irmao mais velho':'irmao','desconhecida':'desconhecido'};
 if(photoRoles[hint])return hint;if(alias[hint])return alias[hint];
 const raw=x.name||'',name=foldPhoto(raw);
 if(/^(vô|vovô|avô)(?:\s|$)/i.test(raw))return 'avo homem';
 if(/^(vó|vovó|avó)(?:\s|$)/i.test(raw))return 'avo mulher';
 for(let [re,role] of roleContext)if(re.test(name))return role;
 let first=name.split(' ')[0],title=foldPhoto(x.title);
 // Title is weaker evidence than the actual contact name and explicit profile.
 if(/^(amor|vida|meu amor|meu bem)$/.test(name)){
  if(/\b(namorada|noiva|esposa|mulher)\b/.test(title))return 'namorada';
  if(/\b(namorado|noivo|marido)\b/.test(title))return 'namorado';
 }
 const vocatives=(x.story||'').split('\n').filter(l=>/^\s*(Eu|B|Protagonista):/i.test(l)).slice(0,18).map(l=>foldPhoto(l.slice(l.indexOf(':')+1)));
 for(const t of vocatives){for(const [re,role] of roleContext.slice(0,16)){if(re.test(t))return role}}
 if(first==='rafa'&&vocatives.some(t=>/\b(mano|irmao|cara|brother)\b/.test(t)))return 'amigo';
 if(knownMale.has(first))return /\b(irmao|primo|amigo)\b/.test(title)?'irmao':'homem jovem';
 if(knownFemale.has(first))return /\b(irma|prima|amiga)\b/.test(title)?'irma':'mulher jovem';
 return 'desconhecido';
}
function scorePhoto(a,role){
 if(a.kind==='Infantis e adolescentes'||a.tags?.includes('Infantis e adolescentes'))return -1;
 const kinds=photoRoles[role]||photoRoles.desconhecido,rank=kinds.indexOf(a.kind);if(rank<0)return -1;
 let tags=a.tags||[],score=90-rank*16;
 if(role==='chefe'||role==='profissional')score+=tags.includes('Roupa social')?35:tags.includes('Uniforme')?10:0;
 if(role==='saude')score+=tags.includes('Saúde · jaleco')?85:0;
 if(role==='motorista')score+=tags.includes('Motorista · carro')?55:0;
 if(role==='manicure')score+=tags.includes('Manicure · estética')?12:0;
 if(role==='restaurante')score+=a.id==='foto-104'?100:tags.includes('Culinária · comércio')?35:0;
 if(role==='desconhecido')score+=['foto-164','foto-165'].includes(a.id)?25:0;
 if(role==='crianca'||role==='adolescente')score+=a.kind==='Genéricos'?50:0;
 return score;
}
function pickPhoto(x,used=new Set(),exclude=''){
 const role=profilePhoto(x),hint=x.avatarId;
 if(hint&&hint!==exclude&&!used.has(hint)){let hit=avatarCatalog.find(a=>a.id===hint&&a.kind!=='Infantis e adolescentes'&&!a.tags.includes('Infantis e adolescentes'));if(hit)return hit}
 let list=avatarCatalog.map(a=>({a,score:scorePhoto(a,role)})).filter(v=>v.score>=0&&v.a.id!==exclude);
 const unused=list.filter(v=>!used.has(v.a.id));if(unused.length)list=unused;
 if(!list.length)return null;
 // Keep a compatible category first and rotate across suitable photos.
 list.sort((a,b)=>b.score-a.score||(+photoUsage[a.a.id]||0)-(+photoUsage[b.a.id]||0)||a.a.id.localeCompare(b.a.id));
 return list[0].a;
}
function savePhotoUsage(){try{localStorage.setItem('chat-avatar-usage-v1',JSON.stringify(photoUsage))}catch{}}
function touchPhoto(id){photoUsage[id]=Date.now();savePhotoUsage()}
function isAutoPhoto(){return $('autoPhoto').checked}
function setPhotoStatus(t){$('avatarCatalogStatus').textContent=t;$('batchPhotoStatus').textContent=t}
function catalogStatus(){setPhotoStatus(avatarCatalog.length?avatarCatalog.length+' fotos no banco · '+(isAutoPhoto()?'seleção automática':'seleção manual'):'Banco de fotos vazio · importe o catálogo uma vez em Fotos.');}
async function loadAvatarCatalog(){
 try{photoUsage=JSON.parse(localStorage.getItem('chat-avatar-usage-v1')||'{}')||{}}catch{}
 try{$('autoPhoto').checked=localStorage.getItem('chat-avatar-auto-v1')!=='0'}catch{}
 let data=await io('avatar-catalog-v1');avatarCatalog=Array.isArray(data)?data:[];photoLoaded=true;catalogStatus();
}
function validatePhotoPack(data){
 if(data?.format!=='chat-studio-avatar-catalog'||data?.version!==1||!Array.isArray(data.photos)||!data.photos.length||data.photos.length>3000)throw Error('Catálogo inválido. Selecione o arquivo JSON do Chat Studio.');
 const ids=new Set();
 return data.photos.map(a=>{
  if(!/^foto-[a-z0-9-]{1,40}$/i.test(a.id)||ids.has(a.id)||typeof a.kind!=='string'||a.kind.length>80||!Array.isArray(a.tags)||a.tags.length>30||!a.tags.every(t=>typeof t==='string'&&t.length<=100)||typeof a.src!=='string'||a.src.length>250000||!/^data:image\/(webp|jpeg|png);base64,[a-z0-9+/=]+$/i.test(a.src))throw Error('Foto inválida ou repetida no catálogo.');
  ids.add(a.id);return {id:a.id,kind:a.kind,tags:a.tags,src:a.src};
 });
}
async function importAvatarCatalog(file){
 if(!file||file.size>35e6)throw Error('O catálogo deve ter até 35 MB.');
 const rows=validatePhotoPack(JSON.parse(await file.text())),map=new Map(avatarCatalog.map(a=>[a.id,a]));
 for(let a of rows)map.set(a.id,a);
 if(map.size>3000)throw Error('O banco suporta até 3.000 fotos.');
 const next=[...map.values()];await io('avatar-catalog-v1',next);avatarCatalog=next;catalogStatus();
 if(isAutoPhoto())await autoAssignPhotos(false);
}
function showAssignedPhoto(x,p){
 const im=x.avatar;
 if(batchIndex>=0&&batchItems[batchIndex]===x){
  avatarSeq++;avatar=im;$('avatar').value='';$('avatarAlert').classList.remove('show');draw();
 }else if(batchIndex<0&&x===current){
  avatarSeq++;avatar=im;$('avatar').value='';$('avatarAlert').classList.remove('show');draw();
 }
}
async function autoAssignPhotos(replaceCurrent=false){
 if(!ready||photoBusy||active||batchRunning||!photoLoaded||!avatarCatalog.length)return 0;
 photoBusy=true;$('batchAutoPhotos').disabled=$('autoCurrentPhoto').disabled=true;
 let count=0;
 try{
  let one=readCurrent(),targets=batchIndex>=0&&!replaceCurrent?batchItems:[one],used=new Set();
  for(let a of batchIndex>=0?batchItems:[one]){if(a.catalogAvatarId)used.add(a.catalogAvatarId)}
  for(let x of targets){
   if(x.avatar&&!replaceCurrent)continue;
   let a=pickPhoto(x,used,replaceCurrent?x.catalogAvatarId:'');if(!a)continue;
   let previous=x.avatar,im;
   try{im=await decode(a.src)}catch{continue}
   if(active||batchRunning||x.avatar!==previous)continue;
   const isCurrent=batchIndex<0?x===current:batchItems[batchIndex]===x;
   if(isCurrent&&avatar!==previous)continue;
   x.avatar=im;x.catalogAvatarId=a.id;x.avatarId=null;x.done=false;x.zipped=false;
   if(x.id)videos.delete(x.id);touchPhoto(a.id);used.add(a.id);count++;showAssignedPhoto(x,a);
  }
  if(batchIndex>=0)batchRender();
  if(count){schedule();setPhotoStatus(count+' foto(s) selecionada(s) · '+avatarCatalog.length+' no banco.');}
  else catalogStatus();
  return count;
 }finally{photoBusy=false;$('batchAutoPhotos').disabled=$('autoCurrentPhoto').disabled=false;}
}
function renderCatalogPanel(host){
 let box=el(host,'article');el(box,'b','Banco de avatares');
 let info=el(box,'p',avatarCatalog.length+' fotos · importação única neste navegador.');let file=input(box,'Importar catálogo','','file');file.accept='.json,application/json';
 file.onchange=async()=>{if(!file.files[0])return;try{info.textContent='Importando…';await importAvatarCatalog(file.files[0]);photos()}catch(e){info.textContent=e.message}finally{file.value=''}};
 if(!avatarCatalog.length){el(box,'small','Selecione o arquivo Chat Studio de fotos categorizadas.');return}
 let options=['Todas',...new Set(avatarCatalog.flatMap(a=>[a.kind,...a.tags]))].sort((a,b)=>a==='Todas'?-1:b==='Todas'?1:a.localeCompare(b,'pt-BR'));
 let kind=select(box,options,'Todas'),query=input(box,'Buscar ID ou categoria'),gallery=el(box,'div');gallery.className='catalog-grid';
 let nav=el(box,'div'),page=0,per=36;
 function render(){
  let q=foldPhoto(query.value||''),list=avatarCatalog.filter(a=>(kind.value==='Todas'||a.kind===kind.value||a.tags.includes(kind.value))&&(!q||foldPhoto([a.id,a.kind,...a.tags].join(' ')).includes(q)));
  const max=Math.max(0,Math.ceil(list.length/per)-1);page=Math.min(page,max);gallery.replaceChildren();nav.replaceChildren();
  for(let a of list.slice(page*per,(page+1)*per)){
   let b=btn(gallery,'',async()=>{let x=readCurrent();let im=await decode(a.src);if(active||batchRunning)return;x.avatar=im;x.catalogAvatarId=a.id;x.avatarId=null;x.done=false;x.zipped=false;if(x.id)videos.delete(x.id);touchPhoto(a.id);showAssignedPhoto(x,a);schedule();batchRender();hub.close();catalogStatus()});
   b.title=a.id+' · '+a.kind+' · '+a.tags.join(', ');let img=el(b,'img');img.src=a.src;img.loading='lazy';img.alt=a.kind;el(b,'small',a.id+' · '+a.kind);
  }
  btn(nav,'Anterior',()=>{if(page>0){page--;render()}}).disabled=page===0;
  el(nav,'span',(page+1)+' / '+(max+1)+' · '+list.length+' fotos');
  btn(nav,'Próxima',()=>{if(page<max){page++;render()}}).disabled=page===max;
 }
 query.oninput=kind.onchange=()=>{page=0;render()};render();
 btn(box,'Distribuir fotos pendentes',async()=>{await autoAssignPhotos(false);hub.close()});
 btn(box,'Remover catálogo local',async()=>{if(!confirm('Remover o banco local de fotos? Os projetos e a cópia do catálogo que você recebeu serão mantidos.'))return;await io('avatar-catalog-v1',null);avatarCatalog=[];photoUsage={};savePhotoUsage();catalogStatus();photos()});
}
