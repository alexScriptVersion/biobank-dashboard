import { faqs } from './faq.js';
const allFaqs = Object.values(faqs).flat();


// --- Canvas animation ---
const canvas = document.getElementById("bg-canvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Create "lights"
const lights = [];
const numLights = 400; // how many "particles"

const colors = [
  "rgba(0, 150, 255, 0.8)",   // bright blue
  "rgba(180, 0, 255, 0.8)",   // purple
  "rgba(255, 0, 150, 0.8)",   // pink
  "rgba(0, 255, 200, 0.8)"    // teal
];

for (let i = 0; i < numLights; i++) {
  lights.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 2 + 1, // radius
    speed: Math.random() * 0.5 + 0.2,
    color: colors[Math.floor(Math.random() * colors.length)] // pick random color
  });
}

// === Comet Animation ===
let cometAnimationId;

function animateComets() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.04)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let light of lights) {
    ctx.save();
    ctx.translate(light.x, light.y);
    ctx.rotate(Math.PI / 4);

    const gradient = ctx.createLinearGradient(-light.size * 20, 0, light.size * 2, 0);
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, light.color);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, 0, light.size * 1, light.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    light.x += light.speed;
    light.y += light.speed;

    if (light.x > canvas.width || light.y > canvas.height) {
      if (Math.random() < 0.5) {
        light.x = -10;
        light.y = Math.random() * canvas.height;
      } else {
        light.x = Math.random() * canvas.width;
        light.y = -10;
      }
    }
  }

  cometAnimationId = requestAnimationFrame(animateComets);
}

function startComets() {
  cancelAnimationFrame(cometAnimationId);
  animateComets();
}

function stopComets() {
  cancelAnimationFrame(cometAnimationId);
}

// Start with comets
startComets();

// --- Blood Canvas ---
const bloodCanvas = document.getElementById("blood-canvas");
const bloodCtx = bloodCanvas.getContext("2d");

function resizeBloodCanvas() {
  bloodCanvas.width = window.innerWidth;
  bloodCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeBloodCanvas);
resizeBloodCanvas();

// Droplet setup
const droplets = [];
const numDroplets = 80;

for (let i = 0; i < numDroplets; i++) {
  droplets.push({
    x: Math.random() * bloodCanvas.width,
    y: Math.random() * -bloodCanvas.height, // start offscreen
    radius: Math.random() * 6 + 3,
    speed: Math.random() * 2 + 1,
    color: "rgba(255,0,0," + (Math.random() * 0.5 + 0.5) + ")" // semi-transparent red
  });
}

let bloodAnimationId;

function animateBlood() {
  bloodCtx.clearRect(0, 0, bloodCanvas.width, bloodCanvas.height);

  for (let drop of droplets) {
    // Draw stretched droplet (elongated ellipse)
    bloodCtx.beginPath();
    bloodCtx.ellipse(
      drop.x,
      drop.y,
      drop.radius,        // width
      drop.radius * 2.2,  // height (stretched down)
      0,
      0,
      Math.PI * 2
    );
    bloodCtx.fillStyle = drop.color;
    bloodCtx.fill();

    // Add glossy highlight
    bloodCtx.beginPath();
    bloodCtx.arc(
      drop.x - drop.radius / 3,
      drop.y - drop.radius, // a bit higher up on the droplet
      drop.radius / 4,
      0,
      Math.PI * 2
    );
    bloodCtx.fillStyle = "rgba(255,255,255,0.3)";
    bloodCtx.fill();

    // Movement
    drop.y += drop.speed;

    // Reset if out of view
    if (drop.y > bloodCanvas.height) {
      drop.y = -drop.radius * 3;
      drop.x = Math.random() * bloodCanvas.width;
    }
  }

  bloodAnimationId = requestAnimationFrame(animateBlood);
}

function startBlood() {
  cancelAnimationFrame(bloodAnimationId);
  animateBlood();
}

function stopBlood() {
  cancelAnimationFrame(bloodAnimationId);
}

// --- Toggle button for canvas backgrounds ---
const toggleBtn = document.getElementById("toggle-bg");

let showBlood = false;
toggleBtn.addEventListener("click", () => {
  showBlood = !showBlood;

  // theme switch
  document.body.classList.toggle("theme-blood", showBlood);
  document.body.classList.toggle("theme-comet", !showBlood);

  if (showBlood) {
    bloodCanvas.style.opacity = 1;
    canvas.style.opacity = 0;
    stopComets();
    startBlood();
  } else {
    bloodCanvas.style.opacity = 0;
    canvas.style.opacity = 1;
    stopBlood();
    startComets();
  }
});

// --- Greeting ---
const greetingElement = document.getElementById('greeting-phrase');
const hours = new Date().getHours();
if (hours < 12) {
    greetingElement.textContent = "God morgon, Alexander!";
} else if (hours < 18) {
    greetingElement.textContent = "God dag, Alexander!";
} else {
    greetingElement.textContent = "God kväll, Alexander!";
}

