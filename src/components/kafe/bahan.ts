import {
  AdditiveBlending, Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, MultiplyBlending, ShaderChunk, ShaderMaterial, Vector3,
  type IUniform, type Texture,
} from "three";

// Film AgX dengan kontras dan saturasi tambahan, dipasang di semua bahan sekaligus lewat CustomToneMapping
const AGX = ShaderChunk.tonemapping_pars_fragment.match(/vec3 AgXToneMapping[\s\S]*?\n}\n/)![0];
ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",
  AGX.replace("AgXToneMapping", "CustomToneMapping").replace(
    "// v = agxLook(v, look);",
    `color = pow( color, vec3( 1.42 ) ) * 1.06;
	color = max( mix( vec3( dot( color, vec3( 0.2126, 0.7152, 0.0722 ) ) ), color, 1.46 ), 0.0 );`,
  ),
);

/** Dipakai bersama semua bahan: empat peta cahaya putih yang diberi warna di sini. */
export const cahaya = {
  uMatahari: { value: null } as IUniform<Texture | null>,
  uLangit: { value: null } as IUniform<Texture | null>,
  uLampu: { value: null } as IUniform<Texture | null>,
  uMeja: { value: null } as IUniform<Texture | null>,
  uWMatahari: { value: new Color() },
  uWLangit: { value: new Color() },
  uWLampu: { value: new Color() },
  uTitik: { value: Array.from({ length: 7 }, () => new Vector3()) },
  uWarna: { value: Array.from({ length: 7 }, () => new Color()) },
  uLatar: { value: new Color() },
  uTepi: { value: 1 },
  uKiri: { value: 0 },
};

const KEPALA = /* glsl */ `
varying vec3 vDunia; varying vec2 vUvA; varying vec2 vUvB; varying vec4 vTinta;`;

const CAHAYA = /* glsl */ `
uniform sampler2D uMatahari, uLangit, uLampu, uMeja;
uniform vec3 uWMatahari, uWLangit, uWLampu, uTitik[7], uWarna[7];
vec3 ambil( sampler2D t ) { vec3 c = texture2D( t, vUvB ).rgb; return c * c; }
vec3 kumpul() {
	vec3 jumlah = vec3( 0.0 ); float berat = 0.0;
	for ( int i = 0; i < 7; i ++ ) { vec3 d = vDunia - uTitik[ i ]; float k = 1.0 / ( dot( d, d ) + 0.03 ); k *= k; jumlah += uWarna[ i ] * k; berat += k; }
	return ambil( uMatahari ) * uWMatahari + ambil( uLangit ) * uWLangit + ambil( uLampu ) * uWLampu + ambil( uMeja ) * jumlah / berat;
}`;

// Dinding atas dan tepi depan lantai larut ke warna halaman, jadi tidak ada batas ruangan yang terlihat
const LARUT_ISI = /* glsl */ `
	float larut = smoothstep( 3.1, 4.9, vDunia.y ) * uTepi;
	larut = max( larut, smoothstep( -1.5, 0.0, vDunia.z ) * uTepi );
	larut = max( larut, smoothstep( 1.6, 0.5, vDunia.x ) * uKiri );
	gl_FragColor.rgb = mix( gl_FragColor.rgb, uLatar, larut );`;

const MUNCUL = /* glsl */ `
	#ifdef MUNCUL
		float tm = clamp( ( uMuncul * 1.6 - color.a ) / 0.6, 0.0, 1.0 );
		float jatuh = tm < 0.7 ? 1.0 - tm * tm / 0.49 : sin( ( tm - 0.7 ) / 0.3 * PI ) * 0.06;
		transformed.y += jatuh * TINGGI_JATUH;
		if ( tm <= 0.0 ) transformed *= 0.0;
	#endif`;

type Opsi = { jenis: string; peta?: Texture | null; kasar?: number; muncul?: IUniform<number>; tinggiJatuh?: number };

