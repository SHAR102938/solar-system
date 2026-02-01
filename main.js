// ===================================
// GLOBAL VARIABLES & CONSTANTS
// ===================================

let scene, camera, renderer, controls;
let sun, planets = [], asteroids = [];
let moon; // Earth's Moon
let planetLabels = [];
let orbitLines = [];
let isPaused = false;
let timeScale = 10;
let showLabels = true;
let showOrbits = true;
let showAsteroids = true;
let textureLoader;

// Gravitational constant (scaled for simulation)
const G = 6.67;

// Sun mass (scaled)
const SUN_MASS = 1000;

// Earth mass (for Moon's orbit)
const EARTH_MASS = 1;

// Planet data with REALISTIC orbital properties
const planetData = [
    {
        name: 'Mercury',
        radius: 0.38,
        distance: 10,
        color: 0x8c7853,
        mass: 0.055,
        orbitalPeriod: 88,
        rotationSpeed: 0.004,
        texture: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/mercury_1k.jpg',
        info: {
            diameter: '4,879 km',
            dayLength: '59 Earth days',
            yearLength: '88 Earth days',
            moons: '0',
            temperature: '167°C (avg)',
            fact: 'Mercury is the smallest planet and has the most eccentric orbit. Despite being closest to the Sun, it\'s not the hottest planet!'
        }
    },
    {
        name: 'Venus',
        radius: 0.95,
        distance: 15,
        color: 0xffc649,
        mass: 0.815,
        orbitalPeriod: 225,
        rotationSpeed: 0.002,
        texture: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/venus_surface_1k.jpg',
        info: {
            diameter: '12,104 km',
            dayLength: '243 Earth days',
            yearLength: '225 Earth days',
            moons: '0',
            temperature: '464°C (avg)',
            fact: 'Venus rotates backwards compared to other planets and has the longest day of any planet. Its thick atmosphere creates a runaway greenhouse effect!'
        }
    },
    {
        name: 'Earth',
        radius: 1,
        distance: 20,
        color: 0x4a90e2,
        mass: 1,
        orbitalPeriod: 365,
        rotationSpeed: 0.01,
        hasMoon: true,
        texture: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg',
        info: {
            diameter: '12,742 km',
            dayLength: '24 hours',
            yearLength: '365.25 days',
            moons: '1 (Moon)',
            temperature: '15°C (avg)',
            fact: 'Earth is the only known planet with liquid water on its surface and the only place in the universe known to harbor life. 71% of its surface is covered by oceans!'
        }
    },
    {
        name: 'Mars',
        radius: 0.53,
        distance: 25,
        color: 0xe27b58,
        mass: 0.107,
        orbitalPeriod: 687,
        rotationSpeed: 0.009,
        texture: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/mars_1k.jpg',
        info: {
            diameter: '6,779 km',
            dayLength: '24.6 hours',
            yearLength: '687 Earth days',
            moons: '2 (Phobos, Deimos)',
            temperature: '-65°C (avg)',
            fact: 'Mars has the largest volcano in the solar system, Olympus Mons, which is 3 times taller than Mount Everest. It also has seasons like Earth!'
        }
    },
    {
        name: 'Jupiter',
        radius: 2.5,
        distance: 35,
        color: 0xc88b3a,
        mass: 317.8,
        orbitalPeriod: 4333,
        rotationSpeed: 0.04,
        hasRings: true,
        ringColor: 0x9e8e78,
        ringInnerRadius: 3.5,
        ringOuterRadius: 4.5,
        ringOpacity: 0.2, // Faint rings
        texture: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/jupiter_1k.jpg',
        info: {
            diameter: '139,820 km',
            dayLength: '9.9 hours',
            yearLength: '12 Earth years',
            moons: '79+',
            temperature: '-110°C (avg)',
            fact: 'Jupiter is so massive it could fit all other planets inside it! Its Great Red Spot is a storm that has been raging for over 400 years.'
        }
    },
    {
        name: 'Saturn',
        radius: 2.1,
        distance: 45,
        color: 0xfad5a5,
        mass: 95.2,
        orbitalPeriod: 10759,
        rotationSpeed: 0.038,
        hasRings: true,
        ringColor: 0xfad5a5,
        ringInnerRadius: 3.0,
        ringOuterRadius: 5.0,
        ringOpacity: 0.8, // Prominent rings
        texture: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/saturn_1k.jpg',
        info: {
            diameter: '116,460 km',
            dayLength: '10.7 hours',
            yearLength: '29 Earth years',
            moons: '82+',
            temperature: '-140°C (avg)',
            fact: 'Saturn is the least dense planet - it would float in water! Its rings are made of billions of ice and rock particles, some as small as grains of sand.'
        }
    },
    {
        name: 'Uranus',
        radius: 1.6,
        distance: 55,
        color: 0x4fd0e7,
        mass: 14.5,
        orbitalPeriod: 30687,
        rotationSpeed: 0.03,
        hasRings: true,
        ringColor: 0x888888,
        ringInnerRadius: 2.2,
        ringOuterRadius: 3.0,
        ringOpacity: 0.3, // Darker rings
        texture: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/uranus_1k.jpg',
        info: {
            diameter: '50,724 km',
            dayLength: '17.2 hours',
            yearLength: '84 Earth years',
            moons: '27',
            temperature: '-195°C (avg)',
            fact: 'Uranus rotates on its side at a 98-degree angle! This means it essentially rolls around the Sun. It\'s the coldest planet despite not being the farthest.'
        }
    },
    {
        name: 'Neptune',
        radius: 1.5,
        distance: 65,
        color: 0x4b70dd,
        mass: 17.1,
        orbitalPeriod: 60190,
        rotationSpeed: 0.032,
        hasRings: true,
        ringColor: 0x6666ff,
        ringInnerRadius: 2.0,
        ringOuterRadius: 2.8,
        ringOpacity: 0.2, // Faint rings
        texture: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/neptune_1k.jpg',
        info: {
            diameter: '49,244 km',
            dayLength: '16.1 hours',
            yearLength: '165 Earth years',
            moons: '14',
            temperature: '-200°C (avg)',
            fact: 'Neptune has the strongest winds in the solar system, reaching speeds of 2,100 km/h! It was the first planet discovered using mathematics rather than observation.'
        }
    }
];

