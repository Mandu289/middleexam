const canvas = document.getElementById('gameCanvas');

if (!canvas) {
    console.error('script.js: missing element "#gameCanvas"; the game was not started.');
} else if (typeof canvas.getContext !== 'function') {
    console.error('script.js: "#gameCanvas" is not a <canvas> element; the game was not started.');
} else {
    startSnakeGame(canvas);
}

function startSnakeGame(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error('script.js: could not get a 2d rendering context; the game was not started.');
        return;
    }

    const scale = 20;
    const speed = 100;

    canvas.width = 400;
    canvas.height = 400;

    const rows = canvas.height / scale;
    const columns = canvas.width / scale;

    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const restartBtn = document.getElementById('restartBtn');
    const scoreEl = document.getElementById('score');

    [['#startBtn', startBtn], ['#pauseBtn', pauseBtn], ['#restartBtn', restartBtn]]
        .filter(([, el]) => !el)
        .forEach(([selector]) => {
            console.warn(`script.js: missing element "${selector}"; that control is unavailable.`);
        });

    let snake;
    let direction;
    let food;
    let score;
    let gameInterval = null;

    function randomFood() {
        return {
            x: Math.floor(Math.random() * columns) * scale,
            y: Math.floor(Math.random() * rows) * scale
        };
    }

    function updateScore() {
        if (scoreEl) {
            scoreEl.innerText = `Score: ${score}`;
        }
    }

    function resetState() {
        snake = [{ x: 10 * scale, y: 10 * scale }];
        direction = undefined;
        food = randomFood();
        score = 0;
        updateScore();
    }

    function stopGame() {
        if (gameInterval !== null) {
            clearInterval(gameInterval);
            gameInterval = null;
        }
    }

    function startGame() {
        if (gameInterval !== null) {
            return;
        }
        gameInterval = setInterval(tick, speed);
    }

    function pauseGame() {
        stopGame();
    }

    function restartGame() {
        stopGame();
        resetState();
        draw();
    }

    function collision(head, array) {
        return array.some(part => head.x === part.x && head.y === part.y);
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = 'red';
        ctx.fillRect(food.x, food.y, scale, scale);

        ctx.fillStyle = 'green';
        snake.forEach(part => ctx.fillRect(part.x, part.y, scale, scale));
    }

    function tick() {
        if (!direction) {
            return;
        }

        let snakeX = snake[0].x;
        let snakeY = snake[0].y;

        if (direction === 'LEFT') snakeX -= scale;
        if (direction === 'RIGHT') snakeX += scale;
        if (direction === 'UP') snakeY -= scale;
        if (direction === 'DOWN') snakeY += scale;

        const newHead = { x: snakeX, y: snakeY };

        if (snakeX === food.x && snakeY === food.y) {
            food = randomFood();
            score++;
            updateScore();
        } else {
            snake.pop();
        }

        const hitWall =
            snakeX < 0 || snakeX >= canvas.width || snakeY < 0 || snakeY >= canvas.height;

        if (hitWall || collision(newHead, snake)) {
            restartGame();
            return;
        }

        snake.unshift(newHead);
        draw();
    }

    function changeDirection(event) {
        if (event.key === 'ArrowLeft' && direction !== 'RIGHT') direction = 'LEFT';
        if (event.key === 'ArrowUp' && direction !== 'DOWN') direction = 'UP';
        if (event.key === 'ArrowRight' && direction !== 'LEFT') direction = 'RIGHT';
        if (event.key === 'ArrowDown' && direction !== 'UP') direction = 'DOWN';
    }

    document.addEventListener('keydown', changeDirection);
    if (startBtn) startBtn.addEventListener('click', startGame);
    if (pauseBtn) pauseBtn.addEventListener('click', pauseGame);
    if (restartBtn) restartBtn.addEventListener('click', restartGame);

    resetState();
    draw();
}
