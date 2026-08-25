const GAME_MARKUP = `
    <canvas id="gameCanvas"></canvas>
    <button id="startBtn">Start</button>
    <button id="pauseBtn">Pause</button>
    <button id="restartBtn">Restart</button>
    <p id="score">Score: 0</p>
`;

// script.js is a classic browser script that expects the game markup, a 2d
// canvas context and the global startGame/pauseGame/restartGame handlers to
// exist before it runs. This helper recreates that environment so the module
// can be required (and instrumented for coverage) inside jsdom.
function loadGame({ random = 0 } = {}) {
    document.body.innerHTML = GAME_MARKUP;

    const ctx = {
        clearRect: jest.fn(),
        fillRect: jest.fn(),
        fillStyle: null
    };
    HTMLCanvasElement.prototype.getContext = jest.fn(() => ctx);

    const handlers = {
        startGame: jest.fn(),
        pauseGame: jest.fn(),
        restartGame: jest.fn()
    };
    Object.assign(global, handlers);

    jest.spyOn(Math, 'random').mockReturnValue(random);

    let game;
    jest.isolateModules(() => {
        game = require('../../script.js');
    });

    return { game, ctx, handlers };
}

function loadNav(markup) {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
    document.body.insertAdjacentHTML('afterbegin', markup);

    let nav;
    jest.isolateModules(() => {
        nav = require('../../main.js');
    });

    return nav;
}

module.exports = { loadGame, loadNav, GAME_MARKUP };