// Sun info
const sunInfo = {
    name: 'Sun',
    diameter: '1,392,700 km',
    mass: '1.989 × 10³⁰ kg',
    temperature: '5,500°C (surface), 15,000,000°C (core)',
    age: '4.6 billion years',
    composition: '73% Hydrogen, 25% Helium',
    fact: 'The Sun contains 99.86% of the mass in our solar system! Every second, it converts 600 million tons of hydrogen into helium, releasing enormous energy.'
};

// ===================================
// INITIALIZATION
// ===================================

function init() {
    // Create texture loader
    textureLoader = new THREE.TextureLoader();

    // Create scene
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.00025);

    // Create camera
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 50, 80);

    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // Add orbit controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 20;
    controls.maxDistance = 200;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;

    // Create starfield
    createStarfield();

    // Create sun
    createSun();

    // Create planets
    createPlanets();

    // Create asteroid belt
    createAsteroidBelt();

    // Setup event listeners
    setupEventListeners();

    // Hide loading screen
    setTimeout(() => {
        document.getElementById('loading-screen').classList.add('hidden');
    }, 1000);

    // Start animation
    animate();
}

// ===================================
// SCENE CREATION
// ===================================

function createStarfield() {
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 10000;
    const positions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 500;
        positions[i + 1] = (Math.random() - 0.5) * 500;
        positions[i + 2] = (Math.random() - 0.5) * 500;
    }

    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const starMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.7,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: true
    });

    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
}

