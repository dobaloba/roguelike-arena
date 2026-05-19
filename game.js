/**
 * ====================================================
 * Roguelike Arena - 試作版 0.01
 * 完整的賽博朋克風格即時制 Roguelike 遊戲
 * ====================================================
 * 
 * 版本：試作版 v0.01
 * 發布日期：2024 年
 * 
 * 功能完成度：
 * ✅ 基礎遊戲循環 (60 FPS)
 * ✅ 玩家控制和射擊系統
 * ✅ 敵人生成和 AI
 * ✅ 升級和天賦系統（12 種天賦）
 * ✅ Boss 戰鬥系統
 * ✅ 寶石掉落系統（3 種稀有度）
 * ✅ 地圖障礙系統（AABB 碰撞）
 * ✅ 手機觸控支持
 * ✅ 響應式設計
 * ✅ 完整的視覺效果
 */

// ============================================
// 0. 版本信息
// ============================================

const GAME_VERSION = '0.01';
const GAME_VERSION_NAME = '試作版';
const GAME_TITLE = 'Roguelike Arena';

console.log(`%c${GAME_TITLE} - ${GAME_VERSION_NAME} v${GAME_VERSION}`, 
            'color: #00ff41; font-size: 16px; font-weight: bold;');
console.log('%c遊戲已加載', 'color: #00d9ff; font-size: 12px;');

// ============================================
// 1. 全域遊戲狀態與配置
// ============================================

class GameConfig {
    // 畫布配置
    static CANVAS_WIDTH = 1280;
    static CANVAS_HEIGHT = 720;

    // 玩家配置
    static PLAYER_RADIUS = 12;
    static PLAYER_SPEED = 350;           // 像素/秒
    static PLAYER_MAX_HEALTH = 3;
    static PLAYER_INVINCIBLE_TIME = 2000; // 毫秒

    // 子彈配置
    static BULLET_RADIUS = 5;
    static BULLET_SPEED = 600;           // 像素/秒
    static BULLET_FIRE_RATE = 0.4;       // 秒
    static MAX_BULLETS = 100;

    // 敵人配置
    static ENEMY_RADIUS = 8;
    static ENEMY_SPAWN_RATE = 0.5;       // 秒
    static MAX_ENEMIES = 50;
    static ENEMY_SPEED_STEADY = 120;     // 恆定速度敵人
    static ENEMY_SPEED_RANDOM = 150;     // 隨機敵人（基礎速度）
    static ENEMY_STEADY_RATIO = 0.7;     // 70% 恆定速度
    static ENEMY_DIRECTION_CHANGE_TIME = 1.5; // 隨機敵人改變方向時間

    // 視覺效果
    static ENEMY_SPAWN_ANIMATION_TIME = 0.3;

    // 升級系統配置
    static BASE_EXP_REQUIRED = 5;          // 第一級所需經驗值
    static EXP_GROWTH_RATE = 1.1;          // 每級增長 10%
    static EXP_MAGNET_RANGE = 150;         // 經驗值吸取範圍
    static EXP_MAGNET_SPEED = 400;         // 經驗值飛向玩家的速度

    // 寶石系統配置
    static COMMON_GEM_VALUE = 1;           // 普通寶石 (+1 經驗值)
    static RARE_GEM_VALUE = 5;             // 稀有寶石 (+5 經驗值)
    static EPIC_GEM_VALUE = 20;            // 史詩寶石 (+20 經驗值)
    static GEM_DROP_RATE = {               // 寶石掉落概率
        common: 0.70,                      // 70% 掉落 +1
        rare: 0.25,                        // 25% 掉落 +5
        epic: 0.05                         // 5% 掉落 +20
    };

    // Boss 系統配置
    static BOSS_SPAWN_INTERVAL = 10;       // 每 10 關出現一個 Boss
    static BOSS_THRESHOLD = 500;           // Boss 生成所需經驗值閾值
    static MAX_BOSSES = 2;                 // 最多 2 個 Boss 同時

    // 障礙物系統配置
    static OBSTACLES_COUNT_MIN = 12;       // 最少障礙物數量
    static OBSTACLES_COUNT_MAX = 18;       // 最多障礙物數量
    static OBSTACLE_MIN_WIDTH = 40;        // 矩形障礙物最小寬度
    static OBSTACLE_MAX_WIDTH = 120;       // 矩形障礙物最大寬度
    static OBSTACLE_MIN_HEIGHT = 30;       // 矩形障礙物最小高度
    static OBSTACLE_MAX_HEIGHT = 100;      // 矩形障礙物最大高度
    static OBSTACLE_MIN_RADIUS = 25;       // 圓形障礙物最小半徑
    static OBSTACLE_MAX_RADIUS = 50;       // 圓形障礙物最大半徑
    static OBSTACLE_SPAWN_SAFE_DISTANCE = 200; // 與玩家出生點的安全距離
    static DESTRUCTIBLE_OBSTACLE_RATIO = 0.2; // 20% 的障礙物可破壞
    static OBSTACLE_HEALTH = 3;            // 可破壞障礙物的血量

    // ============================================
    // 波次管理系統配置
    // ============================================
    
    // 波次時間配置
    static WAVE_EASY_DURATION = 60;        // 第一波：60秒 (0-1分鐘)
    static WAVE_MEDIUM_DURATION = 60;      // 第二波：60秒 (1-2分鐘)
    static WAVE_HARD_DURATION = 60;        // 第三波：60秒 (2-3分鐘)
    static WAVE_EXTREME_DURATION = Infinity; // 第四波：無限制

    // 難度倍數配置
    static DIFFICULTY_MULTIPLIER_EASY = 1.0;      // 波次 1：1.0倍
    static DIFFICULTY_MULTIPLIER_MEDIUM = 1.2;    // 波次 2：1.2倍
    static DIFFICULTY_MULTIPLIER_HARD = 1.44;     // 波次 3：1.44倍 (1.2 * 1.2)
    static DIFFICULTY_MULTIPLIER_EXTREME = 1.73;  // 波次 4：1.73倍 (持續 +20%)

    // 敵人生成配置
    static ELITE_ENEMY_RATIO = 0.10;       // 10% 精英怪（每 10 個一個）
    static ELITE_ENEMY_SCALE = 1.5;        // 精英怪大小倍數
    static ELITE_ENEMY_SPEED_MULTIPLIER = 1.3; // 精英怪速度倍數

    // 物件池限制配置
    static MAX_ENEMIES_POOL = 50;          // 最多同時 50 隻敵人
    static MAX_BULLETS_POOL = 30;          // 最多同時 30 發子彈
    static BULLET_MAX_LIFETIME = 2.0;      // 子彈最大存活時間（秒）
    static BULLET_DESPAWN_CHECK = 0.1;     // 每 0.1 秒檢查一次過期子彈

    // Boss 出現配置
    static BOSS_SPAWN_TIME_MIN = 150;      // Boss 最早出現時間（秒）
    static BOSS_SPAWN_TIME_MAX = 240;      // Boss 最晚出現時間（秒）
    static BOSS_SPAWN_CHANCE_PER_SECOND = 0.02; // 每秒 2% 概率生成 Boss

    // ============================================
    // 效能優化配置
    // ============================================

    static PERFORMANCE_CHECK_INTERVAL = 0.5; // 每 0.5 秒檢查一次性能
    static FPS_TARGET_HIGH = 55;            // 高品質目標 FPS
    static FPS_TARGET_MEDIUM = 45;          // 中品質目標 FPS
    static FPS_TARGET_LOW = 30;             // 低品質目標 FPS
    
    static QUALITY_LEVEL_HIGH = 3;          // 高品質：所有特效
    static QUALITY_LEVEL_MEDIUM = 2;        // 中品質：部分特效
    static QUALITY_LEVEL_LOW = 1;           // 低品質：最小化特效
}

// ============================================
// 1.6 敵人等級和 Boss 配置
// ============================================

class EnemyLevel {
    /**
     * 計算敵人等級（指數增長）
     * 敵人等級 = log(敵人序號)
     */
    static calculateLevel(enemyIndex) {
        return Math.max(1, Math.floor(Math.log(enemyIndex + 1)));
    }

    /**
     * 根據等級獲取敵人速度倍數
     */
    static getSpeedMultiplier(level) {
        return 1 + (level - 1) * 0.15; // 每級 +15% 速度
    }

    /**
     * 根據等級獲取敵人血量倍數
     */
    static getHealthMultiplier(level) {
        return 1 + (level - 1) * 0.2; // 每級 +20% 血量
    }
}

// Boss 定義
const BOSSES = [
    {
        id: 'ice_wizard',
        name: '冰霜巫師',
        icon: '❄️',
        level: 5,
        health: 100,
        maxHealth: 100,
        radius: 20,
        speed: 80,
        color: 'rgba(0, 200, 255, 1)',
        glowColor: 'rgba(0, 200, 255, 0.5)',
        
        // 攻擊：冰凍射線（前方扇形冰凍）
        attackName: '冰凍射線',
        attackIcon: '🧊',
        attackCooldown: 2.0,
        
        attackPattern: 'ice_beam'
    },
    {
        id: 'gravity_tyrant',
        name: '重力暴君',
        icon: '🌀',
        level: 10,
        health: 150,
        maxHealth: 150,
        radius: 22,
        speed: 100,
        color: 'rgba(200, 0, 200, 1)',
        glowColor: 'rgba(200, 0, 200, 0.5)',
        
        // 攻擊：重力吸引（吸引玩家+傷害）
        attackName: '重力吸引',
        attackIcon: '🌌',
        attackCooldown: 2.5,
        
        attackPattern: 'gravity_pull'
    }
];

// ============================================
// 波次管理系統
// ============================================

class WaveManager {
    constructor() {
        this.currentTime = 0;
        this.currentWave = 1;
        this.difficultyMultiplier = 1.0;
        this.eliteEnemyCount = 0;
        this.bossSpawned = false;
        this.bossSpawnTime = 0;
    }

    update(deltaTime) {
        this.currentTime += deltaTime;
        this.calculateWaveAndDifficulty();
        
        if (!this.bossSpawned && this.bossSpawnTime === 0) {
            this.bossSpawnTime = GameConfig.BOSS_SPAWN_TIME_MIN + 
                                 Math.random() * (GameConfig.BOSS_SPAWN_TIME_MAX - GameConfig.BOSS_SPAWN_TIME_MIN);
        }
    }

    calculateWaveAndDifficulty() {
        if (this.currentTime < GameConfig.WAVE_EASY_DURATION) {
            this.currentWave = 1;
            this.difficultyMultiplier = GameConfig.DIFFICULTY_MULTIPLIER_EASY;
        } else if (this.currentTime < GameConfig.WAVE_EASY_DURATION + GameConfig.WAVE_MEDIUM_DURATION) {
            this.currentWave = 2;
            this.difficultyMultiplier = GameConfig.DIFFICULTY_MULTIPLIER_MEDIUM;
        } else if (this.currentTime < GameConfig.WAVE_EASY_DURATION + GameConfig.WAVE_MEDIUM_DURATION + GameConfig.WAVE_HARD_DURATION) {
            this.currentWave = 3;
            this.difficultyMultiplier = GameConfig.DIFFICULTY_MULTIPLIER_HARD;
        } else {
            this.currentWave = 4;
            const timeInWave4 = this.currentTime - (GameConfig.WAVE_EASY_DURATION + GameConfig.WAVE_MEDIUM_DURATION + GameConfig.WAVE_HARD_DURATION);
            this.difficultyMultiplier = GameConfig.DIFFICULTY_MULTIPLIER_EXTREME + (timeInWave4 * 0.002);
        }
    }

