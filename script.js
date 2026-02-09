const beam = document.getElementById('beam');
const massInput = document.getElementById('massInput');
const distInput = document.getElementById('distInput');
const addBtn = document.getElementById('addWeight');
const tableBody = document.querySelector('#calcTable tbody');
const statusText = document.getElementById('status');
const netMomentText = document.getElementById('netMoment');

let weights = [];
let massChanged = false;
let distChanged = false;

// Check if both sliders were moved to enable button
function checkInputs() {
    if (parseFloat(massInput.value) !== 0) massChanged = true;
    if (parseFloat(distInput.value) !== 0) distChanged = true;
    
    if (massChanged && distChanged) {
        addBtn.disabled = false;
    }
}

massInput.oninput = () => {
    document.getElementById('massVal').innerText = massInput.value;
    checkInputs();
};

distInput.oninput = () => {
    document.getElementById('distVal').innerText = distInput.value;
    checkInputs();
};

document.getElementById('addWeight').onclick = () => {
    const mass = parseFloat(massInput.value);
    const dist = parseFloat(distInput.value);
    const gravity = 9.8;
    const force = (mass * gravity).toFixed(1);
    const moment = (force * dist).toFixed(1);

    const weightObj = { mass, dist, force, moment };
    weights.push(weightObj);
    
    updateUI();
};

document.getElementById('clearBeam').onclick = () => {
    weights = [];
    massChanged = false;
    distChanged = false;
    addBtn.disabled = true;
    massInput.value = 0;
    distInput.value = 0;
    document.getElementById('massVal').innerText = "0";
    document.getElementById('distVal').innerText = "0";
    updateUI();
};

function updateUI() {
    // 1. Render Weights on Beam
    beam.innerHTML = '';
    tableBody.innerHTML = '';
    let totalMoment = 0;

    weights.forEach((w, index) => {
        // Create Visual Weight
        const div = document.createElement('div');
        div.className = 'weight-marker';
        const pos = ((w.dist + 4) / 8) * 100; // Map -4/4 to 0-100%
        div.style.left = `calc(${pos}% - ${w.mass/2}px)`;
        div.style.width = `${w.mass + 10}px`;
        div.style.height = `${w.mass + 10}px`;
        div.innerText = `${w.mass}kg`;
        beam.appendChild(div);

        // 2. Add Row to Calculation Table
        const row = `<tr>
            <td>#${index + 1}</td>
            <td>${w.force} N</td>
            <td>${w.dist} m</td>
            <td>${w.moment} Nm</td>
        </tr>`;
        tableBody.innerHTML += row;

        totalMoment += parseFloat(w.moment);
    });

    // 3. Update Physics Readout
    netMomentText.innerText = totalMoment.toFixed(2);
    
    // Tilt calculation (clamped between -20 and 20 degrees)
    const tilt = Math.min(Math.max(totalMoment / 40, -20), 20);
    beam.style.transform = `rotate(${tilt}deg)`;

    // 4. Update Status Text
    if (Math.abs(totalMoment) < 0.1) {
        statusText.innerText = "Equilibrium (Balanced)";
        statusText.style.color = "#22c55e";
    } else {
        statusText.innerText = totalMoment > 0 ? "Tipping Clockwise" : "Tipping Anticlockwise";
        statusText.style.color = "#ef4444";
    }
}