function createSun() {
    // Sun geometry with glow effect
    const sunGeometry = new THREE.SphereGeometry(5, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({
        color: 0xfdb813,
        emissive: 0xfdb813,
        emissiveIntensity: 1
    });
    sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.name = 'Sun';
    scene.add(sun);

    // Sun glow
    const glowGeometry = new THREE.SphereGeometry(6, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 0.3
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    sun.add(glow);

    // Sun light
    const sunLight = new THREE.PointLight(0xffffff, 2, 300);
    sunLight.position.set(0, 0, 0);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    scene.add(sunLight);

    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x333333);
    scene.add(ambientLight);
}

// Calculate orbital velocity for circular orbit: v = sqrt(G * M / r)
function calculateOrbitalVelocity(distance) {
    return Math.sqrt((G * SUN_MASS) / distance);
}

function createPlanets() {
    planetData.forEach((data, index) => {
        // Create planet mesh with texture
        const geometry = new THREE.SphereGeometry(data.radius, 64, 64);
        const material = new THREE.MeshStandardMaterial({
            color: data.color, emissive: data.color, emissiveIntensity: 0.3,
            roughness: 0.8,
            metalness: 0.2
        });
        const planet = new THREE.Mesh(geometry, material);
        planet.castShadow = true;
        planet.receiveShadow = true;

        // Set initial position (start on X-axis)
        planet.position.set(data.distance, 0, 0);

        // Calculate proper orbital velocity (perpendicular to radius)
        const orbitalSpeed = calculateOrbitalVelocity(data.distance);

        // Initial velocity is perpendicular to position (in Z direction for circular orbit)
        const initialVelocity = new THREE.Vector3(0, 0, orbitalSpeed);

        // Store planet data
        planet.userData = {
            name: data.name,
            mass: data.mass,
            velocity: initialVelocity,
            rotationSpeed: data.rotationSpeed,
            info: data.info,
            initialDistance: data.distance,
            texture: data.texture
        };

        scene.add(planet);
        planets.push(planet);

        // Create Rings (Generic support for any planet)
        if (data.hasRings) {
            // Default to Saturn-like if not specified
            const innerRadius = data.ringInnerRadius || data.radius * 1.5;
            const outerRadius = data.ringOuterRadius || data.radius * 2.5;
            const ringColor = data.ringColor || 0xc9b382;
            const ringOpacity = data.ringOpacity || 0.6;

            const ringGeometry = new THREE.RingGeometry(innerRadius, outerRadius, 64);
            const ringMaterial = new THREE.MeshStandardMaterial({
                color: ringColor,
                emissive: ringColor,
                emissiveIntensity: 0.2,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: ringOpacity,
                roughness: 0.8
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = Math.PI / 2;
            planet.add(ring);
        }

        // Create Moon for Earth
        if (data.hasMoon && data.name === 'Earth') {
            createMoon(planet);
        }

        // Create orbit reference line (circular)
        createOrbitLine(data.distance);

        // Create label
        createLabel(planet, data.name);
    });
}


function createOrbitLine(radius) {
    const curve = new THREE.EllipseCurve(
        0, 0,
        radius, radius,
        0, 2 * Math.PI,
        false,
        0
    );

    const points = curve.getPoints(100);
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: 0x444444,
        transparent: true,
        opacity: 0.3
    });

    const orbitLine = new THREE.Line(geometry, material);
    orbitLine.rotation.x = Math.PI / 2;
    scene.add(orbitLine);
    orbitLines.push(orbitLine);
}

// Create Earth's Moon
function createMoon(earth) {
    const moonRadius = 0.27; // Relative to Earth
    const moonDistance = 3; // Distance from Earth

    const geometry = new THREE.SphereGeometry(moonRadius, 32, 32);
    const material = new THREE.MeshStandardMaterial({
        color: 0xcccccc, emissive: 0xcccccc, emissiveIntensity: 0.2,
        roughness: 0.9,
        metalness: 0.1
    });

    moon = new THREE.Mesh(geometry, material);
    moon.castShadow = true;
    moon.receiveShadow = true;

    // Position Moon relative to Earth
    moon.position.set(earth.position.x + moonDistance, 0, earth.position.z);

    moon.userData = {
        name: 'Moon',
        mass: 0.012,
        rotationSpeed: 0.001,
        parentPlanet: earth,
        orbitDistance: moonDistance,
        angle: 0,
        info: {
            diameter: '3,474 km',
            dayLength: '27.3 Earth days',
            yearLength: '27.3 Earth days (tidally locked)',
            temperature: '-173°C to 127°C',
            fact: 'The Moon is slowly drifting away from Earth at about 3.8 cm per year! It\'s also responsible for Earth\'s tides and stabilizes our planet\'s axial tilt.'
        }
    };

    scene.add(moon);

    // Create Moon label
    createLabel(moon, 'Moon');
}

function createLabel(planet, text) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;

    context.fillStyle = 'rgba(255, 255, 255, 0.9)';
    context.font = 'Bold 24px Orbitron';
    context.textAlign = 'center';
    context.fillText(text, 128, 40);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(4, 1, 1);
    sprite.position.y = planet.geometry.parameters.radius + 2;

    planet.add(sprite);
    planetLabels.push(sprite);
}

