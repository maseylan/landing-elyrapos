import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, CubeCamera, CustomToneMapping, HalfFloatType, LinearFilter, Matrix4, Mesh, MeshBasicMaterial,
  NoColorSpace, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points, Quaternion, Raycaster, RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace,
  Texture, Vector2, Vector3, WebGLCubeRenderTarget, WebGLRenderer, type IUniform, type Material, type Object3D, type WebGLRenderTarget,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { CDN } from "@/lib/image-loader";
import { bahanBayang, bahanBerkas, bahanKaca, bahanLampu, bahanLuar, bahanPantul, bahanPendar, bahanRuang, bahanStruk, cahaya } from "./bahan";
import { ASET, SKALA_CAHAYA, type Meja } from "./menu";

const LATAR = "#0a1b1e";
const STATUS = { kosong: new Color(0.09, 1, 0.5), terisi: new Color(1, 0.27, 0.1), dipesan: new Color(1, 0.6, 0.1) } as const;

// Koordinat mengikuti model Blender: x kanan, y menjauh, z atas
const b = (x: number, y: number, z: number) => new Vector3(x, z, -y);
const LAMPU_MEJA = [[2.14, 6.56, 0.9], [3.74, 6.56, 0.9], [5.34, 6.56, 0.9], [2.95, 3.75, 0.9], [5.65, 3.7, 0.9], [4.35, 1.45, 0.9], [0.24, 2.8, 1.225]].map(([x, y, z]) => b(x, y, z));
const LAMPU_RUANG = [[7.98, 2.2, 2.96, 1.15], [7.98, 3.95, 2.96, 1.15], [7.98, 5.7, 2.96, 1.15], [4.62, 7.47, 2.1, 0.8]];
const PUSAT_MEJA = [[1.9, 6.32, 0.6], [3.5, 6.32, 0.6], [5.1, 6.32, 0.6], [2.95, 3.75, 0.8], [5.65, 3.7, 0.9], [4.35, 1.45, 0.75]];
const MINUMAN_PANAS = [[1, 3.33, 6.42], [2, 5.2, 6.42], [4, 5.98, 3.6], [4, 5.32, 3.58], [5, 4.61, 1.57]];

/** Bidang tempat tulisan menempel: arah kanan, arah bawah, dan piksel per meter. */
const BIDANG: Record<string, [Vector3, Vector3, number]> = {
  papan: [b(1, 0, 0), b(0, 0, -1), 200],
  rak: [b(0, -1, 0), b(0, 0, -1), 400],
  meja: [b(1, 0, 0), b(0, -1, 0), 200],
};

/** Sudut kamera tiap bab: posisi, titik pandang, sudut lebar, geser layar (satuan tinggi layar), waktu 0 senja sampai 1 malam. */
type Sudut = { dari: Vector3; arah: Quaternion; fov: number; gx: number; gy: number };
const sudut = (dari: number[], ke: number[], fov: number, gx: number, gy: number): Sudut => {
  const p = b(dari[0], dari[1], dari[2]);
  return { dari: p, arah: new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(p, b(ke[0], ke[1], ke[2]), new Vector3(0, 1, 0))), fov, gx, gy };
};
const LEBAR = [
  sudut([1.0, -5.0, 3.7], [5.9, 4.2, 1.35], 32, -0.19, 0.11),
  sudut([6.9, 4.18, 2.05], [10.1, 4.02, 1.84], 40, -0.4, -0.01),
  sudut([4.6, -0.7, 15.4], [4.6, 3.7, 0], 32, -0.24, 0.02),
  sudut([9.1, 3.42, 1.67], [7.95, 3.8, 1.32], 43, -0.2, 0.02),
  sudut([3.4, 3.95, 1.5], [0.2, 4.12, 1.5], 41, -0.22, 0.14),
];
const TEGAK = [
  sudut([2.6, -6.4, 4.7], [5.6, 4.2, 1.5], 44, 0, 0.165),
  sudut([6.9, 4.68, 2.1], [10.1, 4.6, 1.9], 52, 0, -0.14),
  sudut([4.1, -0.6, 21], [4.1, 3.7, 0], 34, 0, -0.12),
  sudut([9.25, 3.5, 1.72], [7.95, 3.74, 1.3], 56, 0, -0.12),
  sudut([4.6, 4.0, 1.75], [0.2, 4.0, 1.5], 52, 0, -0.13),
];
// Titik kendali supaya kamera mundur dan naik melewati ruangan, bukan menembus dinding kosong
const LEWAT = [null, b(1.6, -1.6, 5.2), b(9.6, 0.6, 7.5), null];
const WAKTU = [0, 0.1, 0.24, 0.42, 1];

