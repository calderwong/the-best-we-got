// Flow and the live table use the same lens response and light.
// Hapa Overwatch, (c) 2026 Hapa.ai / Calder Wong. Additional terms: LICENSE-ADDITIONS.md. SPDX-License-Identifier: AGPL-3.0-or-later
import * as THREE from '../../vendor/three/three.module.min.js';

export function surface(host, limit = 2) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(limit, devicePixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  host.append(renderer.domElement);
  return renderer;
}

export function light(scene) {
  scene.add(new THREE.HemisphereLight(0xbcd4ff, 0x0a1020, .5));
  const key = new THREE.DirectionalLight(0xfff0d8, 1.6);
  key.position.set(-6, 12, 7);
  scene.add(key);
}
