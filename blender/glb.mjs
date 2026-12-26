// Rakit GLB: posisi 16 bit, normal 8 bit, uv 16 bit, warna 8 bit, lalu kompres meshopt
import { Document, NodeIO, Accessor } from '@gltf-transform/core'; import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'; import { reorder } from '@gltf-transform/functions'; import { MeshoptEncoder } from 'meshoptimizer'; import fs from 'fs';
const S = process.env.KERJA + '/'; await MeshoptEncoder.ready;
const doc = new Document(), buf = doc.createBuffer(), sc = doc.createScene('kafe'); doc.createExtension(KHRMeshQuantization).setRequired(true);
const SK = 16; // posisi dibagi 16 m supaya muat di 16 bit bertanda (0,5 mm)
for (const [g, j, nv, ni] of JSON.parse(fs.readFileSync(S + 'geo/daftar.json'))) {
  const baca = (p) => { const b = fs.readFileSync(p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }; const v = new Float32Array(baca(`${S}geo/${g}.${j}.v`)), i = new Uint32Array(baca(`${S}geo/${g}.${j}.i`)); const f = v.length / nv;
  const P = new Int16Array(nv * 3), N = new Int8Array(nv * 3), U = new Uint16Array(nv * 2), C = new Uint8Array(nv * 4); const tek = ['lantai', 'kayu', 'teraso'].includes(j); const T = tek ? new Float32Array(nv * 2) : new Uint16Array(nv * 2);
  for (let k = 0; k < nv; k++) { const o = k * f; for (let a = 0; a < 3; a++) { P[k * 3 + a] = Math.round(v[o + a] / SK * 32767); N[k * 3 + a] = Math.round(v[o + 3 + a] * 127); }
    for (let a = 0; a < 2; a++) { const x = a && (tek || ['teks', 'layar'].includes(j)) ? 1 - v[o + 6 + a] : v[o + 6 + a]; T[k * 2 + a] = tek ? x : Math.round(Math.min(1, Math.max(0, x)) * 65535); U[k * 2 + a] = Math.round(Math.min(1, Math.max(0, a ? 1 - v[o + 8 + a] : v[o + 8 + a])) * 65535); } // v dibalik: gambar dibaca dari atas (aturan glTF)
    for (let a = 0; a < 4; a++) C[k * 4 + a] = Math.round(Math.min(1, Math.max(0, v[o + 10 + a])) * 255); }
  const acc = (t, a, n) => doc.createAccessor().setType(t).setArray(a).setNormalized(n).setBuffer(buf);
  const p = doc.createPrimitive().setIndices(acc('SCALAR', nv < 65536 ? new Uint16Array(i) : i, false)).setAttribute('POSITION', acc('VEC3', P, true)).setAttribute('NORMAL', acc('VEC3', N, true)).setAttribute('TEXCOORD_0', acc('VEC2', T, !tek)).setAttribute('COLOR_0', acc('VEC4', C, true));
  if (!['kaca', 'lampu', 'layar', 'bayang'].includes(j)) p.setAttribute('TEXCOORD_1', acc('VEC2', U, true));
  p.setMaterial(doc.getRoot().listMaterials().find((m) => m.getName() === j) ?? doc.createMaterial(j));
  sc.addChild(doc.createNode(`${g}.${j}`).setScale([SK, SK, SK]).setMesh(doc.createMesh(`${g}.${j}`).addPrimitive(p)));
}
await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'size' })); doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }); await io.write(S + 'kafe.glb', doc); console.log('GLB', (fs.statSync(S + 'kafe.glb').size / 1024).toFixed(0) + ' KB');
