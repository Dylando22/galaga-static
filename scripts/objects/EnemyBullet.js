let enemyBullet = {
    imageSrc: 'images/bullet2.png',
    x: 0, // horizontal position
    y: 0, // vertical position
    speed:6, // pixels per frame
    damage: 5, // amount of damage it deals
    width: 9, // width of bullet
    height: 24, // height of bullet
    // Add any other properties you need
  };

let enemyBullets = []

// Fire a bullet that angles toward the player's current position (like the
// arcade game, shots are aimed but can only bend so far, so moving dodges them).
function fireEnemyBullet(x, y) {
    let newBullet = Object.assign({}, enemyBullet);
    newBullet.x = x;
    newBullet.y = y;
    let dx = (Player.x + Player.width / 2) - (x + newBullet.width / 2);
    let dy = Math.max(Player.y - y, 60);
    newBullet.vx = Math.max(-2.5, Math.min(2.5, (dx / dy) * newBullet.speed));
    enemyBullets.push(newBullet);
    playSound('shoot');
}

function updateEnemyBullets() {
      for (let i = 0; i < enemyBullets.length; i++) {
        let bullet = enemyBullets[i];
        bullet.y +=  bullet.speed;
        bullet.x += bullet.vx || 0;
      }
      checkPlayerCollision();
  }
  
  function checkPlayerCollision() {
      for (let i = 0; i < enemyBullets.length; i++) {
        let bullet = enemyBullets[i];
        if(bullet.y >= 600){
            enemyBullets.splice(i, 1);
        }
        if(Player.canAct()
            && bullet.x >= Player.x 
            && bullet.x < Player.x + Player.totalWidth()
            && bullet.y <= Player.y
            && bullet.y > Player.y - Player.height){
                enemyBullets.splice(i, 1);
                i--;
                Player.takeHit(bullet.x + bullet.width / 2);
                if(!Player.isAlive){
                    return;
                }
        }
      }      
  }
  
  enemyBullet.image = new Image();
  enemyBullet.image.ready = false;
  enemyBullet.image.onload = function() {
    this.ready = true;
  };
  enemyBullet.image.src = enemyBullet.imageSrc;