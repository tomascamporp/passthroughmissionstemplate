// Whispervault: The Glass Conservatory - Engine & 3D Raycaster
// Zero external dependencies; 100% original procedural graphics and physics.

(function (global) {
  "use strict";

  const TEX_SIZE = 64;

  // Tile codes:
  // '#' solid slate wall
  // 'P' crystal pillar wall
  // '.' open floor
  // 'D' hinged door (unlocked)
  // 'L' locked prism door (requires key)
  // 'B' low crystal beam (passable only while crouching)
  // 'H' hiding alcove pod
  // 'V' spore mist vent (triggers cough unless holding breath)
  // 'X' sector exit gate

  function createTextures() {
    const makeTex = (drawFn) => {
      const c = document.createElement("canvas");
      c.width = TEX_SIZE;
      c.height = TEX_SIZE;
      const ctx = c.getContext("2d");
      drawFn(ctx, TEX_SIZE);
      return c;
    };

    // 1. Subterranean Slate & Bioluminescent Vine Wall
    const wall = makeTex((ctx, s) => {
      ctx.fillStyle = "#10242b";
      ctx.fillRect(0, 0, s, s);
      // Stone blocks
      for (let y = 0; y < s; y += 16) {
        const offset = (y / 16) % 2 === 0 ? 0 : 16;
        for (let x = -16; x < s; x += 32) {
          ctx.fillStyle = (x + y) % 32 === 0 ? "#142e36" : "#0e2027";
          ctx.fillRect(x + offset + 1, y + 1, 30, 14);
        }
      }
      // Subtle glowing moss veins
      ctx.strokeStyle = "rgba(65, 224, 185, 0.36)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8, 64);
      ctx.quadraticCurveTo(22, 42, 16, 20);
      ctx.quadraticCurveTo(26, 12, 34, 4);
      ctx.stroke();

      ctx.fillStyle = "rgba(102, 248, 210, 0.55)";
      ctx.fillRect(15, 22, 2, 2);
      ctx.fillRect(32, 8, 2, 2);
      ctx.fillRect(48, 44, 2, 2);
    });

    // 2. Conservatory Brass & Crystal Pillar
    const pillar = makeTex((ctx, s) => {
      ctx.fillStyle = "#122a33";
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = "#2b4d52";
      ctx.fillRect(6, 0, s - 12, s);
      // Brass trim bands
      ctx.fillStyle = "#8a6d38";
      ctx.fillRect(0, 0, s, 6);
      ctx.fillRect(0, s - 6, s, 6);
      // Center luminous crystal core
      const grad = ctx.createLinearGradient(20, 0, 44, 0);
      grad.addColorStop(0, "#15575f");
      grad.addColorStop(0.5, "#59f2ce");
      grad.addColorStop(1, "#15575f");
      ctx.fillStyle = grad;
      ctx.fillRect(24, 8, 16, s - 16);
    });

    // 3. Hinged Glass & Brass Door
    const door = makeTex((ctx, s) => {
      ctx.fillStyle = "#1e373e";
      ctx.fillRect(0, 0, s, s);
      // Brass frame
      ctx.strokeStyle = "#b58d46";
      ctx.lineWidth = 5;
      ctx.strokeRect(3, 3, s - 6, s - 6);
      // Frosted conservatory glass panels
      ctx.fillStyle = "rgba(96, 210, 215, 0.25)";
      ctx.fillRect(10, 10, 18, 44);
      ctx.fillRect(36, 10, 18, 44);
      ctx.fillStyle = "#d9b366";
      ctx.fillRect(28, 30, 8, 5);
    });

    // 4. Locked Prism Gate
    const lockedDoor = makeTex((ctx, s) => {
      ctx.fillStyle = "#241e22";
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = "#d88d32";
      ctx.lineWidth = 5;
      ctx.strokeRect(3, 3, s - 6, s - 6);
      // Diagonal bars
      ctx.strokeStyle = "rgba(245, 185, 66, 0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(10, 10);
      ctx.lineTo(54, 54);
      ctx.moveTo(54, 10);
      ctx.lineTo(10, 54);
      ctx.stroke();
      // Keyhole emblem
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(32, 32, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. Low Crystal Beam (top half hangs down, bottom half clear for crouch)
    const beam = makeTex((ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      ctx.fillStyle = "#14353d";
      ctx.fillRect(0, 0, s, 32);
      ctx.fillStyle = "#7a6234";
      ctx.fillRect(0, 28, s, 5);
      // Hanging crystal shards
      ctx.fillStyle = "#48d8ba";
      ctx.beginPath();
      ctx.moveTo(8, 33); ctx.lineTo(14, 42); ctx.lineTo(20, 33);
      ctx.moveTo(30, 33); ctx.lineTo(36, 44); ctx.lineTo(42, 33);
      ctx.moveTo(48, 33); ctx.lineTo(54, 40); ctx.lineTo(60, 33);
      ctx.fill();
    });

    // 6. Crystalline Hiding Pod
    const hidePod = makeTex((ctx, s) => {
      ctx.fillStyle = "#0b242c";
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = "#4df2c9";
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, s - 8, s - 8);
      const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 26);
      grad.addColorStop(0, "rgba(77, 242, 201, 0.45)");
      grad.addColorStop(1, "rgba(12, 34, 42, 0.9)");
      ctx.fillStyle = grad;
      ctx.fillRect(8, 8, s - 16, s - 16);
    });

    // 7. Sector Exit Gate
    const exitGate = makeTex((ctx, s) => {
      ctx.fillStyle = "#1d2a24";
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = "#f5b942";
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, s - 8, s - 8);
      const grad = ctx.createRadialGradient(32, 32, 3, 32, 32, 24);
      grad.addColorStop(0, "#fff2b2");
      grad.addColorStop(0.5, "#f5b942");
      grad.addColorStop(1, "#2a2010");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(32, 32, 20, 0, Math.PI * 2);
      ctx.fill();
    });

    return { wall, pillar, door, lockedDoor, beam, hidePod, exitGate };
  }

  // Deterministic PRNG for sector variation
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Hand-tuned conservatory wing blueprints (16x16), rotated/flipped & populated per sector
  const BASE_MAPS = [
    [
      "################",
      "#S..#.....V....#",
      "#...D..P....P..#",
      "#...#..........#",
      "##B##..##D##.###",
      "#...H......#...#",
      "#..P...P...B...#",
      "#......V...#..H#",
      "###D####..##L###",
      "#.....#........#",
      "#..P..D...P....#",
      "#..V..#......V.#",
      "#.....#..P.....#",
      "#..H..B.....#..#",
      "#.....#.....L.X#",
      "################"
    ],
    [
      "################",
      "#S....#...H....#",
      "#..P..D.....P..#",
      "#.....#..V.....#",
      "##D####.###B####",
      "#....V....#....#",
      "#..P......D..P.#",
      "#......H..#....#",
      "####B##..##D####",
      "#.....#........#",
      "#..P..L...P..V.#",
      "#.....#........#",
      "#..V..#..P..H..#",
      "#.....D.....#..#",
      "#..H..#.....L.X#",
      "################"
    ],
    [
      "################",
      "#S..V...#......#",
      "#...P...D...P..#",
      "#.......#...H..#",
      "###B#####.##D###",
      "#....#......V..#",
      "#.H..D...P.....#",
      "#....#......P..#",
      "##D###..###L####",
      "#.......#......#",
      "#..P.V..B...P..#",
      "#.......#......#",
      "#...P...D..V.H.#",
      "#..H....#...#..#",
      "#.......#...L.X#",
      "################"
    ]
  ];

  function generateSector(sectorNum, diffConfig) {
    const rng = mulberry32(sectorNum * 7919 + 1337);
    const template = BASE_MAPS[(sectorNum - 1) % BASE_MAPS.length];
    const h = template.length;
    const w = template[0].length;
    const grid = template.map((row) => row.split(""));

    // Optionally mirror horizontally on even sectors for fresh layouts
    if (sectorNum % 2 === 0) {
      for (let y = 0; y < h; y++) {
        grid[y].reverse();
      }
    }

    let spawn = { x: 1.5, y: 1.5 };
    let exit = { x: w - 2.5, y: h - 2.5 };
    const doors = new Map();
    const hidingPods = [];
    const sporeZones = [];
    const openCells = [];

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = grid[y][x];
        const key = `${x},${y}`;
        if (ch === "S") {
          spawn = { x: x + 0.5, y: y + 0.5 };
          grid[y][x] = ".";
          openCells.push({ x: x + 0.5, y: y + 0.5, gx: x, gy: y });
        } else if (ch === "X") {
          exit = { x: x + 0.5, y: y + 0.5, gx: x, gy: y };
        } else if (ch === "D" || ch === "L") {
          doors.set(key, {
            gx: x,
            gy: y,
            x: x + 0.5,
            y: y + 0.5,
            locked: ch === "L",
            open: false,
            openProgress: 0, // 0 = closed, 1 = open
            autoCloseTimer: 0
          });
        } else if (ch === "H") {
          hidingPods.push({ gx: x, gy: y, x: x + 0.5, y: y + 0.5 });
        } else if (ch === "V") {
          sporeZones.push({ gx: x, gy: y, x: x + 0.5, y: y + 0.5, radius: 1.05 });
          grid[y][x] = ".";
          openCells.push({ x: x + 0.5, y: y + 0.5, gx: x, gy: y });
        } else if (ch === ".") {
          openCells.push({ x: x + 0.5, y: y + 0.5, gx: x, gy: y });
        }
      }
    }

    // Add extra spore vents on higher sectors/difficulties
    const extraSpores = Math.min(4, Math.floor((sectorNum - 1) * 0.8) + diffConfig.extraSpores);
    for (let i = 0; i < extraSpores; i++) {
      const candidates = openCells.filter(
        (c) => Math.hypot(c.x - spawn.x, c.y - spawn.y) > 3.5 &&
          !sporeZones.some((z) => z.gx === c.gx && z.gy === c.gy)
      );
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(rng() * candidates.length)];
        sporeZones.push({ gx: pick.gx, gy: pick.gy, x: pick.x, y: pick.y, radius: 1.0 });
      }
    }

    // BFS from spawn WITHOUT passing locked doors ('L') to place Keys in reachable area
    const reachableBeforeLock = bfsReachable(grid, Math.floor(spawn.x), Math.floor(spawn.y), false);
    const lockedCount = Array.from(doors.values()).filter((d) => d.locked).length;
    const keys = [];
    const keyCandidates = openCells.filter((c) => {
      const k = `${c.gx},${c.gy}`;
      return reachableBeforeLock.has(k) && Math.hypot(c.x - spawn.x, c.y - spawn.y) > 4.0;
    });

    for (let i = 0; i < Math.min(lockedCount, 2); i++) {
      if (keyCandidates.length > 0) {
        const idx = Math.floor(rng() * keyCandidates.length);
        const pick = keyCandidates.splice(idx, 1)[0];
        keys.push({ id: i, x: pick.x, y: pick.y, collected: false });
      }
    }

    // Place Echo Relics across the full reachable conservatory (after unlocking doors)
    const reachableAll = bfsReachable(grid, Math.floor(spawn.x), Math.floor(spawn.y), true);
    const relicCount = Math.min(7, 3 + sectorNum + diffConfig.extraRelics);
    const relicCandidates = openCells.filter((c) => {
      const k = `${c.gx},${c.gy}`;
      return (
        reachableAll.has(k) &&
        Math.hypot(c.x - spawn.x, c.y - spawn.y) > 3.2 &&
        !keys.some((ky) => Math.hypot(ky.x - c.x, ky.y - c.y) < 1.2)
      );
    });

    const relics = [];
    for (let i = 0; i < relicCount && relicCandidates.length > 0; i++) {
      const idx = Math.floor(rng() * relicCandidates.length);
      const pick = relicCandidates.splice(idx, 1)[0];
      relics.push({ id: i, x: pick.x, y: pick.y, collected: false });
    }

    // Spawn Echo-Wardens with patrol waypoints in distinct wings
    const wardenCount = Math.min(7, 2 + Math.floor((sectorNum + 1) * 0.75) + diffConfig.extraWardens);
    const wardenPool = openCells.filter(
      (c) => Math.hypot(c.x - spawn.x, c.y - spawn.y) > 5.5 && reachableAll.has(`${c.gx},${c.gy}`)
    );
    const wardens = [];
    for (let i = 0; i < wardenCount && wardenPool.length > 0; i++) {
      const idx = Math.floor(rng() * wardenPool.length);
      const home = wardenPool.splice(idx, 1)[0];
      // Build 3-4 reachable patrol waypoints around home
      const patrol = [{ x: home.x, y: home.y }];
      const nearby = openCells.filter(
        (c) =>
          reachableAll.has(`${c.gx},${c.gy}`) &&
          Math.hypot(c.x - home.x, c.y - home.y) > 2.0 &&
          Math.hypot(c.x - home.x, c.y - home.y) < 7.5
      );
      for (let wp = 0; wp < 3 && nearby.length > 0; wp++) {
        const wIdx = Math.floor(rng() * nearby.length);
        const wPick = nearby.splice(wIdx, 1)[0];
        patrol.push({ x: wPick.x, y: wPick.y });
      }
      wardens.push({
        id: i,
        x: home.x,
        y: home.y,
        angle: rng() * Math.PI * 2,
        patrol,
        patrolIdx: 0,
        state: "patrol", // 'patrol' | 'alert' | 'pursuit' | 'stunned'
        threat: 0, // 0..100
        targetX: home.x,
        targetY: home.y,
        stunTimer: 0,
        alertTimer: 0,
        attackCooldown: 0,
        stepPhase: rng() * 10
      });
    }

    return {
      width: w,
      height: h,
      grid,
      spawn,
      exit,
      doors,
      hidingPods,
      sporeZones,
      keys,
      relics,
      wardens
    };
  }

  function bfsReachable(grid, sx, sy, allowLocked) {
    const h = grid.length;
    const w = grid[0].length;
    const seen = new Set([`${sx},${sy}`]);
    const queue = [[sx, sy]];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (queue.length > 0) {
      const [cx, cy] = queue.shift();
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const k = `${nx},${ny}`;
        if (seen.has(k)) continue;
        const ch = grid[ny][nx];
        if (ch === "#" || ch === "P") continue;
        if (ch === "L" && !allowLocked) continue;
        seen.add(k);
        queue.push([nx, ny]);
      }
    }
    return seen;
  }

  function isCellBlocking(sector, gx, gy, crouching, forEntity) {
    if (gx < 0 || gy < 0 || gx >= sector.width || gy >= sector.height) return true;
    const ch = sector.grid[gy][gx];
    if (ch === "#" || ch === "P" || ch === "X") return true;
    if (ch === "B") {
      // Low crystal beam: standing players collide; crouching players pass under!
      if (forEntity === "player") return !crouching;
      return false; // Wardens hover/duct or route through corridors
    }
    if (ch === "D" || ch === "L") {
      const door = sector.doors.get(`${gx},${gy}`);
      if (!door) return true;
      return door.openProgress < 0.65;
    }
    if (ch === "H" && forEntity === "warden") return true;
    return false;
  }

  // Circle-vs-AABB collision with smooth horizontal deflection (slide along walls)
  function resolveMovement(sector, x, y, dx, dy, radius, crouching, entityType) {
    let nx = x + dx;
    let ny = y + dy;

    // 2 passes for clean corner deflection
    for (let pass = 0; pass < 2; pass++) {
      const minGx = Math.floor(nx - radius - 1);
      const maxGx = Math.floor(nx + radius + 1);
      const minGy = Math.floor(ny - radius - 1);
      const maxGy = Math.floor(ny + radius + 1);

      for (let gy = minGy; gy <= maxGy; gy++) {
        for (let gx = minGx; gx <= maxGx; gx++) {
          if (!isCellBlocking(sector, gx, gy, crouching, entityType)) continue;
          const closestX = Math.max(gx, Math.min(nx, gx + 1));
          const closestY = Math.max(gy, Math.min(ny, gy + 1));
          const distX = nx - closestX;
          const distY = ny - closestY;
          const distSq = distX * distX + distY * distY;
          if (distSq < radius * radius) {
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
              const overlap = radius - dist;
              nx += (distX / dist) * overlap;
              ny += (distY / dist) * overlap;
            } else {
              // Inside cell center fallback
              nx -= dx;
              ny -= dy;
            }
          }
        }
      }
    }

    return {
      x: nx,
      y: ny,
      collided: Math.hypot(nx - (x + dx), ny - (y + dy)) > 0.001
    };
  }

  // Overlap check before uncrouching (mirrors Crouch.m_OverlapColliders)
  function canStandUp(sector, x, y, radius) {
    const minGx = Math.floor(x - radius);
    const maxGx = Math.floor(x + radius);
    const minGy = Math.floor(y - radius);
    const maxGy = Math.floor(y + radius);
    for (let gy = minGy; gy <= maxGy; gy++) {
      for (let gx = minGx; gx <= maxGx; gx++) {
        if (gx < 0 || gy < 0 || gx >= sector.width || gy >= sector.height) continue;
        if (sector.grid[gy][gx] === "B") return false;
      }
    }
    return true;
  }

  // DDA raycast for line-of-sight & acoustic occlusion count
  function traceOcclusion(sector, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.001) return { blocked: false, occluders: 0, dist: 0 };

    const steps = Math.ceil(dist * 12);
    let occluders = 0;
    let lastCell = "";
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = x1 + dx * t;
      const py = y1 + dy * t;
      const gx = Math.floor(px);
      const gy = Math.floor(py);
      const key = `${gx},${gy}`;
      if (key === lastCell) continue;
      lastCell = key;
      if (gx < 0 || gy < 0 || gx >= sector.width || gy >= sector.height) {
        occluders++;
        continue;
      }
      const ch = sector.grid[gy][gx];
      if (ch === "#" || ch === "P") {
        occluders++;
      } else if (ch === "D" || ch === "L") {
        const door = sector.doors.get(key);
        if (door && door.openProgress < 0.55) {
          occluders++;
        }
      }
    }
    return { blocked: occluders > 0, occluders, dist };
  }

  // 3D Raycasting Viewport Renderer
  function renderViewport(ctx, width, height, state, textures) {
    const { sector, player, time } = state;

    // Eye offset for crouch & headbob
    const crouchShift = player.crouchBlend * (height * 0.11);
    const bobOffset = Math.sin(player.bobPhase) * player.bobAmount * 7;
    const horizon = height * 0.5 - crouchShift + bobOffset;

    // Ceiling & floor gradients
    const ceilGrad = ctx.createLinearGradient(0, 0, 0, Math.max(1, horizon));
    ceilGrad.addColorStop(0, "#040c10");
    ceilGrad.addColorStop(1, "#0d2630");
    ctx.fillStyle = ceilGrad;
    ctx.fillRect(0, 0, width, Math.max(0, horizon));

    const floorGrad = ctx.createLinearGradient(0, Math.max(0, horizon), 0, height);
    floorGrad.addColorStop(0, "#08171c");
    floorGrad.addColorStop(1, "#122b31");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, Math.max(0, horizon), width, height - Math.max(0, horizon));

    const fov = (66 + player.sprintFovBoost) * (Math.PI / 180);
    const numRays = Math.floor(width / 3);
    const colWidth = width / numRays;
    const zBuffer = new Float32Array(numRays);

    for (let i = 0; i < numRays; i++) {
      const cameraX = (2 * i) / numRays - 1;
      const rayAngle = player.angle + Math.atan(cameraX * Math.tan(fov / 2));
      const cosA = Math.cos(rayAngle);
      const sinA = Math.sin(rayAngle);

      const hit = castRay(sector, player.x, player.y, cosA, sinA);
      // Also record transparent/open-gap hits (like low beams) to layer properly
      const perpDist = Math.max(0.08, hit.dist * Math.cos(rayAngle - player.angle));
      zBuffer[i] = perpDist;

      const lineHeight = height / perpDist;
      const drawTop = horizon - lineHeight * 0.5;
      const sx = Math.floor(i * colWidth);
      const sw = Math.ceil(colWidth) + 1;

      // Render beam hit behind or at wall
      if (hit.beamHit) {
        const bPerp = Math.max(0.08, hit.beamHit.dist * Math.cos(rayAngle - player.angle));
        const bHeight = height / bPerp;
        const bTop = horizon - bHeight * 0.5;
        const tx = Math.floor(hit.beamHit.texX * TEX_SIZE) % TEX_SIZE;
        ctx.drawImage(textures.beam, tx, 0, 1, TEX_SIZE, sx, bTop, sw, bHeight);
      }

      if (hit.type) {
        let tex = textures.wall;
        if (hit.type === "P") tex = textures.pillar;
        else if (hit.type === "D") tex = textures.door;
        else if (hit.type === "L") tex = textures.lockedDoor;
        else if (hit.type === "H") tex = textures.hidePod;
        else if (hit.type === "X") tex = textures.exitGate;

        const tx = Math.max(0, Math.min(TEX_SIZE - 1, Math.floor(hit.texX * TEX_SIZE)));
        ctx.drawImage(tex, tx, 0, 1, TEX_SIZE, sx, drawTop, sw, lineHeight);

        // Side shading & distance fog
        const sideShade = hit.side === 1 ? 0.16 : 0;
        const fogAlpha = Math.min(0.88, perpDist / 13.5 + sideShade);
        if (fogAlpha > 0.02) {
          ctx.fillStyle = `rgba(4, 12, 16, ${fogAlpha.toFixed(3)})`;
          ctx.fillRect(sx, drawTop, sw, lineHeight);
        }
      }

      // Draw beam if closer than solid wall
      if (hit.beamHit && hit.beamHit.dist < hit.dist) {
        const bPerp = Math.max(0.08, hit.beamHit.dist * Math.cos(rayAngle - player.angle));
        const bHeight = height / bPerp;
        const bTop = horizon - bHeight * 0.5;
        const tx = Math.max(0, Math.min(TEX_SIZE - 1, Math.floor(hit.beamHit.texX * TEX_SIZE)));
        ctx.drawImage(textures.beam, tx, 0, 1, TEX_SIZE, sx, bTop, sw, bHeight);
      }
    }

    // Collect & Z-sort billboard sprites
    const sprites = [];
    for (const r of sector.relics) {
      if (!r.collected) sprites.push({ kind: "relic", x: r.x, y: r.y, data: r });
    }
    for (const k of sector.keys) {
      if (!k.collected) sprites.push({ kind: "key", x: k.x, y: k.y, data: k });
    }
    for (const z of sector.sporeZones) {
      sprites.push({ kind: "spore", x: z.x, y: z.y, data: z });
    }
    for (const w of sector.wardens) {
      sprites.push({ kind: "warden", x: w.x, y: w.y, data: w });
    }

    for (const sp of sprites) {
      sp.dist = Math.hypot(sp.x - player.x, sp.y - player.y);
    }
    sprites.sort((a, b) => b.dist - a.dist);

    const halfFovTan = Math.tan(fov / 2);

    for (const sp of sprites) {
      if (sp.dist < 0.25 || sp.dist > 14) continue;
      let angleDiff = Math.atan2(sp.y - player.y, sp.x - player.x) - player.angle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      if (Math.abs(angleDiff) > fov * 0.72) continue;

      const perpDist = sp.dist * Math.cos(angleDiff);
      if (perpDist < 0.15) continue;

      const screenX = (0.5 + Math.tan(angleDiff) / (2 * halfFovTan)) * width;
      const spriteSize = height / perpDist;
      const centerRay = Math.floor(screenX / colWidth);
      if (centerRay >= 0 && centerRay < numRays && perpDist > zBuffer[centerRay] + 0.18) {
        // Check adjacent rays so wide sprites don't pop prematurely
        const leftRay = Math.max(0, centerRay - 3);
        const rightRay = Math.min(numRays - 1, centerRay + 3);
        if (perpDist > zBuffer[leftRay] + 0.18 && perpDist > zBuffer[rightRay] + 0.18) {
          continue;
        }
      }

      drawBillboard(ctx, sp, screenX, horizon, spriteSize, time);
    }

    // Resonance Pulse wave flash
    if (player.pulseWaveTimer > 0) {
      const p = 1 - player.pulseWaveTimer / 0.45;
      ctx.save();
      ctx.strokeStyle = `rgba(200, 140, 255, ${(1 - p) * 0.75})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.5, p * width * 0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Viewmodel: Original Resonance Tuning-Fork Lantern (Lyra's gear)
    drawViewmodel(ctx, width, height, player, time);

    // Concealed inside hiding pod tint & slats
    if (player.hiding) {
      ctx.fillStyle = "rgba(5, 18, 22, 0.52)";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "rgba(4, 12, 16, 0.85)";
      ctx.fillRect(0, 0, width * 0.14, height);
      ctx.fillRect(width * 0.86, 0, width * 0.14, height);
    }
  }

  function castRay(sector, ox, oy, dx, dy) {
    let mapX = Math.floor(ox);
    let mapY = Math.floor(oy);

    const deltaDistX = Math.abs(1 / (dx || 1e-6));
    const deltaDistY = Math.abs(1 / (dy || 1e-6));

    let stepX, sideDistX;
    let stepY, sideDistY;

    if (dx < 0) {
      stepX = -1;
      sideDistX = (ox - mapX) * deltaDistX;
    } else {
      stepX = 1;
      sideDistX = (mapX + 1.0 - ox) * deltaDistX;
    }
    if (dy < 0) {
      stepY = -1;
      sideDistY = (oy - mapY) * deltaDistY;
    } else {
      stepY = 1;
      sideDistY = (mapY + 1.0 - oy) * deltaDistY;
    }

    let side = 0;
    let beamHit = null;

    for (let step = 0; step < 36; step++) {
      if (sideDistX < sideDistY) {
        sideDistX += deltaDistX;
        mapX += stepX;
        side = 0;
      } else {
        sideDistY += deltaDistY;
        mapY += stepY;
        side = 1;
      }

      if (mapX < 0 || mapY < 0 || mapX >= sector.width || mapY >= sector.height) {
        return { dist: 16, side, type: "#", texX: 0, beamHit };
      }

      const ch = sector.grid[mapY][mapX];
      const rawDist = side === 0
        ? (mapX - ox + (1 - stepX) / 2) / (dx || 1e-6)
        : (mapY - oy + (1 - stepY) / 2) / (dy || 1e-6);

      let wallX = side === 0 ? oy + rawDist * dy : ox + rawDist * dx;
      wallX -= Math.floor(wallX);

      if (ch === "B") {
        if (!beamHit) beamHit = { dist: rawDist, texX: wallX };
        continue;
      }

      if (ch === "D" || ch === "L") {
        const door = sector.doors.get(`${mapX},${mapY}`);
        const closedRatio = door ? 1 - door.openProgress : 1;
        if (wallX < closedRatio) {
          return { dist: rawDist, side, type: ch, texX: wallX / Math.max(0.05, closedRatio), beamHit };
        }
        continue;
      }

      if (ch === "#" || ch === "P" || ch === "H" || ch === "X") {
        return { dist: rawDist, side, type: ch, texX: wallX, beamHit };
      }
    }

    return { dist: 16, side: 0, type: "#", texX: 0, beamHit };
  }

  function drawBillboard(ctx, sp, screenX, horizon, size, time) {
    ctx.save();
    if (sp.kind === "relic") {
      const floatY = horizon + Math.sin(time * 3 + sp.data.id) * (size * 0.06);
      const r = size * 0.16;
      const grad = ctx.createRadialGradient(screenX, floatY, 2, screenX, floatY, r * 1.9);
      grad.addColorStop(0, "rgba(130, 235, 255, 0.95)");
      grad.addColorStop(0.5, "rgba(77, 242, 201, 0.45)");
      grad.addColorStop(1, "rgba(77, 242, 201, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(screenX, floatY, r * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Diamond crystal shard
      ctx.fillStyle = "#8bf5ff";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(screenX, floatY - r);
      ctx.lineTo(screenX + r * 0.65, floatY);
      ctx.lineTo(screenX, floatY + r);
      ctx.lineTo(screenX - r * 0.65, floatY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (sp.kind === "key") {
      const floatY = horizon + Math.sin(time * 2.5) * (size * 0.05);
      const r = size * 0.14;
      ctx.fillStyle = "rgba(245, 185, 66, 0.25)";
      ctx.beginPath();
      ctx.arc(screenX, floatY, r * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = Math.max(2, r * 0.28);
      ctx.beginPath();
      ctx.arc(screenX, floatY - r * 0.35, r * 0.45, 0, Math.PI * 2);
      ctx.moveTo(screenX, floatY + r * 0.1);
      ctx.lineTo(screenX, floatY + r * 0.9);
      ctx.lineTo(screenX + r * 0.4, floatY + r * 0.9);
      ctx.stroke();
    } else if (sp.kind === "spore") {
      const baseY = horizon + size * 0.16;
      for (let p = 0; p < 4; p++) {
        const ox = Math.sin(time * 1.4 + p * 1.9 + sp.data.gx) * (size * 0.25);
        const oy = Math.cos(time * 1.1 + p * 2.3) * (size * 0.08);
        const pr = size * (0.22 + p * 0.04);
        const grad = ctx.createRadialGradient(screenX + ox, baseY + oy, 1, screenX + ox, baseY + oy, pr);
        grad.addColorStop(0, "rgba(170, 235, 85, 0.28)");
        grad.addColorStop(1, "rgba(120, 185, 50, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(screenX + ox, baseY + oy, pr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sp.kind === "warden") {
      const w = sp.data;
      const bodyW = size * 0.46;
      const bodyH = size * 0.86;
      const topY = horizon - bodyH * 0.45;
      const palette =
        w.state === "stunned"
          ? { core: "#c88cff", glow: "rgba(200,140,255,0.45)", trim: "#7c5aa8" }
          : w.state === "pursuit"
          ? { core: "#ff475e", glow: "rgba(255,71,94,0.55)", trim: "#b53c48" }
          : w.state === "alert"
          ? { core: "#f5b942", glow: "rgba(245,185,66,0.45)", trim: "#a88234" }
          : { core: "#4df2c9", glow: "rgba(77,242,201,0.3)", trim: "#587f7a" };

      // Acoustic aura
      const aura = ctx.createRadialGradient(screenX, horizon, bodyW * 0.1, screenX, horizon, bodyW * 1.3);
      aura.addColorStop(0, palette.glow);
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(screenX, horizon, bodyW * 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Clockwork torso & prism head
      ctx.fillStyle = "#17252b";
      ctx.strokeStyle = palette.trim;
      ctx.lineWidth = Math.max(1.5, bodyW * 0.06);
      ctx.beginPath();
      ctx.moveTo(screenX - bodyW * 0.36, topY + bodyH);
      ctx.lineTo(screenX - bodyW * 0.46, topY + bodyH * 0.28);
      ctx.lineTo(screenX, topY);
      ctx.lineTo(screenX + bodyW * 0.46, topY + bodyH * 0.28);
      ctx.lineTo(screenX + bodyW * 0.36, topY + bodyH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Acoustic resonator ring (vibrates when alert/pursuit)
      const ringPulse = w.state === "pursuit" ? 1 + Math.sin(time * 18) * 0.14 : 1;
      ctx.strokeStyle = palette.core;
      ctx.lineWidth = Math.max(2, bodyW * 0.08);
      ctx.beginPath();
      ctx.arc(screenX, topY + bodyH * 0.34, bodyW * 0.22 * ringPulse, 0, Math.PI * 2);
      ctx.stroke();

      // Core lens
      ctx.fillStyle = palette.core;
      ctx.beginPath();
      ctx.arc(screenX, topY + bodyH * 0.34, bodyW * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawViewmodel(ctx, width, height, player, time) {
    const swayX = Math.cos(player.bobPhase * 0.5) * player.bobAmount * 14;
    const swayY = Math.abs(Math.sin(player.bobPhase)) * player.bobAmount * 12 + player.crouchBlend * 18;
    const baseX = width * 0.78 + swayX;
    const baseY = height * 0.84 + swayY;

    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.rotate(-0.14 + Math.sin(player.bobPhase * 0.5) * player.bobAmount * 0.06);

    // Gloved forearm
    ctx.fillStyle = "#192d34";
    ctx.strokeStyle = "#3c6870";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-22, 34, 46, 110, 12);
    ctx.fill();
    ctx.stroke();

    // Brass Tuning-Fork Lantern body
    ctx.fillStyle = "#8a6d38";
    ctx.fillRect(-10, -8, 20, 48);

    // Tuning prongs
    ctx.strokeStyle = "#d9b366";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(-14, -56);
    ctx.moveTo(8, -8);
    ctx.lineTo(14, -56);
    ctx.stroke();

    // Resonant crystal orb between prongs
    const ready = player.pulseCooldown <= 0;
    const glowColor = ready ? "rgba(200, 140, 255, 0.9)" : "rgba(77, 242, 201, 0.45)";
    const orbR = 11 + Math.sin(time * 5) * 1.5;
    const grad = ctx.createRadialGradient(0, -34, 2, 0, -34, orbR * 2.2);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.35, glowColor);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -34, orbR * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderRadar(ctx, size, state) {
    const { sector, player, wardensAlertRange } = state;
    const half = size / 2;
    const scale = 12;

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.arc(half, half, half - 2, 0, Math.PI * 2);
    ctx.clip();

    ctx.translate(half, half);
    ctx.rotate(-player.angle - Math.PI / 2);

    // Walls & doors
    for (let gy = 0; gy < sector.height; gy++) {
      for (let gx = 0; gx < sector.width; gx++) {
        const ch = sector.grid[gy][gx];
        const rx = (gx - player.x) * scale;
        const ry = (gy - player.y) * scale;
        if (Math.abs(rx) > half + scale || Math.abs(ry) > half + scale) continue;

        if (ch === "#" || ch === "P") {
          ctx.fillStyle = "rgba(74, 130, 138, 0.42)";
          ctx.fillRect(rx, ry, scale, scale);
        } else if (ch === "B") {
          ctx.fillStyle = "rgba(77, 242, 201, 0.25)";
          ctx.fillRect(rx, ry, scale, scale);
        } else if (ch === "D" || ch === "L") {
          const d = sector.doors.get(`${gx},${gy}`);
          ctx.fillStyle = d && d.locked ? "#f5b942" : d && d.open ? "rgba(77,242,201,0.3)" : "#a8d8d0";
          ctx.fillRect(rx + 1, ry + 1, scale - 2, scale - 2);
        } else if (ch === "H") {
          ctx.fillStyle = "rgba(96, 200, 255, 0.45)";
          ctx.fillRect(rx + 2, ry + 2, scale - 4, scale - 4);
        } else if (ch === "X") {
          ctx.fillStyle = "#f5b942";
          ctx.fillRect(rx + 1, ry + 1, scale - 2, scale - 2);
        }
      }
    }

    // Spore zones
    for (const z of sector.sporeZones) {
      ctx.fillStyle = "rgba(165, 230, 75, 0.22)";
      ctx.beginPath();
      ctx.arc((z.x - player.x) * scale, (z.y - player.y) * scale, z.radius * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Relics & Keys
    for (const r of sector.relics) {
      if (r.collected) continue;
      ctx.fillStyle = "#60c8ff";
      ctx.beginPath();
      ctx.arc((r.x - player.x) * scale, (r.y - player.y) * scale, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const k of sector.keys) {
      if (k.collected) continue;
      ctx.fillStyle = "#ffd166";
      ctx.fillRect((k.x - player.x) * scale - 2.5, (k.y - player.y) * scale - 2.5, 5, 5);
    }

    // Wardens (visible when within acoustic range or alerted)
    for (const w of sector.wardens) {
      const d = Math.hypot(w.x - player.x, w.y - player.y);
      if (d < wardensAlertRange || w.state !== "patrol") {
        ctx.fillStyle = w.state === "stunned" ? "#c88cff" : w.state === "pursuit" ? "#ff475e" : "#ff8c5a";
        ctx.beginPath();
        ctx.arc((w.x - player.x) * scale, (w.y - player.y) * scale, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Player noise wave ring & forward arrow at center
    if (player.noiseRadius > 0.4) {
      ctx.strokeStyle = `rgba(77, 242, 201, ${Math.min(0.75, player.noiseRadius / 10)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(half, half, Math.min(half - 4, player.noiseRadius * scale * 0.55), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = "#4df2c9";
    ctx.beginPath();
    ctx.moveTo(half, half - 5);
    ctx.lineTo(half + 4, half + 4);
    ctx.lineTo(half - 4, half + 4);
    ctx.closePath();
    ctx.fill();
  }

  global.WhisperEngine = {
    createTextures,
    generateSector,
    resolveMovement,
    canStandUp,
    traceOcclusion,
    renderViewport,
    renderRadar
  };
})(window);
