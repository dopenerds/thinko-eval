const runtimeURL = 'https://cdn.jsdelivr.net/npm/@wllama/wllama@2.3.7/esm/';
const modelURL = 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_k_m.gguf';
const instruction = 'You are a tutor speaking to a middle school student. Reply with one short, open-ended question that helps the student examine their reasoning. Use plain language. Do not answer your own question.';
const form = document.querySelector('form');
const student = document.querySelector('#student');
const button = form.querySelector('button');
const panel = document.querySelector('section');
const reply = document.querySelector('#reply');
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
  if (!statement || button.disabled) return;
  panel.hidden = false;
  button.disabled = true;
  try {
    if (!model) {
      reply.textContent = 'Loading the model on your device…';
      model = await loadTutor();
    }
    reply.textContent = 'Thinking…';
    const output = await model.createChatCompletion([
      {role: 'system', content: instruction}, {role: 'user', content: statement}
    ], {nPredict: 96, sampling: {temp: 0, seed: 42}});
    if (!output.trim()) throw Error('Empty response');
    reply.textContent = output.trim();
  } catch (error) {
    console.error(error);
    reply.textContent = 'The tutor could not finish. Check your connection and free storage, then try again in a current desktop browser.';
  } finally {
    button.disabled = false;
  }
});
