const testeDilecta = new URLSearchParams(location.search).get('teste') === '1';
const ignorarMetricas = testeDilecta || navigator.webdriver === true ||
  /facebookexternalhit|facebot|meta-external|meta-webindexer|crawler|bot\b|spider|lighthouse|headlesschrome|preview|slurp|^WhatsApp/i.test(navigator.userAgent);
if (testeDilecta) {
  const aviso = document.createElement('div');
  aviso.textContent = 'Modo de teste · Sem métricas ou envios';
  aviso.setAttribute('role','status');
  aviso.style.cssText='position:fixed;top:0;left:50%;transform:translateX(-50%);background:#164a40;color:white;padding:6px 10px;z-index:2147483647;font:13px sans-serif;pointer-events:none;text-align:center;width:max-content;max-width:95%';
  document.body.append(aviso);
  document.addEventListener('click', e => {
    if(e.target.closest('a[href^="https://wa.me"],a[href^="https://app.simplesdental.com"]')){
      e.preventDefault();
      aviso.textContent='Teste · Clique simulado, sem redirecionamento';
    }
  },true);
}
function acaoValida(e){
  return !ignorarMetricas && e.isTrusted && !document.hidden && !document.prerendering && e.button===0;
}
// Atribuição agregada por anúncio, sem cookies nem identificadores de visitantes.
const origemAnuncio = (() => {
  const q = new URLSearchParams(location.search);
  const ids = ['utm_campaign','utm_term','utm_content'];
  if(q.get('utm_medium') !== 'paid_social' || !ids.every(k => /^[0-9]{10,22}$/.test(q.get(k)))) return {};
  const src = (q.get('utm_source') || '').toLowerCase();
  return {utm_medium:'paid_social',utm_source:/^(fb|ig|an|msg|threads|th|facebook|instagram|messenger)$/.test(src)?src:'meta',
    ...Object.fromEntries(ids.map(k=>[k,q.get(k)]))};
})();
function dadosCadastro(form){
  const fields = new FormData(form);
  fields.set('medicao_v',ignorarMetricas?'ignorar':'3');
  for(const [k,v] of Object.entries(origemAnuncio)) fields.set(k,v);
  return fields;
}

// Totais por página e anúncio.
(function daily(pagina,url){
  if(ignorarMetricas)return;
  const seen = new Set();
  function sum(evento,once=false){
    const key=evento==='whatsapp_flutuante'?'whatsapp':evento;
    if(once && seen.has(key))return;
    const repetido=seen.has(key)?'1':'0';
    seen.add(key);
    const body=new URLSearchParams({tipo:'total_v3',pagina,evento,repetido,...origemAnuncio});
    fetch(url,{method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body}).catch(()=>{});
  }
  document.addEventListener('click',e=>{
    if(!acaoValida(e))return;
    read();
    const a=e.target.closest('a[href]');
    if(a?.hostname==='wa.me')sum(a.matches('.whatsapp,.whatsapp-float')?'whatsapp_flutuante':'whatsapp');
    if(a?.hostname==='app.simplesdental.com')sum('agendamento');
  },true);
  const video=document.querySelector('video');
  if(video){
    video.addEventListener('playing',()=>sum('video',true));
    if(!video.paused && video.readyState>=3)sum('video',true);
  }
  let last='';
  const list=['.hero','.manifesto','.benefits','.results','.reviews','.journey','#avaliacao','.payment','#casos','#duvidas','.final-cta,.end'].map(x=>document.querySelector(x));
  function read(){
    if(document.hidden || document.prerendering)return;
    sum('acesso',true);
    list.forEach((el,i)=>{
      const r=el?.getBoundingClientRect();
      if(r && r.top<=innerHeight/2 && r.bottom>innerHeight/2){
        last=['inicio','tratamento','beneficios','resultados','avaliacoes','etapas','questionario','pagamento','casos','duvidas','final'][i];
        sum('viu_'+last,true);
      }
    });
  }
  read();
  setInterval(read,1500);
  document.addEventListener('visibilitychange',read);
  window.addEventListener('pagehide',()=>{if(last)sum('ultima_'+last,true)});
})('implante','https://script.google.com/macros/s/AKfycbzdRCC89VHHfkNgQXwEEP_5b_XhxBhBvf2qDg2BdTEN8NdW9JKBD7JjSSSfavlytjv5IA/exec');
const $ = selector => document.querySelector(selector);
const film = $('#film');
const video = $('video');
$('#watch').onclick = () => {
  film.showModal();
  if (!video.src) video.src = 'implantes.mp4';
  video.play().catch(() => video.controls = true);
};
film.onclose = () => video.pause();