function createAsteroidBelt() {
    const asteroidCount = 1000;
    const innerRadius = 28;
    const outerRadius = 32;

    for (let i = 0; i < asteroidCount; i++) {
        const size = Math.random() * 0.1 + 0.05;
        const geometry = new THREE.DodecahedronGeometry(size, 0);
        const material = new THREE.MeshStandardMaterial({
            color: 0x8b7355,
            roughness: 0.9,
            metalness: 0.1
        });
        const asteroid = new THREE.Mesh(geometry, material);

        const angle = Math.random() * Math.PI * 2;
        const distance = innerRadius + Math.random() * (outerRadius - innerRadius);
        const height = (Math.random() - 0.5) * 2;

        asteroid.position.set(
            Math.cos(angle) * distance,
            height,
            Math.sin(angle) * distance
        );

        asteroid.userData = {
            angle: angle,
            distance: distance,
            speed: 0.0001 + Math.random() * 0.0001
        };

        scene.add(asteroid);
        asteroids.push(asteroid);
    }
}

// ===================================
// PHYSICS CALCULATIONS (PROPER NEWTONIAN GRAVITY)
// ===================================

function applyGravity(planet, deltaTime) {
    // Vector from planet to sun
    const sunPosition = new THREE.Vector3(0, 0, 0);
    const toSun = new THREE.Vector3().subVectors(sunPosition, planet.position);
    const distance = toSun.length();

    // Prevent division by zero or collision
    if (distance < 1) return;

    // Normalize to get direction
    const direction = toSun.normalize();

    // Calculate gravitational acceleration: a = G * M / r²
    const accelerationMagnitude = (G * SUN_MASS) / (distance * distance);

    // Acceleration vector
    const acceleration = direction.multiplyScalar(accelerationMagnitude);

    // Update velocity: v = v + a * dt
    const deltaV = acceleration.multiplyScalar(deltaTime * timeScale);
    planet.userData.velocity.add(deltaV);
}

function updatePlanetPosition(planet, deltaTime) {
    // Apply gravitational acceleration
    applyGravity(planet, deltaTime);

    // Update position: p = p + v * dt
    const displacement = planet.userData.velocity.clone().multiplyScalar(deltaTime * timeScale);
    planet.position.add(displacement);

    // Self-rotation
    planet.rotation.y += planet.userData.rotationSpeed * timeScale;
}

// Update Moon's position relative to Earth (circular orbit)
function updateMoonPosition(deltaTime) {
    if (!moon) return;

    const earth = moon.userData.parentPlanet;

    // Update Moon's orbital angle
    const orbitalSpeed = 2.0; // Moon's angular velocity
    moon.userData.angle += orbitalSpeed * timeScale * deltaTime;

    // Calculate Moon's position in circular orbit around Earth
    const moonDistance = moon.userData.orbitDistance;
    const moonX = earth.position.x + Math.cos(moon.userData.angle) * moonDistance;
    const moonZ = earth.position.z + Math.sin(moon.userData.angle) * moonDistance;

    // Update Moon position (stays with Earth as Earth moves)
    moon.position.set(moonX, earth.position.y, moonZ);

    // Moon's rotation (tidally locked)
    moon.rotation.y += moon.userData.rotationSpeed * timeScale;
}

// ===================================
// ANIMATION LOOP
// ===================================

let frameCount = 0;

