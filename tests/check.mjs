import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {views} from '../src/viewer/views.js';
import {routes} from '../src/walk/routes.js';
import {homes} from '../src/campus/pilotis.js';
import {pose, keys} from '../flight/flight.mjs';

const finite = values => assert(values.flat(Infinity).every(Number.isFinite));
for (const [items, total] of [[views,56], [routes,29]]) {
  assert.equal(items.length, total);
  assert.equal(new Set(items.map(row => row[0])).size, total);
  for (const [name, ...data] of items) {
    assert(name.trim());
    finite(data);
  }
}
assert.equal(homes.length, 14);
assert.deepEqual(routes.slice(12,26).map(row => row[0]), homes.map(h => h.name + ' · 架空层'));
for (const [folder,count] of [['thumbs',56],['before',10]]) {
  const files = readdirSync('assets/'+folder).filter(n => n.endsWith('.jpg'));
  assert.equal(files.length,count);
  for (const file of files) {
    const jpg = readFileSync('assets/'+folder+'/'+file);
    assert.equal(jpg.readUInt16BE(0),0xffd8);
    assert.equal(jpg.readUInt16BE(jpg.length-2),0xffd9);
  }
}
assert.equal(keys[0][0],0);
assert.equal(keys.at(-1)[0],48);
keys.forEach((key,i) => {
  if (i) assert(key[0]>keys[i-1][0]);
  pose(key[0]).forEach((n,j) => assert(Math.abs(n-key[j])<1e-5));
});
for(let i=0;i<2400;i++) finite(pose(i/50));
const plan = JSON.parse(readFileSync('src/atlas/layout-new.json','utf8'));
assert.equal(plan.collisions.length,0);
assert.equal(plan.walls.length,2);
for(const file of ['index','walk']) {
  const html=readFileSync('dist/'+file+'.html','utf8');
  assert(!/\/\*\s*(?:WALK|APP|STYLE)\s*\*\/|<script\s+src=/i.test(html));
  assert(html.includes('three.js authors') || html.includes('three.js Authors'));
}
console.log('OK: 56 views, 29 starting points, 14 dormitories, 2400 flight samples, map and offline pages');
