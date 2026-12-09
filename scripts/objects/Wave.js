let Wave = {
    enemies: [],
    groupMove: 0,
    moveX: 0,
    moveY: 0,
    round: 1,
    moveCount: 0,
    diveIdx: 0,
    formation: false,
    diveTimer: 0,
    entranceTimer: 0,
    roundOver: false,
    leftEdge: 150,
    rightEdge: 420,
    challengeKills: 0,
    captive: null,      // the player's ship after a tractor-beam capture
    rescueShip: null,   // a freed ship flying down to join the player
    
    
    getWave: function getWave(){
        this.roundOver = true;
        this.formation = false;
        this.diveTimer = 1500;
        this.entranceTimer = -100;
        this.leftEdge = 150;
        this.rightEdge = 420;
        this.challengeKills = 0;
        this.captive = null;
        this.enemies = []
        if(this.round % 3 != 0){
            // Same slot order as always (moveSlot and bee pairing depend on it):
            // 0-19 bees, 20-35 butterflies, 36-39 bosses
            for(let i=0;i<20;i++){
                const newBee = Object.assign({}, Bee);
                newBee.returnY = i < 10 ? 165 : 135;
                newBee.returnX = ((i%10)*30) + 150;
                this.enemies.push(newBee);
            }
            for(let i=0;i<16;i++){
                const newButterfly = Object.assign({}, Butterfly);
                newButterfly.returnY = i < 8 ? 105 : 80;
                newButterfly.returnX = ((i%8)*30) + 180;
                this.enemies.push(newButterfly);
            }
            for(let i=0;i<4;i++){
                const newBoss = Object.assign({}, Boss);
                newBoss.returnX = (i*30) + 240;
                newBoss.returnY = 50;
                this.enemies.push(newBoss);
            }
            this.assignEntrances();
        }
        else{
            //Challenging Stage
            for(let i=0;i<8;i++){
                const newBee = Object.assign({}, Bee);
                newBee.returnY = -50;
                newBee.returnX = -50;
                if(i < 4){
                    let path = newBee.ChallengePathTopLeft();
                    newBee.flightPath = path;
                    newBee.x = path[0].x;
                    newBee.y = path[0].y - 25;
                }
                else{
                    let path = newBee.ChallengePathTopRight();
                    newBee.flightPath = path;
                    newBee.x = path[0].x;
                    newBee.y = path[0].y - 25;
                }
                newBee.entranceTime = (i % 4) * 6 + 50;
                newBee.flightIdx = 0;
                this.enemies.push(newBee);
            }
            for(let i=0;i<8;i++){
                let newEnemy = null;
                if(i % 2 == 0){
                    newEnemy = Object.assign({}, Bee);
                }
                else{
                    newEnemy = Object.assign({}, Boss);
                }
                newEnemy.returnY = -50;
                newEnemy.returnX = -50;
                let path = newEnemy.ChallengePathLeftLoop();
                newEnemy.flightPath = path;
                newEnemy.x = path[0].x - 50;
                newEnemy.y = path[0].y - 50;
                newEnemy.entranceTime = i * 6 + 400;
                newEnemy.flightIdx = 0;
                this.enemies.push(newEnemy);

            }
            for(let i=0;i<8;i++){
                let newEnemy = Object.assign({}, Bee);
                newEnemy.returnY = -50;
                newEnemy.returnX = -50;
                let path = newEnemy.ChallengePathRightLoop();
                newEnemy.flightPath = path;
                newEnemy.x = path[0].x + 50;
                newEnemy.y = path[0].y + 50;
                newEnemy.entranceTime = i * 6 + 750;
                newEnemy.flightIdx = 0;
                this.enemies.push(newEnemy);

            }
            for(let i=0;i<16;i++){
                let newEnemy = null;
                let path = null;
                let eRand = Math.floor(Math.random() * 3) + 1;
                let pRand = Math.floor(Math.random() * 4) + 1;
                switch(eRand){
                    case 1: newEnemy = Object.assign({}, Bee);
                    break;
                    case 2: newEnemy = Object.assign({}, Butterfly);
                    break;
                    case 3: newEnemy = Object.assign({}, Boss);
                    break;
                    default: newEnemy = Object.assign({}, Bee);
                }
                switch(pRand){
                    case 1: 
                    path = newEnemy.ChallengePathLeftLoop();
                    newEnemy.flightPath = path;
                    newEnemy.x = path[0].x - 50;
                    newEnemy.y = path[0].y - 50;
                    break;
                    case 2: 
                    path = newEnemy.ChallengePathRightLoop();
                    newEnemy.flightPath = path;
                    newEnemy.x = path[0].x + 50;
                    newEnemy.y = path[0].y + 50;
                    break;
                    case 3: 
                    path = newEnemy.ChallengePathTopLeft();
                    newEnemy.flightPath = path;
                    newEnemy.x = path[0].x;
                    newEnemy.y = path[0].y - 50;
                    break;
                    case 4: 
                    path = newEnemy.ChallengePathTopRight();
                    newEnemy.flightPath = path;
                    newEnemy.x = path[0].x;
                    newEnemy.y = path[0].y - 50;
                    break;
                    default: 
                    path = newEnemy.ChallengePathLeftLoop();
                    newEnemy.flightPath = path;
                    newEnemy.x = path[0].x - 50;
                    newEnemy.y = path[0].y - 50;
                } 
                newEnemy.returnY = -50;
                newEnemy.returnX = -50;
                newEnemy.entranceTime = i * 6 + 1200;
                newEnemy.flightIdx = 0;
                this.enemies.push(newEnemy);
            }
        }

    },

    // ------------------------------------------------------------------
    // Entrances: enemies fly in as five groups of eight, each group in a
    // "train" following the same curve before peeling off to its own slot.
    // Every round picks new curves, sides, and whether a group comes in
    // as one train or as two mirrored trains.
    // ------------------------------------------------------------------
    entranceGroups: [
        [22, 23, 24, 25, 3, 4, 5, 6],       // center butterflies + center bees
        [36, 37, 38, 39, 30, 31, 32, 33],   // bosses + butterflies
        [20, 21, 26, 27, 28, 29, 34, 35],   // outer butterflies
        [0, 1, 2, 7, 8, 9, 10, 19],         // outer bees
        [11, 12, 13, 14, 15, 16, 17, 18],   // back row bees
    ],

    entrancePatterns: ['topLoop', 'bottomLoop', 'sideSweep', 'straight', 'diagonal'],

    assignEntrances: function assignEntrances(){
        let lastPattern = null;
        this.entranceGroups.forEach((group, g) => {
            let choices = this.entrancePatterns.filter(p => p !== lastPattern);
            let pattern = choices[Math.floor(Math.random() * choices.length)];
            lastPattern = pattern;
            let split = Math.random() < 0.5;   // two mirrored trains vs one
            let mirror = Math.random() < 0.5;  // which side a single train uses
            let start = 30 + g * 150;
            group.forEach((idx, k) => {
                let e = this.enemies[idx];
                let side = split ? (k % 2 === 1) : mirror;
                let place = split ? Math.floor(k / 2) : k;
                e.flightPath = this.buildEntrancePath(pattern, side, {x: e.returnX, y: e.returnY});
                e.flightIdx = 0;
                e.x = e.flightPath[0].x;
                e.y = e.flightPath[0].y;
                e.entranceTime = start + place * 7;
            });
        });
    },

    // Waypoints are drawn for the left side of the screen; mirror flips them.
    buildEntrancePath: function buildEntrancePath(pattern, mirror, slot){
        let pts;
        switch(pattern){
            case 'topLoop':      // drop in from the top, loop-the-loop, rise to the slot
                pts = [{x: 255, y: -40}, {x: 245, y: 40}, {x: 220, y: 140}, {x: 190, y: 220}]
                    .concat(this.arcPoints(235, 290, 50, Math.PI, -2 * Math.PI));
                break;
            case 'bottomLoop':   // sweep up from the lower corner and loop near the middle
                pts = [{x: -40, y: 500}, {x: 40, y: 465}, {x: 130, y: 410}]
                    .concat(this.arcPoints(200, 290, 60, Math.PI / 2, -2 * Math.PI));
                break;
            case 'sideSweep':    // wide arc across the screen, hooking back up
                pts = [{x: -40, y: 70}, {x: 90, y: 110}, {x: 240, y: 210}, {x: 380, y: 310},
                       {x: 470, y: 300}, {x: 495, y: 230}, {x: 440, y: 175}];
                break;
            case 'diagonal':     // dive from the top corner toward the far side, then curl back
                pts = [{x: -40, y: -40}, {x: 120, y: 110}, {x: 270, y: 235}]
                    .concat(this.arcPoints(415, 320, 60, Math.PI, 0))
                    .concat([{x: 465, y: 230}]);
                break;
            default:             // 'straight': fly in level, then curve up to the slot
                pts = [{x: -40, y: 330}, {x: 150, y: 330}, {x: 330, y: 330}, {x: 440, y: 305},
                       {x: 480, y: 245}, {x: 430, y: 190}];
        }
        if(mirror){
            pts = pts.map(p => ({x: 575 - p.x, y: p.y}));
        }
        pts.push({x: slot.x, y: slot.y});
        return this.resamplePath(this.catmullRom(pts), 5);
    },

    // Points around a circle, from angle `from` to `to` (decreasing angle = clockwise on screen)
    arcPoints: function arcPoints(cx, cy, r, from, to){
        let steps = Math.ceil(Math.abs(to - from) / (Math.PI / 6));
        let pts = [];
        for(let s = 0; s <= steps; s++){
            let a = from + (to - from) * s / steps;
            pts.push({x: cx + r * Math.cos(a), y: cy + r * Math.sin(a)});
        }
        return pts;
    },

    // Smooth curve passing through every waypoint
    catmullRom: function catmullRom(pts){
        let out = [];
        for(let i = 0; i < pts.length - 1; i++){
            let p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || pts[i + 1];
            for(let s = 0; s < 12; s++){
                let t = s / 12, t2 = t * t, t3 = t2 * t;
                out.push({
                    x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
                    y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
                });
            }
        }
        out.push(pts[pts.length - 1]);
        return out;
    },

    // Re-space points evenly so enemies fly at a constant speed (one point per frame)
    resamplePath: function resamplePath(pts, step){
        let out = [{x: pts[0].x, y: pts[0].y}];
        let carry = 0;
        for(let i = 1; i < pts.length; i++){
            let ax = pts[i - 1].x, ay = pts[i - 1].y;
            let dx = pts[i].x - ax, dy = pts[i].y - ay;
            let len = Math.hypot(dx, dy);
            let d = step - carry;
            while(d <= len){
                out.push({x: ax + dx * d / len, y: ay + dy * d / len});
                d += step;
            }
            carry = len - (d - step);
        }
        out.push(pts[pts.length - 1]);
        return out;
    },

    init: function init(){
        this.round = 1;
        this.enemies = [];
        this.groupMove =  .5;
        this.moveY = -.025;
        this.moveX = -.025;
        this.moveCount = 0,
        this.diveIdx = 0,
        this.formation = false,
        this.diveTimer = 1500,
        this.entranceTimer = 0,
        this.captive = null;
        this.rescueShip = null;
        this.getWave();
    },

    update: function update(elapsedTime){
        this.updateRescue(Math.min(elapsedTime, 50) / 1000);
        if(this.isWaveOver()){
            this.round += 1;
            this.getWave();

        }
        else if(!this.roundOver){
            // Clamp the timestep so a hitch (tab switch, etc.) doesn't teleport divers
            let dt = Math.min(elapsedTime, 50) / 1000;
            if(this.formation){
                this.diveTimer -= elapsedTime;
                if(this.diveTimer <= 0){
                    this.launchAttack();
                    this.diveTimer = this.nextDiveDelay();
                }
                if(this.moveCount >= 100){
                    this.moveCount = 0;
                    this.moveY *= -1;
                    this.moveX *= -1;
                }

                if(this.leftEdge  <= 0 || this.rightEdge >= 575){
                    this.groupMove *= -1;

                }
                this.leftEdge += this.groupMove;
                this.rightEdge += this.groupMove;
            }
            this.entranceTimer++;
            this.moveCount++;

            let allInFormation = true;
            for(let i=0; i< this.enemies.length;i++){
                let enemy = this.enemies[i];
                if(!enemy.inFormation && !this.formation ){
                    allInFormation = false;
                    if(this.entranceTimer >= enemy.entranceTime){
                        let prevX = enemy.x;
                        let prevY = enemy.y;
                        enemy.x = enemy.flightPath[enemy.flightIdx].x;
                        enemy.y = enemy.flightPath[enemy.flightIdx].y;
                        if(Math.abs(enemy.x - prevX) + Math.abs(enemy.y - prevY) > 0.01){
                            enemy.rotation = Math.atan2(enemy.y - prevY, enemy.x - prevX) - Math.PI / 2;
                        }
                        enemy.flightIdx++;
                        if(enemy.flightIdx === 75 && this.round > 1 && this.round % 3 != 0 && enemy.isAlive){
                            enemy.shoot();
                        }
                        if(enemy.flightIdx === enemy.flightPath.length){
                            enemy.flightIdx = 0;
                            enemy.inFormation = true;
                            enemy.rotation = 0;
                        }
                     }
                }
                else if(this.formation){
                    this.moveSlot(enemy, i);
                    if(!enemy.isAlive || enemy.attachedTo || enemy.rising){
                        continue; // dead (leave the explosion in place) or a captive handled by updateCaptive
                    }
                    if(enemy.inFormation){
                        enemy.x = enemy.returnX;
                        enemy.y = enemy.returnY;
                    }
                    else if(enemy.diveState){
                        this.updateDiver(enemy, dt);
                    }
                }
            }
            this.updateCaptive(dt); // after the bosses move, so a captured ship stays glued on top

            if(allInFormation){
                if(this.round % 3 != 0 ){
                    if(!this.formation){
                        this.diveTimer = 1500;
                    }
                    this.formation = true;
                }
                else{
                    for(let i =0; i < this.enemies.length; i++){
                        if(!this.enemies[i].isAlive){
                            this.challengeKills++;
                        }
                        else{
                            this.enemies[i].isAlive = false;
                        }
                    }
                    Player.score += (Math.floor(this.challengeKills/5) * 1000)
                    this.roundOver = true;
                }
            }
        }

    },

    // ------------------------------------------------------------------
    // Formation movement: the whole block slides side to side and
    // "breathes" (rows/columns spread apart and pull back together).
    // Each enemy's slot (returnX/returnY) always moves, even while it is
    // diving, so a returning enemy flies back to where its slot is *now*.
    // ------------------------------------------------------------------
    moveSlot: function moveSlot(enemy, i){
        enemy.returnX += this.groupMove;
        if(i < 20){
            enemy.returnY -= (i < 10) ? 2 * this.moveY : this.moveY;
        }
        else{
            let rows = 1 + (i > 27 ? 1 : 0) + (i > 35 ? 1 : 0);
            enemy.returnY += rows * this.moveY;
        }
        if(i < 5 || (i > 9 && i < 15) || (i > 19 && i <24) || (i > 27 && i < 32) || (i > 35 && i < 38) ){
            enemy.returnX += this.moveX;
        }
        else{
            enemy.returnX -= this.moveX;
        }
    },

    // ------------------------------------------------------------------
    // Attack scheduling
    // ------------------------------------------------------------------
    nextDiveDelay: function nextDiveDelay(){
        let base = Math.max(500, 1900 - this.round * 120);
        if(this.countAlive() <= 6){
            base *= 0.5; // stragglers get aggressive
        }
        return base * (0.6 + Math.random() * 0.8);
    },

    countAlive: function countAlive(){
        let n = 0;
        for(let i = 0; i < this.enemies.length; i++){
            if(this.enemies[i].isAlive) n++;
        }
        return n;
    },

    launchAttack: function launchAttack(){
        let alive = this.countAlive();
        let active = 0;
        let ready = [];
        for(let i = 0; i < this.enemies.length; i++){
            let e = this.enemies[i];
            if(!e.isAlive) continue;
            if(e.attachedTo || e.rising) continue;
            if(e.inFormation) ready.push(i);
            else active++;
        }
        let maxDivers = alive <= 6 ? alive : Math.min(2 + Math.floor(this.round / 2), 6);
        if(ready.length === 0 || active >= maxDivers){
            return;
        }

        let bosses = ready.filter(i => this.enemies[i].type === 'boss');
        let bees = ready.filter(i => this.enemies[i].type === 'bee');
        let roll = Math.random();

        if(bosses.length > 0 && roll < 0.25){
            // Boss attack, taking up to two butterflies from below as escorts
            let boss = this.enemies[bosses[Math.floor(Math.random() * bosses.length)]];
            if(this.canUseBeam() && Math.random() < 0.45){
                this.startBeamDive(boss);
                playSound('enemyDive');
                return;
            }
            this.startDive(boss);
            let escorts = ready
                .map(i => this.enemies[i])
                .filter(e => e.type === 'butterfly' && Math.abs(e.returnX - boss.returnX) < 50)
                .sort((a, b) => Math.abs(a.returnX - boss.returnX) - Math.abs(b.returnX - boss.returnX))
                .slice(0, 2);
            escorts.forEach((e, k) => this.startEscort(e, boss, k === 0 ? -1 : 1));
        }
        else if(bees.length > 0 && roll < 0.6){
            // Bees often peel off in pairs from the same row
            let idx = bees[Math.floor(Math.random() * bees.length)];
            let bee = this.enemies[idx];
            this.startDive(bee);
            if(active + 1 < maxDivers && Math.random() < 0.5){
                let rowStart = Math.floor(idx / 10) * 10; // bee rows are 10 wide
                let buddyIdx = (idx + 1 < rowStart + 10) ? idx + 1 : idx - 1;
                let buddy = this.enemies[buddyIdx];
                if(buddy && buddy.isAlive && buddy.inFormation && buddy.type === 'bee'){
                    this.startDive(buddy, bee.turnDir);
                    buddy.diveDelay = 0.18; // follow just behind the leader
                }
            }
        }
        else{
            let pick = this.enemies[ready[Math.floor(Math.random() * ready.length)]];
            this.startDive(pick);
        }
        playSound('enemyDive');
    },

    // ------------------------------------------------------------------
    // Dive behavior. Each diver has a heading (angle, radians; PI/2 is
    // straight down) and steers instead of following a fixed path:
    //   peel   - pop up and half-loop outward out of the formation
    //   attack - swoop down, homing on the player's *current* position
    //            with a limited turn rate, then commit and fly past
    //   loopUp - (butterflies) U-turn near the bottom and climb back
    //   exit   - left the screen; wraps to the top
    //   return - fly back to the (moving) formation slot
    //   escort - (butterflies) fly in formation beside a diving boss
    // ------------------------------------------------------------------
    diveStats: {
        bee:       { speed: 235, turnRate: 2.6, weave: 0.75, weaveFreq: 6, shots: 1 },
        butterfly: { speed: 215, turnRate: 2.0, weave: 0.3,  weaveFreq: 3, shots: 2 },
        boss:      { speed: 180, turnRate: 1.6, weave: 0.15, weaveFreq: 2, shots: 2 },
        captive:   { speed: 240, turnRate: 2.4, weave: 0.3,  weaveFreq: 4, shots: 2 },
    },

    startDive: function startDive(e, turnDir){
        let stats = this.diveStats[e.type];
        let speedScale = 1 + Math.min(this.round - 1, 10) * 0.05;
        let center = (this.leftEdge + this.rightEdge) / 2;
        e.inFormation = false;
        e.isDiving = true;
        e.diveState = 'peel';
        e.diveDelay = 0;
        e.leader = null;
        e.angle = -Math.PI / 2; // start heading up
        // loop outward: right half turns clockwise, left half counter-clockwise
        e.turnDir = turnDir || (e.returnX + e.width / 2 >= center ? 1 : -1);
        e.turned = 0;
        e.diveTime = Math.random() * 10; // desync the weave between divers
        e.diveSpeed = stats.speed * speedScale;
        e.turnRate = stats.turnRate;
        e.weave = stats.weave;
        e.weaveFreq = stats.weaveFreq;
        e.aimOffset = (Math.random() - 0.5) * 120;
        e.commitY = Player.y - (110 + Math.random() * 90);
        e.shotsLeft = stats.shots + (this.round > 4 && Math.random() < 0.5 ? 1 : 0);
        e.shotTimer = 0.15 + Math.random() * 0.4;
        e.loopBack = e.type === 'butterfly' && Math.random() < 0.6;
        e.uTurnY = 300 + Math.random() * 100;
        e.beamDive = false;
        e.capturing = false;
    },

    startEscort: function startEscort(e, leader, side){
        this.startDive(e, leader.turnDir);
        e.diveState = 'escort';
        e.leader = leader;
        e.escortSide = side;
        e.loopBack = false;
    },

    updateDiver: function updateDiver(e, dt){
        if(e.diveDelay > 0){
            e.diveDelay -= dt;
            e.x = e.returnX;
            e.y = e.returnY;
            return;
        }
        e.diveTime += dt;
        let speed = e.diveSpeed;
        let cx = e.x + e.width / 2;
        let cy = e.y + e.height / 2;

        switch(e.diveState){
            case 'peel': {
                let step = Math.PI * 1.5 * dt;
                e.angle += e.turnDir * step;
                e.turned += step;
                speed *= 0.7;
                if(e.turned >= Math.PI){
                    e.angle = this.normalizeAngle(e.angle);
                    e.diveState = e.beamDive ? 'beamDive' : 'attack';
                }
                break;
            }
            case 'attack': {
                let desired = e.angle;
                if(cy < e.commitY){
                    let tx = Player.x + Player.width / 2 + e.aimOffset;
                    let ty = Player.y + 100;
                    desired = Math.atan2(ty - cy, tx - cx);
                }
                desired += e.weave * Math.sin(e.diveTime * e.weaveFreq);
                desired = Math.max(0.3, Math.min(Math.PI - 0.3, desired));
                e.angle = this.turnToward(e.angle, desired, e.turnRate * dt);
                this.tryShoot(e, dt);
                if(e.loopBack && cy > e.uTurnY){
                    e.diveState = 'loopUp';
                    e.turnDir = cx < 300 ? -1 : 1; // turn toward the middle of the screen
                    e.turned = 0;
                }
                break;
            }
            case 'loopUp': {
                let step = Math.PI * 1.3 * dt;
                e.angle += e.turnDir * step;
                e.turned += step;
                if(e.turned >= Math.PI){
                    e.diveState = 'return';
                }
                break;
            }
            case 'escort': {
                let L = e.leader;
                if(!L.isAlive){
                    // Leader shot down: carry on attacking alone
                    e.diveState = L.diveState === 'peel' ? 'peel' : 'attack';
                    e.turned = L.turned;
                    e.leader = null;
                    break;
                }
                if(L.diveState === 'return' || L.inFormation){
                    e.diveState = 'return';
                    e.leader = null;
                    if(e.y > 400){ // boss wrapped to the top; follow it around
                        e.x = e.returnX;
                        e.y = -40;
                        e.angle = Math.PI / 2;
                    }
                    break;
                }
                // Hold a spot behind and beside the boss, relative to its heading
                let fx = Math.cos(L.angle), fy = Math.sin(L.angle);
                let tx = L.x - fx * 22 - fy * 28 * e.escortSide;
                let ty = L.y - fy * 22 + fx * 28 * e.escortSide;
                let k = Math.min(1, 8 * dt);
                e.x += (tx - e.x) * k;
                e.y += (ty - e.y) * k;
                e.angle = L.angle;
                e.rotation = e.angle - Math.PI / 2;
                if(L.diveState === 'attack'){
                    this.tryShoot(e, dt);
                }
                return;
            }
            case 'return': {
                if(this.seek(e, e.returnX, e.returnY, speed * 0.9, dt)){
                    e.inFormation = true;
                    e.isDiving = false;
                    e.diveState = null;
                    e.rotation = 0;
                }
                return;
            }
            case 'beamDive': {
                if(this.seek(e, e.beamX, e.beamY, speed, dt)){
                    e.diveState = 'beam';
                    e.beamTime = 0;
                    e.beamProgress = 0;
                }
                return;
            }
            case 'beam': {
                e.angle = this.turnToward(e.angle, Math.PI / 2, 6 * dt);
                e.rotation = e.angle - Math.PI / 2;
                if(e.capturing){
                    e.beamProgress = 1; // hold the beam while the ship is pulled up
                    return;
                }
                e.beamTime += dt;
                if(e.beamTime < 0.7){
                    e.beamProgress = e.beamTime / 0.7;
                }
                else if(e.beamTime < 3.4){
                    e.beamProgress = 1;
                    let beamCenter = e.x + e.width / 2;
                    let playerCenter = Player.x + Player.width / 2;
                    if(this.canUseBeam() && Player.isAlive && Math.abs(playerCenter - beamCenter) < 38){
                        this.startCapture(e);
                    }
                }
                else if(e.beamTime < 3.9){
                    e.beamProgress = 1 - (e.beamTime - 3.4) / 0.5;
                }
                else{
                    // Missed: drop straight down off the screen and come back around
                    e.beamProgress = 0;
                    e.beamDive = false;
                    e.diveState = 'attack';
                    e.angle = Math.PI / 2;
                    e.commitY = -1000;
                    e.weave = 0;
                }
                return;
            }
        }

        e.x += Math.cos(e.angle) * speed * dt;
        e.y += Math.sin(e.angle) * speed * dt;
        e.rotation = e.angle - Math.PI / 2;

        // Flew off the bottom or sides: reappear above the screen and head home
        if(e.y > 620 || e.x < -60 || e.x > 640){
            e.x = e.returnX;
            e.y = -40;
            e.angle = Math.PI / 2;
            e.diveState = 'return';
        }
    },

    // Move toward a point, steering while far away and sliding straight in
    // when close. Returns true on arrival.
    seek: function seek(e, tx, ty, speed, dt){
        let dx = tx - e.x;
        let dy = ty - e.y;
        let dist = Math.hypot(dx, dy);
        if(dist < 60){
            let step = Math.min(speed * 0.8 * dt, dist);
            if(dist > 0){
                e.x += dx / dist * step;
                e.y += dy / dist * step;
            }
            e.angle = this.turnToward(e.angle, Math.PI / 2, 8 * dt);
            e.rotation = e.angle - Math.PI / 2;
            if(dist - step < 1){
                e.x = tx;
                e.y = ty;
                return true;
            }
            return false;
        }
        e.angle = this.turnToward(e.angle, Math.atan2(dy, dx), 5 * dt);
        e.x += Math.cos(e.angle) * speed * dt;
        e.y += Math.sin(e.angle) * speed * dt;
        e.rotation = e.angle - Math.PI / 2;
        return false;
    },

    // ------------------------------------------------------------------
    // Tractor beam. A boss flies down, hovers, and shines a beam to the
    // bottom of the screen. If the player is under it, their ship is
    // pulled up and rides on top of the boss (the player loses a life).
    //  - Shoot that boss while it is diving: the ship is freed and docks
    //    beside yours, giving you a dual fighter.
    //  - Shoot the boss while it sits in formation: the captured ship
    //    turns hostile and attacks you like any other enemy.
    //  - Shoot the captured ship itself: it's destroyed.
    // ------------------------------------------------------------------
    canUseBeam: function canUseBeam(){
        return !Player.dual && !Player.beingCaptured && !this.captive && !this.rescueShip;
    },

    startBeamDive: function startBeamDive(boss){
        this.startDive(boss);
        boss.beamDive = true;
        boss.shotsLeft = 0;
        let x = Player.x + Player.width / 2 - boss.width / 2 + (Math.random() - 0.5) * 80;
        boss.beamX = Math.max(40, Math.min(535, x));
        boss.beamY = 290;
    },

    startCapture: function startCapture(boss){
        let c = {
            type: 'captive',
            x: Player.x,
            y: Player.y,
            width: 25,
            height: 25,
            isAlive: true,
            isDiving: false,
            inFormation: true,
            rotation: 0,
            rising: true,
            captor: boss,
            attachedTo: null,
            hostile: false,
            returnX: boss.returnX,
            returnY: boss.returnY - 26,
            shoot: function shoot(){
                fireEnemyBullet(this.x + 8, this.y + 10);
            },
        };
        this.enemies.push(c);
        this.captive = c;
        boss.capturing = true;
        Player.beingCaptured = true;
    },

    // Player's ship is gone for good: costs a life, like being shot
    loseCapturedShip: function loseCapturedShip(){
        Player.beingCaptured = false;
        Player.capturedLoss = true;
        Player.lives -= 1;
        Player.isAlive = false;
        Player.x = 300;
        enemyBullets = [];
    },

    // Undo a capture that never finished (boss shot mid-pull): the player keeps their ship
    cancelCapture: function cancelCapture(){
        let idx = this.enemies.indexOf(this.captive);
        if(idx >= 0) this.enemies.splice(idx, 1);
        if(this.captive.captor) this.captive.captor.capturing = false;
        this.captive = null;
        Player.beingCaptured = false;
    },

    updateCaptive: function updateCaptive(dt){
        let c = this.captive;
        if(!c) return;

        if(!c.isAlive){
            // The captured ship itself was shot down
            if(c.captor) c.captor.capturing = false;
            this.captive = null;
            if(Player.beingCaptured) this.loseCapturedShip();
            return;
        }

        if(c.rising){
            let boss = c.captor;
            if(!boss.isAlive){
                this.cancelCapture();
                return;
            }
            // Spin up the beam to a spot just above the boss
            let tx = boss.x, ty = boss.y - 26;
            let dx = tx - c.x, dy = ty - c.y;
            let dist = Math.hypot(dx, dy);
            let step = 110 * dt;
            c.rotation += 10 * dt;
            if(dist <= step){
                c.rising = false;
                c.attachedTo = boss;
                c.rotation = 0;
                boss.capturing = false;
                boss.beamDive = false;
                boss.diveState = 'return';
            }
            else{
                c.x += dx / dist * step;
                c.y += dy / dist * step;
            }
            return;
        }

        if(c.attachedTo){
            let boss = c.attachedTo;
            if(!boss.isAlive){
                if(Player.beingCaptured){
                    this.cancelCapture();
                }
                else if(boss.isDiving && Player.isAlive){
                    // Rescued! The freed ship flies down to join the player
                    this.enemies.splice(this.enemies.indexOf(c), 1);
                    this.captive = null;
                    this.rescueShip = {x: c.x, y: c.y, rotation: Math.PI + c.rotation, timer: 0};
                }
                else{
                    // Boss died in formation: the ship turns on the player
                    c.attachedTo = null;
                    c.captor = null;
                    c.hostile = true;
                    c.returnX = boss.returnX;
                    c.returnY = boss.returnY - 26;
                    if(!boss.inFormation){
                        this.startDive(c);
                        c.diveState = 'return';
                        c.angle = boss.angle || Math.PI / 2;
                    }
                }
                return;
            }
            // Ride along on top of the boss
            if(boss.inFormation || boss.angle === undefined){
                c.x = boss.x;
                c.y = boss.y - 26;
                c.rotation = 0;
            }
            else{
                c.x = boss.x - Math.cos(boss.angle) * 26;
                c.y = boss.y - Math.sin(boss.angle) * 26;
                c.rotation = boss.rotation;
            }
            if(Player.beingCaptured && boss.inFormation){
                this.loseCapturedShip();
            }
        }
    },

    updateRescue: function updateRescue(dt){
        let r = this.rescueShip;
        if(!r || !Player.isAlive) return;
        r.timer += dt;
        if(r.timer < 1){
            r.rotation += 9 * dt; // spin in place for a moment
            return;
        }
        let tx = Player.x + Player.width, ty = Player.y;
        let dx = tx - r.x, dy = ty - r.y;
        let dist = Math.hypot(dx, dy);
        let step = 170 * dt;
        r.rotation = this.turnToward(r.rotation, 0, 6 * dt);
        if(dist <= step){
            this.rescueShip = null;
            Player.dual = true;
            if(Player.x + 2 * Player.width > 600){
                Player.x = 600 - 2 * Player.width;
            }
        }
        else{
            r.x += dx / dist * step;
            r.y += dy / dist * step;
        }
    },

    tryShoot: function tryShoot(e, dt){
        let cy = e.y + e.height / 2;
        if(e.shotsLeft <= 0 || cy < 100 || cy > Player.y - 140){
            return;
        }
        e.shotTimer -= dt;
        if(e.shotTimer <= 0){
            e.shoot();
            e.shotsLeft--;
            e.shotTimer = 0.25 + Math.random() * 0.2;
        }
    },

    // Called when the player dies: everyone still attacking goes home
    recallDivers: function recallDivers(){
        if(!this.formation) return;
        for(let i = 0; i < this.enemies.length; i++){
            let e = this.enemies[i];
            if(e.isAlive && !e.inFormation && !e.attachedTo && !e.rising){
                e.x = e.returnX;
                e.y = e.returnY;
                e.inFormation = true;
                e.isDiving = false;
                e.diveState = null;
                e.leader = null;
                e.rotation = 0;
            }
        }
        this.diveTimer = 2000;
    },

    normalizeAngle: function normalizeAngle(a){
        while(a > Math.PI) a -= 2 * Math.PI;
        while(a <= -Math.PI) a += 2 * Math.PI;
        return a;
    },

    turnToward: function turnToward(current, target, maxStep){
        let diff = this.normalizeAngle(target - current);
        if(Math.abs(diff) <= maxStep){
            return target;
        }
        return this.normalizeAngle(current + Math.sign(diff) * maxStep);
    },

    isWaveOver: function isWaveOver(){
        let ans = true;
        for(let i=0; i< this.enemies.length;i++){
            if(this.enemies[i].isAlive){
                ans = false;
            }
        }
        return ans;
    },

    

}   