function animate() {
    requestAnimationFrame(animate);

    if (!isPaused) {
        // Use smaller time step for more accurate physics
        const deltaTime = 0.008;

        // Update planets with proper physics
        planets.forEach(planet => {
            updatePlanetPosition(planet, deltaTime);
        });

        // Update Moon
        updateMoonPosition(deltaTime);

        // Update asteroids (simple circular motion)
        if (showAsteroids) {
            asteroids.forEach(asteroid => {
                asteroid.userData.angle += asteroid.userData.speed * timeScale;
                asteroid.position.x = Math.cos(asteroid.userData.angle) * asteroid.userData.distance;
                asteroid.position.z = Math.sin(asteroid.userData.angle) * asteroid.userData.distance;
                asteroid.rotation.x += 0.01;
                asteroid.rotation.y += 0.01;
            });
        }

        // Rotate sun
        sun.rotation.y += 0.001 * timeScale;
    }

    // Update controls
    controls.update();

    // Render scene
    renderer.render(scene, camera);

    frameCount++;
}

// ===================================
// EVENT HANDLERS
// ===================================

function setupEventListeners() {
    // Play/Pause button
    document.getElementById('playPauseBtn').addEventListener('click', () => {
        isPaused = !isPaused;
        const btn = document.getElementById('playPauseBtn');
        if (isPaused) {
            btn.innerHTML = '<span id="playPauseIcon">▶</span> Play';
        } else {
            btn.innerHTML = '<span id="playPauseIcon">⏸</span> Pause';
        }
    });

    // Reset button
    document.getElementById('resetBtn').addEventListener('click', resetSimulation);

    // Speed slider
    const speedSlider = document.getElementById('speedSlider');
    speedSlider.addEventListener('input', (e) => {
        timeScale = parseInt(e.target.value);
        document.getElementById('speedValue').textContent = `${timeScale}x`;
    });

    // Labels toggle
    document.getElementById('labelsToggle').addEventListener('change', (e) => {
        showLabels = e.target.checked;
        planetLabels.forEach(label => {
            label.visible = showLabels;
        });
    });

    // Orbits toggle
    document.getElementById('orbitsToggle').addEventListener('change', (e) => {
        showOrbits = e.target.checked;
        orbitLines.forEach(line => {
            line.visible = showOrbits;
        });
    });

    // Asteroid toggle
    document.getElementById('asteroidToggle').addEventListener('change', (e) => {
        showAsteroids = e.target.checked;
        asteroids.forEach(asteroid => {
            asteroid.visible = showAsteroids;
        });
    });

    // Planet click detection
    renderer.domElement.addEventListener('click', onPlanetClick);

    // Close info popup
    document.getElementById('closeInfo').addEventListener('click', () => {
        document.getElementById('planet-info').classList.remove('visible');
        document.getElementById('planet-info').classList.add('hidden');
    });

    // Window resize
    window.addEventListener('resize', onWindowResize);
}

function onPlanetClick(event) {
    const mouse = new THREE.Vector2();
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    let intersections = [];

    // Check planets
    const planetIntersects = raycaster.intersectObjects(planets);
    if (planetIntersects.length > 0) {
        intersections.push(planetIntersects[0]);
    }

    // Check Moon
    if (moon) {
        const moonIntersects = raycaster.intersectObject(moon);
        if (moonIntersects.length > 0) {
            intersections.push(moonIntersects[0]);
        }
    }

    // Check Sun
    const sunIntersects = raycaster.intersectObject(sun);
    if (sunIntersects.length > 0) {
        intersections.push(sunIntersects[0]);
    }

    // Determine the closest intersection
    if (intersections.length > 0) {
        // Sort by distance to camera
        intersections.sort((a, b) => a.distance - b.distance);
        const closest = intersections[0].object;

        if (closest === moon) {
            showMoonInfo();
        } else if (closest === sun) {
            showSunInfo();
        } else {
            // Must be one of the planets
            showPlanetInfo(closest);
        }
    }
}

