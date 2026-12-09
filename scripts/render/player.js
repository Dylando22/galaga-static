let Player = {
    imageSrc: 'images/player.png',
    x: 300,
    y: 550,
    width: 50,
    height: 50,
    lives: 3,
    score: 0,
    hits: 0,
    miss: 0,
    fireBullet1: false,
    fireBullet2: false,
    bulletWait: 0,
    isAlive: true,
    autoMoveCount: 0,
    autoMoveDirection: 0,
    dual: false,           // rescued a captured ship: two fighters side by side
    beingCaptured: false,  // being pulled up by a tractor beam
    capturedLoss: false,   // last life was lost to a capture (no explosion)
    halfLoss: null,        // {x, y} of a dual-fighter half that just got destroyed

    totalWidth: function totalWidth() {
      return Player.dual ? Player.width * 2 : Player.width;
    },

    canAct: function canAct() {
      return Player.isAlive && !Player.beingCaptured;
    },

    moveLeft:
    function moveLeft() {
        if(Player.x > 0 && Player.canAct()){
            Player.x -= 5;
        }
  },
    moveRight: function moveRight() {
        if(Player.x < (600 - Player.totalWidth()) && Player.canAct()){
            Player.x += 5;
        }
  },
    // One volley = one bullet, or two side by side with a dual fighter
    fireVolley: function fireVolley() {
      let ships = Player.dual ? 2 : 1;
      for(let s = 0; s < ships; s++){
        let newBullet = Object.assign({}, bullet); // create a new bullet object
        newBullet.x = Player.x + 8 + s * Player.width; // set the starting position
        newBullet.y = Player.y - 10;
        bullets.push(newBullet); // add the bullet to the array of active bullets
      }
      playSound('shoot');
    },

    shoot: function shoot() {
      if(!Player.canAct()){
        return;
      }
      if(!Player.fireBullet1){
        Player.fireBullet1 = true;
        Player.bulletWait = 0;
        Player.fireVolley();
      }
      if(!Player.fireBullet2 && Player.bulletWait > 300){
        Player.fireBullet2 = true;
        Player.fireVolley();
      }

    },

    // Something hit the player at horizontal position hitX. A dual fighter
    // only loses the half that was hit; a single ship loses a life.
    takeHit: function takeHit(hitX) {
      if(Player.dual){
        let leftHit = hitX < Player.x + Player.width;
        Player.halfLoss = {x: leftHit ? Player.x : Player.x + Player.width, y: Player.y};
        if(leftHit){
          Player.x += Player.width;
        }
        Player.dual = false;
        playSound('playerDeath');
        return;
      }
      Player.onDeath();
    },

    checkCollision: function checkCollision(){
      if(!this.canAct()){
        return;
      }
      for(let i = 0; i < Wave.enemies.length; i++){
        let enemy = Wave.enemies[i];
        if(enemy.isAlive
           && !enemy.attachedTo && !enemy.rising
           && enemy.x + enemy.width >= this.x
           && enemy.x < this.x + this.totalWidth()
           && enemy.y + enemy.height >= this.y
           && enemy.y < this.y + this.height
            ){
              enemy.isAlive = false;
              this.takeHit(enemy.x + enemy.width / 2);
              if(!this.isAlive){
                return;
              }
        }
      }
    },

    onDeath: function onDeath(){
      this.lives -= 1;
      this.x = 300;
      this.isAlive = false;
      this.y = 500;
      enemyBullets = [];
      playSound('playerDeath');
    },

    updateBullets: function updateBullets(){
      if(bullets.length === 0){
        Player.fireBullet1 = false;
        Player.bulletWait = 0;
      }
      if(bullets.length <= (Player.dual ? 2 : 1)){
          Player.fireBullet2 = false;
      }

    },

    autoPlay: function autoPlay(enemies){
      if(this.autoMoveCount === 10){
        this.autoMoveCount = 0;
        let direction = Math.random()
        if(direction > .5){
          this.autoMoveDirection = 1;
        }
        else{
          this.autoMoveDirection = 0;
        }
      }
      if(this.autoMoveDirection == 1 && this.x > 100){
        this.moveLeft();
      }
      else if (this.autoMoveDirection == 0 && this.x < 500){
        this.moveRight();
      }
      this.autoMoveCount++;
      for(let i=0;i<enemies.length;i++){
        if(enemies[i].x -5 < Player.x && enemies[i].x + 5 > Player.x && enemies[i].isAlive){
          this.shoot();
        }
      }
    },

  initialize: function initialize() {
    Player.x = 300;
    Player.y = 500;
    Player.width = 25;
    Player.height = 25;
    Player.lives = 3;
    Player.score = 0;
    Player.hits = 0;
    Player.miss = 0;
    Player.isAlive = true;
    Player.dual = false;
    Player.beingCaptured = false;
    Player.capturedLoss = false;
    Player.halfLoss = null;
  }
    
  }
  
  
  Player.image = new Image();
  Player.image.ready = false;
  Player.image.onload = function() {
    this.ready = true;
  };
  Player.image.src = Player.imageSrc;