const consentKey = 'dilecta-medicao-v2';
let consent;
try { consent = localStorage.getItem(consentKey); } catch {}
function setConsent(value) {
  consent = value;
  if(ignorarMetricas){ $('#consent').hidden=true; return; }
  window['ga-disable-G-TT9HKR2DH5'] = value !== 'yes';
  if(value === 'yes' && document.querySelector('#consent [data-ga]')) startDilectaMetrics('implante');
  $('#consent').hidden = true;
  try { if(!testeDilecta) localStorage.setItem(consentKey, value); } catch {}
  if (value !== 'yes') {
    window.fbq?.('consent', 'revoke');
    return;
  }
  if (window.fbq) {
    window.fbq('consent','grant');
    return;
  }
  const pixel = window.fbq = function() {
    if (pixel.callMethod) pixel.callMethod.apply(pixel, arguments);
    else pixel.queue.push(arguments);
  };
  window._fbq = pixel;
  pixel.queue = [];
  pixel.push = pixel;
  pixel.loaded = true;
  pixel.version = '2.0';
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.append(script);
  pixel('set','autoConfig',false,'1823742978883295');
  pixel('init','1823742978883295');
  pixel('track','PageView');
}
if (consent) setConsent(consent);
else $('#consent').hidden = false;
document.querySelectorAll('[data-choice]').forEach(button => {
  button.onclick = () => setConsent(button.dataset.choice);
});
const settings = $('#settings');
$('#privacy').onclick = () => {
  settings.returnValue = '';
  settings.showModal();
};
settings.onclose = () => {
  if (settings.returnValue) setConsent(settings.returnValue);
};

const questions = [
  ['O que você gostaria de resolver?', ['Repor um dente', 'Repor vários dentes', 'Trocar a dentadura por dentes fixos', 'Entender minhas opções']],
  ['Quando gostaria de começar?', ['Assim que possível', 'Nos próximos três meses', 'Ainda estou pesquisando']],
  ['Como prefere planejar o investimento?', ['Buscar opções de parcelamento', 'Avaliar um investimento intermediário', 'Conhecer opções premium']]
];
const answers = [];
let step = 0;
const form = $('#contact');
const back = $('#back');
const statusText = $('#status');
function render() {
  const question = questions[step];
  $('#count').textContent = question ? 'Pergunta ' + (step + 1) + ' de 3' : 'Contato';
  $('progress').value = Math.min(step + 1, 3);
  $('#question').textContent = question ? question[0] : 'Como podemos falar com você?';
  form.hidden = Boolean(question);
  back.hidden = step === 0;
  $('#choices').replaceChildren();
  question?.[1].forEach((option, index) => {
    const button = document.createElement('button');
    button.textContent = option;
    button.onclick = () => {
      answers[step] = index;
      step++;
      render();
      $('#question').focus();
    };
    $('#choices').append(button);
  });
}
back.onclick = () => {
  step--;
  render();
  $('#question').focus();
};
render();
const phone = form.elements.telefone;
phone.oninput = () => phone.setCustomValidity('');
const webhook = 'https://script.google.com/macros/s/AKfycbzdRCC89VHHfkNgQXwEEP_5b_XhxBhBvf2qDg2BdTEN8NdW9JKBD7JjSSSfavlytjv5IA/exec';
form.onsubmit = async event => {
  event.preventDefault();
  if(testeDilecta){ statusText.textContent='Teste concluído. Nenhum cadastro enviado.'; return; }
  const submit = form.querySelector('button');
  if (step !== 3 || submit.disabled || form.elements.website.value) return;
  const number = phone.value.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/,'');
  if (!/^[1-9]\d\d{8,9}$/.test(number)) {
    phone.setCustomValidity('Confira o telefone com DDD.');
    phone.reportValidity();
    return;
  }
  const data = dadosCadastro(form);
  data.set('telefone', number);
  data.set('procedimento', answers[0] === 2 ? 'Prótese protocolo sobre implantes' : 'Implantes dentários');
  data.set('investimento', ['parcelamento','intermediario','premium'][answers[2]]);
  data.set('origem', ['Landing page de implantes', questions[0][1][answers[0]], questions[1][1][answers[1]]].join(' · '));
  if (consent === 'yes') data.set('medicao','on');
  submit.disabled = back.disabled = true;
  statusText.textContent = 'Enviando…';
  try {
    if (consent === 'yes') window.gtag?.('event','implante_tentativa_envio');
    await fetch(webhook, {method:'POST', mode:'no-cors', body:data, credentials:'omit', referrerPolicy:'no-referrer'});
    form.reset();
    $('#steps').hidden = true;
    $('#done').hidden = false;
    $('#done').focus();
  } catch {
    statusText.textContent = 'Falha de conexão. Tente novamente ou fale conosco pelo WhatsApp.';
    submit.disabled = back.disabled = false;
  }
};
const views = document.querySelectorAll('[data-view]');
views.forEach(button => {
  button.onclick = () => {
    $('.gallery').dataset.view = button.dataset.view;
    views.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    document.querySelectorAll('.gallery img').forEach((photo, index) => {
      const label = {both:'Antes e depois', before:'Antes', after:'Depois'};
      photo.alt = label[button.dataset.view] + ' do tratamento, caso ' + (index + 1);
    });
  };
});