function showPlanetInfo(planet) {
    const info = planet.userData.info;
    const name = planet.userData.name;
    const color = '#' + planet.material.color.getHexString();

    // Calculate current distance from sun
    const currentDistance = planet.position.length();
    const velocity = planet.userData.velocity.length();

    document.getElementById('planetName').textContent = name;
    document.getElementById('planetDetails').innerHTML = `
        <div class="planet-image">
            <div class="planet-color-circle" style="background: radial-gradient(circle at 30% 30%, ${color}, #000); width: 150px; height: 150px; border-radius: 50%; margin: 0 auto; box-shadow: 0 0 40px ${color};"></div>
        </div>
        <p><strong>Diameter:</strong> ${info.diameter}</p>
        <p><strong>Day Length:</strong> ${info.dayLength}</p>
        <p><strong>Year Length:</strong> ${info.yearLength}</p>
        <p><strong>Moons:</strong> ${info.moons}</p>
        <p><strong>Temperature:</strong> ${info.temperature}</p>
        <p><strong>Current Distance:</strong> ${currentDistance.toFixed(2)} AU</p>
        <p><strong>Orbital Velocity:</strong> ${velocity.toFixed(3)} AU/day</p>
        <div class="planet-fact">
            <strong>💡 Did you know?</strong><br>
            ${info.fact}
        </div>
    `;

    document.getElementById('planet-info').classList.remove('hidden');
    document.getElementById('planet-info').classList.add('visible');
}

function showMoonInfo() {
    const info = moon.userData.info;
    const color = '#cccccc';

    document.getElementById('planetName').textContent = 'Moon';
    document.getElementById('planetDetails').innerHTML = `
        <div class="planet-image">
            <div class="planet-color-circle" style="background: radial-gradient(circle at 30% 30%, #cccccc, #666); width: 150px; height: 150px; border-radius: 50%; margin: 0 auto; box-shadow: 0 0 40px #cccccc;"></div>
        </div>
        <p><strong>Diameter:</strong> ${info.diameter}</p>
        <p><strong>Day Length:</strong> ${info.dayLength}</p>
        <p><strong>Orbital Period:</strong> ${info.yearLength}</p>
        <p><strong>Temperature:</strong> ${info.temperature}</p>
        <div class="planet-fact">
            <strong>💡 Did you know?</strong><br>
            ${info.fact}
        </div>
    `;

    document.getElementById('planet-info').classList.remove('hidden');
    document.getElementById('planet-info').classList.add('visible');
}

function showSunInfo() {
    document.getElementById('planetName').textContent = sunInfo.name;
    document.getElementById('planetDetails').innerHTML = `
        <div class="planet-image sun-image">
            <div class="sun-glow"></div>
        </div>
        <p><strong>Diameter:</strong> ${sunInfo.diameter}</p>
        <p><strong>Mass:</strong> ${sunInfo.mass}</p>
        <p><strong>Temperature:</strong> ${sunInfo.temperature}</p>
        <p><strong>Age:</strong> ${sunInfo.age}</p>
        <p><strong>Composition:</strong> ${sunInfo.composition}</p>
        <div class="planet-fact">
            <strong>💡 Did you know?</strong><br>
            ${sunInfo.fact}
        </div>
    `;

    document.getElementById('planet-info').classList.remove('hidden');
    document.getElementById('planet-info').classList.add('visible');
}

function resetSimulation() {
    // Reset planet positions and velocities
    planets.forEach((planet, index) => {
        const data = planetData[index];

        // Reset position
        planet.position.set(data.distance, 0, 0);

        // Recalculate proper orbital velocity
        const orbitalSpeed = calculateOrbitalVelocity(data.distance);
        planet.userData.velocity.set(0, 0, orbitalSpeed);

        // Reset rotation
        planet.rotation.y = 0;
    });

    // Reset Moon
    if (moon) {
        const earth = moon.userData.parentPlanet;
        const moonDistance = moon.userData.orbitDistance;
        moon.position.set(earth.position.x + moonDistance, 0, earth.position.z);
        moon.userData.angle = 0; // Reset angle
        moon.rotation.y = 0;
    }

    // Reset camera
    camera.position.set(0, 50, 80);
    controls.reset();
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ===================================
// START APPLICATION
// ===================================

init();
