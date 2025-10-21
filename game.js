// 获取Canvas和上下文
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 游戏状态
let gameRunning = false;
let score = 0;
let coins = 0;
let lives = 3;
let animationId;

// 按键状态
const keys = {
    left: false,
    right: false,
    space: false
};

// 玩家类
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 50;
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 5;
        this.jumpPower = 15;
        this.gravity = 0.6;
        this.onGround = false;
        this.direction = 'right';
    }

    draw() {
        // 马里奥身体（红色）
        ctx.fillStyle = '#E52521';
        ctx.fillRect(this.x + 10, this.y + 15, 20, 15);

        // 帽子（红色）
        ctx.fillStyle = '#E52521';
        ctx.fillRect(this.x + 5, this.y + 5, 30, 10);

        // 脸（肤色）
        ctx.fillStyle = '#FFD7A8';
        ctx.fillRect(this.x + 10, this.y + 10, 20, 10);

        // 眼睛
        ctx.fillStyle = '#000';
        ctx.fillRect(this.x + 13, this.y + 12, 3, 3);
        ctx.fillRect(this.x + 24, this.y + 12, 3, 3);

        // 胡子
        ctx.fillStyle = '#5C3317';
        ctx.fillRect(this.x + 15, this.y + 17, 10, 3);

        // 裤子（蓝色）
        ctx.fillStyle = '#1E40AF';
        ctx.fillRect(this.x + 10, this.y + 30, 20, 15);

        // 鞋子（棕色）
        ctx.fillStyle = '#5C3317';
        ctx.fillRect(this.x + 5, this.y + 45, 15, 5);
        ctx.fillRect(this.x + 20, this.y + 45, 15, 5);

        // 手臂
        ctx.fillStyle = '#FFD7A8';
        ctx.fillRect(this.x + 5, this.y + 20, 5, 10);
        ctx.fillRect(this.x + 30, this.y + 20, 5, 10);

        // M标志
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 12px Arial';
        ctx.fillText('M', this.x + 14, this.y + 13);
    }

    update() {
        // 水平移动
        if (keys.left) {
            this.velocityX = -this.speed;
            this.direction = 'left';
        } else if (keys.right) {
            this.velocityX = this.speed;
            this.direction = 'right';
        } else {
            this.velocityX = 0;
        }

        // 跳跃
        if (keys.space && this.onGround) {
            this.velocityY = -this.jumpPower;
            this.onGround = false;
        }

        // 应用重力
        this.velocityY += this.gravity;

        // 更新位置
        this.x += this.velocityX;
        this.y += this.velocityY;

        // 边界检测
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > canvas.width) {
            this.x = canvas.width - this.width;
        }

        // 地面碰撞
        if (this.y + this.height > canvas.height - 50) {
            this.y = canvas.height - 50 - this.height;
            this.velocityY = 0;
            this.onGround = true;
        }

        // 检查平台碰撞
        this.onGround = false;
        platforms.forEach(platform => {
            if (this.checkCollision(platform)) {
                if (this.velocityY > 0 && this.y + this.height - this.velocityY <= platform.y) {
                    this.y = platform.y - this.height;
                    this.velocityY = 0;
                    this.onGround = true;
                }
            }
        });

        // 检查是否在地面
        if (this.y + this.height >= canvas.height - 50) {
            this.onGround = true;
        }
    }

    checkCollision(obj) {
        return this.x < obj.x + obj.width &&
               this.x + this.width > obj.x &&
               this.y < obj.y + obj.height &&
               this.y + this.height > obj.y;
    }
}

// 平台类
class Platform {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    draw() {
        // 平台主体（绿色）
        ctx.fillStyle = '#228B22';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 平台边框
        ctx.strokeStyle = '#006400';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        // 砖块纹理
        ctx.strokeStyle = '#1a661a';
        for (let i = 0; i < this.width; i += 30) {
            ctx.beginPath();
            ctx.moveTo(this.x + i, this.y);
            ctx.lineTo(this.x + i, this.y + this.height);
            ctx.stroke();
        }
    }
}

// 敌人类
class Enemy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 35;
        this.height = 35;
        this.speed = 2;
        this.direction = 1;
    }

    draw() {
        // 敌人身体（蘑菇形状）
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2);
        ctx.fill();

        // 斑点
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(this.x + 12, this.y + 12, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 23, this.y + 12, 5, 0, Math.PI * 2);
        ctx.fill();

        // 眼睛
        ctx.fillStyle = '#000';
        ctx.fillRect(this.x + 10, this.y + 15, 5, 5);
        ctx.fillRect(this.x + 20, this.y + 15, 5, 5);

        // 脚
        ctx.fillStyle = '#654321';
        ctx.fillRect(this.x + 5, this.y + 30, 10, 5);
        ctx.fillRect(this.x + 20, this.y + 30, 10, 5);
    }

    update() {
        this.x += this.speed * this.direction;

        // 边界反弹
        if (this.x <= 0 || this.x + this.width >= canvas.width) {
            this.direction *= -1;
        }

        // 平台边缘反弹
        platforms.forEach(platform => {
            if (this.y + this.height >= platform.y - 5 &&
                this.y + this.height <= platform.y + 5) {
                if (this.x <= platform.x || this.x + this.width >= platform.x + platform.width) {
                    this.direction *= -1;
                }
            }
        });
    }
}

