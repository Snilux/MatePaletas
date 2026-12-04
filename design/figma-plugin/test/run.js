const fs = require('fs'); const vm = require('vm');
const { figma, MOCK, SVGS, ALL, root } = require('./mock.js');
const code = fs.readFileSync(__dirname + '/../dist/code.js', 'utf8');
const ctx = vm.createContext({ figma, console, STRICT: true, setTimeout, Math, JSON, Object, Array, String, Number, Promise, Error, Set, Map });
const t0 = Date.now();
vm.runInContext(code, ctx);
const wait = () => new Promise(r => setTimeout(r, 50));
(async () => {
  for (let i = 0; i < 400 && MOCK.closed === null; i++) await wait();
  console.log('RESULTADO:', MOCK.closed); if (!MOCK.closed || MOCK.closed.startsWith('Error')) process.exitCode = 1;
  console.log('nodos', ALL.size, 'instancias', MOCK.instances, 'enlaces', MOCK.reactions, 'svg', SVGS.length, 'ms', Date.now() - t0);
  for (const p of root.children) console.log(' página', p.name, '→', p.children.map(c => c.type + ':' + c.name + (c.children ? '(' + c.children.length + ')' : '')).join(' | ').slice(0, 900));
  
})();
setTimeout(() => {
  const sys = root.children[0];
  const set = sys.children.find(c => c.name === 'Dibujo de ejercicio'); console.log('Dibujo de ejercicio variantes:', set && set.children.length);
  const sec = sys.children.find(c => c.name === 'Tienda · Google Play'); console.log('Tienda:', sec && sec.children.filter(c => c.type === 'FRAME').map(c => c.name).join(' | '));
}, 1500);
