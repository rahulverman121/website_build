var fpsMeter = (function () {
    var results = {};
    var raf = null;

    const STATUS_NOT_INIT = 0;
    const STATUS_DORMANT = 1;
    const STATUS_DISPLAYING = 2;
    const STATUS_RECORDING = 3;

    var state = {
        status: STATUS_NOT_INIT, // 0: null, 1: dormant, 2: showing fps continuously, 3: recording
        fpsRootEle: null,
        fpsTextEle: null // HTML element to show FPS details
    };
    var fpsText = null;
    var onRequestAnimationFrame = function () {
        _calcAndManageFps();
        raf = window.requestAnimationFrame(onRequestAnimationFrame);
    }

    function _reset() {
        // NOTE: 'fpsRootEle' and 'fpsTextEle' are not reset
        raf = null;

        state = {
            status: STATUS_DORMANT, // default to dormant state
            frames: 0,
            prevTime: 0,
            fps: 0,
            capturedFps: [],
            fpsRootEle: state.fpsRootEle || null,
            fpsTextEle: state.fpsTextEle || null,
            deltaTimeTextEle: state.deltaTimeTextEle || null,
            renderTimeEle: state.renderTimeEle || null,
        }
    }

    function _calcAndManageFps() {
        var currentTime = +new Date();
        state.frames = state.frames + 1;
        if (currentTime > state.prevTime + 1000) {
            var fps = Math.round((state.frames * 1000) / (currentTime - state.prevTime));
            state.frames = 0;
            state.fps = fps;
            state.prevTime = currentTime;

            // Use FPS data based on current status 
            if (state.status === STATUS_DISPLAYING) {
                state.fpsTextEle.innerText = fps;
            } else {
                //Assumed to be recording state
                // QUESTION: Why is push() API not used
                state.capturedFps = state.capturedFps.concat(fps);
            }
        }
    }

    var startFpsDisplay = function () {
        if (state.status === STATUS_NOT_INIT) {
            console.error('fpsMeter.init() must be called before calling fpsMeter.startFpsDisplay()');
            return;
        }

        if (state.status === STATUS_DISPLAYING) {
            // Already displaying FPS
            console.warn('Already displaying fps');
            return;
        }

        if (state.status === STATUS_RECORDING) {
            // Already recording FPS
            console.warn('Please stop recording first');
            return;
        }

        _reset();

        // Set new state
        state.status = STATUS_DISPLAYING;
        state.fpsRootEle.style.backgroundColor = 'yellow';

        _start();
    }

    var startRecording = function () {
        if (state.status === STATUS_NOT_INIT) {
            console.error('fpsMeter.init() must be called before calling fpsMeter.startRecording()');
            return;
        }

        if (state.status === STATUS_RECORDING) {
            // Already displaying FPS
            console.warn('Already recording FPS data');
            return;
        }

        if (state.status === STATUS_DISPLAYING) {
            // Already displaying FPS: Stop RAF before a reset
            window.cancelAnimationFrame(raf);
            raf = null;
        }

        _reset();

        // Set new state
        state.status = STATUS_RECORDING;
        state.fpsRootEle.style.backgroundColor = 'red';
        state.fpsTextEle.innerText = 'Recording FPS';

        _start();
    }

    // elementId: div, placement: "tl", "tr", "bl", "br" 
    var init = function (elementId, placement) {
        // NOTE: placement not implemented
        if (state.status > 0) {
            console.warn('FPS Meter already initalized');
            return;
        }

        if (typeof elementId !== 'string') {
            console.error('Inavid elementId(', elementId, ') param passed for initilizing FPS meter');
            return;
        }

        state.fpsRootEle = document.getElementById(elementId);
        if (!state.fpsRootEle) {
            console.error('Inavid elementId(', elementId, ') param passed for initilizing FPS meter');
            return;
        }

        // Add a p tag to display text data
        state.fpsTextEle = document.createElement('p');
        state.deltaTimeTextEle = document.createElement('p');
        state.renderTimeEle = document.createElement('p');
        state.deltaTimeTextEle.color = 'black';
        state.deltaTimeTextEle.innerText = 'Delta Time';
        state.fpsTextEle.style.color = 'black';
        state.fpsTextEle.innerText = 'YELLOW / y: Start FPS Display\nGREEN / g: Start recording FPS\nRED / r: Stop recording and show results';

        // setup style
        state.fpsRootEle.style.position = 'fixed';
        state.fpsRootEle.style.top = '50px';
        state.fpsRootEle.style.right = '50px';
        state.fpsRootEle.style.padding = '10px';
        state.fpsRootEle.style.width = '200px';
        state.fpsRootEle.style.height = '200px';
        state.fpsRootEle.style.fontSize = '14px';
        state.fpsRootEle.style.backgroundColor = 'green';
        state.fpsRootEle.style.zIndex = 999;

        // insert fpsTextEle into fpsRootEle
        state.fpsRootEle.appendChild(state.fpsTextEle);
        state.fpsRootEle.appendChild(state.deltaTimeTextEle);
        state.fpsRootEle.appendChild(state.renderTimeEle);

        // now in dormat state
        state.status = STATUS_DORMANT;
    }

    var _start = function () {
        // Initialize prevTime
        state.prevTime = +new Date();

        raf = window.requestAnimationFrame(onRequestAnimationFrame);
    }

    var stop = function () {
        if (state.status === STATUS_NOT_INIT) {
            console.error('fpsMeter not Initialized\nUse fpsMeter.init(elementId) first');
            return;
        }

        if (state.status !== STATUS_DORMANT) {
            window.cancelAnimationFrame(raf);
            raf = null;
        }

        if (state.status === STATUS_RECORDING) {
            var capturedFps = state.capturedFps;
            results = {
                max: Math.max(...capturedFps),
                min: Math.min(...capturedFps),
                avg: capturedFps.reduce((a, b) => a + b, 0) / capturedFps.length
            }
            state.fpsTextEle.innerText = 'Min: ' + results.min + '\nMax: '
                + results.max + '\nAverage: ' + results.avg;
        } else {
            state.fpsTextEle.innerText = 'Waiting for command';
        }

        state.fpsRootEle.style.backgroundColor = 'green';
        _reset();
    }

    var getResults = function () {
        return results;
    }

    var lastClickTime;
    document.addEventListener('keydown', (event) => {
        lastClickTime = performance.now();
    });

    document.addEventListener('sn:focused', (event) => {
        if (state.deltaTimeTextEle) {
            var deltaTime = performance.now() - lastClickTime;
            state.lastDelta = deltaTime;
            state.deltaTimeTextEle.innerText = deltaTime;
        }
    });

    var showRenderTime = function (value) {
        state.renderTimeEle.innerText = value;
    };

    return {
        init: init,
        startFpsDisplay: startFpsDisplay,
        startRecording: startRecording,
        stop: stop,
        showRenderTime: showRenderTime,
    }
})()