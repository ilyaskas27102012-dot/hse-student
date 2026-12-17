const answers = [
  {words:['привет','здравствуй','добрый'], replies:['Привет! Как дела?','Привет! Не рад тебя видеть','О чём поговорим?']},
  {words:['математ','матан','алгебр'], replies:['Математика — любовь навсегда!','Главное — не забывать доказывать утверждения.','Хорошая задача лучше чашки кофе. Почти!']},
  {words:['программ','код','javascript','python'], replies:['Программирование — это интересно(','Если код работает с не первого раза, я начинаю волноваться.','Люблю, когда всё компилируется!']},
  {words:['еда','есть','поесть','обед','голод'], replies:['Сначала поесть, потом подумать!','Обед — самая важная пара в расписании.','Главное что мы поели']},
  {words:['сон','спать','поспать','устал'], replies:['Хороший сон важнее дедлайна. Иногда.','Сон — моя любимая дисциплина.','Отдыхать тоже нужно!']},
  {words:['вшэ','университет','учёб','учеб','экзамен'], replies:['В ВШЭ скучать не приходится!','Дедлайны делают студенческую жизнь насыщенной.','Учиться бывает сложно, но интересно.']}
];
const fallback = ['Интересная мысль!','Расскажи подробнее','Звучит здорово!','Хм, надо подумать...'];
const random = arr => arr[Math.floor(Math.random() * arr.length)];
function replyFor(text) {
  const normalized = text.toLowerCase().replaceAll('ё','е');
  const group = answers.find(item => item.words.some(word => normalized.includes(word.replaceAll('ё','е'))));
  return random(group ? group.replies : fallback);
}
function addMessage(container, content, author, audio=false) {
  const bubble = document.createElement('div');
  bubble.className = 'bubble ' + author;
  if (audio) {
    const player = document.createElement('audio');
    player.controls = true;
    player.src = URL.createObjectURL(content);
    player.addEventListener('loadedmetadata', () => URL.revokeObjectURL(player.src), {once:true});
    bubble.append(player);
  } else bubble.textContent = content;
  container.append(bubble);
  container.scrollTop = container.scrollHeight;
}
function setupMap() {
  const target = document.getElementById('map');
  if (!target) return;
  if (!window.ol) { target.textContent = 'Не удалось загрузить карту. Проверьте интернет.'; return; }
  const point = ol.proj.fromLonLat([37.6483,55.7537]);
  new ol.Map({target:'map', layers:[
    new ol.layer.Tile({source:new ol.source.OSM()}),
    new ol.layer.Vector({source:new ol.source.Vector({features:[new ol.Feature({geometry:new ol.geom.Point(point)})]}),style:new ol.style.Style({image:new ol.style.Circle({radius:9,fill:new ol.style.Fill({color:'#2563eb'}),stroke:new ol.style.Stroke({color:'#fff',width:3})})})})
  ], view:new ol.View({center:point,zoom:15})});
}
function setupChat() {
  const form=document.getElementById('chat-form');
  if (!form) return;
  const input=document.getElementById('chat-input');
  const messages=document.getElementById('chat-messages');
  const button=document.getElementById('record-btn');
  const status=document.getElementById('record-status');
  let recorder=null, chunks=[], stream=null;
  function answer(text) { setTimeout(()=>addMessage(messages,replyFor(text),'bot'),450+Math.random()*700); }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const text=input.value.trim();
    if (!text) return;
    addMessage(messages,text,'me');
    input.value='';
    answer(text);
  });
  button.addEventListener('click',async()=>{
    if (recorder && recorder.state==='recording') { recorder.stop(); return; }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {status.textContent='Запись не поддерживается в этом браузере.';return;}
    try {
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      chunks=[];
      recorder=new MediaRecorder(stream);
      recorder.addEventListener('dataavailable',e=>{if(e.data.size)chunks.push(e.data);});
      recorder.addEventListener('stop',()=>{
        stream.getTracks().forEach(track=>track.stop());
        if(chunks.length) {addMessage(messages,new Blob(chunks,{type:recorder.mimeType||'audio/webm'}),'me',true);answer('голосовое сообщение');}
        button.textContent='🎙️ Запись';
        status.textContent='Голосовое сообщение добавлено в чат (никуда не отправлено).';
      });
      recorder.start();
      button.textContent='⏹ Остановить';
      status.textContent='Идёт запись... Нажмите ещё раз для остановки.';
    } catch(e) {status.textContent='Нет доступа к микрофону. Разрешите его в браузере.';}
  });
}
function setupFeedback() {
  const form=document.getElementById('feedback');
  if(!form)return;
  const range=document.getElementById('mood'), output=document.getElementById('urgency'), result=document.getElementById('result');
  range.addEventListener('input',()=>output.value=range.value);
  form.addEventListener('submit',e=>{e.preventDefault();result.textContent='Форма заполнена корректно! Это демонстрация: сообщение не отправлено.';});
  form.addEventListener('reset',()=>{output.value='3';result.textContent='';});
}
window.onload=function(){setupMap();setupChat();setupFeedback();};