// Warna cahaya sepanjang hari: [waktu, matahari, langit, lampu]
const HARI: [number, number[], number[], number[]][] = [
  [0, [2.6, 1.28, 0.55], [1.0, 0.95, 1.5], [1.1, 0.72, 0.37]],
  [0.24, [1.9, 0.72, 0.3], [0.9, 0.78, 1.45], [1.25, 0.82, 0.42]],
  [0.42, [0.75, 0.22, 0.12], [0.62, 0.55, 1.35], [1.45, 0.93, 0.46]],
  [0.7, [0, 0, 0], [0.2, 0.28, 0.75], [1.0, 0.62, 0.3]],
  [1, [0.24, 0.36, 0.7], [0.24, 0.38, 0.95], [0.13, 0.075, 0.034]],
];

// Warna rata-rata tiap tekstur, untuk pantulan
const RATA: Record<string, Color> = { v: new Color(1, 1, 1), lantai: new Color(0.27, 0.12, 0.06), kayu: new Color(0.33, 0.16, 0.08), teraso: new Color(0.62, 0.55, 0.46), teks: new Color(0.3, 0.25, 0.2) };

const EMAS = new Color(0.03, 0.02, 0.012);

const halus = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const jepit = (x: number, a = 0, c = 1) => Math.min(c, Math.max(a, x));

export type Kafe = { setMeja: (meja: Meja, langsung?: boolean) => void; pilih: (nomor: number) => void; tutup: () => void };
type Opsi = { tenang: boolean; akar: HTMLElement; hud: HTMLElement; onPilih: (nomor: number) => void; onSiap: () => void };

