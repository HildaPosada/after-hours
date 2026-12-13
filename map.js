const floorPlan = document.querySelector('.map');
const mapView = document.getElementById('map-view');
const mapLegend = document.getElementById('map-legend');
const rooms = [
  {name: 'Rotunda', x: 0, z: 0, width: 3.1, depth: 2.5},
  {name: 'West hall', x: -2.5, z: 0, width: 1.9, depth: 1},
  {name: 'Loading door', x: -3.3, z: 1.3, width: 1.6, depth: 1.5},
  {name: 'Dry store', x: -3.3, z: -1.35, width: 1.6, depth: 1.6},
  {name: 'Stair landing', x: 2.55, z: 0, width: 2, depth: 1.2},
  {name: 'Dome controls', x: 3.25, z: -1.55, width: 2, depth: 1.9}
];
mapLegend.replaceChildren(...rooms.map(room => {
  const label = document.createElement('li');
  label.textContent = room.name;
  return label;
}));

let drawing;
floorPlan.addEventListener('toggle', () => {
  if (floorPlan.open) drawing ||= drawFloorPlan();
});

async function drawFloorPlan() {
  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.181.2/build/three.module.js');
    const width = 600;
    const height = 255;
    const renderer = new THREE.WebGLRenderer({antialias: true});
    renderer.setSize(width, height, false);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#142121');
    const camera = new THREE.OrthographicCamera(-5.3, 5.3, 2.25, -2.25, .1, 45);
    camera.position.set(3.2, 10, 9);
    camera.lookAt(0, 0, 0);

    for (const [index, room] of rooms.entries()) {
      const geometry = new THREE.BoxGeometry(room.width, .14, room.depth);
      const floor = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({color: index === 0 ? '#496253' : '#2b3d34'}));
      floor.position.set(room.x, 0, room.z);
      floor.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry),
        new THREE.LineBasicMaterial({color: '#9bb7a5'})));
      scene.add(floor);

      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 64;
      const context = canvas.getContext('2d');
      context.fillStyle = '#142121';
      context.beginPath();
      context.arc(32,32,30,0,Math.PI * 2);
      context.fill();
      context.fillStyle = '#ffc77e';
      context.font = 'bold 40px monospace';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(index + 1,32,34);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const marker = new THREE.Sprite(new THREE.SpriteMaterial({map:texture}));
      marker.position.set(room.x, .4, room.z);
      marker.scale.set(.66,.66,1);
      scene.add(marker);
    }
    renderer.render(scene, camera);
    mapView.append(renderer.domElement);
  } catch {
    mapView.hidden = true;
  }
}