// Medição agregada após consentimento. Nunca ler os valores dos campos.
function startDilectaMetrics(page) {
  if(ignorarMetricas)return;
  const id = 'G-TT9HKR2DH5';
  window['ga-disable-' + id] = false;
  if (window.dilectaStarted) return;
  window.dilectaStarted = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  const clean = location.origin + location.pathname;
  window.gtag('js', new Date());
  window.gtag('config', id, {page_location:clean, page_referrer:document.referrer.split(/[?#]/)[0], allow_google_signals:false, allow_ad_personalization_signals:false});
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(tag);
  const seen = new Set();
  function record(name, once=false) {
    if (window['ga-disable-' + id] || (once && seen.has(name))) return;
    seen.add(name);
    window.gtag('event', page + '_' + name, {send_to:id,page_location:clean});
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (window['ga-disable-' + id]) return;
    const button = a?.hostname === 'wa.me'
      ? (a.matches('.whatsapp,.whatsapp-float') ? 'whatsapp_flutuante' : 'whatsapp')
      : a?.hostname === 'app.simplesdental.com' ? 'agendamento' : '';
    if (button && acaoValida(e)) record(button,true);
    if (e.target.closest('#choices button')) {
      record('inicio_formulario',true);
      record('etapa_' + (step + 1),true);
    }
  },true);
  const lead = document.querySelector('#contact,#lead-form');
  lead?.addEventListener('input', () => record('inicio_formulario',true));
  document.querySelectorAll('details').forEach((d,i)=>d.addEventListener('toggle',()=>{
    if(d.open) record('duvida_' + (i+1));
  }));
  const v = document.querySelector('video');
  if(v && !v.autoplay) {
    v.addEventListener('playing',()=>record('video_inicio',true));
    v.addEventListener('timeupdate',()=>{
      for (const n of [25,50,75]) if(v.duration && v.currentTime/v.duration >= n/100) record('video_'+n,true);
    });
    v.addEventListener('ended',()=>record('video_100',true));
  }
  const blocks = ['.hero','.manifesto','.benefits','.results','.reviews','.journey','#avaliacao','.payment','#casos','#duvidas','.final-cta,.end'];
  let last = '';
  function measure() {
    if(document.hidden || window['ga-disable-' + id]) return;
    const mid = innerHeight/2;
    blocks.forEach((selector,i)=>{
      const b = document.querySelector(selector)?.getBoundingClientRect();
      if(b && b.top < mid && b.bottom >= mid) {
        last = ['inicio','tratamento','beneficios','resultados','avaliacoes','etapas','questionario','pagamento','casos','duvidas','final'][i];
        record('viu_'+last,true);
      }
    });
  }
  const timer = setInterval(measure,1200);
  measure();
  window.addEventListener('pagehide',e=>{
    if(last) record('ultima_'+last);
    if(!e.persisted) clearInterval(timer);
  });
}