// 金币类
class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.collected = false;
        this.rotation = 0;
    }

    draw() {
        if (!this.collected) {
            ctx.save();
            ctx.translate(this.x + this.width/2, this.y + this.height/2);
            ctx.rotate(this.rotation);

            // 金币
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(0, 0, this.width/2, 0, Math.PI * 2);
            ctx.fill();

            // 金币边框
            ctx.strokeStyle = '#FFA500';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, this.width/2, 0, Math.PI * 2);
            ctx.stroke();

            // 中心圆
            ctx.fillStyle = '#FFA500';
            ctx.beginPath();
            ctx.arc(0, 0, this.width/4, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();

            this.rotation += 0.05;
        }
    }

    checkCollision(player) {
        if (!this.collected) {
            if (player.x < this.x + this.width &&
                player.x + player.width > this.x &&
                player.y < this.y + this.height &&
                player.y + player.height > this.y) {
                this.collected = true;
                coins++;
                score += 100;
                updateScore();
                return true;
            }
        }
        return false;
    }
}

// 游戏对象
let player;
let platforms = [];
let enemies = [];
let coinsList = [];

// 初始化游戏
function initGame() {
    score = 0;
    coins = 0;
    lives = 3;

    // 创建玩家
    player = new Player(50, 100);

    // 创建平台
    platforms = [
        new Platform(0, canvas.height - 50, canvas.width, 50), // 地面
        new Platform(150, 450, 150, 20),
        new Platform(400, 380, 120, 20),
        new Platform(580, 310, 100, 20),
        new Platform(250, 280, 140, 20),
        new Platform(50, 200, 120, 20),
        new Platform(450, 200, 150, 20)
    ];

    // 创建敌人
    enemies = [
        new Enemy(200, canvas.height - 85),
        new Enemy(450, 345),
        new Enemy(300, 245),
        new Enemy(500, 165)
    ];

    // 创建金币
    coinsList = [
        new Coin(200, 420),
        new Coin(250, 420),
        new Coin(460, 350),
        new Coin(620, 280),
        new Coin(300, 250),
        new Coin(100, 170),
        new Coin(500, 170),
        new Coin(550, 170),
        new Coin(400, 150),
        new Coin(700, 100)
    ];

    updateScore();
}

// 更新分数显示
function updateScore() {
    document.getElementById('score').textContent = score;
    document.getElementById('coins').textContent = coins;
    document.getElementById('lives').textContent = lives;
}

// 绘制背景
function drawBackground() {
    // 天空
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#5C94FC');
    gradient.addColorStop(1, '#87CEEB');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 云朵
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    drawCloud(100, 80);
    drawCloud(400, 120);
    drawCloud(650, 60);

    // 太阳
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(700, 80, 30, 0, Math.PI * 2);
    ctx.fill();
}

function drawCloud(x, y) {
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.arc(x + 25, y, 25, 0, Math.PI * 2);
    ctx.arc(x + 50, y, 20, 0, Math.PI * 2);
    ctx.fill();
}

// 游戏循环
function gameLoop() {
    if (!gameRunning) return;

    // 清空画布并绘制背景
    drawBackground();

    // 更新和绘制游戏对象
    player.update();
    player.draw();

    platforms.forEach(platform => platform.draw());

    enemies.forEach(enemy => {
        enemy.update();
        enemy.draw();

        // 检查玩家与敌人碰撞
        if (player.checkCollision(enemy)) {
            // 如果玩家从上方跳到敌人
            if (player.velocityY > 0 && player.y + player.height - player.velocityY <= enemy.y + 10) {
                // 消灭敌人
                const index = enemies.indexOf(enemy);
                enemies.splice(index, 1);
                player.velocityY = -10;
                score += 200;
                updateScore();
            } else {
                // 玩家受伤
                lives--;
                updateScore();

                if (lives <= 0) {
                    gameOver();
                } else {
                    // 重置玩家位置
                    player.x = 50;
                    player.y = 100;
                    player.velocityX = 0;
                    player.velocityY = 0;
                }
            }
        }
    });

    coinsList.forEach(coin => {
        coin.draw();
        coin.checkCollision(player);
    });

    // 检查胜利条件
    if (coins >= coinsList.length) {
        score += 1000;
        updateScore();
        setTimeout(() => {
            alert('恭喜！你收集了所有金币！\n最终得分: ' + score);
            gameRunning = false;
            document.getElementById('startBtn').style.display = 'inline-block';
        }, 100);
        return;
    }

    animationId = requestAnimationFrame(gameLoop);
}

// 游戏结束
function gameOver() {
    gameRunning = false;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').style.display = 'block';
}

// 键盘事件
document.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft') keys.left = true;
    if (e.code === 'ArrowRight') keys.right = true;
    if (e.code === 'Space') {
        keys.space = true;
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') keys.left = false;
    if (e.code === 'ArrowRight') keys.right = false;
    if (e.code === 'Space') keys.space = false;
});

// 按钮事件
document.getElementById('startBtn').addEventListener('click', () => {
    initGame();
    gameRunning = true;
    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('restartBtn').style.display = 'inline-block';
    gameLoop();
});

document.getElementById('restartBtn').addEventListener('click', () => {
    initGame();
    gameRunning = true;
    gameLoop();
});

document.getElementById('playAgainBtn').addEventListener('click', () => {
    document.getElementById('gameOver').style.display = 'none';
    initGame();
    gameRunning = true;
    gameLoop();
});

// 初始化
initGame();
