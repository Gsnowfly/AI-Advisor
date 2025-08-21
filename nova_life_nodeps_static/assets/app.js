
(function(){
  const fmt = n => '₮' + (n||0).toLocaleString('mn-MN');

  const GOALS = [
    {key:'emergency', label:'Яаралтай сан', icon:'🛡️'},
    {key:'home', label:'Байрны урьдчилгаа', icon:'🏠'},
    {key:'travel', label:'Гэр бүлийн аялал', icon:'🚀'},
    {key:'retirement', label:'Тэтгэврийн хуримтлал', icon:'🍃'},
    {key:'education', label:'Хүүхдийн боловсрол', icon:'🐷'}
  ];

  const RISK = [
    {key:'conservative', label:'Бага эрсдэл', rate:0.08, desc:'Тогтвортой, урт хугацааны хандлага'},
    {key:'balanced', label:'Тэнцвэртэй', rate:0.12, desc:'Өсөлт ба тогтвортой байдлын тэнцвэр'},
    {key:'growth', label:'Өсөлт', rate:0.16, desc:'Илүү өндөр өгөөжийг зорих'},
  ];

  let state = { step:1, goal:GOALS[0].key, monthly:300000, years:3, risk:RISK[1].key };

  function buildProjection(monthly, years, annualRate){
    const months = Math.max(1, Math.round(years*12));
    const r = annualRate/12;
    let bal = 0; const pts = [];
    for(let m=1;m<=months;m++){
      bal = bal*(1+r)+monthly;
      if(m%12===0 || m===months) pts.push({x:Math.ceil(m/12), y:Math.round(bal)});
    }
    return {points:pts, total:Math.round(bal)};
  }

  function $(q, el=document){ return el.querySelector(q); }
  function $all(q, el=document){ return Array.from(el.querySelectorAll(q)); }

  function render(){
    // step indicator
    $('.wizard-steps').textContent = `Төлөвлөгөө үүсгэх — ${state.step}/5`;

    // screens
    $all('[data-screen]').forEach(s => s.style.display='none');
    $(`[data-screen="s${state.step}"]`).style.display = '';

    // step1 goal choices
    if(state.step===1){
      const wrap = $('#goalChoices');
      wrap.innerHTML = '';
      GOALS.forEach(g=>{
        const btn = document.createElement('button');
        btn.innerHTML = `<div style="font-size:18px">${g.icon}</div><div class="small">${g.label}</div>`;
        btn.className = 'choice-btn';
        btn.classList.add(state.goal===g.key?'active':'');
        btn.onclick = ()=>{ state.goal=g.key; render(); };
        wrap.appendChild(btn);
      });
      wrap.className = 'choice';
    }

    if(state.step===2){
      $('#monthly').value = state.monthly;
      $('#monthlyVal').textContent = fmt(state.monthly);
    }

    if(state.step===3){
      $('#years').value = state.years;
      $('#yearsVal').textContent = state.years+' жил';
    }

    if(state.step===4){
      const wrap = $('#riskChoices');
      wrap.innerHTML='';
      RISK.forEach(r=>{
        const card = document.createElement('button');
        card.className = 'item';
        if(state.risk===r.key) card.style.borderColor='#34d399', card.style.background='#ecfdf5';
        card.innerHTML = `<div style="font-weight:600">${r.label}</div>
          <div class="small" style="margin-top:6px">${r.desc}</div>
          <div class="small" style="margin-top:8px; color:#047857">Жилд жишиг өгөөж: ${(r.rate*100).toFixed(0)}%</div>`;
        card.onclick = ()=>{ state.risk=r.key; render(); };
        wrap.appendChild(card);
      });
      wrap.style.display='grid'; wrap.style.gridTemplateColumns='repeat(3,1fr)'; wrap.style.gap='12px';
    }

    if(state.step===5){
      const rate = (RISK.find(r=>r.key===state.risk)||RISK[1]).rate;
      const proj = buildProjection(state.monthly, state.years, rate);
      $('#sumMonthly').textContent = fmt(state.monthly);
      $('#sumYears').textContent = state.years+' жил';
      $('#sumRate').textContent = (rate*100).toFixed(0)+'%';
      $('#sumTotal').textContent = fmt(proj.total);
      drawChart('#chart', proj.points);
      $('#sumGoal').textContent = (GOALS.find(g=>g.key===state.goal)||GOALS[0]).label;
    }
  }

  function drawChart(sel, data){
    const el = $(sel);
    const w = el.clientWidth || 560, h = 230, pad = 36;
    const maxY = Math.max(...data.map(d=>d.y))*1.1 || 1;
    const minY = 0;
    const scaleX = x => pad + (x-1) * ( (w-2*pad) / (data.length-1||1) );
    const scaleY = y => h-pad - ( (y-minY) / (maxY-minY) ) * (h-2*pad);

    const path = data.map((d,i)=> (i===0?'M':'L')+scaleX(d.x)+','+scaleY(d.y)).join(' ');

    el.innerHTML = `<svg width="${w}" height="${h}">
      <rect x="0" y="0" width="${w}" height="${h}" fill="#fff"/>
      ${[0,1,2,3].map(i=>{
        const y = pad + i*((h-2*pad)/3);
        return `<line x1="${pad}" y1="${y}" x2="${w-pad}" y2="${y}" stroke="#e5e7eb" stroke-dasharray="4 4"/>`
      }).join('')}
      <path d="${path}" fill="none" stroke="#10b981" stroke-width="3"/>
      ${data.map(d=>`<circle cx="${scaleX(d.x)}" cy="${scaleY(d.y)}" r="2.5" fill="#10b981"/>`).join('')}
      ${data.map(d=>`<text x="${scaleX(d.x)}" y="${h-pad+16}" font-size="11" text-anchor="middle">${d.x} жил</text>`).join('')}
      <text x="${pad-10}" y="${pad-10}" font-size="11" text-anchor="end">₮</text>
    </svg>`;
  }

  // Events
  $('#next1').onclick = ()=>{ state.step=2; render(); };
  $('#back2').onclick = ()=>{ state.step=1; render(); };
  $('#next2').onclick = ()=>{ state.step=3; render(); };
  $('#back3').onclick = ()=>{ state.step=2; render(); };
  $('#next3').onclick = ()=>{ state.step=4; render(); };
  $('#back4').onclick = ()=>{ state.step=3; render(); };
  $('#next4').onclick = ()=>{ state.step=5; render(); };
  $('#recalc').onclick = ()=>{ state.step=1; render(); };

  $('#monthly').addEventListener('input', e=>{ state.monthly = parseInt(e.target.value||0); $('#monthlyVal').textContent = fmt(state.monthly); });
  $('#years').addEventListener('input', e=>{ state.years = parseInt(e.target.value||1); $('#yearsVal').textContent = state.years+' жил'; });

  // Init
  render();
})();
