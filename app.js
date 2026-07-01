const inputFile = document.getElementById('input-file');
const audio = document.getElementById('audio-player');
const trackName = document.getElementById('name-label');
const inputBtn = document.getElementById('input-btn');
const playBtn = document.getElementById('play');
const trackTime = document.getElementById('track-time');
const trackLength = document.getElementById('track-length');
const wheelTime = document.getElementById('wheel-time');
const wheelVol = document.getElementById('wheel-vol');

const playSvg = '<svg width="30" height="30" viewBox="0 0 24 24"><polygon points="5,3 19,12 5,21" fill="white"/></svg>';
const pauseSvg = '<svg width="30" height="30" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" fill="white"/><rect x="14" y="4" width="4" height="16" fill="white"/></svg>';

let startAngle = 0;
let startAngleVol = 0;
let currentRotation = 0;
let currentRotationVol = 0;
let isDraggingTime = false;
let isDraggingVol = false;
let totalRotation = 0;
let totalRotationVol = 0;

audio.volume = 0.75;
audio.src = 'default.mp3'

function getAngleFromCenter(e, w) {
    const rect = w.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    return Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
};

function timeControlmove (e) {
        if (isDraggingTime) {
        const currentAngle = getAngleFromCenter(e, wheelTime);
        let deltaAngle = currentAngle - startAngle;
        
        if (deltaAngle > 180) deltaAngle -= 360;
        if (deltaAngle < -180) deltaAngle += 360;
        
        totalRotation += deltaAngle;
        currentRotation += deltaAngle;
        startAngle = currentAngle;
        
        wheelTime.style.transform = `rotate(${currentRotation}deg)`;
        
        let progress = (totalRotation % 360) / 360;
        if (progress < 0) progress += 1;
        progress = Math.max(0, Math.min(1, progress));
        
        if (!isNaN(audio.duration) && audio.duration > 0) {
            audio.currentTime = progress * audio.duration;
            
            const mins = Math.floor(audio.currentTime / 60);
            const secs = Math.floor(audio.currentTime % 60);
            trackTime.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
        }
    };
    if (isDraggingVol) {
        const currentAngle = getAngleFromCenter(e, wheelVol);
        let deltaAngle = currentAngle - startAngleVol;
        
        if (deltaAngle > 180) deltaAngle -= 360;
        if (deltaAngle < -180) deltaAngle += 360;
        
        totalRotationVol += deltaAngle;
        currentRotationVol += deltaAngle;
        startAngleVol = currentAngle;
        
        wheelVol.style.transform = `rotate(${currentRotationVol}deg)`;
        
        let progress = (totalRotationVol % 360) / 360;
        if (progress < 0) progress += 1;
        progress = Math.max(0, Math.min(1, progress));
        audio.volume = progress;
    };   
};

function cursorUp () {
        if (isDraggingTime) {
        isDraggingTime = false;
        currentRotation = currentRotation % 360;
        if (currentRotation < 0) currentRotation += 360;
        wheelTime.style.transform = `rotate(${currentRotation}deg)`;
        
        if (!audio.paused) {
            audio.play();
            playBtn.innerHTML = pauseSvg;
        }
    };
    if (isDraggingVol) {
        isDraggingVol = false;
        currentRotationVol = currentRotationVol % 360;
        if (currentRotationVol < 0) currentRotationVol += 360;
        wheelVol.style.transform = `rotate(${currentRotationVol}deg)`;  
    }  
};

function cursorDown (e) {
    isDraggingTime = true;
    startAngle = getAngleFromCenter(e, wheelTime);
    audio.pause();
    playBtn.innerHTML = playSvg;
};



inputBtn.addEventListener('click', function(){
    inputFile.click();
});

inputFile.addEventListener('change', function(){
    const file = inputFile.files[0];
    if (file) {
        const url = URL.createObjectURL(file);
        audio.src = url;
        trackName.textContent = file.name;
        audio.load();        
    }
});

audio.addEventListener('loadedmetadata', function() {
    const mins = Math.floor(audio.duration / 60);
    const secs = Math.floor(audio.duration % 60);
    trackLength.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
});

playBtn.addEventListener('click', function(){
    if (audio.paused) {
        audio.play();
        playBtn.innerHTML = pauseSvg;
    } else {
        audio.pause();
        playBtn.innerHTML = playSvg;
    }
});

audio.addEventListener('timeupdate', function() {
    const mins = Math.floor(audio.currentTime / 60);
    const secs = Math.floor(audio.currentTime % 60);
    trackTime.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    
    if (!isDraggingTime) {
        const progress = audio.currentTime / audio.duration;
        currentRotation = progress * 360;
        wheelTime.style.transform = `rotate(${currentRotation}deg)`;
    }
});


wheelTime.addEventListener('mousedown', function(e) {
    cursorDown(e)
});

wheelTime.addEventListener('touchstart', function(e) {
    cursorDown(e);
    e.preventDefault();
});

document.addEventListener('mousemove', function(e) {
    timeControlmove(e);
});

document.addEventListener('touchmove', function(e) {
    timeControlmove(e);
});

document.addEventListener('mouseup', function() {
    cursorUp();
});

document.addEventListener('touchend', function() {
    cursorUp();
});

wheelTime.addEventListener('dragstart', function(e) {
    e.preventDefault();
});

wheelVol.addEventListener('mousedown', function(e) {
    isDraggingVol = true;
    startAngleVol = getAngleFromCenter(e, wheelVol);
});

wheelVol.addEventListener('touchend', function(e) {
    isDraggingVol = true;
    startAngleVol = getAngleFromCenter(e, wheelVol);
});