    shouldSpawnElite(totalEnemyCount) {
        if (this.currentWave === 1) return false;
        const expectedEliteCount = Math.floor(totalEnemyCount * GameConfig.ELITE_ENEMY_RATIO);
        return this.eliteEnemyCount < expectedEliteCount;
    }

    registerEliteSpawned() {
        this.eliteEnemyCount++;
    }

    shouldSpawnBoss() {
        return !this.bossSpawned && this.currentTime >= this.bossSpawnTime;
    }

    registerBossSpawned() {
        this.bossSpawned = true;
    }

    getWaveInfo() {
        const timeMinutes = Math.floor(this.currentTime / 60);
        const timeSeconds = Math.floor(this.currentTime % 60);
        
        return {
            time: `${timeMinutes}:${timeSeconds.toString().padStart(2, '0')}`,
            wave: this.currentWave,
            difficulty: (this.difficultyMultiplier * 100).toFixed(0) + '%',
            difficultyMultiplier: this.difficultyMultiplier
        };
    }
}

// ============================================
// 效能優化系統
// ============================================

class PerformanceManager {
    constructor() {
        this.qualityLevel = GameConfig.QUALITY_LEVEL_HIGH;
        this.fpsHistory = [];
        this.lastCheckTime = 0;
        this.frameCount = 0;
        this.currentFPS = 60;
    }

    updateFPS(deltaTime) {
        this.frameCount++;
        
        if (deltaTime > 0) {
            const fps = 1 / deltaTime;
            this.fpsHistory.push(fps);
            
            if (this.fpsHistory.length > 60) {
                this.fpsHistory.shift();
            }
            
            const sum = this.fpsHistory.reduce((a, b) => a + b, 0);
            this.currentFPS = Math.round(sum / this.fpsHistory.length);
        }
    }

    checkAndAdjustQuality(deltaTime) {
        this.lastCheckTime += deltaTime;
        
        if (this.lastCheckTime < GameConfig.PERFORMANCE_CHECK_INTERVAL) {
            return;
        }
        
        this.lastCheckTime = 0;
        
        if (this.currentFPS < GameConfig.FPS_TARGET_LOW) {
            this.setQualityLevel(GameConfig.QUALITY_LEVEL_LOW);
        } else if (this.currentFPS < GameConfig.FPS_TARGET_MEDIUM) {
            this.setQualityLevel(GameConfig.QUALITY_LEVEL_MEDIUM);
        } else if (this.currentFPS >= GameConfig.FPS_TARGET_HIGH) {
            this.setQualityLevel(GameConfig.QUALITY_LEVEL_HIGH);
        }
    }

    setQualityLevel(level) {
        if (this.qualityLevel !== level) {
            this.qualityLevel = level;
        }
    }

    shouldRenderEffects() {
        return this.qualityLevel >= GameConfig.QUALITY_LEVEL_MEDIUM;
    }

    shouldRenderGlow() {
        return this.qualityLevel >= GameConfig.QUALITY_LEVEL_HIGH;
    }

    getPerformanceInfo() {
        const qualityNames = ['', '低', '中', '高'];
        return {
            fps: this.currentFPS,
            quality: qualityNames[this.qualityLevel],
            qualityLevel: this.qualityLevel
        };
    }
}

// ============================================
// 物件池管理器
// ============================================

class ObjectPool {
    constructor() {
        this.bulletDeadTimes = new Map();
        this.bulletCounter = 0;
    }

    registerBullet(bullet) {
        bullet.id = this.bulletCounter++;
        this.bulletDeadTimes.set(bullet.id, 0);
        return bullet;
    }

    updateBulletLifetime(bullets, deltaTime) {
        const bulletsToRemove = [];
        
        for (let i = 0; i < bullets.length; i++) {
            const bullet = bullets[i];
            const id = bullet.id;
            
            if (this.bulletDeadTimes.has(id)) {
                const lifeTime = this.bulletDeadTimes.get(id) + deltaTime;
                this.bulletDeadTimes.set(id, lifeTime);
                
                if (lifeTime > GameConfig.BULLET_MAX_LIFETIME) {
                    bulletsToRemove.push(i);
                    this.bulletDeadTimes.delete(id);
                }
            }
        }
        
        for (let i = bulletsToRemove.length - 1; i >= 0; i--) {
            bullets.splice(bulletsToRemove[i], 1);
        }
    }

    enforcePoolLimits(enemies, bullets) {
        if (enemies.length > GameConfig.MAX_ENEMIES_POOL) {
            enemies.splice(GameConfig.MAX_ENEMIES_POOL);
        }
        
        if (bullets.length > GameConfig.MAX_BULLETS_POOL) {
            bullets.splice(GameConfig.MAX_BULLETS_POOL);
        }
    }
}

// ============================================
// 1.5 天賦系統配置
// ============================================

/**
 * 天賦定義
 * 包含所有可選的升級天賦及其效果
 */
const TALENTS = [
    {
        id: 'speed_boost',
        name: '加速器',
        icon: '⚡',
        description: '增加移動速度 30%',
        effect: '+30% 速度',
        rarity: 'common',
        apply: (player) => {
            player.speed *= 1.3;
        }
    },
    {
        id: 'fire_rate',
        name: '急速開火',
        icon: '🔥',
        description: '提升射擊速度 40%',
        effect: '+40% 射速',
        rarity: 'common',
        apply: (player) => {
            player.fireRate *= 0.6; // 降低冷卻時間
        }
    },
    {
        id: 'bullet_damage',
        name: '穿透彈',
        icon: '💥',
        description: '子彈威力提升 50%',
        effect: '+50% 傷害',
        rarity: 'common',
        apply: (player) => {
            player.bulletDamage = (player.bulletDamage || 1) * 1.5;
        }
    },
    {
        id: 'life_steal',
        name: '生命吸取',
        icon: '🩸',
        description: '擊殺敵人時恢復 1 點生命值',
        effect: '+1 HP/殺敵',
        rarity: 'rare',
        apply: (player) => {
            player.lifeSteal = true;
        }
    },
    {
        id: 'double_bullets',
        name: '分裂子彈',
        icon: '⚔️',
        description: '射出的子彈增加 1 發（同時發射 2 發）',
        effect: 'x2 子彈數',
        rarity: 'rare',
        apply: (player) => {
            player.bulletCount = (player.bulletCount || 1) + 1;
        }
    },
    {
        id: 'max_health',
        name: '強化體質',
        icon: '💚',
        description: '增加最大生命值 1 點',
        effect: '+1 最大血量',
        rarity: 'rare',
        apply: (player) => {
            player.maxHealth++;
            player.health = Math.min(player.health + 1, player.maxHealth);
        }
    },
    {
        id: 'invincible_time',
        name: '防禦盾牌',
        icon: '🛡️',
        description: '無敵時間增加 1 秒',
        effect: '+1s 無敵',
        rarity: 'uncommon',
        apply: (player) => {
            GameConfig.PLAYER_INVINCIBLE_TIME += 1000;
        }
    },
    {
        id: 'bigger_radius',
        name: '體型擴展',
        icon: '📏',
        description: '角色範圍增加 50%（更容易吸取經驗值）',
        effect: '+50% 吸取範圍',
        rarity: 'uncommon',
        apply: (player) => {
            player.radius *= 1.5;
        }
    },
    {
        id: 'gravity_field',
        name: '引力場',
        icon: '🌀',
        description: '經驗值吸取範圍擴大 2 倍',
        effect: 'x2 經驗值範圍',
        rarity: 'epic',
        apply: (player) => {
            player.expMagnetRange = (player.expMagnetRange || GameConfig.EXP_MAGNET_RANGE) * 2;
        }
    },
    {
        id: 'bullet_split',
        name: '連鎖爆炸',
        icon: '💫',
        description: '子彈擊中敵人時分裂成 3 發',
        effect: '分裂 x3',
        rarity: 'epic',
        apply: (player) => {
            player.bulletSplit = true;
        }
    },
    {
        id: 'slow_field',
        name: '冰凍光環',
        icon: '❄️',
        description: '周圍敵人速度降低 30%',
        effect: '-30% 敵速',
        rarity: 'epic',
        apply: (player) => {
            player.slowField = true;
            player.slowFieldRadius = 200;
        }
    },
    {
        id: 'crit_chance',
        name: '暴擊連鎖',
        icon: '⭐',
        description: '20% 機率子彈造成 3 倍傷害',
        effect: '20% x3 暴擊',
        rarity: 'epic',
        apply: (player) => {
            player.critChance = 0.2;
            player.critMultiplier = 3;
        }
    }
];

// ============================================
// 2. 向量工具類
// ============================================

class Vector2 {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    // 向量加法
    add(v) {
        return new Vector2(this.x + v.x, this.y + v.y);
    }

    // 向量減法
    subtract(v) {
        return new Vector2(this.x - v.x, this.y - v.y);
    }

    // 標量乘法
    multiply(scalar) {
        return new Vector2(this.x * scalar, this.y * scalar);
    }

    // 向量長度
    magnitude() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    // 正規化（單位向量）
    normalize() {
        const mag = this.magnitude();
        if (mag === 0) return new Vector2(0, 0);
        return new Vector2(this.x / mag, this.y / mag);
    }

    // 距離計算
    distanceTo(v) {
        return this.subtract(v).magnitude();
    }

    // 複製
    clone() {
        return new Vector2(this.x, this.y);
    }

    // 在範圍內限制
    clamp(min, max) {
        return new Vector2(
            Math.max(min, Math.min(max, this.x)),
            Math.max(min, Math.min(max, this.y))
        );
    }
}

// ============================================
// 3. 玩家類
// ============================================

class Player {
    constructor(x, y) {
        this.position = new Vector2(x, y);
        this.velocity = new Vector2(0, 0);
        this.radius = GameConfig.PLAYER_RADIUS;
        this.speed = GameConfig.PLAYER_SPEED;

        // 生命值系統
        this.health = GameConfig.PLAYER_MAX_HEALTH;
        this.maxHealth = GameConfig.PLAYER_MAX_HEALTH;
        this.invincibleTime = 0;
        this.isInvincible = false;

        // 射擊系統
        this.lastShotTime = 0;
        this.fireRate = GameConfig.BULLET_FIRE_RATE;
        this.bulletDamage = 1; // 子彈傷害倍數
        this.bulletCount = 1;  // 同時發射子彈數
        this.bulletSplit = false; // 分裂效果

        // 特殊效果
        this.lifeSteal = false;
        this.slowField = false;
        this.slowFieldRadius = 0;
        this.critChance = 0;
        this.critMultiplier = 1;

        // 經驗值系統
        this.level = 1;
        this.exp = 0;
        this.expMagnetRange = GameConfig.EXP_MAGNET_RANGE;
        this.expRequired = this.calculateExpRequired(1);
    }

    /**
     * 計算指定等級所需的經驗值
     */
    calculateExpRequired(level) {
        return Math.ceil(GameConfig.BASE_EXP_REQUIRED * Math.pow(GameConfig.EXP_GROWTH_RATE, level - 1));
    }

    /**
     * 獲取下一級所需經驗值
     */
    getNextLevelExp() {
        return this.calculateExpRequired(this.level + 1);
    }

    /**
     * 添加經驗值
     */
    addExp(amount) {
        this.exp += amount;
    }

