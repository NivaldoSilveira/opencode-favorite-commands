"use strict";Object.defineProperties(exports,{__esModule:{value:!0},[Symbol.toStringTag]:{value:"Module"}});const t=require("solid-js/web"),A=require("@opencode/plugin/gui"),s=require("solid-js"),B=require("effect");function O(e){return{client:e?.server?.client,serverId:String(e?.server?.id??e?.key??"server"),directory:e?.directory??e?.location?.directory}}function te(e){const r=(Array.isArray(e)?e:[]).filter(n=>n?.session);return(r.find(n=>n.active)??r[0])?.session}function K(e){return e.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR")}function z(e){return typeof e!="string"?"":e.trim().replace(/^\/+/,"").trim()}function D(e){const r=z(e);return r?`/${r}`:""}function k(e){if(!Array.isArray(e))return[];const r=[],n=new Set;for(const o of e){const a=z(o);!a||n.has(a)||(n.add(a),r.push(a))}return r}function J(e,r){const n=z(r);return!!n&&k(e).includes(n)}function ne(e,r,n){const o=z(r),a=k(e);if(!o)return a;const f=a.includes(o);return n?f?a:[...a,o]:f?a.filter(u=>u!==o):a}function H(e,r){const n=e.localeCompare(r,"pt-BR",{sensitivity:"base"});return n!==0?n:e<r?-1:e>r?1:0}function G(e){const r=new Set,n=[];for(const o of e){if(!o||typeof o!="object")continue;const a=o,f=z(a.name);if(!f||r.has(f))continue;r.add(f);const u=typeof a.description=="string"?a.description.trim():"";n.push(u?{name:f,description:u}:{name:f})}return n.sort((o,a)=>H(o.name,a.name))}function re(e,r){const n=new Map;for(const a of G(r))n.set(a.name,a);const o=[];for(const a of k(e)){const f=n.get(a);f&&o.push(f)}return o}function oe(e,r){const n=new Set(G(r).map(o=>o.name));return k(e).filter(o=>!n.has(o)).sort(H)}function U(e,r){const n=K(r??"").split(/\s+/).map(o=>o.replace(/^\/+/,"")).filter(Boolean);return n.length===0?[...e]:e.filter(o=>{const a=K(`/${o.name} ${o.description??""}`);return n.every(f=>a.includes(f))})}function ae(e,r,n,o){const a=U(e,n);if(!o)return a;const f=new Set(k(r));return a.filter(u=>f.has(u.name))}function Q(e,r){const n=z(r);if(!n)return e;const o=`/${n}`,a=(e??"").trim();return a===""||a===o?`${o} `:a.startsWith(o)&&/\s/.test(a.charAt(o.length))?a:`${o} ${a}`}function P(e,r){return`${e}
${r??""}`}const ie=3e4;function se(e){return e instanceof Error?e.message:String(e)}async function X(e){const r=e.client;if(!r?.command?.list)throw new Error("command.list unavailable");const n=await r.command.list(e.directory?{location:{directory:e.directory}}:void 0);return G(n?.data??[])}function ce(e=ie){const[r,n]=s.createSignal({}),o=new Map;return{entries:r,entry:(u,b)=>r()[P(u,b)],ensure:(u,b={})=>{const g=P(u.serverId,u.directory),w=r()[g],N=!!w&&(!!w.error||w.at>0&&Date.now()-w.at<e);if(!b.force&&N)return Promise.resolve();const i=o.get(g);if(i)return i;const v=(async()=>{try{const h=await X(u);n(C=>({...C,[g]:{commands:h,at:Date.now()}}))}catch(h){n(C=>{const y=C[g];return{...C,[g]:{commands:y?.commands??[],at:y?.at??0,error:se(h)}}})}finally{o.delete(g)}})();return o.set(g,v),v}}}const E={"favorites.pill.label":"Favoritos","favorites.pill.title":"Comandos favoritos","favorites.manage":"Gerenciar favoritos","favorites.command.title":"Gerenciar favoritos","favorites.command.description":"Escolhe os comandos que aparecem na pílula Favoritos","favorites.command.keywords":"favoritos comandos atalhos gerenciar favorites commands","favorites.noSession":"Abra uma sessão para gerenciar os favoritos.","favorites.menu.heading":"Favoritos","favorites.menu.empty":"Nenhum comando favorito nesta pasta.","favorites.menu.loading":"Carregando comandos…","favorites.menu.error":"Não foi possível carregar os comandos desta pasta.","favorites.menu.retry":"Tentar de novo","favorites.menu.fill":"Preencher /{name} no campo de texto","favorites.manager.title":"Gerenciar favoritos","favorites.manager.description":"Marque os comandos que devem aparecer na pílula Favoritos nesta pasta. As alterações são salvas automaticamente.","favorites.manager.search.label":"Buscar comandos","favorites.manager.search.placeholder":"Buscar comando…","favorites.manager.loading":"Carregando comandos…","favorites.manager.error":"Não foi possível carregar os comandos desta pasta.","favorites.manager.retry":"Tentar de novo","favorites.manager.empty":"Nenhum comando encontrado nesta pasta.","favorites.manager.noResults":"Nenhum comando corresponde à busca.","favorites.manager.noFavorites":"Nenhum comando favorito salvo.","favorites.manager.filter":"Só favoritos ({count})","favorites.manager.stale.title":"Salvos fora desta pasta","favorites.manager.stale.description":"Continuam salvos, mas não aparecem no menu desta pasta.","favorites.manager.count":"{count} favorito(s) salvo(s)","favorites.manager.close":"Fechar"},j={"favorites.pill.label":"Favorites","favorites.pill.title":"Favorite commands","favorites.manage":"Manage favorites","favorites.command.title":"Manage favorites","favorites.command.description":"Choose the commands shown in the Favorites pill","favorites.command.keywords":"favorites favourite commands shortcuts manage","favorites.noSession":"Open a session to manage favorites.","favorites.menu.heading":"Favorites","favorites.menu.empty":"No favorite commands in this folder.","favorites.menu.loading":"Loading commands…","favorites.menu.error":"Could not load the commands for this folder.","favorites.menu.retry":"Try again","favorites.menu.fill":"Fill /{name} into the composer","favorites.manager.title":"Manage favorites","favorites.manager.description":"Check the commands that should appear in the Favorites pill in this folder. Changes are saved automatically.","favorites.manager.search.label":"Search commands","favorites.manager.search.placeholder":"Search command…","favorites.manager.loading":"Loading commands…","favorites.manager.error":"Could not load the commands for this folder.","favorites.manager.retry":"Try again","favorites.manager.empty":"No commands found in this folder.","favorites.manager.noResults":"No command matches the search.","favorites.manager.noFavorites":"No saved favorite commands.","favorites.manager.filter":"Favorites only ({count})","favorites.manager.stale.title":"Saved outside this folder","favorites.manager.stale.description":"They stay saved but do not appear in this folder's menu.","favorites.manager.count":"{count} saved favorite(s)","favorites.manager.close":"Close"},V={"pt-br":E,pt:E,en:j};function le(e){try{const r=e?.locale?.locale?.();return r==null||r===""?"en":String(r)}catch{return"en"}}function S(e,r){const n=le(e).toLowerCase(),o=n.split("-")[0];return(V[n]??V[o])?.[r]??j[r]??r}function fe(e,r){const n=z(r);if(!n)return!1;const o=e.text();return o===""?e.insert(`${Q("",n)}`):e.setText(Q(o,n)),e.focus(),!0}var me=t.template('<div class="ofc-menu-note ofc-menu-error"><span></span><button type=button class=ofc-link-button>'),ue=t.template("<div class=ofc-menu-note> "),de=t.template("<div class=ofc-menu-note>"),pe=t.template("<div class=ofc-menu><div class=ofc-menu-heading></div><div class=ofc-menu-sep role=separator></div><button type=button class=ofc-menu-item><span class=ofc-menu-icon></span><span class=ofc-menu-text><span class=ofc-menu-name>"),ge=t.template("<span class=ofc-menu-desc>"),ve=t.template('<button type=button class=ofc-menu-item><span class=ofc-menu-icon></span><span class=ofc-menu-text><span class="ofc-menu-name ofc-mono">'),he=t.template("<div class=ofc-note> "),xe=t.template("<div class=ofc-note><span></span><button type=button class=ofc-link-button></button><div class=ofc-note-detail>"),W=t.template("<div class=ofc-note>"),ye=t.template("<div class=ofc-section-title>"),be=t.template("<div class=ofc-section-desc>"),we=t.template("<div class=ofc-list>"),Ce=t.template("<div class=ofc-manager><div class=ofc-toolbar><label class=ofc-filter><input type=checkbox class=ofc-check><span>"),$e=t.template("<div class=ofc-footer><span class=ofc-count>"),_e=t.template("<span class=ofc-option-desc>"),Y=t.template('<label class=ofc-option><input type=checkbox class=ofc-check><span class=ofc-option-body><span class="ofc-option-name ofc-mono">');function Se(e){const r=e.ctx.ui,n=i=>S(e.ctx,i),o=()=>O(e.input.session),a=()=>{const i=o();return e.catalog.entry(i.serverId,i.directory)},f=()=>k(e.store.value.commands),u=s.createMemo(()=>re(f(),a()?.commands??[])),b=i=>{e.catalog.ensure(o(),{force:i})};let g="";s.createEffect(()=>{const i=o(),v=P(i.serverId,i.directory);v!==g&&(g=v,s.untrack(()=>{e.catalog.ensure(i,{force:!0})}))});const w=i=>{const v=e.input.screen.composer;fe(v,i),e.input.close(),v.focus()},N=()=>{const i=o();e.input.close(),Z(e.ctx,i)};return(()=>{var i=pe(),v=i.firstChild,h=v.nextSibling,C=h.nextSibling,y=C.firstChild,M=y.nextSibling,I=M.firstChild;return t.insert(v,()=>n("favorites.menu.heading")),t.insert(i,t.createComponent(s.Show,{get when(){return u().length>0},get children(){return t.createComponent(s.For,{get each(){return u()},children:m=>(()=>{var x=ve(),c=x.firstChild,p=c.nextSibling,F=p.firstChild;return x.$$click=()=>w(m.name),t.insert(c,t.createComponent(r.Icon,{name:"prompt",size:"small"})),t.insert(F,()=>D(m.name)),t.insert(p,t.createComponent(s.Show,{get when(){return m.description},get children(){var T=ge();return t.insert(T,()=>m.description),T}}),null),t.effect(()=>t.setAttribute(x,"title",n("favorites.menu.fill").replace("{name}",m.name))),x})()})}}),h),t.insert(i,t.createComponent(s.Show,{get when(){return a()?.error},get children(){var m=me(),x=m.firstChild,c=x.nextSibling;return t.insert(x,()=>n("favorites.menu.error")),c.$$click=()=>b(!0),t.insert(c,()=>n("favorites.menu.retry")),m}}),h),t.insert(i,t.createComponent(s.Show,{get when(){return t.memo(()=>u().length===0)()&&!a()?.error},get children(){return[t.createComponent(s.Show,{get when(){return!a()},get children(){var m=ue(),x=m.firstChild;return t.insert(m,t.createComponent(r.Loader,{size:"small"}),x),t.insert(m,()=>n("favorites.menu.loading"),null),m}}),t.createComponent(s.Show,{get when(){return a()},get children(){var m=de();return t.insert(m,()=>n("favorites.menu.empty")),m}})]}}),h),C.$$click=N,t.insert(y,t.createComponent(r.Icon,{name:"sliders",size:"small"})),t.insert(I,()=>n("favorites.manage")),i})()}function ke(e){const r=e.ctx.ui,n=c=>S(e.ctx,c),[o,a]=s.createSignal([]),[f,u]=s.createSignal(!0),[b,g]=s.createSignal(),[w,N]=s.createSignal(""),[i,v]=s.createSignal(!1);let h=0;const C=async()=>{const c=++h;u(!0),g(void 0);try{const p=await X(e.source);if(c!==h)return;a(p)}catch(p){if(c!==h)return;g(p instanceof Error?p.message:String(p))}finally{c===h&&u(!1)}};s.onMount(()=>{C()});const y=()=>k(e.store.value.commands),M=()=>y().length,I=s.createMemo(()=>ae(o(),y(),w(),i())),m=s.createMemo(()=>f()||b()?[]:i()&&M()===0?[]:U(oe(y(),o()).map(c=>({name:c})),w())),x=(c,p)=>{const F=e.store.value;e.store.set({...F,commands:ne(k(F.commands),c,p)})};return t.createComponent(r.Dialog,{get title(){return n("favorites.manager.title")},get description(){return n("favorites.manager.description")},size:"large",get footer(){return(()=>{var c=$e(),p=c.firstChild;return t.insert(p,()=>n("favorites.manager.count").replace("{count}",String(M()))),t.insert(c,t.createComponent(r.Button,{variant:"contrast",get onClick(){return e.onClose},get children(){return n("favorites.manager.close")}}),null),c})()},get children(){var c=Ce(),p=c.firstChild,F=p.firstChild,T=F.firstChild,ee=T.nextSibling;return t.insert(p,t.createComponent(r.TextInput,{class:"ofc-search",get label(){return n("favorites.manager.search.label")},get placeholder(){return n("favorites.manager.search.placeholder")},type:"search",get value(){return w()},onInput:N,autofocus:!0}),F),T.addEventListener("change",d=>v(d.currentTarget.checked)),t.insert(ee,()=>n("favorites.manager.filter").replace("{count}",String(M()))),t.insert(c,t.createComponent(s.Show,{get when(){return f()},get children(){var d=he(),l=d.firstChild;return t.insert(d,t.createComponent(r.Loader,{size:"small"}),l),t.insert(d,()=>n("favorites.manager.loading"),null),d}}),null),t.insert(c,t.createComponent(s.Show,{get when(){return t.memo(()=>!f())()&&b()},get children(){var d=xe(),l=d.firstChild,$=l.nextSibling,_=$.nextSibling;return t.insert(l,()=>n("favorites.manager.error")),$.$$click=()=>{C()},t.insert($,()=>n("favorites.manager.retry")),t.insert(_,b),d}}),null),t.insert(c,t.createComponent(s.Show,{get when(){return t.memo(()=>!f())()&&!b()},get children(){return t.createComponent(s.Show,{get when(){return I().length>0||m().length>0},get fallback(){return(()=>{var d=W();return t.insert(d,(()=>{var l=t.memo(()=>!!(i()&&M()===0));return()=>l()?n("favorites.manager.noFavorites"):t.memo(()=>o().length===0)()?n("favorites.manager.empty"):n("favorites.manager.noResults")})()),d})()},get children(){var d=we();return t.insert(d,t.createComponent(s.Show,{get when(){return o().length===0},get children(){var l=W();return t.insert(l,()=>n("favorites.manager.empty")),l}}),null),t.insert(d,t.createComponent(s.For,{get each(){return I()},children:l=>(()=>{var $=Y(),_=$.firstChild,q=_.nextSibling,R=q.firstChild;return _.addEventListener("change",L=>x(l.name,L.currentTarget.checked)),t.insert(R,()=>D(l.name)),t.insert(q,t.createComponent(s.Show,{get when(){return l.description},get children(){var L=_e();return t.insert(L,()=>l.description),L}}),null),t.effect(()=>_.checked=J(y(),l.name)),$})()}),null),t.insert(d,t.createComponent(s.Show,{get when(){return m().length>0},get children(){return[(()=>{var l=ye();return t.insert(l,()=>n("favorites.manager.stale.title")),l})(),(()=>{var l=be();return t.insert(l,()=>n("favorites.manager.stale.description")),l})(),t.createComponent(s.For,{get each(){return m()},children:l=>(()=>{var $=Y(),_=$.firstChild,q=_.nextSibling,R=q.firstChild;return _.addEventListener("change",L=>x(l.name,L.currentTarget.checked)),t.insert(R,()=>D(l.name)),t.effect(()=>_.checked=J(y(),l.name)),$})()})]}}),null),d}})}}),null),t.effect(()=>T.checked=i()),c}})}function Fe(e){const r=e.sessions.current();if(r)return O(r);const n=te(e.tabs.list());return n?O(n):void 0}function Z(e,r){const n=r??Fe(e);if(!n||!n.client){e.toast.show({title:S(e,"favorites.noSession")});return}const o=e.stores.favorites;o&&e.dialogs.open(a=>t.createComponent(ke,{ctx:e,source:n,store:o,get onClose(){return a.close}}))}t.delegateEvents(["click"]);const ze=B.Schema.Struct({commands:B.Schema.Array(B.Schema.String)}),Me={commands:[]},Te=`
/* Composer pill popover: favorites list + manage row. */
.ofc-menu {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 236px;
  max-width: 320px;
  padding: 2px;
}
.ofc-menu-heading {
  padding: 4px 8px 3px;
  font-size: 0.72em;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.55;
}
.ofc-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  padding: 7px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.ofc-menu-item:hover {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.ofc-menu-item:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 40%, transparent);
  outline-offset: -2px;
}
.ofc-menu-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  opacity: 0.62;
}
.ofc-menu-text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.ofc-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
}
.ofc-menu-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.9em;
  font-weight: 550;
}
.ofc-menu-desc {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.78em;
  opacity: 0.62;
}
.ofc-menu-note {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 7px 8px;
  font-size: 0.84em;
  opacity: 0.68;
}
.ofc-menu-error {
  color: color-mix(in srgb, #e5484d 80%, currentColor);
  opacity: 1;
}
.ofc-menu-sep {
  height: 1px;
  margin: 3px 2px;
  background: color-mix(in srgb, currentColor 12%, transparent);
}
.ofc-link-button {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}
.ofc-link-button:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 40%, transparent);
  outline-offset: 2px;
  border-radius: 3px;
}
/* Manage favorites dialog. */
.ofc-manager {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 300px;
}
.ofc-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
}
.ofc-search {
  flex: 1 1 auto;
  min-width: 0;
}
.ofc-filter {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.88em;
  white-space: nowrap;
  cursor: pointer;
}
.ofc-filter .ofc-check {
  margin: 0;
}
.ofc-list {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-x: hidden;
  overflow-y: auto;
  max-height: min(48vh, 330px);
  margin: 0 -6px;
  padding: 0 6px;
}
.ofc-option {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 7px 8px;
  border-radius: 6px;
  cursor: pointer;
}
.ofc-option:hover {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.ofc-check {
  appearance: none;
  -webkit-appearance: none;
  box-sizing: border-box;
  flex: none;
  display: grid;
  place-content: center;
  width: 16px;
  height: 16px;
  margin: 2px 0 0;
  border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
  border-radius: 4px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.ofc-check:checked {
  border-color: currentColor;
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.ofc-check:checked::after {
  content: "";
  width: 8px;
  height: 4px;
  border-left: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: translateY(-1px) rotate(-45deg);
}
.ofc-check:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 45%, transparent);
  outline-offset: 2px;
}
.ofc-option-body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ofc-option-name {
  font-size: 0.92em;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.ofc-option-desc {
  font-size: 0.82em;
  line-height: 1.35;
  opacity: 0.65;
  overflow-wrap: anywhere;
}
.ofc-note {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 4px;
  font-size: 0.88em;
  opacity: 0.7;
}
.ofc-note-detail {
  font-size: 0.9em;
  opacity: 0.7;
  overflow-wrap: anywhere;
}
.ofc-section-title {
  margin-top: 8px;
  padding: 4px 8px 0;
  font-size: 0.74em;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.6;
}
.ofc-section-desc {
  padding: 2px 8px 4px;
  font-size: 0.8em;
  opacity: 0.58;
}
.ofc-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
}
.ofc-count {
  font-size: 0.85em;
  opacity: 0.65;
}
`,Le=A.Plugin.define({i18n:{"pt-BR":E,"pt-br":E,pt:E,en:j},stores:{favorites:A.Store.global(ze,Me)},setup(e){const r=ce(),n=e.stores.favorites;e.add(A.Style,Te),e.add(A.Command,()=>({id:"manage-favorites",title:S(e,"favorites.command.title"),description:S(e,"favorites.command.description"),keywords:S(e,"favorites.command.keywords"),featured:!0,slash:{name:"favorites"},run:()=>Z(e)})),e.add(A.ComposerPill,{id:"favorites",order:0,show(o){return r.ensure(O(o.session)),{label:S(e,"favorites.pill.label"),title:S(e,"favorites.pill.title"),icon:"pin"}},menu(o){return t.createComponent(Se,{ctx:e,input:o,store:n,catalog:r})}})}});exports.default=Le;
