const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const nodes = {};
const get = id => nodes[id] ||= {
  value: '', classList: {toggle() {}}, focus() {}, setAttribute() {}, removeAttribute() {},
  querySelectorAll: () => [], replaceChildren() { this.options = []; this.value = ''; },
  add(option) { (this.options ||= []).push(option); }
};
let response = {}, requests = [], debug = false;
const ctx = vm.createContext({$: get, workspaceText: (de, en) => en, text: key => key,
  debugEnabled: () => debug, sanitizeStatusValue: value => value,
  setStatus: (id, value) => { get(id).textContent = value; },
  appendTimestampedStatus: (id, value) => { get(id).textContent = (get(id).textContent || "") + "\n" + value; },
  updateWifiPasswordVisibility() {}, Option: function(text, value) { this.text = text; this.value = value; },
  api: async (url, options) => { requests.push(options?.body); return response; }
});
vm.runInContext(fs.readFileSync('static/start-assistant.js', 'utf8'), ctx);
(async () => {
  response = {ports: [{port: 'COM4', name: 'ESP32'}, {port: 'COM5', name: 'Modem'}]};
  vm.runInContext('openStartAssistant("setup")', ctx);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(get('startUsbPort').options.length, 3);
  assert.equal(get('startUsbPort').disabled, false);
  get('startUsbPort').value = 'COM4';
  assert.equal(requests.at(-1).debug, false);
  assert.equal(get('assistantStatus').textContent, undefined);
  debug = true;
  response = {device: {port: 'COM4', firmware: '', mac: 'mac'}, plan: {action: 'setup_unknown'},
    debug_logs: ['esptool: flash-id']};
  await vm.runInContext('startTask(probeStartDevice)', ctx);
  assert.equal(requests.at(-1).port, 'COM4');
  assert.equal(requests.at(-1).debug, true);
  assert.match(get('assistantStatus').textContent, /setup\/probe start.*COM4[\s\S]*esptool: flash-id/);
  assert.equal(get('startUsbPort').disabled, true);
  assert.equal(get('startNext').textContent, 'Set up from scratch');
  response = {action: 'reset', version: '1.71.0'};
  await vm.runInContext('startTask(prepareStartReset)', ctx);
  assert.equal(get('startResetBackup').hidden, true);
  assert.match(get('startStatus').textContent, /erased completely/);
  assert.equal(get('startNext').textContent, 'Erase and set up again without backup');
  assert.ok(requests.every(r => r?.action !== 'start'));
  for (const phase of ['package', 'device', 'erase', 'write']) {
    response = {status: 'failed', phase, error: 'connection failed', logs: ['esptool: erase-flash']};
    await vm.runInContext('startTask(async () => { startState.step = "running"; await watchStartJob("job"); })', ctx);
    assert.equal(get('startNext').textContent, 'Check device');
  }
  assert.equal(get('startError').textContent, 'connection failed');
  assert.equal(get('assistantStatus').textContent.match(/esptool: erase-flash/g).length, 1);
  response = {device: {port: 'COM4', firmware: '', mac: 'mac'}, plan: {action: 'setup_unknown'}};
  await vm.runInContext('startTask(startState.next.run)', ctx);
  assert.equal(requests.at(-1).action, 'probe');
  assert.equal(get('startNext').textContent, 'Set up from scratch');
  assert.ok(requests.every(r => r?.action !== 'start'));
  console.log('Setup USB selection, reset confirmation and failure recovery verified');
})().catch(error => { console.error(error); process.exitCode = 1; });