    /**
     * 檢查是否可以升級
     */
    canLevelUp() {
        return this.exp >= this.expRequired;
    }

    /**
     * 升級玩家
     */
    levelUp() {
        this.exp -= this.expRequired;
        this.level++;
        this.expRequired = this.calculateExpRequired(this.level);
    }

    /**
     * 應用天賦到玩家
     */
    applyTalent(talent) {
        talent.apply(this);
    }

    /**
     * 更新玩家狀態
     * @param {number} deltaTime - 時間差（秒）
     * @param {number} canvasWidth - 畫布寬度
     * @param {number} canvasHeight - 畫布高度
     */
    update(deltaTime, canvasWidth, canvasHeight) {
        // 更新位置
        this.position = this.position.add(this.velocity.multiply(deltaTime));

        // 邊界碰撞（玩家無法離開畫布）
        const padding = this.radius;
        this.position.x = Math.max(padding, Math.min(canvasWidth - padding, this.position.x));
        this.position.y = Math.max(padding, Math.min(canvasHeight - padding, this.position.y));

        // 更新無敵時間
        if (this.isInvincible) {
            this.invincibleTime -= deltaTime * 1000; // 轉換為毫秒
            if (this.invincibleTime <= 0) {
                this.isInvincible = false;
                this.invincibleTime = 0;
            }
        }

        // 更新射擊計時器
        this.lastShotTime += deltaTime;
    }

    /**
     * 設定搖桿輸入
     * @param {number} x - X 方向（-1 到 1）
     * @param {number} y - Y 方向（-1 到 1）
     */
    setInputDirection(x, y) {
        this.velocity = new Vector2(x, y).normalize().multiply(this.speed);
    }

    /**
     * 受傷處理
     */
    takeDamage() {
        if (this.isInvincible) return false;

        this.health--;
        this.isInvincible = true;
        this.invincibleTime = GameConfig.PLAYER_INVINCIBLE_TIME;
        return true;
    }

    /**
     * 恢復生命值
     */
    heal(amount = 1) {
        this.health = Math.min(this.health + amount, this.maxHealth);
    }

    /**
     * 檢查是否可以射擊
     */
    canShoot() {
        return this.lastShotTime >= this.fireRate;
    }

    /**
     * 射擊（重置計時器）
     */
    shoot() {
        this.lastShotTime = 0;
    }

    /**
     * 檢查生死狀態
     */
    isAlive() {
        return this.health > 0;
    }

    /**
     * 繪製玩家
     */
    draw(ctx) {
        ctx.save();

        // 無敵閃爍效果
        if (this.isInvincible) {
            const flashRate = 0.1; // 閃爍頻率（秒）
            const shouldShow = (this.invincibleTime / 1000 / flashRate) % 2 > 1;
            if (!shouldShow) {
                ctx.restore();
                return;
            }
        }

        // 繪製玩家外圈光暈
        ctx.fillStyle = 'rgba(0, 255, 65, 0.3)';
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius + 10, 0, Math.PI * 2);
        ctx.fill();

        // 冰凍光環效果（如果有 slow_field 天賦）
        if (this.slowField) {
            ctx.strokeStyle = 'rgba(0, 217, 255, 0.3)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.position.x, this.position.y, this.slowFieldRadius, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 繪製玩家主體
        const gradient = ctx.createRadialGradient(
            this.position.x - 3, this.position.y - 3, 0,
            this.position.x, this.position.y, this.radius
        );
        gradient.addColorStop(0, 'rgba(0, 255, 65, 1)');
        gradient.addColorStop(0.7, 'rgba(0, 255, 65, 0.8)');
        gradient.addColorStop(1, 'rgba(0, 255, 65, 0.4)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // 繪製邊框
        ctx.strokeStyle = 'rgba(0, 255, 65, 0.8)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 繪製速度指示器（移動方向箭頭）
        if (this.velocity.magnitude() > 1) {
            const direction = this.velocity.normalize();
            const arrowLength = this.radius + 8;
            const arrowEnd = new Vector2(
                this.position.x + direction.x * arrowLength,
                this.position.y + direction.y * arrowLength
            );

            ctx.strokeStyle = 'rgba(0, 217, 255, 0.6)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(this.position.x, this.position.y);
            ctx.lineTo(arrowEnd.x, arrowEnd.y);
            ctx.stroke();
        }

        ctx.restore();
    }
}

// ============================================
// 4. 子彈類
// ============================================

class Bullet {
    constructor(x, y, directionX, directionY, damage = 1) {
        this.position = new Vector2(x, y);
        // 方向正規化並乘以速度
        const direction = new Vector2(directionX, directionY).normalize();
        this.velocity = direction.multiply(GameConfig.BULLET_SPEED);
        this.radius = GameConfig.BULLET_RADIUS;
        this.damage = damage;
        this.direction = direction; // 保存方向用於分裂
    }

    /**
     * 更新子彈位置
     */
    update(deltaTime) {
        this.position = this.position.add(this.velocity.multiply(deltaTime));
    }

    /**
     * 檢查子彈是否超出邊界
     */
    isOutOfBounds(canvasWidth, canvasHeight) {
        return (
            this.position.x < -50 ||
            this.position.x > canvasWidth + 50 ||
            this.position.y < -50 ||
            this.position.y > canvasHeight + 50
        );
    }

    /**
     * 繪製子彈
     */
    draw(ctx) {
        ctx.save();

        // 子彈光暈
        ctx.fillStyle = 'rgba(0, 217, 255, 0.4)';
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius + 5, 0, Math.PI * 2);
        ctx.fill();

        // 子彈主體
        const gradient = ctx.createRadialGradient(
            this.position.x, this.position.y, 0,
            this.position.x, this.position.y, this.radius
        );
        gradient.addColorStop(0, 'rgba(0, 217, 255, 1)');
        gradient.addColorStop(1, 'rgba(0, 217, 255, 0.5)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// ============================================
// 4.4 障礙物類
// ============================================

class Obstacle {
    constructor(x, y, width, height, isCircle = false, radius = 0) {
        this.position = new Vector2(x, y);
        this.isCircle = isCircle;
        
        if (isCircle) {
            // 圓形障礙物
            this.radius = radius;
            this.width = radius * 2;
            this.height = radius * 2;
        } else {
            // 矩形障礙物
            this.width = width;
            this.height = height;
            this.radius = 0;
        }
        
        // 破壞屬性
        this.isDestructible = Math.random() < GameConfig.DESTRUCTIBLE_OBSTACLE_RATIO;
        this.health = this.isDestructible ? GameConfig.OBSTACLE_HEALTH : Infinity;
        this.maxHealth = this.health;
        
        // 視覺屬性
        this.color = this.isDestructible ? 'rgba(150, 100, 50, 0.9)' : 'rgba(100, 100, 100, 0.9)';
        this.borderColor = this.isDestructible ? 'rgba(200, 150, 100, 1)' : 'rgba(150, 150, 150, 1)';
        this.damageFlashTime = 0;
    }

    /**
     * 獲取邊界框（用於 AABB 碰撞）
     */
    getBounds() {
        if (this.isCircle) {
            return {
                left: this.position.x - this.radius,
                right: this.position.x + this.radius,
                top: this.position.y - this.radius,
                bottom: this.position.y + this.radius
            };
        } else {
            return {
                left: this.position.x - this.width / 2,
                right: this.position.x + this.width / 2,
                top: this.position.y - this.height / 2,
                bottom: this.position.y + this.height / 2
            };
        }
    }

    /**
     * 接受傷害
     */
    takeDamage(amount = 1) {
        if (!this.isDestructible) return false;
        
        this.health -= amount;
        this.damageFlashTime = 0.1;
        
        return this.health <= 0;
    }

    /**
     * 更新障礙物狀態
     */
    update(deltaTime) {
        if (this.damageFlashTime > 0) {
            this.damageFlashTime -= deltaTime;
        }
    }

    /**
     * 繪製障礙物
     */
    draw(ctx) {
        ctx.save();

        // 傷害閃爍效果
        if (this.damageFlashTime > 0) {
            ctx.globalAlpha = 0.6 + Math.random() * 0.4;
        }

        if (this.isCircle) {
            // 繪製圓形障礙物
            // 陰影效果
            const shadowGradient = ctx.createRadialGradient(
                this.position.x, this.position.y, 0,
                this.position.x, this.position.y, this.radius
            );
            shadowGradient.addColorStop(0, 'rgba(0, 0, 0, 0.3)');
            shadowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.fillStyle = shadowGradient;
            ctx.beginPath();
            ctx.arc(this.position.x, this.position.y, this.radius + 5, 0, Math.PI * 2);
            ctx.fill();

            // 障礙物主體
            const gradient = ctx.createRadialGradient(
                this.position.x - 5, this.position.y - 5, 0,
                this.position.x, this.position.y, this.radius
            );
            gradient.addColorStop(0, this.color.replace('0.9', '1'));
            gradient.addColorStop(0.7, this.color);
            gradient.addColorStop(1, this.color.replace('0.9', '0.5'));

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
            ctx.fill();

            // 邊框
            ctx.strokeStyle = this.borderColor;
            ctx.lineWidth = 2;
            ctx.stroke();

            // 破壞指示器（血量條）
            if (this.isDestructible) {
                const barWidth = this.radius * 1.5;
                const barHeight = 4;
                const barX = this.position.x - barWidth / 2;
                const barY = this.position.y + this.radius + 8;

                ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
                ctx.fillRect(barX, barY, barWidth, barHeight);

                const healthRatio = this.health / this.maxHealth;
                ctx.fillStyle = `rgba(200, ${100 + healthRatio * 100}, 0, 0.8)`;
                ctx.fillRect(barX, barY, barWidth * healthRatio, barHeight);

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                ctx.lineWidth = 1;
                ctx.strokeRect(barX, barY, barWidth, barHeight);
            }
        } else {
            // 繪製矩形障礙物
            const bounds = this.getBounds();
            const width = this.width;
            const height = this.height;

            // 陰影效果
            ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetX = 3;
            ctx.shadowOffsetY = 3;

            // 主體顏色
            ctx.fillStyle = this.color;
            ctx.fillRect(bounds.left, bounds.top, width, height);

            // 漸變高光效果
            const gradient = ctx.createLinearGradient(
                bounds.left, bounds.top,
                bounds.left, bounds.bottom
            );
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
            gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)');

            ctx.fillStyle = gradient;
            ctx.fillRect(bounds.left, bounds.top, width, height);

            // 邊框
            ctx.strokeStyle = this.borderColor;
            ctx.lineWidth = 2;
            ctx.strokeRect(bounds.left, bounds.top, width, height);

            // 破壞指示器
            if (this.isDestructible) {
                const barWidth = width - 4;
                const barHeight = 3;
                const barX = bounds.left + 2;
                const barY = bounds.bottom + 4;

                ctx.shadowColor = 'transparent';
                ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
                ctx.fillRect(barX, barY, barWidth, barHeight);

                const healthRatio = this.health / this.maxHealth;
                ctx.fillStyle = `rgba(200, ${100 + healthRatio * 100}, 0, 0.8)`;
                ctx.fillRect(barX, barY, barWidth * healthRatio, barHeight);

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                ctx.lineWidth = 1;
                ctx.strokeRect(barX, barY, barWidth, barHeight);
            }

            ctx.shadowColor = 'transparent';
        }

        ctx.restore();
    }
}

// ============================================
// 4.5 經驗值寶石類（修改以支持三種稀有度）
// ============================================

class ExpGem {
    constructor(x, y, rarity = 'common') {
        this.position = new Vector2(x, y);
        this.velocity = new Vector2(0, 0);
        this.radius = 6;
        this.rarity = rarity; // 'common', 'rare', 'epic'
        
        // 根據稀有度設定經驗值和外觀
        this.setupByRarity();
        
        this.isAttracted = false;
        this.targetPosition = null;
        this.rotationAngle = 0;
        this.spawnTime = 0;
    }

