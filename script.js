/* Personalization: edit this one object. No network, build step, or external assets. */
const BIRTHDAY_CONFIG = {
  name: '尧致远',
  englishName: 'Yao Zhiyuan',
  introDuration: 3000,
  snowEnabled: true,
  // Each apple controls one message and its location (percentages of the tree stage).
  // Add/remove entries to change the number of apples. Keep targets spaced apart.
  apples: [
    { x:50, y:25, text:'愿你平安喜乐，\n万事胜意。' },
    { x:40, y:34, text:'愿这个冬天的温柔，\n刚好落在你身上。' },
    { x:61, y:35, text:'生日快乐，\n也祝你圣诞快乐。' },
    { x:28, y:45, text:'愿你所期待的，\n都在路上。' },
    { x:51, y:44, text:'愿你的每一天，\n都比昨天更闪亮一点。' },
    { x:73, y:45, text:'愿你被这个世界\n温柔以待。' },
    { x:35, y:54, text:'平安果送平安，\n祝你岁岁常欢愉。' },
    { x:62, y:55, text:'愿你心中有梦，\n脚下有路，未来有光。' },
    { x:23, y:65, text:'祝{name}新一岁，\n顺顺利利，开开心心。' },
    { x:46, y:65, text:'愿所有好运，\n都在这个冬天悄悄奔向你。' },
    { x:76, y:66, text:'愿你一直保持热爱，\n也一直被爱包围。' },
    { x:31, y:75, text:'这个特别的日子，\n愿快乐、平安和惊喜\n都属于你。' },
    { x:60, y:76, text:'愿忙碌之后有惬意，\n平凡之中有惊喜。' },
    { x:16, y:85, text:'愿每一个认真生活的日子，\n都有小小的回响。' },
    { x:44, y:84, text:'愿你有向前的勇气，\n也有好好休息的底气。' },
    { x:82, y:85, text:'愿新岁胜旧岁，\n愿所行皆有光。' }
  ],
  // Width and text of each code row create the three-tier tree silhouette.
  treeRows: [
    [12,'{ }'],[17,'joy()'],[22,'if (snow) {'],[27,'  warmUp();'],[32,'  wish("peace");'],[37,'  wish("bright days");'],[42,'  return aLittleMagic;'],[47,'} // a winter beginning'],
    [34,'const peace = true;'],[40,'const joy = "always";'],[46,'function makeAWish() {'],[52,'  let tomorrow = new Day();'],[58,'  tomorrow.add("good luck");'],[64,'  tomorrow.add("small joys");'],[70,'  return { peace, joy, tomorrow };'],
    [50,'} // a new chapter, just for you'],[56,'const friendship = { warm: true };'],[62,'const birthday = "a lovely beginning";'],[68,'if (world.isCold) keepYourHeartWarm();'],[74,'for (const day of yourBeautifulFuture) {'],[80,'  day.fillWith("laughter", "courage");'],[86,'  console.log("Merry Christmas & Happy Birthday");'],[92,'} // may every little wish find its way to you']
  ]
};

