import {
  ACESFilmicToneMapping, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, 
  CylinderGeometry, DirectionalLight, Fog, Group, HemisphereLight, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Raycaster,
  RepeatWrapping, RingGeometry, Scene, SphereGeometry, SpotLight, SRGBColorSpace, TextureLoader, TorusGeometry,
  TubeGeometry, Vector2, Vector3, WebGLRenderer, AdditiveBlending, type Material, type Object3D, type Texture,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { CDN } from "@/lib/image-loader";
import type { Item, Meja } from "./menu";

const WARNA = { kosong: "#23cc91", terisi: "#ff7a4d", dipesan: "#ffc857" } as const;
const LATAR = "#0b1c19";

const DENAH: { x: number; z: number; r: number; kursi: number; bulat: boolean }[] = [
  { x: -2.3, z: -2.2, r: 0.55, kursi: 2, bulat: true },
  { x: 1.1, z: -2.1, r: 0.72, kursi: 4, bulat: false },
  { x: -3.0, z: 0.9, r: 0.78, kursi: 4, bulat: true },
  { x: -0.1, z: 1.0, r: 0.72, kursi: 4, bulat: false },
  { x: 2.45, z: 0.75, r: 0.55, kursi: 2, bulat: true },
];

const TINGGI_MEJA = 0.76;

function kanvas(w: number, h: number, gambar: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  gambar(el.getContext("2d")!);
  const t = new CanvasTexture(el);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function acak(benih: number) {
  let s = benih;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function teksturKayu(dasar: [number, number, number], papan: number) {
  const r = acak(11);
  const t = kanvas(1024, 1024, (c) => {
    const h = 1024 / papan;
    for (let i = 0; i < papan; i++) {
      let x = -r() * 500;
      while (x < 1024) {
        const w = 380 + r() * 260;
        const k = 0.82 + r() * 0.34;
        c.fillStyle = `rgb(${dasar.map((v) => Math.round(v * k)).join(",")})`;
        c.fillRect(x, i * h, w, h);
        for (let g = 0; g < 22; g++) {
          c.strokeStyle = `rgba(30,14,6,${0.04 + r() * 0.1})`;
          c.lineWidth = 0.6 + r() * 1.4;
          const y = i * h + r() * h;
          c.beginPath();
          c.moveTo(x, y);
          c.bezierCurveTo(x + w * 0.3, y + r() * 7 - 3, x + w * 0.6, y + r() * 7 - 3, x + w, y);
          c.stroke();
        }
        c.fillStyle = "rgba(12,6,3,.55)";
        c.fillRect(x + w - 1.5, i * h, 2.5, h);
        x += w;
      }
      c.fillStyle = "rgba(12,6,3,.6)";
      c.fillRect(0, i * h, 1024, 2.5);
    }
  });
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

// Pudar mulus sampai nol supaya tidak ada tepi lingkaran yang terlihat
function teksturCahaya(warna: string) {
  return kanvas(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (let i = 0; i <= 16; i++) {
      const p = i / 16;
      g.addColorStop(p, `rgba(${warna},${Math.pow(Math.cos((p * Math.PI) / 2), 3).toFixed(4)})`);
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}

function teksturSenja() {
  const r = acak(5);
  return kanvas(1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#1c2f55");
    g.addColorStop(0.42, "#6b4a78");
    g.addColorStop(0.68, "#e0785a");
    g.addColorStop(0.86, "#ffc07a");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    for (const [warna, dasar, tinggi, lebar] of [["#8a5468", 390, 120, 60], ["#3a2c4c", 450, 170, 78]] as const) {
      let x = 0;
      while (x < 1024) {
        const w = lebar * (0.5 + r());
        const h = tinggi * (0.3 + r() * 0.8);
        c.fillStyle = warna;
        c.fillRect(x, dasar - h, w, 512);
        if (tinggi > 150) {
          c.fillStyle = "rgba(255,214,140,.85)";
          for (let wy = dasar - h + 12; wy < 490; wy += 18)
            for (let wx = x + 8; wx < x + w - 10; wx += 15) if (r() > 0.6) c.fillRect(wx, wy, 6, 8);
        }
        x += w + 3;
      }
    }
  });
}

function teksturPapanMenu() {
  return kanvas(640, 820, (c) => {
    c.fillStyle = "#15211e";
    c.fillRect(0, 0, 640, 820);
    c.fillStyle = "#f6e9d2";
    c.textAlign = "center";
    c.font = "800 68px 'Plus Jakarta Sans', sans-serif";
    c.fillText("Kopi Senja", 320, 112);
    c.fillStyle = "#23cc91";
    c.fillRect(250, 146, 140, 6);
    c.font = "600 36px 'Plus Jakarta Sans', sans-serif";
    [["Kopi Susu Gula Aren", "22"], ["Cafe Latte", "28"], ["Matcha Latte", "30"], ["Es Teh Lemon", "15"], ["Croissant Mentega", "24"], ["Nasi Goreng", "38"]].forEach(([n, h], i) => {
      const y = 240 + i * 92;
      c.fillStyle = "#f6e9d2";
      c.textAlign = "left";
      c.fillText(n, 56, y);
      c.textAlign = "right";
      c.fillStyle = "#ffc857";
      c.fillText(h, 584, y);
    });
  });
}

const teksturNomor = (n: number) =>
  kanvas(128, 160, (c) => {
    c.fillStyle = "#fbf6ec";
    c.fillRect(0, 0, 128, 160);
    c.fillStyle = "#0f1f1d";
    c.font = "800 104px 'Plus Jakarta Sans', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(String(n), 64, 86);
  });

export type Kafe = {
  setMeja: (meja: Meja, langsung?: boolean) => void;
  pilih: (nomor: number) => void;
  tutup: () => void;
};

export function buatKafe(wadah: HTMLElement, opsi: { tenang: boolean; onPilih: (nomor: number) => void; onSiap: () => void }): Kafe {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const layar = renderer.domElement;
  layar.setAttribute("aria-hidden", "true");
  layar.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y";
  wadah.appendChild(layar);

  const scene = new Scene();
  scene.background = new Color(LATAR);
  scene.fog = new Fog(LATAR, 17, 30);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.22;
  pmrem.dispose();

  const camera = new PerspectiveCamera(28, 1, 0.1, 60);

  const std = (color: string, roughness = 0.7, extra = {}) => new MeshStandardMaterial({ color, roughness, ...extra });
  const mat = {
    kayu: std("#ffffff", 0.55, { map: teksturKayu([150, 92, 54], 4) }),
    kayuGelap: std("#5b3520", 0.6),
    dinding: std("#23493f", 0.92),
    panel: std("#173630", 0.8),
    bingkai: std("#12100e", 0.5),
    logam: std("#b98a4e", 0.28, { metalness: 0.9 }),
    baja: std("#c9cfcf", 0.25, { metalness: 0.95 }),
    hitam: std("#171a1a", 0.45, { metalness: 0.3 }),
    marmer: std("#ece7de", 0.22),
    jok: std("#c8643c", 0.85),
    jokHijau: std("#2f7d68", 0.85),
    putih: std("#f8f4ec", 0.3),
    kopi: std("#4a2412", 0.35),
    matcha: std("#7fae4a", 0.5),
    kopiSusu: std("#b0713f", 0.18, { transparent: true, opacity: 0.94 }),
    teh: std("#c8641c", 0.12, { transparent: true, opacity: 0.88 }),
    roti: std("#c9822f", 0.6),
    nasi: std("#c98a3c", 0.9),
    daun: std("#2f7a4a", 0.75, { side: 2 }),
    daunMuda: std("#4c9d5c", 0.75, { side: 2 }),
    pot: std("#a34f2e", 0.8),
    lampu: new MeshBasicMaterial({ color: "#ffe2ab" }),
  };

  const mesh = (g: BufferGeometry, m: Material, x = 0, y = 0, z = 0, induk: Object3D = scene, bayangan = true) => {
    const o = new Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = bayangan;
    induk.add(o);
    return o;
  };
  const balok = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);
  const silinder = (a: number, b: number, h: number, n = 28) => new CylinderGeometry(a, b, h, n);

  // Ruangan
  const lantaiTex = teksturKayu([126, 78, 47], 8);
  lantaiTex.repeat.set(5, 4.6);
  const lantai = mesh(new PlaneGeometry(26, 24), new MeshStandardMaterial({ map: lantaiTex, roughness: 0.48 }), -4, 0, 6);
  lantai.rotation.x = -Math.PI / 2;
  lantai.castShadow = false;
  mesh(balok(16, 5, 0.2), mat.dinding, -2, 2.5, -4.1);
  mesh(balok(16, 1.05, 0.08), mat.panel, -2, 0.52, -3.96);
  mesh(balok(16, 0.06, 0.12), mat.logam, -2, 1.07, -3.95);
  mesh(balok(0.2, 5, 14), mat.dinding, 6.1, 2.5, 2.8);

  // Jendela senja
  const senja = teksturSenja();
  for (const x of [-5.1, -1.2]) {
    mesh(balok(3.3, 2.5, 0.12), mat.bingkai, x, 2.55, -3.98);
    mesh(new PlaneGeometry(3.1, 2.3), new MeshBasicMaterial({ map: senja }), x, 2.55, -3.91, scene, false);
    for (const dx of [-0.52, 0.52]) mesh(balok(0.05, 2.3, 0.05), mat.bingkai, x + dx, 2.55, -3.89);
    mesh(balok(3.1, 0.05, 0.05), mat.bingkai, x, 3.05, -3.89);
    mesh(balok(3.5, 0.08, 0.34), mat.kayuGelap, x, 1.28, -3.84);
  }

  // Papan menu dan rak di dinding belakang
  mesh(balok(1.62, 2.06, 0.08), mat.kayuGelap, 1.95, 2.6, -3.96);
  mesh(new PlaneGeometry(1.5, 1.94), new MeshStandardMaterial({ map: teksturPapanMenu(), roughness: 0.9 }), 1.95, 2.6, -3.91, scene, false);

  // Rak botol di dinding kanan, di atas meja kasir
  const r = acak(23);
  const botol = new LatheGeometry([[0, 0], [0.075, 0], [0.08, 0.05], [0.08, 0.24], [0.03, 0.33], [0.03, 0.42], [0, 0.42]].map(([a, b]) => new Vector2(a, b)), 16);
  const cangkirRak = silinder(0.075, 0.055, 0.12, 18);
  const warnaBotol = [std("#2d6b57", 0.15), std("#7a3b1c", 0.15), std("#c99a4b", 0.2), mat.putih];
  for (const y of [2.05, 2.8]) {
    mesh(balok(0.42, 0.06, 5), mat.kayuGelap, 5.78, y, -0.9);
    for (let z = -3.2; z < 1.5; z += 0.27) {
      if (r() < 0.14) continue;
      if (r() < 0.6) mesh(botol, warnaBotol[Math.floor(r() * 3)], 5.78, y + 0.03, z);
      else mesh(cangkirRak, mat.putih, 5.74, y + 0.09, z);
    }
    const garis = mesh(balok(0.03, 0.03, 4.9), mat.lampu, 5.62, y - 0.05, -0.9, scene, false);
    garis.castShadow = false;
  }

  // Meja kasir
  mesh(balok(1, 1.06, 5.2), mat.panel, 4.55, 0.53, -0.9);
  for (let z = -3.35; z < 1.7; z += 0.24) mesh(balok(0.05, 0.94, 0.17), mat.kayuGelap, 4.03, 0.55, z);
  mesh(balok(1.2, 0.08, 5.4), mat.marmer, 4.52, 1.1, -0.9);

  // Mesin espreso
  const mesin = new Group();
  mesin.position.set(4.65, 1.14, -2.75);
  scene.add(mesin);
  mesh(balok(0.62, 0.16, 1.05), mat.hitam, 0, 0.08, 0, mesin);
  mesh(balok(0.34, 0.5, 1.05), mat.baja, 0.14, 0.4, 0, mesin);
  mesh(balok(0.66, 0.24, 1.1), mat.jokHijau, 0, 0.72, 0, mesin);
  for (const z of [-0.28, 0.28]) {
    mesh(silinder(0.07, 0.07, 0.12, 18), mat.baja, -0.16, 0.54, z, mesin);
    mesh(balok(0.26, 0.035, 0.045), mat.hitam, -0.32, 0.5, z, mesin);
    mesh(cangkirRak, mat.putih, -0.16, 0.22, z, mesin);
  }
  for (let i = 0; i < 4; i++) mesh(cangkirRak, mat.putih, 0, 0.9, -0.36 + i * 0.24, mesin);

  // Etalase kue
  const kaca = std("#dff3ee", 0.05, { transparent: true, opacity: 0.16 });
  mesh(balok(0.7, 0.55, 1.3), kaca, 4.6, 1.42, -1.2, scene, false);
  mesh(balok(0.66, 0.02, 1.26), mat.putih, 4.6, 1.4, -1.2);
  const roti = (induk: Object3D, x: number, y: number, z: number, s = 1) => {
    const kurva = new CatmullRomCurve3([[-0.12, 0, 0.05], [-0.07, 0.02, -0.02], [0, 0.03, -0.045], [0.07, 0.02, -0.02], [0.12, 0, 0.05]].map(([a, b, c]) => new Vector3(a * s, b * s, c * s)));
    const g = new TubeGeometry(kurva, 24, 0.045 * s, 12);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = Math.floor(i / 13) / 24;
      const pusat = kurva.getPoint(u);
      const k = Math.pow(Math.sin(Math.PI * (0.06 + u * 0.88)), 0.6) * (0.9 + 0.16 * Math.abs(Math.sin(u * 19)));
      p.setXYZ(i, pusat.x + (p.getX(i) - pusat.x) * k, pusat.y + (p.getY(i) - pusat.y) * k, pusat.z + (p.getZ(i) - pusat.z) * k);
    }
    g.computeVertexNormals();
    return mesh(g, mat.roti, x, y, z, induk);
  };
  for (let i = 0; i < 4; i++) {
    roti(scene, 4.45, 1.46, -1.65 + i * 0.3).rotation.y = 1.4;
    mesh(silinder(0.09, 0.09, 0.09, 20), i % 2 ? mat.kopi : mat.matcha, 4.72, 1.2, -1.65 + i * 0.3);
  }

  // Tablet kasir dengan layar PoS asli
  const tablet = new Group();
  tablet.position.set(4.35, 1.14, 0.55);
  tablet.rotation.y = -Math.PI / 2 + 0.5;
  scene.add(tablet);
  mesh(silinder(0.16, 0.2, 0.03), mat.hitam, 0, 0.015, 0, tablet);
  mesh(balok(0.06, 0.3, 0.05), mat.hitam, 0, 0.16, -0.05, tablet);
  const badan = new Group();
  badan.position.set(0, 0.46, 0);
  badan.rotation.x = -0.24;
  tablet.add(badan);
  mesh(balok(1.02, 0.66, 0.035), mat.hitam, 0, 0, 0, badan);
  const matLayar = new MeshBasicMaterial({ color: "#1b3b30", toneMapped: false });
  mesh(new PlaneGeometry(0.96, 0.6), matLayar, 0, 0, 0.019, badan, false);
  new TextureLoader().load(`${CDN}/layar-kasir-1080.avif`, (t: Texture) => {
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    matLayar.map = t;
    matLayar.color.set("#ffffff");
    matLayar.needsUpdate = true;
    bangun(400);
  });

  // Printer struk
  mesh(balok(0.26, 0.2, 0.3), mat.hitam, 4.4, 1.24, 1.32);
  mesh(new PlaneGeometry(0.16, 0.26), std("#ffffff", 0.9, { side: 2 }), 4.4, 1.44, 1.32).rotation.set(-0.3, -1.2, 0);

  // Tanaman
  const tanaman = (x: number, z: number, s: number, benih: number) => {
    const g = new Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    scene.add(g);
    mesh(new LatheGeometry([[0, 0], [0.2, 0], [0.27, 0.4], [0.3, 0.42], [0.3, 0.47], [0.25, 0.47]].map(([a, b]) => new Vector2(a, b)), 28), mat.pot, 0, 0, 0, g);
    mesh(silinder(0.25, 0.25, 0.02), mat.kopi, 0, 0.42, 0, g);
    const q = acak(benih);
    for (let i = 0; i < 26; i++) {
      const pjg = 0.6 + q() * 0.75;
      const daun = new PlaneGeometry(0.24, pjg, 4, 8);
      const p = daun.attributes.position;
      for (let v = 0; v < p.count; v++) {
        const t = p.getY(v) / pjg + 0.5;
        const lebar = Math.sin(Math.PI * Math.min(1, 0.05 + t * 0.95)) * (0.8 + 0.2 * (1 - t));
        const xx = p.getX(v) * lebar;
        p.setXYZ(v, xx, t * pjg * (1 - t * 0.28), t * t * pjg * 0.62 + Math.abs(xx) * 0.5);
      }
      daun.computeVertexNormals();
      const d = mesh(daun, i % 3 ? mat.daun : mat.daunMuda, 0, 0.44 + q() * 0.22, 0, g);
      d.rotation.set(-q() * 0.35, i * 2.4, 0, "YXZ");
    }
  };
  tanaman(-3.15, -3.35, 1.25, 3);
  tanaman(3.35, -3.3, 1.15, 9);
  tanaman(5.3, 3.1, 1.4, 17);
  tanaman(-6.6, -3.1, 1.3, 29);

  // Cahaya
  scene.add(new HemisphereLight("#8fb4d8", "#4a2a18", 0.55));
  const matahari = new DirectionalLight("#ffb27a", 1.5);
  matahari.position.set(-9, 9, 5);
  matahari.target.position.set(0, 0, 0);
  matahari.castShadow = true;
  matahari.shadow.mapSize.set(2048, 2048);
  matahari.shadow.radius = 5;
  matahari.shadow.bias = -0.0004;
  matahari.shadow.normalBias = 0.03;
  Object.assign(matahari.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 1, far: 30 });
  scene.add(matahari, matahari.target);
  const lampuBar = new PointLight("#ffc98a", 9, 7, 1.7);
  lampuBar.position.set(4.3, 3.1, -0.6);
  scene.add(lampuBar);
  const lampuMenu = new SpotLight("#ffdca8", 26, 6, 0.55, 0.9, 1.6);
  lampuMenu.position.set(1.9, 4.6, -1.6);
  lampuMenu.target.position.set(1.95, 2.4, -4);
  scene.add(lampuMenu, lampuMenu.target);

  // Meja, kursi, lampu gantung
  const cahayaHangat = teksturCahaya("255,190,110");
  const cahayaStatus = teksturCahaya("255,255,255");
  const sandaran = new TorusGeometry(0.21, 0.022, 10, 24, Math.PI);
  const dudukan = silinder(0.23, 0.215, 0.06, 28);
  const kakiKursi = silinder(0.016, 0.012, 0.46, 8);
  const kap = new LatheGeometry([[0.05, 0.3], [0.07, 0.26], [0.12, 0.2], [0.27, 0.04], [0.3, 0], [0.285, 0], [0.1, 0.18]].map(([a, b]) => new Vector2(a, b)), 36);
  const kapMat = std("#1c4a40", 0.35, { metalness: 0.4, side: 2 });

  type SimpulMeja = { isi: Group; cincin: MeshBasicMaterial; pendar: MeshBasicMaterial; bidang: Mesh; warna: Color; terpilih: boolean };
  const simpul = DENAH.map((d, i): SimpulMeja => {
    const g = new Group();
    g.position.set(d.x, 0, d.z);
    g.rotation.y = d.bulat ? 0.5 : 0.08;
    scene.add(g);
    mesh(d.bulat ? silinder(d.r, d.r, 0.05, 48) : balok(d.r * 2, 0.05, d.r * 1.7), mat.kayu, 0, TINGGI_MEJA - 0.025, 0, g);
    mesh(silinder(0.045, 0.045, TINGGI_MEJA - 0.05, 16), mat.hitam, 0, TINGGI_MEJA / 2, 0, g);
    mesh(silinder(0.3, 0.32, 0.03, 32), mat.hitam, 0, 0.015, 0, g);
    for (let k = 0; k < d.kursi; k++) {
      const a = (k / d.kursi) * Math.PI * 2 + (d.kursi === 4 ? 0 : 0.4);
      const kursi = new Group();
      const jarak = d.r + 0.24;
      kursi.position.set(Math.sin(a) * jarak, 0, Math.cos(a) * jarak);
      kursi.rotation.y = a + Math.sin(k * 7 + i) * 0.16;
      g.add(kursi);
      mesh(dudukan, i % 2 ? mat.jokHijau : mat.jok, 0, 0.47, 0, kursi);
      for (const [x, z] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) mesh(kakiKursi, mat.kayuGelap, x, 0.23, z, kursi);
      const s = mesh(sandaran, mat.kayuGelap, 0, 0.68, 0.16, kursi);
      s.scale.y = 1.15;
      for (const x of [-0.21, 0.21]) mesh(silinder(0.02, 0.02, 0.22, 8), mat.kayuGelap, x, 0.58, 0.16, kursi);
      mesh(balok(0.34, 0.1, 0.02), mat.kayuGelap, 0, 0.8, 0.165, kursi);
    }
    const nomor = mesh(balok(0.13, 0.17, 0.012), mat.putih, 0, TINGGI_MEJA + 0.09, 0, g);
    nomor.rotation.set(-0.12, -g.rotation.y - 0.62, 0, "YXZ");
    mesh(new PlaneGeometry(0.125, 0.16), new MeshBasicMaterial({ map: teksturNomor(i + 1) }), 0, 0, 0.008, nomor, false);

    const luas = d.r + 0.62;
    const cincin = new MeshBasicMaterial({ color: WARNA.kosong, transparent: true, opacity: 0.9, depthWrite: false });
    const lingkar = mesh(new RingGeometry(luas - 0.035, luas, 96), cincin, 0, 0.012, 0, g, false);
    lingkar.rotation.x = -Math.PI / 2;
    const pendar = new MeshBasicMaterial({ color: WARNA.kosong, map: cahayaStatus, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false });
    const alas = mesh(new PlaneGeometry(luas * 2.9, luas * 2.9), pendar, 0, 0.008, 0, g, false);
    alas.rotation.x = -Math.PI / 2;

    // Lampu gantung
    const tinggi = 2.45;
    mesh(silinder(0.008, 0.008, 2.6, 6), mat.hitam, 0, tinggi + 1.55, 0, g, false);
    mesh(kap, kapMat, 0, tinggi, 0, g).castShadow = false;
    mesh(new SphereGeometry(0.075, 20, 14), mat.lampu, 0, tinggi + 0.05, 0, g, false);
    const l = new PointLight("#ffc282", 5.2, 4.6, 1.7);
    l.position.set(0, tinggi - 0.1, 0);
    g.add(l);
    const hangat = mesh(new PlaneGeometry(4.2, 4.2), new MeshBasicMaterial({ map: cahayaHangat, transparent: true, opacity: 0.2, blending: AdditiveBlending, depthWrite: false }), 0, 0.006, 0, g, false);
    hangat.rotation.x = -Math.PI / 2;

    const isi = new Group();
    g.add(isi);
    const bidang = mesh(silinder(luas, luas, 1.3, 12), new MeshBasicMaterial({ visible: false }), 0, 0.65, 0, g, false);
    bidang.userData.nomor = i + 1;
    return { isi, cincin, pendar, bidang, warna: new Color(WARNA.kosong), terpilih: false };
  });

  // Sajian
  const gelas = silinder(0.05, 0.04, 0.19, 24);
  const piring = new LatheGeometry([[0, 0.012], [0.12, 0.012], [0.19, 0.035], [0.195, 0.04], [0.12, 0], [0, 0]].map(([a, b]) => new Vector2(a, b)), 40);
  const cangkir = new LatheGeometry([[0, 0.01], [0.04, 0.01], [0.062, 0.05], [0.07, 0.1], [0.064, 0.1], [0.055, 0.05]].map(([a, b]) => new Vector2(a, b)), 30);
  const sajikan = (item: Item) => {
    const g = new Group();
    if (item.bentuk === "gelas") {
      mesh(gelas, item.nama.includes("Teh") ? mat.teh : mat.kopiSusu, 0, 0.095, 0, g);
      mesh(silinder(0.052, 0.052, 0.03, 24), mat.putih, 0, 0.19, 0, g);
      mesh(silinder(0.006, 0.006, 0.2, 8), mat.jok, 0.015, 0.24, 0, g).rotation.z = -0.16;
    } else if (item.bentuk === "cangkir") {
      mesh(piring, mat.putih, 0, 0, 0, g).scale.setScalar(0.62);
      mesh(cangkir, mat.putih, 0, 0.015, 0, g);
      mesh(new TorusGeometry(0.032, 0.008, 8, 18), mat.putih, 0.08, 0.075, 0, g);
      mesh(silinder(0.063, 0.063, 0.004, 24), item.nama.includes("Matcha") ? mat.matcha : mat.kopiSusu, 0, 0.102, 0, g);
    } else {
      mesh(piring, mat.putih, 0, 0, 0, g);
      if (item.bentuk === "roti") roti(g, 0, 0.055, 0, 1.05);
      else {
        const n = mesh(new SphereGeometry(0.1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat.nasi, -0.02, 0.018, 0, g);
        n.scale.y = 0.75;
        mesh(silinder(0.055, 0.06, 0.012, 20), mat.putih, -0.01, 0.092, 0.01, g).rotation.x = 0.1;
        mesh(new SphereGeometry(0.022, 14, 10), std("#ffb52e", 0.4), -0.01, 0.1, 0.012, g).scale.y = 0.6;
        for (let i = 0; i < 3; i++) mesh(silinder(0.035, 0.035, 0.008, 18), mat.matcha, 0.11, 0.03, -0.05 + i * 0.045, g).rotation.z = 0.5;
      }
    }
    return g;
  };

  // Gerak: hanya menggambar selama ada yang berubah
  type Gerak = { mulai: number; lama: number; langkah: (t: number) => void };
  let gerak: Gerak[] = [];
  let sampai = 0;
  let raf = 0;
  let terlihat = true;
  let siap = false;
  const sasaran = new Vector2();
  const geser = new Vector2();
  let gulir = 0;
  let sempit = false;

  const bangun = (ms = 900) => {
    sampai = Math.max(sampai, performance.now() + ms);
    if (!raf && terlihat) raf = requestAnimationFrame(putar);
  };
  const jalankan = (lama: number, tunda: number, langkah: (t: number) => void) => {
    if (opsi.tenang) return langkah(1);
    gerak.push({ mulai: performance.now() + tunda, lama, langkah });
    langkah(0);
    bangun(lama + tunda + 100);
  };
  const aturKamera = () => {
    const mati = new Vector3(sempit ? 0.4 : 1.1, 0.75, sempit ? -0.7 : 0.1);
    const sudut = -0.62 + geser.x * 0.11;
    const jarak = (sempit ? 16.5 : 16.2) - gulir * 2;
    const naik = 0.5 + geser.y * 0.05 + gulir * 0.12;
    camera.position.set(mati.x + Math.sin(sudut) * Math.cos(naik) * jarak, mati.y + Math.sin(naik) * jarak, mati.z + Math.cos(sudut) * Math.cos(naik) * jarak);
    camera.lookAt(mati);
  };
  function putar(kini: number) {
    raf = 0;
    gerak = gerak.filter((g) => {
      const t = Math.min(1, Math.max(0, (kini - g.mulai) / g.lama));
      g.langkah(t);
      return t < 1;
    });
    if (gerak.length) renderer.shadowMap.needsUpdate = true;
    geser.lerp(sasaran, 0.07);
    aturKamera();
    renderer.render(scene, camera);
    if (!siap) {
      siap = true;
      opsi.onSiap();
    }
    if (terlihat && (kini < sampai || gerak.length || geser.distanceTo(sasaran) > 0.002)) raf = requestAnimationFrame(putar);
  }

  const ukur = () => {
    const w = wadah.clientWidth;
    const h = wadah.clientHeight;
    if (!w || !h) return;
    sempit = w < 1024;
    renderer.setPixelRatio(Math.min(devicePixelRatio, sempit ? 2 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = sempit ? Math.min(46, 25 / Math.min(1, camera.aspect * 0.78)) : 28;
    // Kafe digeser ke kanan supaya judul di kiri tetap terbaca
    if (sempit) camera.clearViewOffset();
    else camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
    bangun(100);
  };
  const ro = new ResizeObserver(ukur);
  ro.observe(wadah);
  const io = new IntersectionObserver(([e]) => {
    terlihat = e.isIntersecting;
    if (terlihat) bangun(100);
  });
  io.observe(wadah);

  const sinar = new Raycaster();
  const cari = (e: PointerEvent | MouseEvent) => {
    const b = layar.getBoundingClientRect();
    sinar.setFromCamera(new Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera);
    return sinar.intersectObjects(simpul.map((s) => s.bidang))[0]?.object.userData.nomor as number | undefined;
  };
  const onGerak = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    layar.style.cursor = cari(e) ? "pointer" : "";
    if (opsi.tenang) return;
    sasaran.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    bangun(100);
  };
  const onKlik = (e: MouseEvent) => {
    const n = cari(e);
    if (n) opsi.onPilih(n);
  };
  const onGulir = () => {
    if (opsi.tenang || !terlihat) return;
    gulir = Math.min(1, scrollY / innerHeight);
    bangun(60);
  };
  layar.addEventListener("pointermove", onGerak);
  layar.addEventListener("click", onKlik);
  addEventListener("scroll", onGulir, { passive: true });

  const pantul = (t: number) => (t < 0.72 ? Math.pow(t / 0.72, 2) : 1 - Math.sin(((t - 0.72) / 0.28) * Math.PI) * 0.07);

  return {
    setMeja(m, langsung = false) {
      const s = simpul[m.nomor - 1];
      const lama = [...s.isi.children];
      const dari = s.warna.clone();
      const ke = new Color(WARNA[m.status]);
      s.warna.copy(ke);
      const warnai = (t: number) => {
        s.cincin.color.lerpColors(dari, ke, t);
        s.pendar.color.copy(s.cincin.color);
      };
      if (langsung) warnai(1);
      else jalankan(500, 0, warnai);

      if (lama.length) {
        const buang = (t: number) => {
          lama.forEach((o) => o.scale.setScalar(Math.max(0.001, 1 - t)));
          if (t === 1) s.isi.remove(...lama);
        };
        if (langsung) buang(1);
        else jalankan(280, 0, buang);
      }
      const sajian = m.pesanan.flatMap((i) => Array.from({ length: i.jumlah }, () => i));
      const radius = DENAH[m.nomor - 1].r * 0.58;
      sajian.forEach((item, i) => {
        const o = sajikan(item);
        const a = (i / sajian.length) * Math.PI * 2 + 0.7;
        o.position.set(Math.sin(a) * radius, TINGGI_MEJA, Math.cos(a) * radius);
        o.rotation.y = a + 0.6;
        s.isi.add(o);
        if (langsung) return;
        o.visible = false;
        jalankan(520, 180 + i * 150, (t) => {
          o.visible = t > 0;
          o.position.y = TINGGI_MEJA + (1 - pantul(t)) * 0.9;
        });
      });
      renderer.shadowMap.needsUpdate = true;
      bangun(200);
    },
    pilih(nomor) {
      simpul.forEach((s, i) => {
        s.terpilih = i === nomor - 1;
        const awal = s.pendar.opacity;
        const akhir = s.terpilih ? 0.8 : 0.28;
        jalankan(350, 0, (t) => {
          s.pendar.opacity = awal + (akhir - awal) * t;
        });
      });
      bangun(200);
    },
    tutup() {
      cancelAnimationFrame(raf);
      terlihat = false;
      ro.disconnect();
      io.disconnect();
      removeEventListener("scroll", onGulir);
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        for (const x of [m.material].flat()) {
          (x as MeshStandardMaterial | undefined)?.map?.dispose();
          x?.dispose();
        }
      });
      scene.environment?.dispose();
      renderer.dispose();
      layar.remove();
    },
  };
}