    /**
     * 根據稀有度設定寶石屬性
     */
    setupByRarity() {
        switch (this.rarity) {
            case 'common':
                this.amount = GameConfig.COMMON_GEM_VALUE;
                this.color = 'rgba(0, 255, 65, 0.9)';      // 綠色
                this.glowColor = 'rgba(0, 255, 65, 0.4)';
                this.lightColor = 'rgba(0, 255, 65, 0.6)';
                break;
            case 'rare':
                this.amount = GameConfig.RARE_GEM_VALUE;
                this.color = 'rgba(0, 217, 255, 0.9)';     // 藍色
                this.glowColor = 'rgba(0, 217, 255, 0.4)';
                this.lightColor = 'rgba(0, 217, 255, 0.6)';
                this.radius = 8;                            // 稍大
                break;
            case 'epic':
                this.amount = GameConfig.EPIC_GEM_VALUE;
                this.color = 'rgba(255, 0, 110, 0.9)';     // 粉紅色
                this.glowColor = 'rgba(255, 0, 110, 0.4)';
                this.lightColor = 'rgba(255, 0, 110, 0.6)';
                this.radius = 10;                           // 更大
                break;
        }
    }

    /**
     * 更新經驗值寶石狀態
     */
    update(deltaTime, playerPos, playerMagnetRange) {
        // 旋轉效果（稀有度越高旋轉越快）
        const rotationSpeed = this.rarity === 'epic' ? 8 : (this.rarity === 'rare' ? 6 : 5);
        this.rotationAngle += deltaTime * rotationSpeed;

        // 檢查玩家是否在吸取範圍內
        const distToPlayer = this.position.distanceTo(playerPos);
        
        if (distToPlayer < playerMagnetRange) {
            this.isAttracted = true;
        }

        // 如果被吸取，飛向玩家
        if (this.isAttracted) {
            const direction = playerPos.subtract(this.position).normalize();
            this.velocity = direction.multiply(GameConfig.EXP_MAGNET_SPEED);
            this.position = this.position.add(this.velocity.multiply(deltaTime));

            // 到達玩家時移除
            if (distToPlayer < this.radius + 12) {
                return false; // 標記為需要移除
            }
        }

        return true; // 保持存在
    }

    /**
     * 繪製經驗值寶石
     */
    draw(ctx) {
        ctx.save();
        ctx.translate(this.position.x, this.position.y);
        ctx.rotate(this.rotationAngle);

        // 寶石光暈（稀有度越高越亮）
        const glowAlpha = this.rarity === 'epic' ? 0.6 : (this.rarity === 'rare' ? 0.5 : 0.3);
        ctx.fillStyle = this.glowColor.replace('0.4', glowAlpha.toString());
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 8, 0, Math.PI * 2);
        ctx.fill();

        // 寶石主體（根據稀有度繪製不同形狀）
        ctx.fillStyle = this.color;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;

