// 1. 节点坐标
const positions = {
  entrance_s: { x: 500, y: 470 },
  entrance_sw: { x: 100, y: 470 },
  entrance_se: { x: 900, y: 470 },
  stair_w: { x: 80, y: 250 },
  class_n1: { x: 300, y: 80 },
  class_n2: { x: 450, y: 80 },
  class_n3: { x: 600, y: 80 },
  class_n4: { x: 750, y: 80 },
  class_n5: { x: 900, y: 80 },
  class_m1: { x: 300, y: 250 },
  class_m2: { x: 450, y: 250 },
  class_m3: { x: 600, y: 250 },
  toilet: { x: 780, y: 250 },
  class_s1: { x: 300, y: 400 },
  class_s2: { x: 450, y: 400 },
  class_s3: { x: 600, y: 400 },
  class_s4: { x: 750, y: 400 }
};

// 2. 教室名称对应中文
const names = {
  entrance_s: "南侧主入口",
  entrance_sw: "西南侧入口",
  entrance_se: "东南侧入口",
  stair_w: "西侧楼梯",
  class_n1: "N1教室",
  class_n2: "N2教室",
  class_n3: "N3教室",
  class_n4: "N4教室",
  class_n5: "N5教室",
  class_m1: "M1教室",
  class_m2: "M2教室",
  class_m3: "M3教室",
  toilet: "厕所",
  class_s1: "S1教室",
  class_s2: "S2教室",
  class_s3: "S3教室",
  class_s4: "S4教室"
};

// 3. 优化后的路径图（减少绕路）
const graph = {
  entrance_s: { class_s2: 50, class_s3: 50 },
  entrance_sw: { class_s1: 30, stair_w: 60 },
  entrance_se: { class_s4: 30 },
  stair_w: { entrance_sw: 60, class_m1: 40, class_n1: 50 },
  class_n1: { stair_w: 50, class_n2: 40 },
  class_n2: { class_n1: 40, class_n3: 40 },
  class_n3: { class_n2: 40, class_n4: 40 },
  class_n4: { class_n3: 40, class_n5: 40 },
  class_n5: { class_n4: 40 },
  class_m1: { stair_w: 40, class_m2: 40 },
  class_m2: { class_m1: 40, class_m3: 40 },
  class_m3: { class_m2: 40, toilet: 30 },
  toilet: { class_m3: 30 },
  class_s1: { entrance_sw: 30, class_s2: 40, stair_w: 80 },
  class_s2: { class_s1: 40, entrance_s: 50, class_s3: 40 },
  class_s3: { class_s2: 40, entrance_s: 50, class_s4: 40 },
  class_s4: { class_s3: 40, entrance_se: 30 }
};

// 4. Dijkstra 最短路径算法
function dijkstra(graph, start, end) {
  let distances = {};
  let visited = {};
  let previous = {};
  let queue = [];

  for (let node in graph) {
    distances[node] = Infinity;
    previous[node] = null;
    queue.push(node);
  }
  distances[start] = 0;

  while (queue.length > 0) {
    queue.sort((a, b) => distances[a] - distances[b]);
    let current = queue.shift();

    if (current === end) break;
    if (distances[current] === Infinity) continue;

    for (let neighbor in graph[current]) {
      let alt = distances[current] + graph[current][neighbor];
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        previous[neighbor] = current;
      }
    }
  }

  let path = [];
  let temp = end;
  while (temp) {
    path.unshift(temp);
    temp = previous[temp];
  }
  return path;
}

