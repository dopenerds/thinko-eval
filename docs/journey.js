const runtimeURL = 'https://cdn.jsdelivr.net/npm/@wllama/wllama@2.3.7/esm/';
const modelURL = 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_k_m.gguf';
const instruction = "You are interviewing a student. Ask ONE brief question that refers to something specific in the student's own words. Help them investigate their idea. Output only the question. Never explain or supply an answer.";
const examples = [
  {role: 'user', content: "Student: I would compare attendance at two games."},
  {role: 'assistant', content: "What difference between the two games would support your idea?"},
  {role: 'user', content: "Student: I am unsure whether the garden got more visitors."},
  {role: 'assistant', content: "What could you look at to find out who visited the garden?"}
];
const element = id => document.getElementById(id);
const form = element('opening');
const student = element('student');
const button = form.querySelector('button');
const reply = element('status');
let model;

async function loadTutor() {
  const { Wllama } = await import(runtimeURL + 'index.js');
  const tutor = new Wllama({'single-thread/wllama.wasm': runtimeURL + 'single-thread/wllama.wasm'});
  await tutor.loadModelFromUrl(modelURL, {
    n_ctx: 2048, n_threads: 1,
    progressCallback({loaded, total}) {
      reply.textContent = total && loaded < total
        ? 'Loading model · ' + Math.floor(loaded / total * 100) + '%'
        : 'Preparing the tutor…';
    }
  });
  return tutor;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const statement = student.value.trim();
  if (!statement) { student.setCustomValidity('Add your first guess or tell the tutor what you’re unsure about.'); student.reportValidity(); return; }
  if (button.disabled || student.readOnly) return;
  student.readOnly = true;
  button.disabled = true;
  try {
    if (!model) {
      reply.textContent = 'Loading the model on your device…';
      model = await loadTutor();
    }
    reply.textContent = 'Thinking…';
    const output = await model.createChatCompletion([
      {role: 'system', content: instruction}, ...examples, {role: 'user', content: element('scene').textContent + '\nStudent: ' + statement}
    ], {nPredict: 96, sampling: {temp: 0, seed: 42}});
    if (!output.trim()) throw Error('Empty response');
    const question = output.trim().match(/^(?:Question:\s*)?([^.!?\n]{8,240}\?)/i);
    const followUp = question ? question[1] : 'What could you check at the library to help you decide?';
    element('reply').textContent = followUp;
    element('questionSource').textContent = question ? '' : 'Guided prompt';
    reply.textContent = '';
    button.hidden = true;
    element('reflection').hidden = false;
    element('after').focus();
  } catch (error) {
    student.readOnly = false;
    reply.textContent = 'The tutor could not finish. Check your connection and free storage, then try again in a current desktop browser.';
  } finally {
    button.disabled = false;
  }
});

student.addEventListener('input', () => student.setCustomValidity(''));
const after = element('after');
after.addEventListener('input', () => after.setCustomValidity(''));
element('revision').addEventListener('submit', event => {
  event.preventDefault();
  if (!after.value.trim()) {
    after.setCustomValidity('Write what you think now, even if your guess stayed the same.');
    after.reportValidity();
    return;
  }
  element('beforeText').textContent = student.value;
  element('questionText').textContent = element('reply').textContent;
  element('afterText').textContent = after.value;
  form.hidden = true;
  element('reflection').hidden = true;
  element('review').hidden = false;
  element('review').querySelector('h2').focus();
});
element('restart').addEventListener('click', () => {
  form.reset();
  element('revision').reset();
  for (const id of ['beforeText','questionText','afterText','reply','status','questionSource']) element(id).textContent = '';
  student.readOnly = false;
  button.hidden = false;
  form.hidden = false;
  element('review').hidden = true;
  document.querySelector('details').open = false;
  student.focus();
});