        if (this.rarity === 'epic') {
            // 史詩寶石：正方形鑽石
            ctx.beginPath();
            ctx.moveTo(0, -this.radius);
            ctx.lineTo(this.radius, 0);
            ctx.lineTo(0, this.radius);
            ctx.lineTo(-this.radius, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else if (this.rarity === 'rare') {
            // 稀有寶石：八邊形
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                const x = Math.cos(angle) * this.radius;
                const y = Math.sin(angle) * this.radius;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else {
            // 普通寶石：六邊形
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const angle = (i / 6) * Math.PI * 2;
                const x = Math.cos(angle) * this.radius;
                const y = Math.sin(angle) * this.radius;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        // 內部閃爍效果
        ctx.fillStyle = this.lightColor;
        const innerRadius = this.rarity === 'epic' ? this.radius * 0.3 : 
                           (this.rarity === 'rare' ? this.radius * 0.35 : this.radius * 0.4);
        ctx.beginPath();
        ctx.arc(0, 0, innerRadius, 0, Math.PI * 2);
        ctx.fill();

        // 顯示經驗值數字（稀有寶石才顯示）
        if (this.rarity !== 'common') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.font = `bold ${this.radius}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.amount.toString(), 0, 0);
        }

        ctx.restore();
    }
}

// ============================================
// 5. 敵人類
// ============================================

class Enemy {
    constructor(x, y, index = 0, isElite = false) {
        this.position = new Vector2(x, y);
        this.radius = GameConfig.ENEMY_RADIUS;

        // 計算敵人等級（指數增長）
        this.level = EnemyLevel.calculateLevel(index);
        this.index = index;
        
        // 精英怪屬性
        this.isElite = isElite;
        if (isElite) {
            this.radius = GameConfig.ENEMY_RADIUS * GameConfig.ELITE_ENEMY_SCALE;
        }

        // 決定敵人類型（恆定速度 vs 隨機變速）
        const isRandomEnemy = Math.random() > GameConfig.ENEMY_STEADY_RATIO;
        this.isRandomEnemy = isRandomEnemy;
        
        // 根據等級調整速度
        const baseSpeed = isRandomEnemy ? GameConfig.ENEMY_SPEED_RANDOM : GameConfig.ENEMY_SPEED_STEADY;
        const speedMultiplier = EnemyLevel.getSpeedMultiplier(this.level);
        const eliteMultiplier = isElite ? GameConfig.ELITE_ENEMY_SPEED_MULTIPLIER : 1.0;
        this.baseSpeed = baseSpeed * speedMultiplier * eliteMultiplier;

        // 隨機敵人特有屬性
        if (isRandomEnemy) {
            this.directionChangeTimer = 0;
            this.directionChangeTiming = GameConfig.ENEMY_DIRECTION_CHANGE_TIME;
            this.targetDirection = this.randomDirection();
            this.randomSpeedVariation = 0.8 + Math.random() * 0.4; // 0.8 - 1.2
        }

        // 生成動畫
        this.spawnAnimationTime = 0;
    }

    /**
     * 生成隨機方向
     */
    randomDirection() {
        const angle = Math.random() * Math.PI * 2;
        return new Vector2(Math.cos(angle), Math.sin(angle));
    }

    /**
     * 朝向玩家的方向
     */
    getDirectionToPlayer(playerPos) {
        return playerPos.subtract(this.position).normalize();
    }

    /**
     * 更新敵人狀態
     */
    update(deltaTime, playerPos, canvasWidth, canvasHeight) {
        // 生成動畫
        if (this.spawnAnimationTime < GameConfig.ENEMY_SPAWN_ANIMATION_TIME) {
            this.spawnAnimationTime += deltaTime;
        }

        // 計算移動方向
        let direction = this.getDirectionToPlayer(playerPos);

        // 隨機敵人的複雜行為
        if (this.isRandomEnemy) {
            this.directionChangeTimer += deltaTime;

            // 每隔一段時間改變目標方向
            if (this.directionChangeTimer >= this.directionChangeTiming) {
                this.directionChangeTimer = 0;
                this.targetDirection = this.randomDirection();
                this.directionChangeTiming = 1 + Math.random() * 1.5; // 1-2.5 秒
            }

            // 混合玩家方向和隨機方向
            const randomInfluence = 0.3;
            direction = direction
                .multiply(1 - randomInfluence)
                .add(this.targetDirection.multiply(randomInfluence))
                .normalize();

            // 隨機速度變化
            const speed = this.baseSpeed * this.randomSpeedVariation;
            this.position = this.position.add(direction.multiply(speed * deltaTime));
        } else {
            // 恆定速度敵人：直線追逐
            this.position = this.position.add(direction.multiply(this.baseSpeed * deltaTime));
        }

        // 防止敵人離開邊界太遠
        const maxDistance = Math.max(canvasWidth, canvasHeight);
        if (this.position.distanceTo(new Vector2(canvasWidth / 2, canvasHeight / 2)) > maxDistance) {
            return false;
        }

        return true;
    }

    /**
     * 繪製敵人
     */
    draw(ctx) {
        ctx.save();

        // 生成動畫（縮放效果）
        let scale = 1;
        if (this.spawnAnimationTime < GameConfig.ENEMY_SPAWN_ANIMATION_TIME) {
            scale = this.spawnAnimationTime / GameConfig.ENEMY_SPAWN_ANIMATION_TIME;
        }

        // 精英怪使用不同顏色
        let enemyColor = 'rgba(255, 0, 110, 1)';      // 普通敵人：粉紅
        let glowColor = 'rgba(255, 0, 110, 0.3)';
        
        if (this.isElite) {
            enemyColor = 'rgba(255, 170, 0, 1)';      // 精英敵人：橙色
            glowColor = 'rgba(255, 170, 0, 0.4)';
        }

        // 敵人光暈
        ctx.fillStyle = glowColor;
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, (this.radius + 6) * scale, 0, Math.PI * 2);
        ctx.fill();

        // 敵人主體
        const gradient = ctx.createRadialGradient(
            this.position.x - 2, this.position.y - 2, 0,
            this.position.x, this.position.y, this.radius
        );
        gradient.addColorStop(0, enemyColor.replace('1)', '1)'));
        gradient.addColorStop(0.7, enemyColor.replace('1)', '0.8)'));
        gradient.addColorStop(1, enemyColor.replace('1)', '0.4)'));

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius * scale, 0, Math.PI * 2);
        ctx.fill();

        // 邊框
        ctx.strokeStyle = enemyColor;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 隨機敵人的特殊標記（內部點）
        if (this.isRandomEnemy && scale === 1) {
            ctx.fillStyle = 'rgba(255, 170, 0, 0.6)';
            ctx.beginPath();
            ctx.arc(this.position.x, this.position.y, this.radius * 0.4, 0, Math.PI * 2);
            ctx.fill();
        }

        // 精英怪標記（皇冠）
        if (this.isElite && scale === 1) {
            ctx.fillStyle = 'rgba(255, 255, 0, 0.9)';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('★', this.position.x, this.position.y);
        }

        // 等級顯示（5 級以上才顯示）
        if (this.level >= 5 && scale === 1) {
            ctx.fillStyle = 'rgba(255, 255, 0, 0.8)';
            ctx.font = 'bold 10px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`Lv.${this.level}`, this.position.x, this.position.y + 15);
        }

        ctx.restore();
    }
}

// ============================================
// 5.5 Boss 敵人類
// ============================================

class Boss {
    constructor(x, y, bossConfig) {
        this.position = new Vector2(x, y);
        this.velocity = new Vector2(0, 0);
        
        // 使用 Boss 配置
        this.id = bossConfig.id;
        this.name = bossConfig.name;
        this.icon = bossConfig.icon;
        this.level = bossConfig.level;
        this.health = bossConfig.maxHealth;
        this.maxHealth = bossConfig.maxHealth;
        this.radius = bossConfig.radius;
        this.speed = bossConfig.speed;
        this.color = bossConfig.color;
        this.glowColor = bossConfig.glowColor;
        
        // 攻擊系統
        this.attackPattern = bossConfig.attackPattern;
        this.attackName = bossConfig.attackName;
        this.attackCooldown = bossConfig.attackCooldown;
        this.lastAttackTime = 0;
        this.attacks = []; // 當前活躍的攻擊
        
        // Boss 狀態
        this.spawnAnimationTime = 0;
        this.isSpawning = true;
        this.phaseChangeThreshold = this.maxHealth * 0.5; // 50% 血量時進入第二階段
        this.phase = 1;
    }

    /**
     * 更新 Boss 狀態
     */
    update(deltaTime, playerPos, canvasWidth, canvasHeight) {
        // 生成動畫
        if (this.spawnAnimationTime < 1.0) {
            this.spawnAnimationTime += deltaTime;
            return true;
        }
        this.isSpawning = false;

        // 更新 Boss 位置（緩慢追逐玩家）
        const direction = playerPos.subtract(this.position).normalize();
        const moveDistance = this.speed * deltaTime;
        
        // Boss 不會太靠近玩家（保持距離）
        const distToPlayer = this.position.distanceTo(playerPos);
        if (distToPlayer > 200) {
            this.position = this.position.add(direction.multiply(moveDistance));
        } else if (distToPlayer < 150) {
            // 距離太近時後退
            this.position = this.position.add(direction.multiply(-moveDistance * 0.5));
        }

        // 邊界限制
        const padding = this.radius;
        this.position.x = Math.max(padding, Math.min(canvasWidth - padding, this.position.x));
        this.position.y = Math.max(padding, Math.min(canvasHeight - padding, this.position.y));

        // 檢查血量階段
        if (this.health <= this.phaseChangeThreshold && this.phase === 1) {
            this.phase = 2;
            this.attackCooldown *= 0.7; // 第二階段攻擊更頻繁
        }

        // 更新攻擊
        this.lastAttackTime += deltaTime;
        
        // 執行攻擊
        if (this.lastAttackTime >= this.attackCooldown) {
            this.performAttack(playerPos);
            this.lastAttackTime = 0;
        }

        // 更新當前攻擊狀態
        for (let i = this.attacks.length - 1; i >= 0; i--) {
            this.attacks[i].update(deltaTime);
            if (this.attacks[i].isExpired()) {
                this.attacks.splice(i, 1);
            }
        }

        return true;
    }

    /**
     * 執行攻擊
     */
    performAttack(playerPos) {
        switch (this.attackPattern) {
            case 'ice_beam':
                this.createIceBeamAttack(playerPos);
                break;
            case 'gravity_pull':
                this.createGravityPullAttack(playerPos);
                break;
        }
    }

    /**
     * 冰凍射線攻擊（前方扇形）
     */
    createIceBeamAttack(playerPos) {
        const direction = playerPos.subtract(this.position).normalize();
        const beamAngle = Math.atan2(direction.y, direction.x);
        
        // 創建多條冰凍射線（扇形）
        const spreadAngle = Math.PI / 3; // 60 度扇形
        const rayCount = 5 + this.phase; // 第二階段更多射線
        
        for (let i = 0; i < rayCount; i++) {
            const angle = beamAngle - spreadAngle / 2 + (spreadAngle / rayCount) * i;
            const rayDir = new Vector2(Math.cos(angle), Math.sin(angle));
            
            this.attacks.push(new IceBeamAttack(
                this.position.x, this.position.y,
                rayDir.x, rayDir.y,
                this.phase
            ));
        }
    }

    /**
     * 重力吸引攻擊
     */
    createGravityPullAttack(playerPos) {
        this.attacks.push(new GravityPullAttack(
            this.position.x, this.position.y,
            playerPos.x, playerPos.y,
            this.phase
        ));
    }

    /**
     * 受到傷害
     */
    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
        return this.health <= 0;
    }

    /**
     * 繪製 Boss
     */
    draw(ctx) {
        ctx.save();

        // 生成動畫
        let scale = 1;
        let alpha = 1;
        if (this.isSpawning) {
            scale = this.spawnAnimationTime;
            alpha = this.spawnAnimationTime;
        }

        // Boss 光暈（非常亮）
        ctx.fillStyle = this.glowColor.replace('0.5', (0.8 * alpha).toString());
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, (this.radius + 15) * scale, 0, Math.PI * 2);
        ctx.fill();

        // Boss 主體（比普通敵人大得多）
        const gradient = ctx.createRadialGradient(
            this.position.x - 5, this.position.y - 5, 0,
            this.position.x, this.position.y, this.radius
        );
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(0.7, this.color.replace('1)', '0.8)'));
        gradient.addColorStop(1, this.color.replace('1)', '0.3)'));

        ctx.globalAlpha = alpha;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius * scale, 0, Math.PI * 2);
        ctx.fill();

        // Boss 邊框
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Boss 名稱和圖標
        if (!this.isSpawning) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(`${this.icon} ${this.name}`, this.position.x, this.position.y - this.radius - 10);

            // 血量條
            const barWidth = this.radius * 2;
            const barHeight = 6;
            const barX = this.position.x - barWidth / 2;
            const barY = this.position.y + this.radius + 5;

            // 背景
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(barX, barY, barWidth, barHeight);

            // 血量
            const healthRatio = this.health / this.maxHealth;
            const healthColor = healthRatio > 0.5 ? 'rgba(0, 255, 0, 0.8)' : 'rgba(255, 165, 0, 0.8)';
            if (healthRatio < 0.25) healthColor = 'rgba(255, 0, 0, 0.8)';
            
            ctx.fillStyle = healthColor;
            ctx.fillRect(barX, barY, barWidth * healthRatio, barHeight);

            // 邊框
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.lineWidth = 1;
            ctx.strokeRect(barX, barY, barWidth, barHeight);
        }

        ctx.restore();
    }
}

// ============================================
// 5.6 Boss 攻擊類
// ============================================

/**
 * 冰凍射線攻擊
 */
class IceBeamAttack {
    constructor(x, y, dirX, dirY, phase = 1) {
        this.position = new Vector2(x, y);
        this.direction = new Vector2(dirX, dirY);
        this.speed = 300;
        this.phase = phase;
        this.lifetime = 2.0; // 射線持續 2 秒
        this.age = 0;
        this.radius = 8;
    }

    update(deltaTime) {
        this.age += deltaTime;
        const moveDistance = this.speed * deltaTime;
        this.position = this.position.add(this.direction.multiply(moveDistance));
    }

    isExpired() {
        return this.age >= this.lifetime;
    }

    draw(ctx) {
        ctx.save();
        
        // 冰凍效果的漸退
        const alpha = (1 - this.age / this.lifetime) * 0.8;
        ctx.globalAlpha = alpha;

        // 冰凍光效
        ctx.fillStyle = 'rgba(0, 200, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius + 5, 0, Math.PI * 2);
        ctx.fill();

        // 冰凍粒子
        ctx.fillStyle = 'rgba(100, 200, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

/**
 * 重力吸引攻擊
 */
class GravityPullAttack {
    constructor(bossX, bossY, playerX, playerY, phase = 1) {
        this.bossPos = new Vector2(bossX, bossY);
        this.targetPos = new Vector2(playerX, playerY);
        this.position = this.targetPos.clone();
        this.phase = phase;
        this.lifetime = 3.0; // 吸引持續 3 秒
        this.age = 0;
        this.radius = 30 + phase * 10;
        this.pullStrength = phase;
    }

    update(deltaTime) {
        this.age += deltaTime;
        // 圓形持續縮小
        this.radius = Math.max(10, 30 + this.phase * 10 - (this.age / this.lifetime) * 40);
    }

    isExpired() {
        return this.age >= this.lifetime;
    }

    draw(ctx) {
        ctx.save();

        const alpha = (1 - this.age / this.lifetime) * 0.7;
        ctx.globalAlpha = alpha;

        // 重力場視覺效果
        const gradient = ctx.createRadialGradient(
            this.bossPos.x, this.bossPos.y, 0,
            this.bossPos.x, this.bossPos.y, this.radius * 2
        );
        gradient.addColorStop(0, 'rgba(150, 0, 200, 0.8)');
        gradient.addColorStop(0.5, 'rgba(150, 0, 200, 0.4)');
        gradient.addColorStop(1, 'rgba(150, 0, 200, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.bossPos.x, this.bossPos.y, this.radius * 2, 0, Math.PI * 2);
        ctx.fill();

        // 中心漩渦
        ctx.strokeStyle = 'rgba(200, 100, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.bossPos.x, this.bossPos.y, this.radius * 0.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }

    /**
     * 獲取吸引力（用於計算玩家被拉動）
     */
    getPullForce() {
        const progress = this.age / this.lifetime;
        return this.pullStrength * (1 - progress * 0.5); // 隨著時間減弱
    }
}

class Game {
    constructor(canvasElement) {
        this.canvas = canvasElement;
        this.ctx = this.canvas.getContext('2d');

        // 設定 Canvas 尺寸
        this.canvas.width = GameConfig.CANVAS_WIDTH;
        this.canvas.height = GameConfig.CANVAS_HEIGHT;

        // 遊戲狀態
        this.isRunning = false;
        this.isPaused = false;
        this.isUpgrading = false; // 升級狀態
        this.gameTime = 0;
        this.killCount = 0;

        // 遊戲物體
        this.player = new Player(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.CANVAS_HEIGHT / 2
        );
        this.enemies = [];
        this.bullets = [];
        this.expGems = []; // 經驗值寶石
        this.bosses = []; // Boss 敵人

        // 敵人計數
        this.totalEnemiesSpawned = 0;

        // Boss 系統
        this.bossSpawnProgress = 0; // 用於追蹤 Boss 生成進度
        this.nextBossKillCount = GameConfig.BOSS_SPAWN_INTERVAL; // 下一個 Boss 出現時的敵人序號

        // 生成計時器
        this.spawnTimer = 0;
        this.lastFrameTime = 0;

        // 虛擬搖桿
        this.joystick = {
            isActive: false,
            position: new Vector2(0, 0),
            inputX: 0,
            inputY: 0,
            maxDistance: 50
        };

        // 升級系統
        this.availableTalents = [];

        // 障礙物系統
        this.obstacles = [];

        // 波次管理和效能優化
        this.waveManager = new WaveManager();
        this.performanceManager = new PerformanceManager();
        this.objectPool = new ObjectPool();

        this.initEventListeners();
    }

    /**
     * 初始化事件監聽
     */
    initEventListeners() {
        // 防止所有觸控行為衝突
        document.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
        document.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        document.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: false });

        // 防止右鍵選單
        document.addEventListener('contextmenu', (e) => e.preventDefault());

        // 防止長按
        document.addEventListener('selectstart', (e) => e.preventDefault());

        // 防止頁面縮放
        document.addEventListener('wheel', (e) => {
            if (e.ctrlKey) e.preventDefault();
        }, { passive: false });

        // 防止雙擊放大
        let lastTouchTime = 0;
        document.addEventListener('touchstart', (e) => {
            const currentTime = new Date().getTime();
            const tapLength = currentTime - lastTouchTime;
            if (tapLength < 300 && tapLength > 0) {
                e.preventDefault();
            }
            lastTouchTime = currentTime;
        }, { passive: false });

        // 重新開始按鈕
        document.getElementById('restartButton').addEventListener('click', () => this.restart());

        // 方向偵測
        this.checkOrientation();
        window.addEventListener('orientationchange', () => this.checkOrientation());
    }

    /**
     * 檢查手機方向
     */
    checkOrientation() {
        const overlay = document.getElementById('orientationOverlay');
        const gameUI = document.querySelector('.game-ui');
        const canvas = document.getElementById('gameCanvas');

        const isPortrait = window.innerHeight > window.innerWidth;

        if (isPortrait) {
            overlay.classList.add('show');
            gameUI.style.display = 'none';
            canvas.style.display = 'none';
            this.isPaused = true;
        } else {
            overlay.classList.remove('show');
            gameUI.style.display = 'flex';
            canvas.style.display = 'block';
            this.isPaused = this.isRunning ? false : true;
        }
    }

    /**
     * 處理觸控開始
     */
    handleTouchStart(e) {
        e.preventDefault();

        for (let touch of e.touches) {
            const joystickContainer = document.getElementById('joystickContainer');
            const rect = joystickContainer.getBoundingClientRect();

            const touchX = touch.clientX - rect.left;
            const touchY = touch.clientY - rect.top;
            const distance = Math.sqrt(touchX * touchX + touchY * touchY);

            // 檢查觸點是否在搖桿範圍內
            if (distance < 70) { // 搖桿容器半徑
                this.joystick.isActive = true;
                this.joystick.position = new Vector2(touchX, touchY);
                this.updateJoystickInput();
            }
        }
    }

    /**
     * 處理觸控移動
     */
    handleTouchMove(e) {
        e.preventDefault();

        if (!this.joystick.isActive) return;

        const joystickContainer = document.getElementById('joystickContainer');
        const rect = joystickContainer.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const touch = e.touches[0];
        const touchX = touch.clientX - rect.left;
        const touchY = touch.clientY - rect.top;

        // 計算相對於中心的偏移
        let offsetX = touchX - centerX;
        let offsetY = touchY - centerY;
        const distance = Math.sqrt(offsetX * offsetX + offsetY * offsetY);

        // 限制在最大距離內
        if (distance > this.joystick.maxDistance) {
            const angle = Math.atan2(offsetY, offsetX);
            offsetX = Math.cos(angle) * this.joystick.maxDistance;
            offsetY = Math.sin(angle) * this.joystick.maxDistance;
        }

        this.joystick.position = new Vector2(centerX + offsetX, centerY + offsetY);
        this.updateJoystickInput();
    }

    /**
     * 處理觸控結束
     */
    handleTouchEnd(e) {
        e.preventDefault();

        // 檢查是否有剩餘觸點
        if (e.touches.length === 0) {
            this.joystick.isActive = false;
            this.joystick.position = new Vector2(0, 0);
            this.joystick.inputX = 0;
            this.joystick.inputY = 0;
            this.player.setInputDirection(0, 0);
        }
    }

    /**
     * 更新搖桿輸入
     */
    updateJoystickInput() {
        const joystickContainer = document.getElementById('joystickContainer');
        const rect = joystickContainer.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const offsetX = this.joystick.position.x - centerX;
        const offsetY = this.joystick.position.y - centerY;

        // 正規化輸入（-1 到 1）
        this.joystick.inputX = offsetX / this.joystick.maxDistance;
        this.joystick.inputY = offsetY / this.joystick.maxDistance;

        // 更新搖桿視覺
        const joystickThumb = document.getElementById('joystickThumb');
        joystickThumb.style.transform = `translate(${-50 + this.joystick.inputX * this.joystick.maxDistance}px, ${-50 + this.joystick.inputY * this.joystick.maxDistance}px)`;

        // 應用到玩家
        this.player.setInputDirection(this.joystick.inputX, this.joystick.inputY);
    }

    /**
     * 生成敵人
     */
    spawnEnemy() {
        // 檢查敵人物件池限制
        if (this.enemies.length >= GameConfig.MAX_ENEMIES_POOL) return;

        // 隨機選擇邊界生成位置
        const side = Math.floor(Math.random() * 4);
        let x, y;

        const padding = 50;

        switch (side) {
            case 0: // 上邊界
                x = Math.random() * GameConfig.CANVAS_WIDTH;
                y = -padding;
                break;
            case 1: // 右邊界
                x = GameConfig.CANVAS_WIDTH + padding;
                y = Math.random() * GameConfig.CANVAS_HEIGHT;
                break;
            case 2: // 下邊界
                x = Math.random() * GameConfig.CANVAS_WIDTH;
                y = GameConfig.CANVAS_HEIGHT + padding;
                break;
            case 3: // 左邊界
                x = -padding;
                y = Math.random() * GameConfig.CANVAS_HEIGHT;
                break;
        }

        // 決定是否生成精英怪
        const isElite = this.waveManager.shouldSpawnElite(this.totalEnemiesSpawned);
        if (isElite) {
            this.waveManager.registerEliteSpawned();
        }

        // 創建敵人
        const enemy = new Enemy(x, y, this.totalEnemiesSpawned, isElite);
        this.enemies.push(enemy);
        this.totalEnemiesSpawned++;

        // 檢查是否應該生成 Boss
        if (this.waveManager.shouldSpawnBoss()) {
            this.waveManager.registerBossSpawned();
            this.spawnBoss(0);
        }

        this.checkBossSpawn();
    }

    /**
     * 檢查是否應該生成 Boss
     */
    checkBossSpawn() {
        // 檢查敵人數量是否達到 Boss 生成條件
        if (this.bosses.length >= GameConfig.MAX_BOSSES) return;

        const bossIndex = Math.floor(this.killCount / GameConfig.BOSS_SPAWN_INTERVAL);
        if (bossIndex > 0 && bossIndex <= BOSSES.length) {
            // 檢查是否已經有該索引的 Boss
            const bossAlreadyExists = this.bosses.some(b => b.level === BOSSES[bossIndex - 1].level);
            if (!bossAlreadyExists) {
                this.spawnBoss(bossIndex - 1);
            }
        }
    }

    /**
     * 生成 Boss
     */
    spawnBoss(bossIndex) {
        if (bossIndex >= BOSSES.length) return;

        const bossConfig = BOSSES[bossIndex];
        const x = GameConfig.CANVAS_WIDTH / 2;
        const y = 100; // 從上方出現

        const boss = new Boss(x, y, bossConfig);
        this.bosses.push(boss);

        // 顯示 Boss 出現提示
        const status = document.getElementById('gameStatus');
        status.textContent = `${bossConfig.icon} ${bossConfig.name} 出現！`;
        status.classList.add('show');
        setTimeout(() => status.classList.remove('show'), 2000);
    }

    /**
     * 初始化障礙物
     */
    initializeObstacles() {
        this.obstacles = [];

        const obstacleCount = GameConfig.OBSTACLES_COUNT_MIN +
                             Math.floor(Math.random() *
                             (GameConfig.OBSTACLES_COUNT_MAX - GameConfig.OBSTACLES_COUNT_MIN + 1));

        const playerSpawnPoint = new Vector2(GameConfig.CANVAS_WIDTH / 2, GameConfig.CANVAS_HEIGHT / 2);
        const safeDistance = GameConfig.OBSTACLE_SPAWN_SAFE_DISTANCE;

        for (let i = 0; i < obstacleCount; i++) {
            let x, y, isValid = false;
            let attempts = 0;

            // 重試最多 50 次找到有效位置
            while (!isValid && attempts < 50) {
                x = Math.random() * (GameConfig.CANVAS_WIDTH - 100) + 50;
                y = Math.random() * (GameConfig.CANVAS_HEIGHT - 100) + 50;

                // 檢查是否在安全距離外
                const dist = Math.sqrt((x - playerSpawnPoint.x) ** 2 + (y - playerSpawnPoint.y) ** 2);
                if (dist > safeDistance) {
                    // 檢查是否與其他障礙物重疊
                    isValid = true;
                    for (let obstacle of this.obstacles) {
                        const obstacleX = obstacle.position.x;
                        const obstacleY = obstacle.position.y;
                        const maxSize = Math.max(obstacle.width, obstacle.height, obstacle.radius * 2);

                        const overlapDist = Math.sqrt((x - obstacleX) ** 2 + (y - obstacleY) ** 2);
                        if (overlapDist < maxSize + 100) {
                            isValid = false;
                            break;
                        }
                    }
                }

                attempts++;
            }

            if (isValid) {
                // 隨機選擇矩形或圓形
                const isCircle = Math.random() < 0.4; // 40% 圓形，60% 矩形

                if (isCircle) {
                    // 生成圓形障礙物
                    const radius = GameConfig.OBSTACLE_MIN_RADIUS +
                                 Math.random() * (GameConfig.OBSTACLE_MAX_RADIUS - GameConfig.OBSTACLE_MIN_RADIUS);
                    this.obstacles.push(new Obstacle(x, y, 0, 0, true, radius));
                } else {
                    // 生成矩形障礙物
                    const width = GameConfig.OBSTACLE_MIN_WIDTH +
                                Math.random() * (GameConfig.OBSTACLE_MAX_WIDTH - GameConfig.OBSTACLE_MIN_WIDTH);
                    const height = GameConfig.OBSTACLE_MIN_HEIGHT +
                                 Math.random() * (GameConfig.OBSTACLE_MAX_HEIGHT - GameConfig.OBSTACLE_MIN_HEIGHT);
                    this.obstacles.push(new Obstacle(x, y, width, height, false));
                }
            }
        }

        console.log(`初始化了 ${this.obstacles.length} 個障礙物`);
    }

    /**
     * 更新所有障礙物
     */
    updateObstacles(deltaTime) {
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            this.obstacles[i].update(deltaTime);
        }
    }

    /**
     * 繪製所有障礙物
     */
    renderObstacles() {
        for (let obstacle of this.obstacles) {
            obstacle.draw(this.ctx);
        }
    }

    /**
     * 發射子彈（自動瞄準最近敵人）
     */
    shootBullet() {
        if (!this.player.canShoot()) return;
        if (this.enemies.length === 0) return;
        
        // 檢查子彈物件池限制
        if (this.bullets.length >= GameConfig.MAX_BULLETS_POOL) return;

        // 找到最近的敵人
        let closestEnemy = null;
        let minDistance = Infinity;

        for (let enemy of this.enemies) {
            const distance = this.player.position.distanceTo(enemy.position);
            if (distance < minDistance) {
                minDistance = distance;
                closestEnemy = enemy;
            }
        }

        if (!closestEnemy) return;

        // 計算射擊方向
        const direction = closestEnemy.position.subtract(this.player.position).normalize();

        // 根據玩家屬性發射子彈
        const bulletCount = this.player.bulletCount || 1;

        if (bulletCount === 1) {
            // 單發射擊
            const damage = this.calculateBulletDamage();
            const bullet = new Bullet(
                this.player.position.x,
                this.player.position.y,
                direction.x,
                direction.y,
                damage
            );
            this.objectPool.registerBullet(bullet);
            this.bullets.push(bullet);
        } else {
            // 多發射擊（扇形散射）
            const spreadAngle = Math.PI / 6; // 30 度
            const angleStep = spreadAngle / (bulletCount - 1);

            for (let i = 0; i < bulletCount; i++) {
                const angle = Math.atan2(direction.y, direction.x);
                const newAngle = angle - spreadAngle / 2 + angleStep * i;
                const newDirX = Math.cos(newAngle);
                const newDirY = Math.sin(newAngle);

                const damage = this.calculateBulletDamage();
                const bullet = new Bullet(
                    this.player.position.x,
                    this.player.position.y,
                    newDirX,
                    newDirY,
                    damage
                );
                this.bullets.push(bullet);
            }
        }

        this.player.shoot();
    }

    /**
     * 計算子彈傷害（考慮暴擊）
     */
    calculateBulletDamage() {
        let damage = this.player.bulletDamage || 1;

        // 暴擊檢測
        if (this.player.critChance && Math.random() < this.player.critChance) {
            damage *= (this.player.critMultiplier || 1);
        }

        return damage;
    }

    /**
     * 更新遊戲邏輯
     */
    update(deltaTime) {
        // 更新效能管理器
        this.performanceManager.updateFPS(deltaTime);
        this.performanceManager.checkAndAdjustQuality(deltaTime);

        // 更新波次管理
        this.waveManager.update(deltaTime);

        // 升級時不更新遊戲邏輯
        if (this.isUpgrading) return;
        
        if (this.isPaused || !this.isRunning) return;

        // 更新遊戲時間
        this.gameTime += deltaTime;

        // 根據難度倍數調整敵人生成速率
        const adjustedSpawnRate = GameConfig.ENEMY_SPAWN_RATE / this.waveManager.difficultyMultiplier;
        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= adjustedSpawnRate) {
            this.spawnEnemy();
            this.spawnTimer = 0;
        }

        // 更新玩家
        this.player.update(deltaTime, GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT);

        // 自動射擊
        this.shootBullet();

        // 更新子彈
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            this.bullets[i].update(deltaTime);

            // 移除超出邊界的子彈
            if (this.bullets[i].isOutOfBounds(GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT)) {
                this.bullets.splice(i, 1);
            }
        }

        // 更新經驗值寶石
        for (let i = this.expGems.length - 1; i >= 0; i--) {
            const isValid = this.expGems[i].update(deltaTime, this.player.position, this.player.expMagnetRange);
            
            if (!isValid) {
                // 玩家吸取經驗值寶石
                this.player.addExp(this.expGems[i].amount);
                this.expGems.splice(i, 1);

                // 檢查升級
                this.checkLevelUp();
            }
        }

        // 生成敵人
        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= GameConfig.ENEMY_SPAWN_RATE) {
            this.spawnEnemy();
            this.spawnTimer = 0;
        }

        // 更新敵人
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const isValid = this.enemies[i].update(deltaTime, this.player.position, GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT);
            
            if (!isValid) {
                this.enemies.splice(i, 1);
            }
        }

        // 更新 Boss
        for (let i = this.bosses.length - 1; i >= 0; i--) {
            this.bosses[i].update(deltaTime, this.player.position, 
                                 GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT);
        }

        // 更新障礙物
        this.updateObstacles(deltaTime);

        // ===== 碰撞檢測區域 =====
        // 玩家與障礙物碰撞
        this.checkPlayerObstacleCollision();

        // 敵人與障礙物碰撞
        this.checkEnemyObstacleCollision();

        // 子彈與障礙物碰撞
        this.checkBulletObstacleCollision();

        // 更新子彈生存時間
        this.objectPool.updateBulletLifetime(this.bullets, deltaTime);

        // 檢查物件池限制
        this.objectPool.enforcePoolLimits(this.enemies, this.bullets);

        // 碰撞檢測：子彈 vs 敵人
        this.checkBulletEnemyCollision();

        // 碰撞檢測：子彈 vs Boss
        this.checkBulletBossCollision();

        // 碰撞檢測：玩家 vs Boss 攻擊
        this.checkPlayerBossAttackCollision();

        // 碰撞檢測：玩家 vs 敵人
        this.checkPlayerEnemyCollision();

        // 檢查遊戲結束
        if (!this.player.isAlive()) {
            this.gameOver();
        }

        // 更新 UI
        this.updateUI();
    }

    /**
     * 檢測子彈和敵人碰撞
     */
    checkBulletEnemyCollision() {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];

            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const enemy = this.enemies[j];
                const distance = bullet.position.distanceTo(enemy.position);

                if (distance < bullet.radius + enemy.radius) {
                    // 碰撞發生
                    this.killCount++;

                    // 掉落經驗值（根據敵人等級）
                    const expDropCount = Math.max(1, Math.floor(this.killCount / 5) + 1);
                    this.spawnExpGems(enemy.position.x, enemy.position.y, expDropCount);

                    // 生命吸取效果
                    if (this.player.lifeSteal) {
                        this.player.heal(1);
                    }

                    this.bullets.splice(i, 1);
                    this.enemies.splice(j, 1);
                    break; // 一個子彈只能擊中一個敵人
                }
            }
        }
    }

    /**
     * 檢測玩家和敵人碰撞
     */
    checkPlayerEnemyCollision() {
        for (let enemy of this.enemies) {
            const distance = this.player.position.distanceTo(enemy.position);

            if (distance < this.player.radius + enemy.radius) {
                // 碰撞發生
                this.player.takeDamage();
                break; // 一幀只受一次傷害
            }
        }
    }

    /**
     * 更新 UI 顯示
     */
    updateUI() {
        // 獲取波次信息
        const waveInfo = this.waveManager.getWaveInfo();
        const perfInfo = this.performanceManager.getPerformanceInfo();
        
        // 更新波次相關 UI
        const timeDisplay = document.getElementById('timeCounter');
        if (timeDisplay) timeDisplay.textContent = waveInfo.time;
        
        const waveDisplay = document.getElementById('waveCounter');
        if (waveDisplay) waveDisplay.textContent = waveInfo.wave;
        
        const diffDisplay = document.getElementById('difficultyCounter');
        if (diffDisplay) diffDisplay.textContent = waveInfo.difficulty;
        
        const fpsDisplay = document.getElementById('fpsCounter');
        if (fpsDisplay) fpsDisplay.textContent = perfInfo.fps;

        // 等級計數器
        document.getElementById('levelCounter').textContent = this.player.level;

        // 經驗值
        const expText = `${this.player.exp}/${this.player.expRequired}`;
        document.getElementById('expCounter').textContent = expText;

        // 敵人數量
        document.getElementById('enemyCount').textContent = this.enemies.length;

        // 擊殺數
        document.getElementById('killCount').textContent = this.killCount;

        // 生命值
        document.getElementById('healthText').textContent = `${this.player.health}/${this.player.maxHealth}`;

        // 隱藏教學提示（開始 5 秒後）
        const tutorialHint = document.getElementById('tutorialHint');
        if (this.gameTime > 5) {
            tutorialHint.classList.add('hidden');
        }
    }

    /**
     * 隨機選擇 3 個不同的天賦
     */
    selectRandomTalents() {
        this.availableTalents = [];
        const shuffled = [...TALENTS].sort(() => Math.random() - 0.5);
        
        for (let i = 0; i < 3 && i < shuffled.length; i++) {
            this.availableTalents.push(shuffled[i]);
        }
        
        return this.availableTalents;
    }

    /**
     * 顯示升級彈窗
     */
    showUpgradeModal() {
        this.isUpgrading = true;
        
        const modal = document.getElementById('upgradeModal');
        const container = document.getElementById('talentsContainer');
        const levelBadge = document.getElementById('levelBadge');
        const progressText = document.getElementById('progressText');
        const progressFill = document.getElementById('progressFill');

        // 更新等級標籤
        levelBadge.textContent = `Lv. ${this.player.level + 1}`;

        // 更新進度條
        const nextLevelExp = this.player.getNextLevelExp();
        const progress = (this.player.exp / nextLevelExp) * 100;
        progressFill.style.width = progress + '%';
        progressText.textContent = `${this.player.exp}/${nextLevelExp}`;

        // 清除舊按鈕
        container.innerHTML = '';

        // 創建天賦按鈕
        this.selectRandomTalents().forEach((talent, index) => {
            const button = document.createElement('button');
            button.className = 'talent-button';
            button.innerHTML = `
                <div class="talent-header">
                    <span class="talent-icon">${talent.icon}</span>
                    <span class="talent-name">${talent.name}</span>
                </div>
                <div class="talent-description">${talent.description}</div>
                <div class="talent-effect">${talent.effect}</div>
            `;

            button.addEventListener('click', () => this.selectTalent(talent));
            container.appendChild(button);
        });

        // 隱藏搖桿和教學提示
        const joystickContainer = document.getElementById('joystickContainer');
        const tutorialHint = document.getElementById('tutorialHint');
        joystickContainer.classList.add('hidden');
        tutorialHint.classList.add('hidden');

        // 顯示彈窗
        modal.classList.add('show');
    }

    /**
     * 隱藏升級彈窗
     */
    hideUpgradeModal() {
        const modal = document.getElementById('upgradeModal');
        modal.classList.remove('show');

        // 顯示搖桿
        const joystickContainer = document.getElementById('joystickContainer');
        joystickContainer.classList.remove('hidden');

        this.isUpgrading = false;
    }

    /**
     * 玩家選擇天賦
     */
    selectTalent(talent) {
        // 應用天賦
        this.player.applyTalent(talent);

        // 隱藏彈窗
        this.hideUpgradeModal();

        // 恢復遊戲
        this.isRunning = true;
    }

    /**
     * ============================================
     * AABB 碰撞偵測函數簇
     * ============================================
     */

    /**
     * 檢查兩個 AABB 邊界是否相交
     */
    isAABBColliding(bounds1, bounds2) {
        return !(bounds1.right < bounds2.left ||
                 bounds1.left > bounds2.right ||
                 bounds1.bottom < bounds2.top ||
                 bounds1.top > bounds2.bottom);
    }

    /**
     * 圓形和矩形 AABB 碰撞檢測
     */
    isCircleRectColliding(circlePos, circleRadius, rectBounds) {
        // 找到圓心到矩形最近的點
        const closestX = Math.max(rectBounds.left, Math.min(circlePos.x, rectBounds.right));
        const closestY = Math.max(rectBounds.top, Math.min(circlePos.y, rectBounds.bottom));

        // 計算距離
        const distX = circlePos.x - closestX;
        const distY = circlePos.y - closestY;
        const distSquared = distX * distX + distY * distY;

        // 比較距離和半徑
        return distSquared < (circleRadius * circleRadius);
    }

    /**
     * 獲取玩家邊界（圓形）
     */
    getPlayerBounds() {
        return {
            left: this.player.position.x - this.player.radius,
            right: this.player.position.x + this.player.radius,
            top: this.player.position.y - this.player.radius,
            bottom: this.player.position.y + this.player.radius,
            centerX: this.player.position.x,
            centerY: this.player.position.y,
            radius: this.player.radius
        };
    }

    /**
     * 玩家與障礙物碰撞 - 推動玩家到最近的邊界
     */
    checkPlayerObstacleCollision() {
        const playerBounds = this.getPlayerBounds();

        for (let obstacle of this.obstacles) {
            const obstacleBounds = obstacle.getBounds();

            let isColliding = false;

            if (obstacle.isCircle) {
                // 圓形障礙物碰撞
                const dist = this.player.position.distanceTo(obstacle.position);
                isColliding = dist < (this.player.radius + obstacle.radius);
            } else {
                // 矩形障礙物碰撞
                isColliding = this.isCircleRectColliding(
                    this.player.position,
                    this.player.radius,
                    obstacleBounds
                );
            }

            if (isColliding) {
                // 計算推動方向和距離
                this.resolvePlayerObstacleCollision(obstacle, obstacleBounds);
            }
        }
    }

    /**
     * 解決玩家與障礙物的碰撞 - 推動玩家到邊界外
     */
    resolvePlayerObstacleCollision(obstacle, obstacleBounds) {
        if (obstacle.isCircle) {
            // 圓形障礙物：沿著與圓心的連線推動
            const direction = this.player.position.subtract(obstacle.position).normalize();
            const minDistance = this.player.radius + obstacle.radius;
            const currentDistance = this.player.position.distanceTo(obstacle.position);

            if (currentDistance < minDistance) {
                const pushDistance = minDistance - currentDistance + 1;
                this.player.position = this.player.position.add(
                    direction.multiply(pushDistance)
                );
            }
        } else {
            // 矩形障礙物：找到最近的邊，沿著該邊推動
            const playerX = this.player.position.x;
            const playerY = this.player.position.y;

            // 計算玩家到矩形各邊的距離
            const distLeft = playerX - obstacleBounds.left;
            const distRight = obstacleBounds.right - playerX;
            const distTop = playerY - obstacleBounds.top;
            const distBottom = obstacleBounds.bottom - playerY;

            // 找到最小距離的邊
            const minDist = Math.min(distLeft, distRight, distTop, distBottom);

            if (minDist === distLeft) {
                // 從左邊推出
                this.player.position.x = obstacleBounds.left - this.player.radius - 1;
            } else if (minDist === distRight) {
                // 從右邊推出
                this.player.position.x = obstacleBounds.right + this.player.radius + 1;
            } else if (minDist === distTop) {
                // 從上邊推出
                this.player.position.y = obstacleBounds.top - this.player.radius - 1;
            } else {
                // 從下邊推出
                this.player.position.y = obstacleBounds.bottom + this.player.radius + 1;
            }
        }

        // 邊界限制
        const padding = this.player.radius;
        this.player.position.x = Math.max(padding, Math.min(GameConfig.CANVAS_WIDTH - padding, this.player.position.x));
        this.player.position.y = Math.max(padding, Math.min(GameConfig.CANVAS_HEIGHT - padding, this.player.position.y));
    }

    /**
     * 敵人與障礙物碰撞
     */
    checkEnemyObstacleCollision() {
        for (let enemy of this.enemies) {
            for (let obstacle of this.obstacles) {
                const obstacleBounds = obstacle.getBounds();

                let isColliding = false;

                if (obstacle.isCircle) {
                    // 圓形障礙物
                    const dist = enemy.position.distanceTo(obstacle.position);
                    isColliding = dist < (enemy.radius + obstacle.radius);
                } else {
                    // 矩形障礙物
                    isColliding = this.isCircleRectColliding(
                        enemy.position,
                        enemy.radius,
                        obstacleBounds
                    );
                }

                if (isColliding) {
                    this.resolveEnemyObstacleCollision(enemy, obstacle, obstacleBounds);
                }
            }
        }
    }

    /**
     * 解決敵人與障礙物的碰撞
     */
    resolveEnemyObstacleCollision(enemy, obstacle, obstacleBounds) {
        if (obstacle.isCircle) {
            // 圓形障礙物：沿著與圓心的連線推動
            const direction = enemy.position.subtract(obstacle.position).normalize();
            const minDistance = enemy.radius + obstacle.radius;
            const currentDistance = enemy.position.distanceTo(obstacle.position);

            if (currentDistance < minDistance) {
                const pushDistance = minDistance - currentDistance + 1;
                enemy.position = enemy.position.add(direction.multiply(pushDistance));
            }
        } else {
            // 矩形障礙物：從最近的邊推出
            const enemyX = enemy.position.x;
            const enemyY = enemy.position.y;

            const distLeft = enemyX - obstacleBounds.left;
            const distRight = obstacleBounds.right - enemyX;
            const distTop = enemyY - obstacleBounds.top;
            const distBottom = obstacleBounds.bottom - enemyY;

            const minDist = Math.min(distLeft, distRight, distTop, distBottom);

            if (minDist === distLeft) {
                enemy.position.x = obstacleBounds.left - enemy.radius - 1;
            } else if (minDist === distRight) {
                enemy.position.x = obstacleBounds.right + enemy.radius + 1;
            } else if (minDist === distTop) {
                enemy.position.y = obstacleBounds.top - enemy.radius - 1;
            } else {
                enemy.position.y = obstacleBounds.bottom + enemy.radius + 1;
            }
        }

        // 邊界限制
        const padding = enemy.radius;
        enemy.position.x = Math.max(padding, Math.min(GameConfig.CANVAS_WIDTH - padding, enemy.position.x));
        enemy.position.y = Math.max(padding, Math.min(GameConfig.CANVAS_HEIGHT - padding, enemy.position.y));
    }

    /**
     * 子彈與障礙物碰撞
     */
    checkBulletObstacleCollision() {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            let bulletHit = false;

            for (let j = this.obstacles.length - 1; j >= 0; j--) {
                const obstacle = this.obstacles[j];
                const obstacleBounds = obstacle.getBounds();

                let isColliding = false;

                if (obstacle.isCircle) {
                    // 圓形障礙物
                    const dist = bullet.position.distanceTo(obstacle.position);
                    isColliding = dist < (bullet.radius + obstacle.radius);
                } else {
                    // 矩形障礙物
                    isColliding = this.isCircleRectColliding(
                        bullet.position,
                        bullet.radius,
                        obstacleBounds
                    );
                }

                if (isColliding) {
                    bulletHit = true;

                    // 破壞障礙物
                    if (obstacle.isDestructible) {
                        const isDead = obstacle.takeDamage(bullet.damage || 1);
                        if (isDead) {
                            // 掉落經驗值
                            for (let k = 0; k < 2; k++) {
                                const angle = (k / 2) * Math.PI * 2;
                                const distance = 30;
                                const gemX = obstacle.position.x + Math.cos(angle) * distance;
                                const gemY = obstacle.position.y + Math.sin(angle) * distance;
                                this.expGems.push(new ExpGem(gemX, gemY, 'rare'));
                            }

                            this.obstacles.splice(j, 1);
                        }
                    }

                    break;
                }
            }

            // 子彈擊中障礙物，移除子彈
            if (bulletHit) {
                this.bullets.splice(i, 1);
            }
        }
    }

    /**
     * 敵人死亡時掉落經驗值
     */
    spawnExpGems(x, y, count) {
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const distance = 30;
            const gemX = x + Math.cos(angle) * distance;
            const gemY = y + Math.sin(angle) * distance;
            this.expGems.push(new ExpGem(gemX, gemY, 1));
        }
    }

    /**
     * 遊戲結束
     */
    gameOver() {
        this.isRunning = false;

        const gameOverScreen = document.getElementById('gameOverScreen');
        gameOverScreen.classList.add('show');

        // 計算最終分數（時間 + 敵人擊殺）
        const finalScore = Math.floor(this.gameTime * 10) + this.killCount * 50;

        document.getElementById('finalTime').textContent = this.gameTime.toFixed(1) + 's';
        document.getElementById('finalKills').textContent = this.killCount;
        document.getElementById('finalLevel').textContent = this.player.level;
        document.getElementById('finalScore').textContent = finalScore;
    }

    /**
     * 重新開始遊戲
     */
    restart() {
        // 重置狀態
        this.gameTime = 0;
        this.killCount = 0;
        this.spawnTimer = 0;
        this.isUpgrading = false;

        // 清空物體
        this.player = new Player(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.CANVAS_HEIGHT / 2
        );
        this.enemies = [];
        this.bullets = [];
        this.expGems = [];
        this.bosses = [];

        // 初始化障礙物
        this.initializeObstacles();

        // 隱藏遊戲結束畫面和升級彈窗
        const gameOverScreen = document.getElementById('gameOverScreen');
        gameOverScreen.classList.remove('show');

        const upgradeModal = document.getElementById('upgradeModal');
        upgradeModal.classList.remove('show');

        // 顯示教學提示
        const tutorialHint = document.getElementById('tutorialHint');
        tutorialHint.classList.remove('hidden');

        // 顯示搖桿
        const joystickContainer = document.getElementById('joystickContainer');
        joystickContainer.classList.remove('hidden');

        // 開始遊戲
        this.isRunning = true;
    }

    /**
     * 繪製遊戲
     */
    render() {
        // 清除 Canvas
        this.ctx.fillStyle = 'rgba(3, 6, 9, 1)';
        this.ctx.fillRect(0, 0, GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT);

        // 繪製背景網格（視覺效果）
        this.drawGrid();

        // 繪製障礙物
        this.renderObstacles();

        // 繪製遊戲物體
        for (let bullet of this.bullets) {
            bullet.draw(this.ctx);
        }

        for (let gem of this.expGems) {
            gem.draw(this.ctx);
        }

        for (let enemy of this.enemies) {
            enemy.draw(this.ctx);
        }

        // 繪製 Boss 攻擊
        for (let boss of this.bosses) {
            for (let attack of boss.attacks) {
                attack.draw(this.ctx);
            }
        }

        // 繪製 Boss
        for (let boss of this.bosses) {
            boss.draw(this.ctx);
        }

        this.player.draw(this.ctx);

        // 繪製玩家統計信息（左下角）
        this.drawDebugInfo();
    }

    /**
     * 繪製背景網格
     */
    drawGrid() {
        const gridSize = 50;
        this.ctx.strokeStyle = 'rgba(0, 255, 65, 0.05)';
        this.ctx.lineWidth = 0.5;

        // 縱線
        for (let x = 0; x <= GameConfig.CANVAS_WIDTH; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, GameConfig.CANVAS_HEIGHT);
            this.ctx.stroke();
        }

        // 橫線
        for (let y = 0; y <= GameConfig.CANVAS_HEIGHT; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(GameConfig.CANVAS_WIDTH, y);
            this.ctx.stroke();
        }
    }

    /**
     * 繪製除錯資訊
     */
    drawDebugInfo() {
        const padding = 15;
        this.ctx.fillStyle = 'rgba(0, 255, 65, 0.6)';
        this.ctx.font = '12px Courier New';
        this.ctx.textAlign = 'left';

        const info = [
            `FPS: ${Math.round(1 / (this.lastFrameTime || 0.016))}`,
            `Bullets: ${this.bullets.length}`,
            `Player Vel: ${this.player.velocity.magnitude().toFixed(0)} px/s`
        ];

        info.forEach((text, index) => {
            this.ctx.fillText(text, padding, GameConfig.CANVAS_HEIGHT - padding - (info.length - 1 - index) * 15);
        });
    }

    /**
     * 主遊戲迴圈
     */
    gameLoop = (currentTime) => {
        // 計算時間差（秒）
        if (this.lastFrameTime === 0) {
            this.lastFrameTime = 0.016; // 初始值 60 FPS
        } else {
            this.lastFrameTime = (currentTime - (this.lastFrameTimeStamp || currentTime)) / 1000;
            this.lastFrameTimeStamp = currentTime;
        }

        // 限制時間差（防止卡頓時跳幀過大）
        const deltaTime = Math.min(this.lastFrameTime, 0.05);

        // 更新和渲染
        this.update(deltaTime);
        this.render();

        // 繼續迴圈
        requestAnimationFrame(this.gameLoop);
    }

    /**
     * 啟動遊戲
     */
    start() {
        this.isRunning = true;
        this.lastFrameTime = 0;
        this.lastFrameTimeStamp = 0;
        requestAnimationFrame(this.gameLoop);
    }
}

// ============================================
// 7. 遊戲初始化
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const game = new Game(canvas);

    // 啟動遊戲
    game.start();

    // 暴露到全域（方便除錯）
    window.game = game;
});
