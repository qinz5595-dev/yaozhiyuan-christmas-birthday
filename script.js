/* Personalization: edit this one object. No network, build step, or external assets. */
const BIRTHDAY_CONFIG = {
  name: '尧致远',
  englishName: 'Yao Zhiyuan',
  introDuration: 3000,
  bootDuration: 3600,
  countdownStep: 1100,
  minimumApples: 1,
  musicSource: 'assets/jimo-yanhuo.mp3',
  musicTitle: '寂寞烟火',
  letter: [
    '致{name}：',
    '生日快乐，也祝你圣诞快乐。',
    '愿你新的一岁，有始料不及的好运，也有如期而至的欢喜。',
    '愿你心中有梦，脚下有路，未来有光。忙碌时有人惦记，独处时也能自在欢喜。',
    '不必着急成为谁眼中完美的大人。愿你始终有热爱，也有好好照顾自己的底气。',
    '愿这个冬天的温柔，刚好落在你身上。愿往后的每一个平凡日子，都藏着属于你的小美好。',
    '年年有今日，岁岁有今朝。生日快乐，万事胜意。'
  ],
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
 const config=BIRTHDAY_CONFIG,$=s=>document.querySelector(s),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const state={scene:'welcome',phase:'birthday',visited:new Set(),lit:false,music:false,snow:config.snowEnabled&&!reduced,modal:false};
 const player=$('#backgroundMusic');player.src=config.musicSource;player.volume=.55;
 let generation=0,sceneTimers=[],toastTimer=0,previousFocus=null,cake=null,volumeGeneration=0,musicRequest=0;
 const personalize=text=>text.replaceAll('{name}',config.name);
 document.querySelectorAll('[data-name]').forEach(node=>node.textContent=config.name);document.querySelectorAll('[data-total]').forEach(node=>node.textContent=config.apples.length);
 document.title=`${config.name}，生日快乐 · 冬日惊喜进行时`;$('#englishWish').textContent=`Merry Christmas & Happy Birthday, ${config.englishName}.`;
 function toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('is-visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('is-visible'),3600);}
 function later(delay,callback){const current=generation;sceneTimers.push(setTimeout(()=>{if(current===generation)callback();},delay));}
 function clearSceneTimers(){sceneTimers.forEach(clearTimeout);sceneTimers=[];generation++;}
 function musicUI(){const label=state.music?'音乐 · 开':'音乐 · 关';$('#musicLabel').textContent=label;$('#musicToggle').setAttribute('aria-pressed',String(state.music));}
 function phaseVolume(){return state.scene==='cake'&&state.phase!=='birthday'?.32:state.scene==='finale'?.48:.55;}
 function fadeVolume(target){const serial=++volumeGeneration,from=player.volume,begin=performance.now();function fade(now){if(serial!==volumeGeneration)return;const q=Math.min(1,(now-begin)/650);player.volume=from+(target-from)*q;if(q<1)requestAnimationFrame(fade);}requestAnimationFrame(fade);}
 function playMusic(){const request=++musicRequest;state.music=true;musicUI();const promise=player.play();if(promise)promise.catch(()=>{if(request!==musicRequest)return;state.music=false;musicUI();toast('轻触右上角音乐按钮，即可播放《寂寞烟火》。');});fadeVolume(phaseVolume());}
 $('#musicToggle').onclick=()=>{if(state.music){state.music=false;musicRequest++;volumeGeneration++;player.pause();musicUI();}else playMusic();};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){musicRequest++;player.pause();if(cake)cake.pause();}else{if(state.music)playMusic();if(cake&&['cake','finale'].includes(state.scene))cake.mount(state.scene==='cake'?$('#cakeHome'):$('#finalCakeHome'),{lit:state.scene==='cake'&&state.phase!=='blown',mini:state.scene==='finale'});}});
   function appleSVG(id) {
    return `<svg viewBox="0 0 52 64" aria-hidden="true"><defs><radialGradient id="apple-${id}" cx="32%" cy="24%" r="83%"><stop offset="0" stop-color="#ea8473"/><stop offset=".37" stop-color="#cc514d"/><stop offset=".8" stop-color="#a7323b"/><stop offset="1" stop-color="#6d2432"/></radialGradient></defs><path d="M26 2v12" stroke="#a18e61" stroke-width=".8" opacity=".75"/><path d="M25 23c0-6 1-8 5-12" fill="none" stroke="#aa8c57" stroke-width="2.2" stroke-linecap="round"/><path d="M26 18c-1-8-9-9-12-7 1 7 6 10 12 7" fill="#5c8d67"/><path d="M26 23C9 10 1 25 7 40c3 11 10 18 19 13 10 6 17-4 20-16 4-15-6-25-20-14z" fill="url(#apple-${id})" stroke="#ebc396" stroke-opacity=".3" stroke-width=".7"/><path d="M12 29c-2 5 0 11 2 13" fill="none" stroke="#ffd3b3" stroke-width="2.5" stroke-linecap="round" opacity=".45"/><path class="apple-ribbon" d="M18 22q8 6 16-1" fill="none" stroke="#c49e67" stroke-width="1" opacity=".85"/><path d="M25 24v5m1-5l-6 5m6-5l6 4" stroke="#e2bc7d" fill="none" stroke-width=".8"/><circle class="apple-read-dot" cx="39" cy="48" r="3" fill="#f0d495"/></svg>`;
  }
 config.treeRows.forEach(([width,text],i)=>{const row=document.createElement('div');row.className='code-row';row.style.setProperty('--width',width+'%');row.style.setProperty('--row',i);row.textContent=text;$('#codeTree').append(row);});
 config.apples.forEach((apple,i)=>{const button=document.createElement('button');button.type='button';button.className='apple-button';button.dataset.apple=i;button.style.setProperty('--x',Math.max(4,Math.min(96,apple.x)));button.style.setProperty('--y',Math.max(16,Math.min(87,apple.y)));button.setAttribute('aria-label',`平安果 ${i+1}：打开一份祝福`);button.setAttribute('aria-haspopup','dialog');button.innerHTML=appleSVG(i);button.onclick=()=>openApple(i);$('#apples').append(button);});
 function setLit(on){state.lit=on;$('#treeStage').classList.toggle('is-lit',on);$('#starLight').setAttribute('aria-pressed',String(on));}
 $('#starLight').onclick=()=>{setLit(!state.lit);if(state.lit){celebrate();toast('树灯已亮。愿平安与好运，陪你走向新的一岁。');}};
 function nextApple(){return config.apples.findIndex((_,i)=>!state.visited.has(i));}
 function updateCollection(){const total=config.apples.length;$('#wishCount').textContent=state.visited.size;$('#continueStory').disabled=state.visited.size<Math.min(config.minimumApples,total);$('#firstWish span').textContent=state.visited.size===total?'重温一份平安果祝福':'再摘一颗平安果';$('#treeHint').textContent=state.visited.size?'已经收好一份温柔。你可以继续摘，也可以打开最后一幕。':'摘下一颗，就可以开启最后一幕。其余的祝福，随时可以回来慢慢看。';}
 function openDialog(text,title,letter=false){previousFocus=document.activeElement;state.modal=true;$('#wishText').textContent=text;$('#wishCardTitle').textContent=title;$('#cardApple').innerHTML=letter?'<svg viewBox="0 0 64 64"><rect x="6" y="17" width="52" height="35" rx="3" fill="#244b3c" stroke="#e0c17f"/><path d="M7 19l25 19 25-19M7 51l17-17m33 17L40 34" fill="none" stroke="#e0c17f"/><path d="M32 3l3 8 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1z" fill="#e4c386"/></svg>':appleSVG('card');$('#wishModal').classList.toggle('is-letter',letter);$('#wishModal').hidden=false;$('#story').inert=true;$('.story-header').inert=true;document.body.classList.add('modal-open');$('#closeWish').focus({preventScroll:true});}
 function closeDialog(){if(!state.modal)return;state.modal=false;$('#wishModal').hidden=true;$('#story').inert=false;$('.story-header').inert=false;document.body.classList.remove('modal-open');if(previousFocus&&document.contains(previousFocus))previousFocus.focus({preventScroll:true});}
 function openApple(i){if(state.scene!=='tree'||!config.apples[i])return;state.visited.add(i);const button=$(`[data-apple="${i}"]`);button.classList.add('is-read');button.setAttribute('aria-label',`平安果 ${i+1}：重新阅读祝福`);updateCollection();openDialog(personalize(config.apples[i].text),`送给${config.name}的一颗平安果`);if(state.visited.size===config.apples.length){setLit(true);celebrate();}}
 $('#closeWish').onclick=closeDialog;$('#receiveWish').onclick=closeDialog;$('#wishModal').onclick=e=>{if(e.target===$('#wishModal'))closeDialog();};
 document.addEventListener('keydown',e=>{if(!state.modal)return;if(e.key==='Escape'){e.preventDefault();closeDialog();}if(e.key==='Tab'){if(e.shiftKey&&document.activeElement===$('#closeWish')){e.preventDefault();$('#receiveWish').focus();}else if(!e.shiftKey&&document.activeElement===$('#receiveWish')){e.preventDefault();$('#closeWish').focus();}}});
 $('#firstWish').onclick=()=>{const index=nextApple();openApple(index<0?0:index);};
 function ensureCake(parent,lit,mini=false){if(!cake)cake=new window.WinterCake();const ok=cake.available&&cake.mount(parent,{lit,mini});$('#cakeFallback').hidden=ok;if(!ok){parent.classList.add('uses-fallback');if(parent.id==='finalCakeHome'&&!parent.querySelector('.cake-fallback')){const fallback=$('#cakeFallback').cloneNode(true);fallback.removeAttribute('id');fallback.hidden=false;fallback.classList.add('is-extinguished');parent.append(fallback);}}}
 function showScene(name){closeDialog();clearSceneTimers();if(cake)cake.pause();state.scene=name;for(const scene of document.querySelectorAll('.story-scene')){const active=scene.id==='scene-'+name;scene.hidden=!active;scene.inert=!active;scene.classList.toggle('is-active',active);if(active)scene.scrollTop=0;}document.body.dataset.scene=name;const chapter=['welcome','boot','countdown'].includes(name)?0:name==='cake'?1:name==='tree'?2:3;for(const item of document.querySelectorAll('[data-chapter]')){if(Number(item.dataset.chapter)===chapter)item.setAttribute('aria-current','step');else item.removeAttribute('aria-current');}const title=$('#scene-'+name+' h1, #scene-'+name+' h2');if(title)title.focus({preventScroll:true});
  if(name==='boot')runBoot();if(name==='countdown')runCountdown();if(name==='cake'){setCakePhase('birthday');ensureCake($('#cakeHome'),true);$('#cakeFallback').classList.remove('is-extinguished');}if(name==='tree'){document.body.classList.add('is-ready');setLit(true);updateCollection();}if(name==='finale'){ensureCake($('#finalCakeHome'),false,true);celebrate();}if(state.music)fadeVolume(phaseVolume());
 }
 function runBoot(){const text=`const birthday = {\n  name: "${config.name}",\n  wishes: ["平安", "快乐", "惊喜"],\n  season: "Christmas"\n};\nawait deliver(birthday);`,start=performance.now(),current=generation,duration=reduced?1100:config.bootDuration;$('#bootCode').textContent='';$('#bootResult').textContent='';$('#loadingBar').style.width='0%';function draw(now){if(generation!==current)return;const q=Math.min(1,(now-start)/(duration*.8));$('#bootCode').textContent=text.slice(0,Math.floor(text.length*q));$('#loadingBar').style.width=q*100+'%';if(q>.66)$('#bootResult').textContent=`Target found: ${config.name} · Birthday surprise ready!`;if(q<1)requestAnimationFrame(draw);}requestAnimationFrame(draw);later(duration,()=>showScene('countdown'));}
 function runCountdown(){const step=reduced?550:config.countdownStep,start=performance.now(),current=generation;let last=-1;function draw(now){if(generation!==current)return;const index=Math.floor((now-start)/step);if(index>=3){showScene('cake');return;}if(index!==last){$('#countNumber').textContent=3-index;$('.candle-number').classList.remove('count-pop');void $('.candle-number').offsetWidth;$('.candle-number').classList.add('count-pop');last=index;}requestAnimationFrame(draw);}requestAnimationFrame(draw);}
 function setCakePhase(phase){state.phase=phase;for(const id of ['beginWish','wishDone','blowCandle','candleTouch','candleStatus'])$('#'+id).hidden=true;if(phase==='birthday'){$('#cakeEnglish').textContent='Happy Birthday';$('#cakeTitle').textContent=`${config.name}，生日快乐。`;$('#cakeMessage').textContent='愿你新的一岁，\n有如期而至的欢喜，也有不期而遇的好运。';$('#cakeHint').textContent='先把这一刻，留给自己。';$('#beginWish').hidden=false;}else if(phase==='wish'){$('#cakeEnglish').textContent='Make a Wish';$('#cakeTitle').textContent=`${config.name}，许个愿吧。`;$('#cakeMessage').textContent='听说生日这天许下的愿望，\n会被星星偷偷记住。';$('#cakeHint').textContent='闭上眼睛，慢慢许愿。这一刻不会自动跳过。';$('#wishDone').hidden=false;}else if(phase==='blow'){$('#cakeTitle').textContent='把愿望，轻轻交给星光。';$('#cakeMessage').textContent='准备好了，就吹灭蜡烛吧。\n愿你的每一个认真期待，都有温柔的回响。';$('#cakeHint').textContent='点击按钮，或轻触蛋糕，都可以吹灭蜡烛。';$('#blowCandle').hidden=false;$('#candleTouch').hidden=false;}else{$('#cakeTitle').textContent='愿望已被悄悄收藏。';$('#cakeMessage').textContent='下一份惊喜，\n正从这个冬天的树梢向你走来。';$('#cakeHint').textContent='';$('#candleStatus').hidden=false;}if(state.music)fadeVolume(phaseVolume());}
 function blow(){if(state.scene!=='cake'||state.phase!=='blow')return;setCakePhase('blown');if(cake&&cake.available)cake.extinguish();$('#cakeFallback').classList.add('is-extinguished');later(reduced?650:1800,()=>{showScene('tree');celebrate();});}
 $('#beginWish').onclick=()=>setCakePhase('wish');$('#wishDone').onclick=()=>setCakePhase('blow');$('#blowCandle').onclick=blow;$('#candleTouch').onclick=blow;
 $('#startStory').onclick=()=>{setSnow(true);playMusic();showScene('boot');};$('#skipBoot').onclick=()=>showScene('cake');$('#continueStory').onclick=()=>{if(!$('#continueStory').disabled)showScene('finale');};$('#revisitTree').onclick=()=>showScene('tree');
 $('#openLetter').onclick=()=>openDialog(config.letter.map(personalize).join('\n\n'),`一封写给${config.name}的生日来信`,true);
 $('#restartStory').onclick=()=>{state.visited.clear();setLit(false);document.querySelectorAll('.apple-button').forEach((button,i)=>{button.classList.remove('is-read');button.setAttribute('aria-label',`平安果 ${i+1}：打开一份祝福`);});updateCollection();state.music=false;musicRequest++;volumeGeneration++;player.pause();player.currentTime=0;musicUI();showScene('welcome');};
 window.addEventListener('resize',()=>{if(cake&&cake.active)cake.resize();},{passive:true});
 // Snow, stars and a restrained burst of gold. All animation is local.
 const canvas=$('#snow'),ctx=canvas.getContext('2d');let width=0,height=0,last=0,frame=0,flakes=[],sparks=[],stars=[];
 function resize(){width=innerWidth;height=innerHeight;const ratio=Math.min(devicePixelRatio||1,1.4);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);flakes=Array.from({length:width<720?34:58},()=>({x:Math.random()*width,y:Math.random()*height,r:.5+Math.random()*1.35,s:8+Math.random()*14,p:Math.random()*7}));stars=Array.from({length:90},()=>({x:Math.random()*width,y:Math.random()*height,r:.35+Math.random()*.7,p:Math.random()*7}));startWeather();}
 function celebrate(){if(reduced)return;for(let i=0;i<58;i++){const a=i/58*Math.PI*2,s=45+Math.random()*100;sparks.push({x:width*.5,y:height*.4,vx:Math.cos(a)*s,vy:Math.sin(a)*s-25,age:0,life:1.5+Math.random()*1.3,r:1+Math.random()});}startWeather();}
 function draw(now){frame=0;if(document.hidden){last=0;return;}const dt=last?Math.min((now-last)/1000,.08):0;last=now;ctx.clearRect(0,0,width,height);for(const star of stars){ctx.globalAlpha=.15+.2*(.5+.5*Math.sin(now*.0006+star.p));ctx.fillStyle='#c8d6d0';ctx.fillRect(star.x,star.y,star.r,star.r);}if(state.snow)for(const f of flakes){f.y+=f.s*dt;f.x+=Math.sin(now*.0003+f.p)*dt*4;if(f.y>height+4){f.y=-4;f.x=Math.random()*width;}ctx.globalAlpha=.14+f.r*.13;ctx.fillStyle='#e7ebe0';ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,7);ctx.fill();}sparks=sparks.filter(p=>p.age<p.life);for(const p of sparks){p.age+=dt;p.vy+=35*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.max(0,1-p.age/p.life)*.8;ctx.fillStyle='#e3c789';ctx.fillRect(p.x,p.y,p.r*2,p.r*2);}ctx.globalAlpha=1;if(!reduced||state.snow||sparks.length)frame=requestAnimationFrame(draw);else last=0;}
 function startWeather(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);}
 function setSnow(on){state.snow=on;$('#snowLabel').textContent=on?'飘雪':'飘雪 · 关';$('#snowToggle').setAttribute('aria-pressed',String(on));startWeather();}
 $('#snowToggle').setAttribute('aria-pressed',String(state.snow));$('#snowLabel').textContent=state.snow?'飘雪':'飘雪 · 关';$('#snowToggle').onclick=()=>setSnow(!state.snow);window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0;}else startWeather();});resize();showScene('welcome');
})();
