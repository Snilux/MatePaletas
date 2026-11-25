// Simulador de la API de plugins de Figma: valida las reglas que más fallan (auto layout, fuentes,
// propiedades de componentes, variantes, rutas de vectores, reacciones) y guarda los SVG para validarlos.
'use strict';
let ID = 1;
const ALL = new Map();
const SVGS = [];
const LOADED = new Set();
const fk = (f) => f.family + '/' + f.style;
function fail(m) { throw new Error('[figma] ' + m); }
const ALIGN_P = ['MIN', 'CENTER', 'MAX', 'SPACE_BETWEEN'], ALIGN_C = ['MIN', 'CENTER', 'MAX', 'BASELINE'];
const CONS = ['MIN', 'CENTER', 'MAX', 'STRETCH', 'SCALE'];

class Node {
  constructor(type) { this.id = (ID++) + ':1'; this.type = type; this.name = type; this.parent = null; this.removed = false; this._x = 0; this._y = 0; this.width = 100; this.height = 100; this._p = {}; ALL.set(this.id, this); }
  get x() { return this._x; } set x(v) { if (!Number.isFinite(v)) fail('x no numérico en ' + this.name); this._x = v; }
  get y() { return this._y; } set y(v) { if (!Number.isFinite(v)) fail('y no numérico en ' + this.name); this._y = v; }
  remove() { if (this.parent) { const a = this.parent.children; a.splice(a.indexOf(this), 1); } this.parent = null; this.removed = true; }
  resize(w, h) { if (!(w >= 0.01 && h >= 0.01)) fail('resize inválido ' + w + '×' + h + ' en ' + this.name); this.width = w; this.height = h; }
  resizeWithoutConstraints(w, h) { this.resize(w, h); }
  rescale(k) { if (!(k >= 0.01)) fail('rescale inválido ' + k); this.width *= k; this.height *= k; }
  set constraints(v) { if (!v || !CONS.includes(v.horizontal) || !CONS.includes(v.vertical)) fail('constraints inválidas'); this._p.constraints = v; }
  get constraints() { return this._p.constraints || { horizontal: 'MIN', vertical: 'MIN' }; }
  set layoutPositioning(v) { if (v === 'ABSOLUTE' && !(this.parent && this.parent.layoutMode && this.parent.layoutMode !== 'NONE')) fail('layoutPositioning ABSOLUTE requiere padre con auto layout (' + this.name + ')'); this._p.lp = v; }
  get layoutPositioning() { return this._p.lp || 'AUTO'; }
  set layoutSizingHorizontal(v) { this._sizing(v, 'h'); } get layoutSizingHorizontal() { return this._p.lsh || 'FIXED'; }
  set layoutSizingVertical(v) { this._sizing(v, 'v'); } get layoutSizingVertical() { return this._p.lsv || 'FIXED'; }
  _sizing(v, ax) {
    if (v === 'FILL' && !(this.parent && this.parent.layoutMode && this.parent.layoutMode !== 'NONE')) fail('FILL requiere padre con auto layout (' + this.name + ' en ' + (this.parent ? this.parent.name : 'nada') + ')');
    if (v === 'HUG' && !((this.layoutMode && this.layoutMode !== 'NONE') || this.type === 'TEXT')) fail('HUG solo en auto layout o texto');
    this._p[ax === 'h' ? 'lsh' : 'lsv'] = v;
  }
  set layoutGrow(v) { this._p.grow = v; } get layoutGrow() { return this._p.grow || 0; }
  async setReactionsAsync(r) {
    for (const x of r) { if (!['ON_CLICK', 'AFTER_TIMEOUT'].includes(x.trigger.type)) fail('trigger'); for (const a of x.actions) if (!ALL.has(a.destinationId)) fail('destino inexistente'); }
    this._p.reactions = r; MOCK.reactions++;
  }
  set reactions(v) { fail('reactions síncrono no permitido en dynamic-page'); }
  findAll(fn) { const out = []; const walk = (n) => { for (const c of (n.children || [])) { if (!fn || fn(c)) out.push(c); walk(c); } }; walk(this); return out; }
  findOne(fn) { return this.findAll(fn)[0] || null; }
  findAllWithCriteria(c) { return this.findAll(n => c.types.includes(n.type)); }
  clone(attach) {
    const n = Object.create(Object.getPrototypeOf(this));
    for (const k of Object.keys(this)) n[k] = this[k];
    n.id = (ID++) + ':1'; ALL.set(n.id, n); n.parent = null; n.removed = false; n._p = Object.assign({}, this._p);
    if (this.componentProperties) n.componentProperties = JSON.parse(JSON.stringify(this.componentProperties));
    if (this.children) { n.children = []; for (const c of this.children) { const cc = c.clone(false); cc.parent = n; n.children.push(cc); } }
    if (attach !== false && this.parent && this.parent.children) { this.parent.children.push(n); n.parent = this.parent; }
    return n;
  }
}
class Container extends Node {
  constructor(t) { super(t); this.children = []; this.layoutMode = 'NONE'; }
  appendChild(c) { return this.insertChild(this.children.length, c); }
  insertChild(i, c) {
    if (!c || !(c instanceof Node)) fail('appendChild: no es nodo');
    if (c.removed) fail('appendChild de nodo eliminado: ' + c.name);
    for (let p = this; p; p = p.parent) if (p === c) fail('ciclo al insertar ' + c.name);
    if (this.type === 'INSTANCE' || (this.parent && insideInstance(this))) fail('no se puede agregar hijos dentro de una instancia (' + this.name + ')');
    if (c.parent) { const a = c.parent.children; a.splice(a.indexOf(c), 1); }
    if (c.type === 'PAGE' && this.type !== 'DOCUMENT') fail('página dentro de nodo');
    this.children.splice(i, 0, c); c.parent = this; return c;
  }
  set primaryAxisAlignItems(v) { if (!ALIGN_P.includes(v)) fail('primaryAxisAlignItems ' + v); this._p.pa = v; } get primaryAxisAlignItems() { return this._p.pa || 'MIN'; }
  set counterAxisAlignItems(v) { if (!ALIGN_C.includes(v)) fail('counterAxisAlignItems ' + v); this._p.ca = v; } get counterAxisAlignItems() { return this._p.ca || 'MIN'; }
  set layoutWrap(v) { if (v === 'WRAP' && this.layoutMode !== 'HORIZONTAL') fail('layoutWrap requiere HORIZONTAL'); this._p.wrap = v; } get layoutWrap() { return this._p.wrap || 'NO_WRAP'; }
  set primaryAxisSizingMode(v) { if (!['FIXED', 'AUTO'].includes(v)) fail('primaryAxisSizingMode'); this._p.ps = v; } get primaryAxisSizingMode() { return this._p.ps || 'AUTO'; }
  set counterAxisSizingMode(v) { if (!['FIXED', 'AUTO'].includes(v)) fail('counterAxisSizingMode'); this._p.cs = v; } get counterAxisSizingMode() { return this._p.cs || 'AUTO'; }
}
function insideInstance(n) { for (let p = n; p; p = p.parent) if (p.type === 'INSTANCE') return true; return false; }
class Frame extends Container { constructor(t) { super(t || 'FRAME'); } }
class Component extends Frame {
  constructor() { super('COMPONENT'); this.defs = {}; this.description = ''; }
  get componentPropertyDefinitions() { return this.defs; }
  addComponentProperty(name, type, def) {
    if (this.parent && this.parent.type === 'COMPONENT_SET') fail('addComponentProperty en variante: usar el conjunto');
    if (type === 'BOOLEAN' && typeof def !== 'boolean') fail('BOOLEAN con valor no booleano'); if (type === 'TEXT' && typeof def !== 'string') fail('TEXT con valor no texto');
    const k = name + '#' + (ID++) + ':0'; this.defs[k] = { type, defaultValue: def }; return k;
  }
  createInstance() {
    if (this.parent && this.parent.type === 'COMPONENT_SET' && false) {}
    const i = new Instance(this); return i;
  }
}
class ComponentSet extends Frame {
  constructor() { super('COMPONENT_SET'); this.defs = {}; this.description = ''; }
  get defaultVariant() { return this.children[0]; }
  addComponentProperty(name, type, def) { const k = name + '#' + (ID++) + ':0'; this.defs[k] = { type, defaultValue: def }; return k; }
  get componentPropertyDefinitions() {
    const d = Object.assign({}, this.defs); const opts = {};
    for (const c of this.children) for (const kv of c.name.split(', ')) { const [k, v] = kv.split('='); (opts[k] = opts[k] || new Set()).add(v); }
    for (const k in opts) d[k] = { type: 'VARIANT', variantOptions: [...opts[k]], defaultValue: [...opts[k]][0] };
    return d;
  }
}
class Instance extends Frame {
  constructor(main) {
    super('INSTANCE'); this._main = main; this.name = main.parent && main.parent.type === 'COMPONENT_SET' ? main.parent.name : main.name;
    this.width = main.width; this.height = main.height; this.layoutMode = main.layoutMode;
    for (const c of main.children) { const cc = c.clone(false); cc.parent = this; this.children.push(cc); }
    const set = main.parent && main.parent.type === 'COMPONENT_SET' ? main.parent : null;
    const defs = set ? set.componentPropertyDefinitions : main.defs; this.componentProperties = {};
    for (const k in defs) this.componentProperties[k] = { type: defs[k].type, value: defs[k].defaultValue };
    if (set) for (const kv of main.name.split(', ')) { const [k, v] = kv.split('='); this.componentProperties[k].value = v; }
    MOCK.instances++;
  }
  get mainComponent() { fail('mainComponent síncrono no permitido en dynamic-page'); }
  setProperties(o) {
    for (const k in o) {
      const p = this.componentProperties[k]; if (!p) fail('propiedad inexistente ' + k + ' en ' + this.name);
      if (p.type === 'TEXT' && typeof o[k] !== 'string') fail('TEXT necesita texto: ' + k);
      if (p.type === 'BOOLEAN' && typeof o[k] !== 'boolean') fail('BOOLEAN necesita booleano: ' + k);
      p.value = o[k];
    }
  }
  insertChild(i, c) { fail('no se pueden agregar hijos a una instancia (' + this.name + ')'); }
}
class Text extends Node {
  constructor() { super('TEXT'); this._chars = ''; this._font = { family: 'Inter', style: 'Regular' }; this.fontSize = 12; this.textAutoResize = 'WIDTH_AND_HEIGHT'; }
  set fontName(f) { if (!LOADED.has(fk(f))) fail('fuente no cargada ' + fk(f)); this._font = f; } get fontName() { return this._font; }
  set characters(s) { if (!LOADED.has(fk(this._font))) fail('characters con fuente no cargada ' + fk(this._font)); if (typeof s !== 'string') fail('characters no es texto'); this._chars = s; if (this.textAutoResize === 'WIDTH_AND_HEIGHT') this.width = Math.max(1, s.length * (this.fontSize || 12) * 0.55); this.height = (this.fontSize || 12) * 1.3; }
  get characters() { return this._chars; }
  set textAlignHorizontal(v) { if (!['LEFT', 'CENTER', 'RIGHT', 'JUSTIFIED'].includes(v)) fail('textAlignHorizontal'); this._p.ta = v; }
  async setTextStyleIdAsync(id) { if (!ALL.has(id)) fail('estilo inexistente'); }
  set componentPropertyReferences(v) {
    let comp = this.parent; while (comp && comp.type !== 'COMPONENT') comp = comp.parent;
    if (!comp) fail('componentPropertyReferences fuera de componente');
    const defs = comp.parent && comp.parent.type === 'COMPONENT_SET' ? comp.parent.defs : comp.defs;
    for (const k in v) if (!defs[v[k]]) fail('referencia a propiedad inexistente ' + v[k]);
  }
}
class Shape extends Node {
  set componentPropertyReferences(v) {}
}
class Vector extends Shape {
  constructor() { super('VECTOR'); }
  set vectorPaths(v) {
    for (const p of v) { const tok = p.data.trim().split(/\s+/); let i = 0;
      while (i < tok.length) { const c = tok[i++]; const n = { M: 2, L: 2, Q: 4, C: 6, Z: 0 }[c]; if (n == null) fail('vectorPaths: comando inválido «' + c + '» en ' + p.data);
        for (let j = 0; j < n; j++) if (!Number.isFinite(+tok[i++])) fail('vectorPaths: número inválido en ' + p.data); } }
    this._p.vp = v;
  }
}
class Section extends Container { constructor() { super('SECTION'); } }
class Page extends Container {
  constructor() { super('PAGE'); this.loaded = false; }
  async loadAsync() { this.loaded = true; }
  get flowStartingPoints() { return this._p.flow || []; } set flowStartingPoints(v) { for (const f of v) if (!ALL.has(f.nodeId)) fail('flow nodo'); this._p.flow = v; }
}
const MOCK = { reactions: 0, instances: 0, notes: [], closed: null };
const root = new Container('DOCUMENT'); root.name = 'MatePaletas';
for (const n of ['Sistema de diseño', 'Pantallas · Teléfono', 'Pantallas · Tableta']) { const p = new Page(); p.name = n; root.children.push(p); p.parent = root; }
let current = root.children[0];
const styles = [];
const vars = [], cols = [];
const figma = {
  root, get currentPage() { return current; }, set currentPage(p) { fail('currentPage síncrono no permitido'); },
  async setCurrentPageAsync(p) { current = p; p.loaded = true; },
  createFrame: () => new Frame(), createComponent: () => new Component(), createText: () => new Text(),
  createRectangle: () => new Shape('RECTANGLE'), createEllipse: () => new Shape('ELLIPSE'), createPolygon: () => new Shape('POLYGON'), createVector: () => new Vector(), createSection: () => new Section(),
  createPage: () => { if (root.children.length >= 3) fail('Starter: máximo 3 páginas'); const p = new Page(); root.appendChild(p); return p; },
  createNodeFromSvg(s) {
    if (typeof s !== 'string' || !s.startsWith('<svg')) fail('SVG inválido'); SVGS.push(s);
    const f = new Frame(); const m = s.match(/width="([\d.]+)" height="([\d.]+)"/); if (m) { f.width = +m[1]; f.height = +m[2]; }
    const v = new Vector(); v.parent = f; f.children.push(v); return f;
  },
  combineAsVariants(comps, parent) {
    if (!comps.length) fail('combine vacío');
    const set = new ComponentSet(); const keys = null;
    for (const c of comps) { if (c.type !== 'COMPONENT') fail('combine con no componente'); if (!/^[^=,]+=[^=,]+(, [^=,]+=[^=,]+)*$/.test(c.name)) fail('nombre de variante inválido: ' + c.name); }
    const sig = comps.map(c => c.name.split(', ').map(x => x.split('=')[0]).sort().join('|'));
    if (new Set(sig).size > 1) fail('variantes con propiedades distintas en ' + comps[0].name);
    const names = comps.map(c => c.name); if (new Set(names).size !== names.length) fail('variantes duplicadas: ' + names.filter((n, i) => names.indexOf(n) !== i)[0]);
    parent.appendChild(set); for (const c of comps) set.appendChild(c); return set;
  },
  async listAvailableFontsAsync() { return ['Regular', 'SemiBold', 'Bold', 'ExtraBold', 'Black'].map(s => ({ fontName: { family: 'Nunito', style: s } })); },
  async loadFontAsync(f) { LOADED.add(fk(f)); LOADED.add('Inter/Regular'); },
  async getLocalTextStylesAsync() { return styles; },
  createTextStyle() { const s = new Node('TEXT_STYLE'); s.remove = () => styles.splice(styles.indexOf(s), 1); styles.push(s); return s; },
  variables: {
    async getLocalVariableCollectionsAsync() { return cols; },
    async getLocalVariablesAsync() { return vars; },
    createVariableCollection(name) { const c = { name, modes: [{ modeId: 'm1' }], renameMode() {}, remove() { cols.splice(cols.indexOf(c), 1); } }; cols.push(c); return c; },
    createVariable(name, col, type) { const v = { id: 'v' + (ID++), name, setValueForMode() {}, scopes: [] }; vars.push(v); return v; },
    setBoundVariableForPaint(p, f, v) { return Object.assign({}, p, { boundVariables: { color: { id: v.id } } }); }
  },
  notify(m) { MOCK.notes.push(m); },
  closePlugin(m) { MOCK.closed = m || ''; },
  async getNodeByIdAsync(id) { return ALL.get(id) || null; }
};
module.exports = { figma, MOCK, SVGS, ALL, root };