// 👉 Pick an animation
const animations = ["fade-in", "flicker", "scale-in"];

// Option A: random each time
const randomAnim = animations[Math.floor(Math.random() * animations.length)];
greetingElement.classList.add(randomAnim);

// Option B: force a specific one
// greetingElement.classList.add("fade-in");


// --- Tasks ---
const addTask = document.getElementById('add-task');
const taskList = document.querySelector('.task-list');

new Sortable(taskList, {
  animation: 150,
  ghostClass: "dragging",
  filter: "#add-task",          // exclude this element
  onMove: function (evt) {
    if (evt.related && evt.related.id === "add-task") {
      return false; // prevent dropping before/after #add-task
    }
  },
  onEnd: function () {
    updateTaskOrder();
  }
});

function updateTaskOrder() {
  const items = [...taskList.querySelectorAll(".task-item")];

  tasks = items.map(item => {
    const anchor = item.querySelector("a");
    return {
      name: anchor.textContent,
      link: anchor.href
    };
  });

  saveTasks();
}

// --- Load tasks from localStorage (if any) ---
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// --- Save tasks to localStorage ---
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function createTaskElement(name, link, index) {
    const taskItem = document.createElement('li');
    taskItem.className = 'task-item';

    const anchor = document.createElement('a');
    anchor.href = link;
    anchor.target = '_blank';
    anchor.className = 'task-link';
    anchor.textContent = name;

    // --- Edit & Delete Buttons ---

        // --- Container for buttons ---
    const actions = document.createElement('div');
    actions.className = 'task-actions';

        // --- Edit Button ---
    const editBtn = document.createElement('button');
    editBtn.textContent = "✎";
    editBtn.className = 'edit-btn';
    editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const newName = prompt('Nytt namn:', name);
        const newLink = prompt('Ny länk:', link);
        if (newName && newLink) {
            anchor.textContent = newName;
            anchor.href = newLink;
            tasks[index] = { name: newName, link: newLink };
            saveTasks();
        }
    })

        // --- Delete Button ---
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = "🗑";
    deleteBtn.className = 'delete-btn';
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (confirm(`Ta bort "${anchor.textContent}"?`)) {
            taskItem.remove();
            tasks.splice(index, 1);
            saveTasks();
            renderTasks(); // Re-render after deletion
        }
    })

        // --- Append buttons to container ---
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    taskItem.appendChild(anchor);
    taskItem.appendChild(actions);

    taskList.insertBefore(taskItem, addTask);
}

// --- Render all tasks ---
function renderTasks() {
    // Clear all exsisting tasks except the add button
    document.querySelectorAll('.task-item').forEach(item => item.remove());

    tasks.forEach((task, index) => {
        createTaskElement(task.name, task.link, index);
    });
}


addTask.addEventListener('click', function() {
    const taskName = prompt('Skriv in namn: ');
    const taskLink = prompt('Skriv in länk: ', 'https://');
    if (taskName && taskLink) {
        tasks.push({ name: taskName, link: taskLink });
        saveTasks();
        renderTasks();
    } else {
        alert('Både namn och länk krävs!');
    }
})

// --- Initial render ---
renderTasks();


// --- SIM card ---
const simCard = document.getElementById('sim-card');
let simStatus = JSON.parse(localStorage.getItem('simStatus')) || false;

if (simStatus) {
    simCard.classList.add('sim-on');
    simCard.textContent = "SIM: PÅ";
} else {
    simCard.classList.remove('sim-on');
    simCard.textContent = "SIM: AV";
}
simCard.addEventListener('click', () => {
    simStatus = !simStatus;
    localStorage.setItem('simStatus', JSON.stringify(simStatus));
    if (simStatus) {
        simCard.classList.add('sim-on');
        simCard.textContent = "SIM: PÅ";
    } else {
        simCard.classList.remove('sim-on');
        simCard.textContent = "SIM: AV";
    }
})


// --- Random FAQ ---

function showRandomFaq() {
  const randomIndex = Math.floor(Math.random() * allFaqs.length);
  const randomFaq = allFaqs[randomIndex];

  const questionE1 = document.querySelector('.biobank-fact h3');
  const answerEl = document.querySelector('.biobank-fact p');

  // Fade out first
  questionE1.classList.remove('show');
  answerEl.classList.remove('show');
  questionE1.classList.add('fade');
  answerEl.classList.add('fade');

    setTimeout(() => {
        // Update text
        questionE1.textContent = randomFaq.question;
        answerEl.textContent = randomFaq.answer;
    
        // Fade in
        questionE1.classList.remove('fade');
        answerEl.classList.remove('fade');
        questionE1.classList.add('show');
        answerEl.classList.add('show');
    }, 500); // Match the CSS fade duration

}

// Show one when the page loads
showRandomFaq();

// Hook up the button
document.getElementById('new-faq').addEventListener('click', showRandomFaq);