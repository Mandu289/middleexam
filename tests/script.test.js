const { loadGame } = require('./helpers/loadScript');

afterEach(() => {
    jest.restoreAllMocks();
    delete global.startGame;
    delete global.pauseGame;
    delete global.restartGame;
});

describe('script.js bootstrap', () => {
    test('resizes the canvas and seeds the snake in the middle of the board', () => {
        const { game } = loadGame();
        const canvas = document.getElementById('gameCanvas');

        expect(canvas.width).toBe(400);
        expect(canvas.height).toBe(400);
        expect(game.getSnake()).toEqual([{ x: 200, y: 200 }]);
        expect(game.getDirection()).toBeUndefined();
        expect(game.getScore()).toBe(0);
    });

    test('places the initial food on the grid derived from Math.random', () => {
        const { game } = loadGame({ random: 0.5 });

        expect(game.getFood()).toEqual({
            x: Math.floor(0.5 * game.columns) * game.scale,
            y: Math.floor(0.5 * game.rows) * game.scale
        });
    });

    test('derives the grid size from the canvas before it is resized to 400x400', () => {
        // rows/columns are computed from the default 300x150 canvas, so the
        // playable grid does not cover the resized canvas.
        const { game } = loadGame();

        expect(game.columns).toBe(15);
        expect(game.rows).toBe(7.5);
    });

    test('wires the control buttons and the keyboard listener', () => {
        const { game, handlers } = loadGame();

        document.getElementById('startBtn').click();
        document.getElementById('pauseBtn').click();
        document.getElementById('restartBtn').click();

        expect(handlers.startGame).toHaveBeenCalledTimes(1);
        expect(handlers.pauseGame).toHaveBeenCalledTimes(1);
        expect(handlers.restartGame).toHaveBeenCalledTimes(1);

        document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 39 }));
        expect(game.getDirection()).toBe('RIGHT');
    });
});

describe('collision', () => {
    test('detects a head sharing coordinates with a body segment', () => {
        const { game } = loadGame();

        expect(game.collision({ x: 40, y: 60 }, [{ x: 20, y: 60 }, { x: 40, y: 60 }])).toBe(true);
    });

    test('returns false when no segment matches or the body is empty', () => {
        const { game } = loadGame();

        expect(game.collision({ x: 40, y: 60 }, [{ x: 20, y: 60 }, { x: 40, y: 80 }])).toBe(false);
        expect(game.collision({ x: 40, y: 60 }, [])).toBe(false);
    });
});

describe('changeDirection', () => {
    const cases = [
        [37, 'LEFT'],
        [38, 'UP'],
        [39, 'RIGHT'],
        [40, 'DOWN']
    ];

    test.each(cases)('key %i sets direction %s', (keyCode, expected) => {
        const { game } = loadGame();

        game.changeDirection({ keyCode });

        expect(game.getDirection()).toBe(expected);
    });

    test.each([
        ['RIGHT', 37],
        ['DOWN', 38],
        ['LEFT', 39],
        ['UP', 40]
    ])('ignores the key that would reverse the snake while heading %s', (current, keyCode) => {
        const { game } = loadGame();
        game.setDirection(current);

        game.changeDirection({ keyCode });

        expect(game.getDirection()).toBe(current);
    });

    test('ignores keys that are not arrow keys', () => {
        const { game } = loadGame();
        game.setDirection('UP');

        game.changeDirection({ keyCode: 32 });

        expect(game.getDirection()).toBe('UP');
    });
});

describe('draw', () => {
    test('repaints the board with the food and every snake segment', () => {
        const { game, ctx } = loadGame();
        game.setSnake([{ x: 60, y: 60 }, { x: 40, y: 60 }]);
        game.setFood({ x: 100, y: 100 });
        game.setDirection('RIGHT');

        game.draw();

        expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 400, 400);
        expect(ctx.fillRect).toHaveBeenCalledWith(100, 100, 20, 20);
        expect(ctx.fillRect).toHaveBeenCalledWith(60, 60, 20, 20);
        expect(ctx.fillRect).toHaveBeenCalledWith(40, 60, 20, 20);
    });

    test.each([
        ['LEFT', { x: 40, y: 60 }],
        ['RIGHT', { x: 80, y: 60 }],
        ['UP', { x: 60, y: 40 }],
        ['DOWN', { x: 60, y: 80 }]
    ])('moves the head one cell %s without growing', (direction, expectedHead) => {
        const { game } = loadGame();
        game.setSnake([{ x: 60, y: 60 }, { x: 60, y: 80 }]);
        game.setFood({ x: 200, y: 200 });
        game.setDirection(direction);

        game.draw();

        expect(game.getSnake()).toHaveLength(2);
        expect(game.getSnake()[0]).toEqual(expectedHead);
        expect(game.getScore()).toBe(0);
    });

    test('keeps the snake in place when no direction has been chosen yet', () => {
        const { game } = loadGame();
        game.setSnake([{ x: 60, y: 60 }, { x: 60, y: 80 }]);
        game.setFood({ x: 200, y: 200 });

        game.draw();

        expect(game.getSnake()).toEqual([{ x: 60, y: 60 }, { x: 60, y: 60 }]);
    });

    test('grows the snake, scores and respawns the food when the head reaches it', () => {
        const { game } = loadGame({ random: 0.5 });
        game.setSnake([{ x: 60, y: 60 }, { x: 40, y: 60 }]);
        game.setFood({ x: 80, y: 60 });
        game.setDirection('RIGHT');

        game.draw();

        expect(game.getSnake()).toHaveLength(3);
        expect(game.getSnake()[0]).toEqual({ x: 80, y: 60 });
        expect(game.getScore()).toBe(1);
        expect(document.getElementById('score').innerText).toBe('Score: 1');
        expect(game.getFood()).toEqual({
            x: Math.floor(0.5 * game.columns) * game.scale,
            y: Math.floor(0.5 * game.rows) * game.scale
        });
    });

    test.each([
        ['left wall', { x: 0, y: 60 }, 'LEFT'],
        ['right wall', { x: 380, y: 60 }, 'RIGHT'],
        ['top wall', { x: 60, y: 0 }, 'UP'],
        ['bottom wall', { x: 60, y: 380 }, 'DOWN']
    ])('restarts the game when the snake leaves the board through the %s', (_name, head, direction) => {
        const { game, handlers } = loadGame();
        game.setSnake([head]);
        game.setFood({ x: 200, y: 200 });
        game.setDirection(direction);

        game.draw();

        expect(handlers.restartGame).toHaveBeenCalledTimes(1);
    });

    test('restarts the game on any move because the new head is checked against itself', () => {
        // collision() runs after the head has been unshifted into the snake, so
        // a legal move inside the board is still reported as a self collision.
        const { game, handlers } = loadGame();
        game.setSnake([{ x: 60, y: 60 }, { x: 40, y: 60 }]);
        game.setFood({ x: 200, y: 200 });
        game.setDirection('RIGHT');

        game.draw();

        expect(handlers.restartGame).toHaveBeenCalledTimes(1);
    });
});
