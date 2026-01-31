let mic, fft, audioFile;
let isPlaying = false;
let audioSource = 'mic';
let sensitivity = 50;
let theme = 'neon';

function setup() {
    const canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent('canvas-container');
    
    fft = new p5.FFT();
    angleMode(DEGREES);
    
    // UI Connections
    const startBtn = document.getElementById('start-btn');
    const sourceSelect = document.getElementById('audio-source');
    const fileInputContainer = document.getElementById('file-input-container');
    const fileInput = document.getElementById('music-file');
    const sensitivitySlider = document.getElementById('sensitivity');
    const themeSelect = document.getElementById('theme');

    sourceSelect.addEventListener('change', (e) => {
        audioSource = e.target.value;
        if (audioSource === 'file') {
            fileInputContainer.classList.remove('hidden');
        } else {
            fileInputContainer.classList.add('hidden');
        }
    });

    sensitivitySlider.addEventListener('input', (e) => {
        sensitivity = e.target.value;
    });

    themeSelect.addEventListener('change', (e) => {
        theme = e.target.value;
    });

    startBtn.addEventListener('click', () => {
        userStartAudio().then(() => {
            if (audioSource === 'mic') {
                if (!mic) {
                    mic = new p5.AudioIn();
                    mic.start();
                    fft.setInput(mic);
                }
                isPlaying = true;
                startBtn.innerText = "Listening...";
            } else if (audioSource === 'file') {
                if (audioFile && audioFile.isLoaded()) {
                    if (audioFile.isPlaying()) {
                        audioFile.pause();
                        startBtn.innerText = "Resume Experience";
                    } else {
                        audioFile.loop();
                        fft.setInput(audioFile);
                        startBtn.innerText = "Playing File";
                        isPlaying = true;
                    }
                } else {
                    alert("Please upload a file first.");
                }
            }
        });
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            if (audioFile) audioFile.stop();
            audioFile = loadSound(file, () => {
                const label = document.querySelector('.file-label');
                label.innerText = file.name;
                startBtn.innerText = "Start Experience";
            });
        }
    });
}

function draw() {
    background(5); // Dark background
    
    if (!isPlaying) {
        drawIdleState();
        return;
    }

    let spectrum = fft.analyze();
    let amp = fft.getEnergy(20, 200); // Bass
    let mid = fft.getEnergy(200, 2000); // Mid
    let treble = fft.getEnergy(2000, 20000); // Treble

    let scaleFactor = map(sensitivity, 1, 100, 0.5, 3);
    let reactiveAmp = amp * scaleFactor;

    translate(width / 2, height / 2);

    // Apply rotation
    rotate(frameCount * 0.2);

    drawMandala(spectrum, reactiveAmp, mid, treble);
}

function drawMandala(spectrum, amp, mid, treble) {
    let numSymmetry = 8;
    let angle = 360 / numSymmetry;

    for (let i = 0; i < numSymmetry; i++) {
        push();
        rotate(i * angle);
        
        // Draw layers
        drawLayer(spectrum, amp, mid, treble);
        
        // Reflect for symmetry
        scale(1, -1);
        drawLayer(spectrum, amp, mid, treble);
        pop();
    }
}

function drawLayer(spectrum, amp, mid, treble) {
    noFill();
    strokeWeight(2);

    let colors = getThemeColors(theme);
    
    // Bass Layer (Outer)
    stroke(colors.outer);
    beginShape();
    for (let i = 0; i < 50; i++) {
        let r = map(amp, 0, 255, 150, 400);
        let x = r * cos(i * 7.2);
        let y = r * sin(i * 7.2) + (spectrum[i] * 0.5);
        curveVertex(x, y);
    }
    endShape(CLOSE);

    // Mid Layer
    stroke(colors.mid);
    for (let i = 0; i < 5; i++) {
        let r = map(mid, 0, 255, 50, 200);
        let size = map(spectrum[i*10], 0, 255, 5, 40);
        ellipse(r, 0, size, size);
        rotate(72);
    }

    // Treble Layer (Center bits)
    stroke(colors.inner);
    let tSize = map(treble, 0, 255, 10, 100);
    rectMode(CENTER);
    rect(0, 0, tSize, tSize);
}

function getThemeColors(t) {
    switch(t) {
        case 'neon':
            return {
                outer: color(0, 242, 255, 150),
                mid: color(255, 0, 255, 200),
                inner: color(255, 255, 0)
            };
        case 'ether':
            return {
                outer: color(100, 200, 255, 100),
                mid: color(255, 255, 255, 150),
                inner: color(200, 150, 255)
            };
        case 'monochrome':
            return {
                outer: color(255, 50),
                mid: color(255, 100),
                inner: color(255, 200)
            };
        default:
            return { outer: color(255), mid: color(255), inner: color(255) };
    }
}

function drawIdleState() {
    translate(width / 2, height / 2);
    noFill();
    stroke(100, 50);
    rotate(frameCount * 0.1);
    for (let i = 0; i < 8; i++) {
        rotate(45);
        rect(0, 0, 200, 200);
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}