export function bahanRuang({ jenis, peta = null, kasar = 0.5, muncul, tinggiJatuh = 0.05 }: Opsi) {
  const m = new MeshStandardMaterial({ map: peta, roughness: kasar, dithering: true, envMapIntensity: 1, vertexColors: true });
  if (muncul) m.defines = { ...m.defines, MUNCUL: "", TINGGI_JATUH: tinggiJatuh.toFixed(4) };
  const titik = jenis === "v";
  if (titik) m.defines = { ...m.defines, SIFAT_TITIK: "" };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, cahaya, muncul ? { uMuncul: muncul } : {});
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\n#ifdef MUNCUL\nuniform float uMuncul;\n#endif\nattribute vec2 uv1;${KEPALA}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${MUNCUL}\n\tvUvA = uv; vUvB = uv1; vTinta = color; vDunia = ( modelMatrix * vec4( position, 1.0 ) ).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec3 uLatar; uniform float uTepi, uKiri;${KEPALA}${CAHAYA}`)
      .replace("#include <color_fragment>", "diffuseColor.rgb *= pow( vTinta.rgb, vec3( 2.2 ) );")
      .replace("#include <roughnessmap_fragment>", titik ? "float roughnessFactor = vUvA.x;" : "float roughnessFactor = roughness;")
      .replace("#include <metalnessmap_fragment>", titik ? "float metalnessFactor = vUvA.y;" : "float metalnessFactor = 0.0;")
      .replace(
        "#include <lights_fragment_maps>",
        /* glsl */ `
	vec3 sinar = kumpul();
	irradiance += sinar * PI;
	#if defined( USE_ENVMAP )
		// Pantulan ikut gelap di tempat yang gelap supaya benda tidak tampak melayang
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * clamp( dot( sinar, vec3( 0.34, 0.45, 0.21 ) ) * 2.6 + 0.12, 0.0, 1.0 ) * mix( 1.0, 2.1, material.metalness );
	#endif`,
      )
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>\n${LARUT_ISI}`);
  };
  m.customProgramCacheKey = () => `ruang-${titik}-${!!peta}-${!!muncul}-${tinggiJatuh}`;
  return m;
}

/** Ruangan versi ringan, hanya untuk memotret pantulan. */
export function bahanPantul(rata: Color) {
  return new ShaderMaterial({
    uniforms: { ...cahaya, uRata: { value: rata } },
    vertexShader: `attribute vec2 uv1;${KEPALA}
void main() { vUvB = uv1; vTinta = color; vDunia = ( modelMatrix * vec4( position, 1.0 ) ).xyz; gl_Position = projectionMatrix * viewMatrix * vec4( vDunia, 1.0 ); }`,
    fragmentShader: `${KEPALA}${CAHAYA}
uniform vec3 uRata; void main() { gl_FragColor = vec4( pow( vTinta.rgb, vec3( 2.2 ) ) * uRata * kumpul(), 1.0 ); }`,
    vertexColors: true,
  });
}

/** Kaca: hampir bening, hanya pantulannya yang terlihat. */
export function bahanKaca(muncul?: IUniform<number>, tinggiJatuh = 0.05) {
  const m = new MeshStandardMaterial({ color: "#dff1ec", roughness: 0.06, metalness: 0, transparent: true, opacity: 0.13, depthWrite: false, envMapIntensity: 1.5 });
  if (muncul) {
    m.defines = { ...m.defines, MUNCUL: "", TINGGI_JATUH: tinggiJatuh.toFixed(4) };
    m.vertexColors = true;
    m.onBeforeCompile = (s) => {
      s.uniforms.uMuncul = muncul;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uMuncul;").replace("#include <begin_vertex>", `#include <begin_vertex>\n${MUNCUL}`);
      s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", "");
    };
    m.customProgramCacheKey = () => `kaca-${tinggiJatuh}`;
  }
  return m;
}

/** Bola dan kap lampu: warnanya bisa melewati putih supaya terasa menyala. */
export const bahanLampu = (warna: Color) => new MeshBasicMaterial({ color: warna });