export async function buatKafe(wadah: HTMLElement, opsi: Opsi): Promise<Kafe> {
  // Tanpa kartu grafis (dihitung prosesor) lebih baik memakai gambar diam
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  renderer.toneMapping = CustomToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  const layar = renderer.domElement;
  layar.setAttribute("aria-hidden", "true");
  layar.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y";

  const tekstur = async (nama: string, data = false, ulang = false) => {
    const r = await fetch(nama.startsWith("http") ? nama : `${ASET}/${nama}.avif`);
    if (!r.ok) throw new Error(`${nama}: ${r.status}`);
    // ImageBitmap dibuka di luar jalur utama, jadi halaman tidak tersendat
    const t = new Texture(await createImageBitmap(await r.blob()));
    t.flipY = false;
    t.needsUpdate = true;
    t.colorSpace = data ? NoColorSpace : SRGBColorSpace;
    if (data) {
      t.generateMipmaps = false;
      t.minFilter = LinearFilter;
    } else t.anisotropy = 8;
    if (ulang) t.wrapS = t.wrapT = RepeatWrapping;
    return t;
  };
  const [model, matahari, langit, lampu, meja, lantai, kayu, teraso, teks, kasir, laporan] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${ASET}/kafe.glb`),
    tekstur("cahaya-matahari", true),
    tekstur("cahaya-langit", true),
    tekstur("cahaya-lampu", true),
    tekstur("cahaya-meja", true),
    tekstur("lantai", false, true),
    tekstur("kayu", false, true),
    tekstur("teraso", false, true),
    tekstur("teks"),
    tekstur(`${CDN}/layar-kasir-1920.avif`),
    tekstur("laporan"),
  ]);
  Object.assign(cahaya.uMatahari, { value: matahari });
  Object.assign(cahaya.uLangit, { value: langit });
  Object.assign(cahaya.uLampu, { value: lampu });
  Object.assign(cahaya.uMeja, { value: meja });
  cahaya.uTitik.value = LAMPU_MEJA;
  // Warna latar dipakai mentah di shader (sudah sRGB)
  cahaya.uLatar.value.setStyle(LATAR, NoColorSpace);

  const scene = new Scene();
  scene.background = new Color(LATAR);
  const camera = new PerspectiveCamera(32, 1, 0.05, 80);

  // ---------- bahan ----------
  const muncul: IUniform<number>[] = Array.from({ length: 6 }, () => ({ value: 0 }));
  const terisi = muncul.map(() => 0);
  const grafik = { value: 0 };
  const peta = { value: 0 }; // 1 saat denah dilihat dari atas
  const keluar = { value: 0 };
  const waktu = { value: 0 };
  const detik = { value: 0 };
  const warnaBerkas = { value: new Color() };
  const bersama: Record<string, Material> = {
    v: bahanRuang({ jenis: "v" }),
    lantai: bahanRuang({ jenis: "lantai", peta: lantai, kasar: 0.4 }),
    kayu: bahanRuang({ jenis: "kayu", peta: kayu, kasar: 0.46 }),
    teraso: bahanRuang({ jenis: "teraso", peta: teraso, kasar: 0.2 }),
    teks: bahanRuang({ jenis: "teks", peta: teks, kasar: 0.75 }),
    kaca: bahanKaca(),
  };
  const kap = LAMPU_MEJA.map(() => bahanLampu(new Color()));
  const lampuRuang = bahanLampu(new Color());
  const layarKasir = new MeshBasicMaterial({ map: kasir, toneMapped: false });
  const layarLaporan = new MeshBasicMaterial({ map: laporan, toneMapped: false });
  layarLaporan.transparent = kap[6].transparent = true;
  // Ruangan versi ringan untuk difoto sebagai pantulan
  const kecil = new Scene();
  model.scene.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    (m.material as Material).dispose();
    const [grup, jenis] = m.name.includes(".") ? m.name.split(".") : [m.name.replace(/(kaca|bayang|layar|lampu|teks|v)$/, ""), m.name.match(/(kaca|bayang|layar|lampu|teks|kayu|lantai|teraso|v)$/)?.[1] ?? "v"];
    const nomor = Number(grup.match(/\d+$/)?.[0] ?? 0) - 1;
    if (jenis === "layar") m.material = grup === "layar2" ? layarLaporan : layarKasir;
    else if (jenis === "lampu") m.material = grup.startsWith("kap") ? kap[nomor] : lampuRuang;
    else if (grup.startsWith("sajian")) m.material = jenis === "bayang" ? bahanBayang(muncul[nomor]) : jenis === "kaca" ? bahanKaca(muncul[nomor]) : bahanRuang({ jenis, muncul: muncul[nomor] });
    else if (grup === "grafik") m.material = bahanRuang({ jenis, muncul: grafik });
    else if (grup === "struk") m.material = bahanStruk(teks, keluar);
    else m.material = bersama[jenis] ?? bersama.v;
    if (jenis === "bayang") m.renderOrder = 1;
    if (jenis === "kaca") m.renderOrder = 3;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    if (grup === "statis" || jenis === "lampu" || jenis === "layar") {
      if (jenis === "kaca") return;
      const c = new Mesh(m.geometry, jenis === "lampu" || jenis === "layar" ? m.material : bahanPantul(RATA[jenis] ?? RATA.v));
      m.matrix.decompose(c.position, c.quaternion, c.scale);
      kecil.add(c);
    }
  });
  scene.add(model.scene);

  // ---------- luar jendela, berkas cahaya, debu, uap ----------
  const luar = new Mesh(new PlaneGeometry(60, 24), bahanLuar(waktu));
  luar.position.copy(b(-16, 3.8, 6));
  luar.rotation.y = Math.PI / 2;
  scene.add(luar);
  kecil.add(luar.clone());

  const arahBerkas = b(Math.cos(0.436) * Math.cos(0.244), Math.cos(0.436) * Math.sin(0.244), -Math.sin(0.436));
  const titikBerkas: number[] = [];
  const uvBerkas: number[] = [];
  for (const y of [1.35, 3.8, 6.25])
    for (const dy of [-0.6, -0.3, 0, 0.3, 0.6]) {
      const sudutnya = [b(0.02, y + dy, 1.1), b(0.02, y + dy, 3.2)].flatMap((p) => [p, p.clone().addScaledVector(arahBerkas, 6.5)]);
      const uv = [[0, 0], [0, 1], [1, 0], [1, 1]];
      for (const i of [0, 1, 2, 2, 1, 3]) {
        titikBerkas.push(...sudutnya[i].toArray());
        uvBerkas.push(...uv[i]);
      }
    }
  const geoBerkas = new BufferGeometry();
  geoBerkas.setAttribute("position", new BufferAttribute(new Float32Array(titikBerkas), 3));
  geoBerkas.setAttribute("uv", new BufferAttribute(new Float32Array(uvBerkas), 2));
  const berkas = new Mesh(geoBerkas, bahanBerkas(warnaBerkas));
  berkas.renderOrder = 4;
  scene.add(berkas);

  let benih = 7;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
  const debu = new Points(
    new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(Array.from({ length: 170 }, () => [0.4 + acak() * 7, 0.3 + acak() * 2.6, -0.6 - acak() * 6.4]).flat()), 3)),
    new ShaderMaterial({
      uniforms: { uDetik: detik, uW: warnaBerkas },
      vertexShader: `uniform float uDetik; varying float vA;
void main() { vec3 p = position; float f = p.x * 7.0 + p.z * 3.0; p += vec3( sin( uDetik * 0.11 + f ), sin( uDetik * 0.17 + f * 1.7 ) * 0.6, cos( uDetik * 0.13 + f ) ) * 0.28;
vec4 v = modelViewMatrix * vec4( p, 1.0 ); vA = 0.35 + 0.65 * sin( uDetik * 0.5 + f * 2.0 ) * sin( uDetik * 0.31 + f ); gl_PointSize = 15.0 / - v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform vec3 uW; varying float vA; void main() { float d = length( gl_PointCoord - 0.5 ) * 2.0; gl_FragColor = vec4( uW * 5.0 * max( 0.0, vA ) * pow( max( 0.0, 1.0 - d ), 1.5 ), 1.0 ); }`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  debu.visible = !opsi.tenang;
  scene.add(debu);

  // Titik, jari-jari pendar, dan kuat intinya: inti yang kuat melarutkan tepi bola lampu
  const titikLampu = [...LAMPU_MEJA.map((p) => [p, 0.62, 0.9] as const), ...LAMPU_RUANG.map(([x, y, z, r]) => [b(x, y, z), r, 2.6] as const)];
  const warnaPendar = { value: titikLampu.map(() => new Color(0, 0, 0)) };
  const enam = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
  const geoPendar = new BufferGeometry();
  geoPendar.setAttribute("position", new BufferAttribute(new Float32Array(titikLampu.flatMap(([p]) => enam.flatMap(() => p.toArray()))), 3));
  geoPendar.setAttribute("pojok", new BufferAttribute(new Float32Array(titikLampu.flatMap(() => enam.flat())), 2));
  geoPendar.setAttribute("sifat", new BufferAttribute(new Float32Array(titikLampu.flatMap(([, r, inti], i) => enam.flatMap(() => [i, r, inti]))), 3));
  const pendar = new Mesh(geoPendar, bahanPendar(warnaPendar, titikLampu.length));
  pendar.frustumCulled = false;
  pendar.renderOrder = 6;
  scene.add(pendar);

  const geoUap = new PlaneGeometry(0.1, 0.26, 1, 1).translate(0, 0.13, 0);
  const uap = MINUMAN_PANAS.map(([n, x, y], i) => {
    const m = new Mesh(
      geoUap,
      new ShaderMaterial({
        uniforms: { uDetik: detik, uMuncul: muncul[n], uF: { value: i * 3.7 } },
        vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }",
        fragmentShader: `varying vec2 vUv; uniform float uDetik, uMuncul, uF;
void main() { float y = vUv.y; float x = ( vUv.x - 0.5 ) * 2.0 + sin( y * 7.0 - uDetik * 1.3 + uF ) * 0.32 * y + sin( y * 13.0 - uDetik * 2.1 + uF * 2.0 ) * 0.12;
float a = exp( - x * x * ( 26.0 - 18.0 * y ) ) * smoothstep( 0.0, 0.15, y ) * pow( 1.0 - y, 1.5 ) * ( 0.6 + 0.4 * sin( uDetik * 0.7 + uF ) );
gl_FragColor = vec4( vec3( 1.0, 0.93, 0.85 ), a * 0.34 * smoothstep( 0.8, 1.0, uMuncul ) ); }`,
        transparent: true,
        depthWrite: false,
      }),
    );
    m.position.copy(b(x, y, 0.83));
    m.renderOrder = 5;
    m.visible = !opsi.tenang;
    scene.add(m);
    return m;
  });

  // Bidang tak terlihat untuk mengetuk meja
  const bidang = PUSAT_MEJA.map(([x, y, r], i) => {
    const m = new Mesh(new SphereGeometry(r, 10, 8), new MeshBasicMaterial({ visible: false }));
    m.position.copy(b(x, y, 0.6));
    m.userData.nomor = i + 1;
    scene.add(m);
    return m;
  });

  // ---------- pantulan: ruangan difoto dari tengah, dibuat ulang saat cahayanya berubah ----------
  const pmrem = new PMREMGenerator(renderer);
  const sasaranKubus = new WebGLCubeRenderTarget(128, { type: HalfFloatType });
  const kameraKubus = new CubeCamera(0.1, 40, sasaranKubus);
  kameraKubus.position.copy(b(5.2, 3.2, 1.7));
  let pantulan: WebGLRenderTarget | null = null;
  let waktuPantulan = -1;
  const buatPantulan = () => {
    const lama = pantulan;
    kameraKubus.update(renderer, kecil);
    pantulan = pmrem.fromCubemap(sasaranKubus.texture);
    scene.environment = pantulan.texture;
    lama?.dispose();
    waktuPantulan = waktu.value;
  };
  // Ukurannya harus sama dengan foto pantulan supaya shader tidak disusun dua kali
  scene.environment = pmrem.fromScene(new Scene(), 0, 0.1, 100, { size: 128 }).texture;

  // ---------- cahaya mengikuti waktu ----------
  const warnaMeja = LAMPU_MEJA.map(() => new Color(0, 0, 0));
  const kuatMeja = LAMPU_MEJA.map(() => 1);
  const aturCahaya = (t: number) => {
    let i = 0;
    while (i < HARI.length - 2 && t > HARI[i + 1][0]) i++;
    const [t0, m0, l0, p0] = HARI[i];
    const [t1, m1, l1, p1] = HARI[i + 1];
    const u = jepit((t - t0) / (t1 - t0));
    const campur = (x: number[], y: number[]) => x.map((v, k) => v + (y[k] - v) * u) as [number, number, number];
    cahaya.uWMatahari.value.setRGB(...campur(m0, m1)).multiplyScalar(SKALA_CAHAYA.matahari);
    cahaya.uWLangit.value.setRGB(...campur(l0, l1)).multiplyScalar(SKALA_CAHAYA.langit);
    const p = campur(p0, p1);
    cahaya.uWLampu.value.setRGB(...p).multiplyScalar(SKALA_CAHAYA.lampu);
    lampuRuang.color.setRGB(p[0] * 5 + 0.02, p[1] * 3.9 + 0.018, p[2] * 2.9 + 0.016);
    warnaBerkas.value.setRGB(...campur(m0, m1)).multiply(EMAS);
    for (let k = 7; k < titikLampu.length; k++) warnaPendar.value[k].setRGB(p[0] * 0.42, p[1] * 0.36, p[2] * 0.3);
    const buka = 1 - jepit((t - 0.5) / 0.35);
    warnaMeja.forEach((w, k) => {
      const malam = k === 6;
      const kuat = malam ? jepit((t - 0.45) / 0.4) : buka * kuatMeja[k];
      cahaya.uWarna.value[k].copy(w).multiplyScalar(kuat * (malam ? 6 : 2.3 + peta.value * 5) * SKALA_CAHAYA.meja);
      kap[k].color.copy(w).multiplyScalar(kuat * 3.4).addScalar(0.03 + kuat * 0.2);
      warnaPendar.value[k].copy(w).multiplyScalar(kuat * (0.3 + peta.value * 0.12));
    });
    const redup = 1 - 0.42 * jepit((t - 0.3) / 0.7);
    layarKasir.color.setScalar(0.94 * redup);
    layarLaporan.color.setScalar(0.8);
    // Tablet dan lampu malam ikut larut bersama dinding jendela di denah
    layarLaporan.opacity = kap[6].opacity = 1 - cahaya.uKiri.value;
    waktu.value = t;
  };
  warnaMeja[6].setRGB(1, 0.42, 0.14);

  // ---------- kamera mengikuti gulir ----------
  const bagian = [...opsi.akar.querySelectorAll<HTMLElement>("[data-bab]")];
  const label = [...opsi.hud.querySelectorAll<HTMLElement>("[data-titik]")].map((el) => ({
    el,
    titik: b(...(el.dataset.titik!.split(",").map(Number) as [number, number, number])),
    bidang: BIDANG[el.dataset.bidang ?? ""],
    bab: [Number(el.dataset.di)],
  }));
  const keLayar = new Matrix4();
  const tempel = new Matrix4();
  const panel = [...opsi.akar.querySelectorAll<HTMLElement>("[data-di]:not([data-titik])")].map((el) => ({ el, bab: [Number(el.dataset.di)] }));
  let tengah: number[] = [];
  let lebar = 1;
  let tinggi = 1;
  let sempit = false;
  let tujuan = 0;
  let kini = -1;
  const penunjuk = new Vector2();
  const geser = new Vector2();
  const v = new Vector3();

  const bacaGulir = () => {
    const y = scrollY + innerHeight / 2;
    let i = 0;
    while (i < tengah.length - 2 && y > tengah[i + 1]) i++;
    tujuan = jepit(i + (y - tengah[i]) / (tengah[i + 1] - tengah[i]), 0, tengah.length - 1);
    if (opsi.tenang) tujuan = Math.round(tujuan);
  };
  /** Kamera diam sebentar di tiap bab, lalu bergerak halus ke bab berikutnya. */
  const tahan = (p: number) => {
    const i = Math.min(Math.floor(p), bagian.length - 2);
    return i + halus(jepit((p - i - 0.2) / 0.6));
  };
  const bobot = (p: number, bab: number[]) => Math.max(...bab.map((x) => jepit(1 - (Math.abs(p - x) - 0.12) / 0.26)));

  const aturKamera = (p: number) => {
    const s = sempit ? TEGAK : LEBAR;
    const q = tahan(p);
    const i = Math.min(Math.floor(q), s.length - 2);
    const u = q - i;
    const x = s[i];
    const y = s[i + 1];
    camera.position.lerpVectors(x.dari, y.dari, u);
    const lewat = LEWAT[i];
    if (lewat) camera.position.multiplyScalar(0).addScaledVector(x.dari, (1 - u) ** 2).addScaledVector(lewat, 2 * u * (1 - u)).addScaledVector(y.dari, u * u);
    if (i === 3) camera.position.y += Math.sin(Math.PI * u) * 0.35;
    // Pandangan menunduk lebih dulu saat naik ke denah
    camera.quaternion.slerpQuaternions(x.arah, y.arah, i === 1 ? 1 - (1 - u) ** 2.2 : u);
    const dekat = 0.35 + camera.position.y * 0.05;
    v.set(geser.x * dekat, -geser.y * dekat * 0.5, 0).applyQuaternion(camera.quaternion);
    camera.position.add(v);
    camera.rotateY(-geser.x * 0.02);
    camera.fov = x.fov + (y.fov - x.fov) * u;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = (2 * (x.gx + (y.gx - x.gx) * u) * tinggi) / lebar;
    camera.projectionMatrix.elements[9] = 2 * (x.gy + (y.gy - x.gy) * u);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();

    peta.value = jepit(1 - Math.abs(q - 2) * 1.6);
    // Di denah, sajian menghilang supaya nomor mejanya terbaca
    const terlihatDiMeja = 1 - jepit((peta.value - 0.45) / 0.45);
    muncul.forEach((m, k) => (m.value = terisi[k] * terlihatDiMeja));
    aturCahaya(WAKTU[i] + (WAKTU[i + 1] - WAKTU[i]) * u);
    // Di dalam ruangan tepi depan tidak perlu dilarutkan
    cahaya.uKiri.value = sempit ? 0 : jepit((peta.value - 0.4) / 0.5);
    cahaya.uTepi.value = i === 0 ? 1 - u : i === 1 ? u : i === 2 ? 1 - u : 0;
    grafik.value = jepit((p - 3.45) / 0.5);
    keluar.value = jepit((p - 2.5) / 0.5);

    for (const l of label) {
      let o = bobot(p, l.bab);
      v.copy(l.titik).project(camera);
      const px = ((v.x + 1) / 2) * lebar;
      const py = ((1 - v.y) / 2) * tinggi;
      if (l.bidang) {
        // Satu piksel tulisan = 1/skala meter di bidangnya, jadi perspektifnya sama dengan bendanya
        const [ux, uy, skala] = l.bidang;
        const e = tempel
          .set(ux.x / skala, uy.x / skala, 0, l.titik.x, ux.y / skala, uy.y / skala, 0, l.titik.y, ux.z / skala, uy.z / skala, 0, l.titik.z, 0, 0, 0, 1)
          .premultiply(camera.matrixWorldInverse)
          .premultiply(camera.projectionMatrix)
          .premultiply(keLayar).elements;
        l.el.style.transform = `matrix3d(${[e[0], e[1], 0, e[3], e[4], e[5], 0, e[7], 0, 0, e[15], 0, e[12], e[13], 0, e[15]].map((n) => (n / e[15]).toFixed(7)).join()})`;
      } else {
        // Label meja yang terpotong tepi layar disembunyikan
        if (px < 24 || px > lebar - 24) o = 0;
        l.el.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`;
      }
      l.el.style.opacity = o.toFixed(3);
      l.el.style.visibility = o < 0.02 || v.z > 1 ? "hidden" : "visible";
    }
    for (const l of panel) {
      const o = bobot(p, l.bab);
      l.el.style.opacity = o.toFixed(3);
      l.el.style.visibility = o < 0.02 ? "hidden" : "visible";
    }
  };

  // ---------- putaran gambar ----------
  type Gerak = { mulai: number; lama: number; langkah: (t: number) => void };
  let gerak: Gerak[] = [];
  let raf = 0;
  let terlihat = false; // baru menggambar setelah semua shader siap
  let siap = false;
  let lalu = 0;
  let lambat = 0;
  const jalankan = (lama: number, langkah: (t: number) => void) => {
    if (opsi.tenang) langkah(1);
    else {
      gerak.push({ mulai: performance.now(), lama, langkah });
      langkah(0);
    }
    bangun();
  };
  function bangun() {
    if (!raf && terlihat) raf = requestAnimationFrame(putar);
  }
  function putar(waktuKini: number) {
    raf = 0;
    const dt = Math.min(0.05, (waktuKini - lalu) / 1000);
    const sibuk = gerak.length > 0 || Math.abs(tujuan - kini) > 0.0006 || geser.distanceTo(penunjuk) > 0.004;
    // Kalau hanya debu dan uap yang bergerak, cukup 30 gambar per detik
    if (!sibuk && siap && !opsi.tenang && waktuKini - lalu < 30) {
      raf = requestAnimationFrame(putar);
      return;
    }
    lalu = waktuKini;
    detik.value += dt;
    gerak = gerak.filter((g) => {
      const t = jepit((waktuKini - g.mulai) / g.lama);
      g.langkah(t);
      return t < 1;
    });
    const lama = kini;
    kini = kini < 0 || opsi.tenang ? tujuan : kini + (tujuan - kini) * (1 - Math.exp(-dt * 9));
    if (Math.abs(tujuan - kini) < 0.0006) kini = tujuan;
    geser.lerp(penunjuk, 1 - Math.exp(-dt * 4));
    aturKamera(kini);
    if (Math.abs(waktu.value - waktuPantulan) > 0.09 || (waktu.value !== waktuPantulan && lama === kini)) buatPantulan();
    for (const m of uap) m.quaternion.copy(camera.quaternion);
    renderer.render(scene, camera);
    if (!siap) {
      siap = true;
      opsi.onSiap();
    } else if (sibuk && dt > 0.03 && ++lambat === 40 && renderer.getPixelRatio() > 1) {
      // Perangkat pelan: turunkan ketajaman sekali
      renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() * 0.75));
    }
    if (sibuk || !opsi.tenang) bangun();
  }

  const ukur = () => {
    const w = wadah.clientWidth;
    const h = wadah.clientHeight;
    if (!w || !h) return;
    lebar = w;
    tinggi = h;
    keLayar.set(w / 2, 0, 0, w / 2, 0, -h / 2, 0, h / 2, 0, 0, 1, 0, 0, 0, 0, 1);
    sempit = w / h < 1.05;
    renderer.setPixelRatio(Math.min(devicePixelRatio, sempit ? 2 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    tengah = bagian.map((el) => {
      const r = el.getBoundingClientRect();
      return r.top + scrollY + r.height / 2;
    });
    bacaGulir();
    kini = -1;
    bangun();
  };
  const ro = new ResizeObserver(ukur);
  const io = new IntersectionObserver(([e]) => {
    terlihat = e.isIntersecting;
    if (terlihat) {
      lalu = performance.now();
      bangun();
    }
  });
  const onGulir = () => {
    bacaGulir();
    bangun();
  };
  const sinar = new Raycaster();
  const cari = (e: PointerEvent | MouseEvent) => {
    if (kini > 0.45 && Math.abs(kini - 2) > 0.45) return undefined;
    const k = layar.getBoundingClientRect();
    sinar.setFromCamera(new Vector2(((e.clientX - k.left) / k.width) * 2 - 1, -((e.clientY - k.top) / k.height) * 2 + 1), camera);
    return sinar.intersectObjects(bidang)[0]?.object.userData.nomor as number | undefined;
  };
  const onGerak = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    layar.style.cursor = cari(e) ? "pointer" : "";
    if (opsi.tenang) return;
    penunjuk.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    bangun();
  };
  const onKlik = (e: MouseEvent) => {
    const n = cari(e);
    if (n) opsi.onPilih(n);
  };
  // Shader disusun di belakang layar; sementara itu poster tetap tampil dan halaman tetap lancar
  wadah.appendChild(layar);
  ukur();
  aturCahaya(0);
  for (const t of [matahari, langit, lampu, meja, lantai, kayu, teraso, teks, kasir, laporan]) {
    renderer.initTexture(t);
    await new Promise((r) => setTimeout(r));
  }
  renderer.setRenderTarget(sasaranKubus);
  const pantul = renderer.compileAsync(kecil, kameraKubus.children[0] as PerspectiveCamera);
  renderer.setRenderTarget(null);
  await Promise.all([pantul, renderer.compileAsync(scene, camera)]);
  ro.observe(wadah);
  io.observe(wadah);
  addEventListener("scroll", onGulir, { passive: true });
  addEventListener("pointermove", onGerak, { passive: true });
  layar.addEventListener("click", onKlik);

  return {
    setMeja(m, langsung = false) {
      const i = m.nomor - 1;
      const dari = warnaMeja[i].clone();
      const ke = STATUS[m.status];
      const warnai = (t: number) => warnaMeja[i].lerpColors(dari, ke, t);
      const awal = terisi[i];
      const akhir = m.status === "terisi" ? 1 : 0;
      const isi = (t: number) => (terisi[i] = awal + (akhir - awal) * t);
      if (langsung) {
        warnai(1);
        isi(1);
      } else {
        jalankan(600, warnai);
        if (awal !== akhir) jalankan(akhir ? 1300 : 420, isi);
      }
      bangun();
    },
    pilih(nomor) {
      const awal = [...kuatMeja];
      jalankan(400, (t) => kuatMeja.forEach((_, i) => (kuatMeja[i] = awal[i] + ((i === nomor - 1 ? 1.75 : 0.85) - awal[i]) * t)));
    },
    tutup() {
      cancelAnimationFrame(raf);
      terlihat = false;
      ro.disconnect();
      io.disconnect();
      removeEventListener("scroll", onGulir);
      removeEventListener("pointermove", onGerak);
      scene.traverse((o: Object3D) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        for (const x of [m.material].flat()) x?.dispose();
      });
      for (const t of [matahari, langit, lampu, meja, lantai, kayu, teraso, teks, kasir, laporan]) t.dispose();
      pantulan?.dispose();
      sasaranKubus.dispose();
      pmrem.dispose();
      renderer.dispose();
      layar.remove();
    },
  };
}
