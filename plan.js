import * as T from "./three.module.min.js";
export function plan(el, room, visit) {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true }),
    scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5, 5, 3.3, -3.3, 0.1, 80);
  camera.position.set(2, 10, 10);
  camera.lookAt(0, 0, 0);
  r.setSize(el.clientWidth, 220, false);
  el.append(r.domElement);
  const pieces = [];
  function piece(geometry, x, y, z, i, color) {
    const mesh = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ color, roughness: 0.68 }),
    );
    mesh.position.set(x, y, z);
    mesh.userData.room = i;
    pieces.push(mesh);
    scene.add(mesh);
  }
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 3,
      z = i === 1 ? -1.5 : 0.8,
      color = i === room ? 0xfaca82 : 0x789da2;
    piece(new T.BoxGeometry(2.75, 0.15, 2.9), x, 0, z, i, color);
    piece(new T.BoxGeometry(2.75, 1.3, 0.15), x, 0.68, z - 1.4, i, 0x475a60);
    piece(new T.BoxGeometry(0.15, 1.3, 2.9), x - 1.3, 0.68, z, i, 0x475a60);
    if (i === 0) {
      piece(
        new T.CylinderGeometry(0.75, 0.75, 0.42, 32),
        x,
        0.3,
        z,
        i,
        0x967344,
      );
      piece(
        new T.SphereGeometry(0.62, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        x,
        0.52,
        z,
        i,
        0x507e85,
      );
    } else if (i === 1) {
      piece(new T.CylinderGeometry(0.13, 0.45, 1, 12), x, 0.55, z, i, 0x614123);
      piece(new T.CylinderGeometry(0.29, 0.19, 2, 18), x, 1.2, z, i, 0xe0ac70);
      pieces.at(-1).rotation.z = -1.1;
    } else
      for (let j = 0; j < 3; j++)
        piece(
          new T.BoxGeometry(1.65, 0.82, 0.36),
          x,
          0.46,
          z + j * 0.75 - 0.8,
          i,
          0x73472b,
        );
  }
  scene.add(new T.HemisphereLight(0xfff6e5, 0x546573, 2));
  const sun = new T.DirectionalLight(0xffdfaa, 2);
  sun.position.set(4, 6, 3);
  scene.add(sun);
  r.render(scene, camera);
  const ray = new T.Raycaster();
  r.domElement.onclick = (e) => {
    ray.setFromCamera(
      new T.Vector2((e.offsetX / el.clientWidth) * 2 - 1, 1 - e.offsetY / 110),
      camera,
    );
    const hit = ray.intersectObjects(pieces)[0];
    if (hit) visit(hit.object.userData.room);
  };
  el.closest("dialog").addEventListener(
    "close",
    () => {
      for (const p of pieces) {
        p.geometry.dispose();
        p.material.dispose();
      }
      r.dispose();
      r.forceContextLoss();
    },
    { once: true },
  );
}