// 5. 在地图上画高亮路径
function drawPathOnMap(path) {
  const map = document.getElementById("map");
  document.querySelectorAll(".path-line").forEach(line => line.remove());

  for (let i = 0; i < path.length - 1; i++) {
    const start = positions[path[i]];
    const end = positions[path[i+1]];

    const line = document.createElement("div");
    line.className = "path-line";
    line.style.position = "absolute";
    line.style.backgroundColor = "#ff4444";
    line.style.height = "4px";
    line.style.zIndex = "10";
    line.style.borderRadius = "2px";

    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.sqrt(dx*dx + dy*dy);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;

    line.style.width = `${length}px`;
    line.style.left = `${start.x}px`;
    line.style.top = `${start.y}px`;
    line.style.transformOrigin = "0 0";
    line.style.transform = `rotate(${angle}deg)`;

    map.appendChild(line);
  }
}

// 6. 初始化下拉选项
function initSelectOptions() {
  const startSelect = document.getElementById("start");
  const endSelect = document.getElementById("end");

  startSelect.innerHTML = "";
  endSelect.innerHTML = "";

  for (let key in names) {
    const option1 = document.createElement("option");
    option1.value = key;
    option1.innerText = names[key];
    startSelect.appendChild(option1);

    const option2 = document.createElement("option");
    option2.value = key;
    option2.innerText = names[key];
    endSelect.appendChild(option2);
  }
}

// 7. 导航按钮点击事件
function findPath() {
  let start = document.getElementById("start").value;
  let end = document.getElementById("end").value;
  let path = dijkstra(graph, start, end);

  if (path.length === 1) {
    document.getElementById("result").innerText = "起点和终点不能相同！";
    return;
  }

  let showPath = path.map(p => names[p]).join(" → ");
  document.getElementById("result").innerText = "最优路线：" + showPath;

  drawPathOnMap(path);
}

// --- 稳定版V2 3D代码（去掉了容易报错的部分） ---
let scene, camera, renderer, controls;

function initThree() {
  const container = document.getElementById('three-container');
  if (!container) return;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf0f0f0);

  camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(20, 20, 20);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  // 创建一个整体组，方便旋转
  const buildingGroup = new THREE.Group();

  // 地板
  const floorGeometry = new THREE.BoxGeometry(30, 0.5, 20);
  const floorMaterial = new THREE.MeshLambertMaterial({ color: 0xcccccc });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  buildingGroup.add(floor);

  // 教室
  const classMaterial = new THREE.MeshLambertMaterial({ color: 0x4488ff });
  
  // 北侧教室
  for (let i = 0; i < 5; i++) {
    const room = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 3), classMaterial);
    room.position.set(-12 + i * 5, 1.5, 8);
    buildingGroup.add(room);
  }

  // 中间教室 + 厕所
  for (let i = 0; i < 4; i++) {
    const mat = i === 3 ? new THREE.MeshLambertMaterial({ color: 0xff8888 }) : classMaterial;
    const room = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 3), mat);
    room.position.set(-8 + i * 5, 1.5, 0);
    buildingGroup.add(room);
  }

  // 南侧教室
  for (let i = 0; i < 4; i++) {
    const room = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 3), classMaterial);
    room.position.set(-8 + i * 5, 1.5, -8);
    buildingGroup.add(room);
  }

  scene.add(buildingGroup);

  // 灯光
  const light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(10, 20, 10);
  scene.add(light);
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);

  // 鼠标拖动旋转（最简单、最稳定版）
  let isDragging = false;
  let prevPos = { x: 0, y: 0 };

  renderer.domElement.addEventListener('mousedown', () => {
    isDragging = true;
  });

  renderer.domElement.addEventListener('mouseup', () => {
    isDragging = false;
  });

  renderer.domElement.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevPos.x;
    const dy = e.clientY - prevPos.y;
    buildingGroup.rotation.y += dx * 0.01;
    buildingGroup.rotation.x += dy * 0.01;
    prevPos = { x: e.clientX, y: e.clientY };
  });

  animate();
}

function animate() {
  requestAnimationFrame(animate);
  if (controls) controls.update();
  renderer.render(scene, camera);
}

// 关键：页面加载完成后，同时初始化下拉框和3D
window.onload = function() {
  initSelectOptions();
  initThree();
}