export function bahanBayang(muncul: IUniform<number>) {
  return new ShaderMaterial({
    uniforms: { uMuncul: muncul },
    vertexShader: `uniform float uMuncul; varying vec2 vUv; varying float vA;
void main() { vUv = uv; vA = clamp( ( uMuncul * 1.6 - color.a ) / 0.6, 0.0, 1.0 ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
    fragmentShader: `varying vec2 vUv; varying float vA;
void main() { float d = length( vUv - 0.5 ) * 2.0; float a = pow( max( 0.0, 1.0 - d ), 1.4 ) * 0.75 * vA * vA; gl_FragColor = vec4( vec3( 1.0 - a ), 1.0 ); }`,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: MultiplyBlending,
    premultipliedAlpha: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
}

/** Struk yang keluar perlahan dari pencetak. */
export function bahanStruk(peta: Texture, keluar: IUniform<number>) {
  const m = bahanRuang({ jenis: "teks", peta, kasar: 0.9 });
  m.side = DoubleSide;
  const asal = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    asal.call(m, s, r);
    s.uniforms.uKeluar = keluar;
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uKeluar;")
      .replace("#include <map_fragment>", /* glsl */ `
	float kiri = 496.0 / 1536.0, lebar = 416.0 / 1536.0;
	float ts = 1.0 - ( vMapUv.x - kiri ) / lebar;
	if ( ts > uKeluar ) discard;
	diffuseColor *= texture2D( map, vec2( kiri + ( 1.0 - ts - ( 1.0 - uKeluar ) ) * lebar, vMapUv.y ) );`);
  };
  m.customProgramCacheKey = () => "struk";
  return m;
}

/** Langit senja sampai malam di luar jendela, lengkap dengan kota, bintang, dan bulan tanpa tepi keras. */
export function bahanLuar(waktu: IUniform<number>) {
  return new ShaderMaterial({
    uniforms: { uWaktu: waktu },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }",
    fragmentShader: /* glsl */ `
varying vec2 vUv; uniform float uWaktu;
float acak( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float awan( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( acak( i ), acak( i + vec2( 1.0, 0.0 ) ), f.x ), mix( acak( i + vec2( 0.0, 1.0 ) ), acak( i + 1.0 ), f.x ), f.y ); }
void main() {
	vec2 p = vUv * vec2( 60.0, 24.0 ); float t = uWaktu; float h = clamp( ( p.y - 6.0 ) / 12.0, 0.0, 1.0 );
	vec3 senja = mix( vec3( 2.3, 0.86, 0.30 ), mix( vec3( 1.25, 0.48, 0.42 ), vec3( 0.20, 0.20, 0.52 ), smoothstep( 0.3, 1.0, h ) ), smoothstep( 0.0, 0.42, h ) );
	vec3 biru = mix( vec3( 0.42, 0.24, 0.42 ), vec3( 0.035, 0.075, 0.24 ), smoothstep( 0.0, 0.65, h ) );
	vec3 malam = mix( vec3( 0.110, 0.075, 0.170 ), vec3( 0.004, 0.009, 0.036 ), smoothstep( - 0.05, 0.62, h ) );
	vec3 c = t < 0.5 ? mix( senja, biru, smoothstep( 0.0, 1.0, t * 2.0 ) ) : mix( biru, malam, smoothstep( 0.0, 1.0, t * 2.0 - 1.0 ) );
	float gelap = smoothstep( 0.45, 1.0, t );
	// Bintang: sedikit yang terang, banyak yang samar
	for ( int i = 0; i < 2; i ++ ) {
		float f = float( i ); vec2 q = p * ( 1.5 + f * 2.1 ) + f * 4.3; vec2 sel = floor( q ); float r = acak( sel );
		float jauh = length( fract( q ) - 0.5 - ( vec2( acak( sel + 3.0 ), acak( sel + 7.0 ) ) - 0.5 ) * 0.7 );
		c += smoothstep( 0.075 + f * 0.05, 0.0, jauh ) * step( 0.86 + f * 0.03, r ) * gelap * smoothstep( 0.16, 0.6, h ) * mix( vec3( 0.68, 0.82, 1.0 ), vec3( 1.0, 0.86, 0.68 ), step( 0.7, fract( r * 31.0 ) ) ) * ( f < 0.5 ? 0.6 + 2.4 * fract( r * 57.0 ) : 0.12 + 0.5 * fract( r * 57.0 ) );
	}
	// Tepi bulan larut ke pendarnya sendiri
	vec2 b = p - vec2( 32.4, 13.3 ); float bulan = length( b );
	float kawah = smoothstep( 0.25, 0.72, 0.65 * awan( b * 2.6 + 11.0 ) + 0.35 * awan( b * 6.0 + 3.0 ) );
	c += gelap * ( vec3( 0.92, 0.98, 1.08 ) * mix( 0.52, 1.0, kawah ) * smoothstep( 0.86, 0.42, bulan ) + vec3( 0.34, 0.46, 0.74 ) * exp( - bulan * bulan * 0.85 ) + vec3( 0.07, 0.11, 0.25 ) * exp( - bulan * 0.40 ) );
	for ( int i = 0; i < 3; i ++ ) {
		float f = float( i ); float lebar = 1.9 - f * 0.22; float x = p.x / lebar + f * 13.7; float n = floor( x ); float u = fract( x );
		vec2 atap = 9.5 - f * 0.75 + ( vec2( acak( vec2( n, f ) ), acak( vec2( n + ( u < 0.5 ? - 1.0 : 1.0 ), f ) ) ) - 0.4 ) * ( 3.0 - f * 0.6 );
		vec2 tutup = smoothstep( vec2( 0.09 ), vec2( - 0.09 ), p.y - atap );
		float gedung = mix( tutup.y, tutup.x, 0.5 + 0.5 * smoothstep( 0.0, 0.11, min( u, 1.0 - u ) * lebar ) );
		if ( gedung > 0.0 ) {
			vec3 dekat = mix( mix( vec3( 0.80, 0.33, 0.24 ), vec3( 0.13, 0.12, 0.22 ), f * 0.5 ), mix( vec3( 0.015, 0.024, 0.070 ), vec3( 0.004, 0.007, 0.021 ), f * 0.5 ), smoothstep( 0.0, 0.7, t ) );
			vec2 w = p * vec2( 2.5, 2.3 ) + f * 5.3; vec2 id = floor( w ); float r1 = acak( id + f * 31.0 ), r2 = acak( id * 1.7 + 9.0 ), r3 = acak( id * 2.3 + 4.0 );
			float r4 = acak( id * 3.1 + 2.0 ), jari = mix( 0.05, 0.155, r3 * r3 );
			float jarak = length( ( fract( w ) - 0.5 - ( vec2( r2, r4 ) - 0.5 ) * 0.42 ) / vec2( 2.5, 2.3 ) );
			float ramai = acak( vec2( n * 3.1, f + 8.0 ) );
			float bulat = smoothstep( jari, jari * 0.6, jarak ) * step( mix( 0.95, 0.60, ramai ) - 0.10 * smoothstep( 0.1, 0.8, t ), r1 );
			vec3 nyala = r2 < 0.78 ? mix( vec3( 1.0, 0.40, 0.12 ), vec3( 1.0, 0.70, 0.36 ), r3 ) : r2 < 0.90 ? vec3( 0.55, 0.76, 1.0 ) : vec3( 0.30, 0.95, 0.72 );
			vec3 isi = dekat + bulat * nyala * ( 0.10 + 0.34 * smoothstep( 0.1, 0.8, t ) ) * ( 0.45 + 0.28 * f ) * mix( 1.9, 0.55, r3 ) * ( 0.35 + 1.35 * r4 );
			c = mix( c, isi, gedung );
		}
	}
	gl_FragColor = vec4( c, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,
  });
}

/** Pendar di sekitar lampu. Seluruh bidang memakai kedalaman titik lampunya, jadi tidak terpotong meja atau dinding. */
export function bahanPendar(warna: IUniform<Color[]>, jumlah: number) {
  return new ShaderMaterial({
    uniforms: { uWarna: warna },
    vertexShader: `attribute vec2 pojok; attribute vec3 sifat; uniform vec3 uWarna[ ${jumlah} ]; varying vec2 vP; varying vec3 vW; varying float vInti;
void main() { vP = pojok; vInti = sifat.z; vW = uWarna[ int( sifat.x ) ]; vec4 pusat = viewMatrix * vec4( position, 1.0 ); vec4 d = projectionMatrix * ( pusat + vec4( 0.0, 0.0, 0.24, 0.0 ) );
gl_Position = projectionMatrix * ( pusat + vec4( pojok * sifat.y, 0.0, 0.0 ) ); gl_Position.z = d.z / d.w * gl_Position.w; }`,
    fragmentShader: `varying vec2 vP; varying vec3 vW; varying float vInti;
void main() { float r = length( vP ); float a = pow( max( 0.0, 1.0 - r ), 2.6 ) + 0.5 * pow( max( 0.0, 1.0 - r * 2.4 ), 2.0 ) + vInti * exp( - r * r * 42.0 ); gl_FragColor = vec4( vW * a, 1.0 ); }`,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

/** Berkas cahaya dari jendela; tepinya memudar sampai nol. */
export function bahanBerkas(warna: IUniform<Color>) {
  return new ShaderMaterial({
    uniforms: { uW: warna },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }",
    fragmentShader: `varying vec2 vUv; uniform vec3 uW;
void main() { float a = pow( sin( vUv.x * 3.14159 ), 1.5 ) * smoothstep( 0.0, 0.12, vUv.y ) * pow( 1.0 - vUv.y, 1.6 ); gl_FragColor = vec4( uW * a, 1.0 ); }`,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  });
}