(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const config = BIRTHDAY_CONFIG;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { visited:new Set(), lit:false, music:false, snow:config.snowEnabled && !reducedMotion, intro:true, modal:false };
  let introTimer=0, introGeneration=0, toastTimer=0, previousFocus=null, lastApple=0;
  const personalize = text => text.replaceAll('{name}', config.name);
  document.title = `${config.name}，生日快乐 · 一份冬日惊喜`;
  document.querySelectorAll('[data-name]').forEach(node => { node.textContent=config.name; });
  document.querySelectorAll('[data-total]').forEach(node => { node.textContent=config.apples.length; });
  $('#englishWish').textContent=`Merry Christmas & Happy Birthday, ${config.englishName}.`;
  document.querySelector('meta[name="description"]').content=`送给${config.name}的一份圣诞生日惊喜。点亮代码圣诞树，摘下一颗平安果。`;

  // Original SVG apple, with a unique gradient for every instance.
  function appleSVG(id) {
    return `<svg viewBox="0 0 52 64" aria-hidden="true"><defs><radialGradient id="apple-${id}" cx="32%" cy="24%" r="83%"><stop offset="0" stop-color="#ea8473"/><stop offset=".37" stop-color="#cc514d"/><stop offset=".8" stop-color="#a7323b"/><stop offset="1" stop-color="#6d2432"/></radialGradient></defs><path d="M26 2v12" stroke="#a18e61" stroke-width=".8" opacity=".75"/><path d="M25 23c0-6 1-8 5-12" fill="none" stroke="#aa8c57" stroke-width="2.2" stroke-linecap="round"/><path d="M26 18c-1-8-9-9-12-7 1 7 6 10 12 7" fill="#5c8d67"/><path d="M26 23C9 10 1 25 7 40c3 11 10 18 19 13 10 6 17-4 20-16 4-15-6-25-20-14z" fill="url(#apple-${id})" stroke="#ebc396" stroke-opacity=".3" stroke-width=".7"/><path d="M12 29c-2 5 0 11 2 13" fill="none" stroke="#ffd3b3" stroke-width="2.5" stroke-linecap="round" opacity=".45"/><path class="apple-ribbon" d="M18 22q8 6 16-1" fill="none" stroke="#c49e67" stroke-width="1" opacity=".85"/><path d="M25 24v5m1-5l-6 5m6-5l6 4" stroke="#e2bc7d" fill="none" stroke-width=".8"/><circle class="apple-read-dot" cx="39" cy="48" r="3" fill="#f0d495"/></svg>`;
  }

  function highlightCode(row,text) {
    const pattern=/("[^"]*"|\b(?:const|function|return|if|for|let|true)\b)/g;
    let cursor=0;
    for (const match of text.matchAll(pattern)) {
      row.append(document.createTextNode(text.slice(cursor,match.index)));
      const span=document.createElement('span');span.className=match[0].startsWith('"')?'syntax-string':'syntax-key';span.textContent=match[0];row.append(span);cursor=match.index+match[0].length;
    }
    row.append(document.createTextNode(text.slice(cursor)));
  }
  config.treeRows.forEach(([width,text],index)=>{
    const row=document.createElement('div');row.className='code-row';row.style.setProperty('--width',`${width}%`);row.style.setProperty('--row',index);highlightCode(row,text);$('#codeTree').append(row);
  });
  config.apples.forEach((apple,index)=>{
    const button=document.createElement('button');button.type='button';button.className='apple-button';button.dataset.apple=index;
    button.style.setProperty('--x',Math.max(4,Math.min(96,apple.x)));button.style.setProperty('--y',Math.max(16,Math.min(87,apple.y)));
    button.setAttribute('aria-label',`平安果 ${index+1}：打开一份祝福`);button.setAttribute('aria-haspopup','dialog');button.innerHTML=appleSVG(index)+`<span class="apple-tooltip" aria-hidden="true">拆开这份祝福</span>`;
    button.addEventListener('click',()=>openApple(index));$('#apples').append(button);
  });

  function toast(message) { clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('is-visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('is-visible'),3800); }
  function nextApple() { return config.apples.findIndex((_,index)=>!state.visited.has(index)); }
  function openApple(index) {
    if (state.intro || !config.apples[index]) return;
    lastApple=index;previousFocus=document.activeElement;
    const isNew=!state.visited.has(index);state.visited.add(index);
    const apple=$(`[data-apple="${index}"]`);apple.classList.add('is-read');apple.setAttribute('aria-label',`平安果 ${index+1}：重新阅读祝福`);
    $('#wishCount').textContent=state.visited.size;
    $('#firstWish span').textContent=state.visited.size===config.apples.length?'重温一份祝福':'再收一份祝福';
    $('#wishText').textContent=personalize(config.apples[index].text);
    $('#cardApple').innerHTML=appleSVG('card');
    $('#wishModal').hidden=false;$('#experience').inert=true;document.body.classList.add('modal-open');state.modal=true;
    $('#closeWish').focus({preventScroll:true});
    if(state.music)chime(index);
    if(isNew&&state.visited.size===config.apples.length) { setLit(true,false);celebrate(); }
  }
  function closeApple() {
    if(!state.modal)return;
    $('#wishModal').hidden=true;$('#experience').inert=false;document.body.classList.remove('modal-open');state.modal=false;
    if(previousFocus&&document.contains(previousFocus))previousFocus.focus({preventScroll:true});
    if(state.visited.size===config.apples.length)toast('所有祝福都已收好。愿新的快乐，继续向你靠近。');
  }
  $('#closeWish').addEventListener('click',closeApple);$('#receiveWish').addEventListener('click',closeApple);
  $('#wishModal').addEventListener('click',event=>{if(event.target===$('#wishModal'))closeApple();});
  document.addEventListener('keydown',event=>{
    if(!state.modal)return;
    if(event.key==='Escape'){event.preventDefault();closeApple();}
    if(event.key==='Tab') {
      const first=$('#closeWish'),last=$('#receiveWish');
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  });
  $('#firstWish').addEventListener('click',()=>{const next=nextApple();openApple(next<0?lastApple:next);});

  function setLit(on,notify=true) {
    state.lit=on;$('#treeStage').classList.toggle('is-lit',on);
    for(const selector of ['#lightTree','#starLight'])$(selector).setAttribute('aria-pressed',String(on));
    $('#lightTree').textContent=on?'让树灯歇一会儿':'点亮圣诞树';
    if(on&&notify){toast('树灯已亮。愿这一点光，陪你走向更好的新一岁。');celebrate();if(state.music)chime(4);}
  }
  $('#lightTree').addEventListener('click',()=>{setLit(!state.lit);$('#treeStage').scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'center'});});
  $('#starLight').addEventListener('click',()=>setLit(!state.lit));

  // Real elapsed time keeps the intro correct even on slower mobile devices.
  function finishIntro() {
    clearTimeout(introTimer);introGeneration++;state.intro=false;$('#intro').classList.add('is-finished');$('#experience').inert=false;
    document.body.classList.add('is-ready');$('#birthdayTitle').focus({preventScroll:true});
  }
  function playIntro(reset=false) {
    closeApple();clearTimeout(introTimer);
    if(reset){state.visited.clear();$('#wishCount').textContent='0';$('#firstWish span').textContent='收下第一份祝福';document.querySelectorAll('.apple-button').forEach((b,i)=>{b.classList.remove('is-read');b.setAttribute('aria-label',`平安果 ${i+1}：打开一份祝福`);});setLit(false,false);window.scrollTo({top:0,behavior:'auto'});}
    document.body.classList.remove('is-ready');$('#intro').classList.remove('is-finished');$('#experience').inert=true;state.intro=true;$('#skipIntro').focus({preventScroll:true});
    const text=`const to = "${config.name}";\nload("snow", "starlight");\nplant("a tree of wishes");\nsurprise.ready = true;`;
    const duration=reducedMotion?550:Math.max(600,config.introDuration),begin=performance.now(),generation=++introGeneration;
    function type(now){if(!state.intro||generation!==introGeneration)return;const progress=Math.min((now-begin)/(duration*.84),1);$('#introCode').textContent=text.slice(0,Math.floor(text.length*progress));$('#loadingBar').style.width=`${progress*100}%`;if(progress<1)requestAnimationFrame(type);}
    $('#introCode').textContent='';$('#loadingBar').style.width='0%';requestAnimationFrame(type);introTimer=setTimeout(finishIntro,duration);
  }
  $('#skipIntro').addEventListener('click',finishIntro);$('#replayIntro').addEventListener('click',()=>playIntro(true));

  // Original little music-box score; generated live, no borrowed recording.
  let audioContext=null,musicBus=null,musicTimer=0,nextNote=0,musicStep=0;
  const melody=[72,79,76,84,74,81,77,86,71,79,76,83,69,76,72,81];
  function audio(){if(!audioContext){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;audioContext=new Audio();musicBus=audioContext.createGain();musicBus.gain.value=.45;musicBus.connect(audioContext.destination);}return true;}
  function note(midi,when,length=2,volume=.10){
    const freq=440*Math.pow(2,(midi-69)/12);
    for(const [ratio,weight] of [[1,1],[2.005,.2],[3.01,.065]]){const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();oscillator.type='sine';oscillator.frequency.value=freq*ratio;gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(volume*weight,when+.012);gain.gain.exponentialRampToValueAtTime(.0001,when+length);oscillator.connect(gain);gain.connect(musicBus);oscillator.start(when);oscillator.stop(when+length+.04);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};}
  }
  function scheduleMusic(){if(!state.music||document.hidden||!audioContext)return;while(nextNote<audioContext.currentTime+.8){const step=musicStep%melody.length;note(melody[step],nextNote,2.2,.085);if(step%4===0)note([48,53,55,57][Math.floor(step/4)],nextNote,3,.047);nextNote+=.62;musicStep++;}}
  async function toggleMusic(){
    if(!state.music){if(!audio()){toast('当前浏览器暂不支持音色播放，祝福仍然可以正常打开。');return;}try{await audioContext.resume();}catch{toast('请再轻触一次音乐按钮。');return;}state.music=true;nextNote=audioContext.currentTime+.04;musicBus.gain.setTargetAtTime(.45,audioContext.currentTime,.2);scheduleMusic();musicTimer=setInterval(scheduleMusic,250);}
    else{state.music=false;clearInterval(musicTimer);musicBus.gain.setTargetAtTime(0,audioContext.currentTime,.12);}
    $('#musicToggle').setAttribute('aria-pressed',String(state.music));$('#musicLabel').textContent=state.music?'音乐 · 开':'音乐 · 关';
  }
  function chime(index){if(!audioContext||document.hidden)return;const notes=[79,81,84,86,88];note(notes[index%notes.length],audioContext.currentTime,1.5,.11);}
  $('#musicToggle').addEventListener('click',toggleMusic);
  document.addEventListener('visibilitychange',()=>{if(!audioContext||!state.music)return;if(document.hidden)musicBus.gain.setTargetAtTime(0,audioContext.currentTime,.1);else{nextNote=audioContext.currentTime+.04;musicBus.gain.setTargetAtTime(.45,audioContext.currentTime,.2);scheduleMusic();}});

  // Lightweight 2D snow and celebration particles; no WebGL or heavy dependencies.
  const canvas=$('#snow'),context=canvas.getContext('2d');
  let width=0,height=0,pixelRatio=1,flakes=[],confetti=[],lastFrame=0,frameId=0;
  function resizeSnow(){width=innerWidth;height=innerHeight;pixelRatio=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*pixelRatio);canvas.height=Math.round(height*pixelRatio);context.setTransform(pixelRatio,0,0,pixelRatio,0,0);flakes=Array.from({length:width<720?38:72},()=>({x:Math.random()*width,y:Math.random()*height,r:.6+Math.random()*1.4,s:8+Math.random()*16,p:Math.random()*Math.PI*2}));if(!state.snow)context.clearRect(0,0,width,height);}
  function celebrate(){if(reducedMotion)return;for(let i=0;i<44;i++)confetti.push({x:width*.5,y:height*.37,vx:(Math.random()-.5)*140,vy:-45-Math.random()*100,age:0,life:1.6+Math.random(),r:1+Math.random()*2,gold:i%3!==0});startSnowLoop();}
  function drawSnow(now){frameId=0;if(document.hidden){lastFrame=0;return;}const dt=lastFrame?Math.min((now-lastFrame)/1000,.05):0;lastFrame=now;context.clearRect(0,0,width,height);
    if(state.snow)for(const flake of flakes){flake.y+=flake.s*dt;flake.x+=Math.sin(now*.0003+flake.p)*4*dt;if(flake.y>height+4){flake.y=-4;flake.x=Math.random()*width;}context.globalAlpha=.18+flake.r*.16;context.fillStyle='#e5efe4';context.beginPath();context.arc(flake.x,flake.y,flake.r,0,Math.PI*2);context.fill();}
    confetti=confetti.filter(particle=>particle.age<particle.life);for(const particle of confetti){particle.age+=dt;particle.vy+=52*dt;particle.x+=particle.vx*dt;particle.y+=particle.vy*dt;context.globalAlpha=Math.max(0,1-particle.age/particle.life);context.fillStyle=particle.gold?'#e9c382':'#a4d6ae';context.save();context.translate(particle.x,particle.y);context.rotate(particle.age*1.8);context.fillRect(-particle.r,-particle.r,particle.r*2,particle.r*2);context.restore();}context.globalAlpha=1;if(state.snow||confetti.length)frameId=requestAnimationFrame(drawSnow);else lastFrame=0;
  }
  function startSnowLoop(){if(!frameId&&!document.hidden)frameId=requestAnimationFrame(drawSnow);}
  $('#snowToggle').setAttribute('aria-pressed',String(state.snow));$('#snowLabel').textContent=state.snow?'飘雪':'飘雪 · 关';
  $('#snowToggle').addEventListener('click',()=>{state.snow=!state.snow;$('#snowToggle').setAttribute('aria-pressed',String(state.snow));$('#snowLabel').textContent=state.snow?'飘雪':'飘雪 · 关';if(state.snow)startSnowLoop();else if(!confetti.length){cancelAnimationFrame(frameId);frameId=0;context.clearRect(0,0,width,height);}});
  window.addEventListener('resize',resizeSnow,{passive:true});
  document.addEventListener('visibilitychange',()=>{lastFrame=0;if(document.hidden){cancelAnimationFrame(frameId);frameId=0;}else startSnowLoop();});
  resizeSnow();startSnowLoop();playIntro();
})();
