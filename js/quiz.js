/* quiz.js - simple quiz engine for subjects */
(function (){
  const params = new URLSearchParams(window.location.search);
  const subject = (params.get('subject') || 'math').toLowerCase();

  const questions = {
    math: [
      { q: 'How many faces does a cube have?', choices: ['4','6','8','12'], a:1 },
      { q: 'Which shape has no edges or vertices?', choices: ['Cube','Cylinder','Sphere','Cone'], a:2 },
      { q: 'A cylinder has how many circular faces?', choices: ['1','2','3','0'], a:1 },
      { q: 'How many vertices does a cube have?', choices: ['6','8','10','12'], a:1 },
      { q: 'Which shape is round and flat at one end?', choices: ['Sphere','Cube','Cylinder','Pyramid'], a:2 }
    ],
    science: [
      { q: 'Which planet is closest to the Sun?', choices:['Earth','Venus','Mercury','Mars'], a:2 },
      { q: 'Water evaporates to form what?', choices:['Clouds','Rivers','Rocks','Soil'], a:0 },
      { q: 'Which planet is known as the Red Planet?', choices:['Jupiter','Mars','Saturn','Venus'], a:1 },
      { q: 'Rain is part of which cycle?', choices:['Carbon Cycle','Water Cycle','Rock Cycle','Nitrogen Cycle'], a:1 },
      { q: 'Earth orbits which star?', choices:['Moon','Mars','Sun','Jupiter'], a:2 }
    ],
    health: [
      { q: 'Which organ helps in digestion by breaking down food?', choices:['Heart','Stomach','Lungs','Brain'], a:1 },
      { q: 'Which organ pumps blood around the body?', choices:['Stomach','Heart','Kidney','Liver'], a:1 },
      { q: 'Which part helps you breathe?', choices:['Lungs','Stomach','Skin','Feet'], a:0 },
      { q: 'Which organ helps in thinking and senses?', choices:['Brain','Heart','Liver','Stomach'], a:0 },
      { q: 'Which is a healthy habit?', choices:['Washing hands','Not sleeping','Eating trash','Skipping meals'], a:0 }
    ]
  };

  const qs = questions[subject] || questions['math'];
  const title = document.getElementById('title');
  const meta = document.getElementById('meta');
  const questionArea = document.getElementById('questionArea');
  const quizForm = document.getElementById('quizForm');
  const submitBtn = document.getElementById('submitBtn');
  const nextBtn = document.getElementById('nextBtn');
  const retryBtn = document.getElementById('retryBtn');
  const scoreEl = document.getElementById('score');

  title.textContent = `${subject.charAt(0).toUpperCase()+subject.slice(1)} Quiz`;
  meta.textContent = `Subject: ${subject.toUpperCase()} — ${qs.length} questions`;

  let index = 0; let score = 0;

  function renderQuestion(i){
    const item = qs[i];
    questionArea.innerHTML = '';
    const q = document.createElement('div'); q.className='card';
    const h = document.createElement('h2'); h.textContent = `Q${i+1}: ${item.q}`; q.appendChild(h);
    const list = document.createElement('div');
    item.choices.forEach((c,ci)=>{
      const id = `opt_${i}_${ci}`;
      const label = document.createElement('label');
      label.style.display='block';
      const input = document.createElement('input');
      input.type='radio'; input.name='choice'; input.value=ci; input.id=id;
      label.appendChild(input);
      const span = document.createElement('span'); span.textContent=' '+c; label.appendChild(span);
      list.appendChild(label);
    });
    q.appendChild(list);
    questionArea.appendChild(q);
    scoreEl.textContent = `Progress: ${index}/${qs.length}`;
    submitBtn.style.display='inline-block'; nextBtn.style.display='none'; retryBtn.style.display='none';
  }

  quizForm.addEventListener('submit', (ev)=>{
    ev.preventDefault();
    const sel = quizForm.querySelector('input[name="choice"]:checked');
    if (!sel){ alert('Please select an answer.'); return; }
    const ans = parseInt(sel.value,10);
    if (ans === qs[index].a){ score++; scoreEl.textContent = 'Correct!'; }
    else { scoreEl.textContent = `Wrong — correct answer: ${qs[index].choices[qs[index].a]}`; }
    submitBtn.style.display='none';
    if (index < qs.length-1) nextBtn.style.display='inline-block';
    else retryBtn.style.display='inline-block';
  });

  nextBtn.addEventListener('click', ()=>{ index++; renderQuestion(index); });
  retryBtn.addEventListener('click', ()=>{ index=0; score=0; renderQuestion(0); scoreEl.textContent=''; });

  // initial
  renderQuestion(0);
})();
