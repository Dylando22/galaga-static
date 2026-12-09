let Boss = {
    type: 'boss',
    x: 400,
    returnX: 300,
    returnY: 300,
    y: 300,
    width: 25,
    height: 25,
    isAlive: true,
    isDiving: false,
    damaged: false,
    inFormation: false,
    fire: false,
    fireCount: 0,
    flightPath: [],
    flightIdx: 0,
    rotation: 0,
    entranceTime: 0,

    


    shoot: function shoot(){
        fireEnemyBullet(this.x + 8, this.y + 10);
    },



      ChallengePathTopLeft: function ChallengePathTopLeft(){
        const startPoint = { x: 150, y: 0 };
        const path = [startPoint]
        for(let i = 1; i < 25; i += .25){
            let point = {
                x: (i * 4) + 150,
                y: (i * 15),
            }   
            path.push(point);
        }
        for(let i = 1; i < 25; i+= .5){
            let point = {
                x: 250 + (i*6),
                y: 365,
            } 
            path.push(point); 
        }
        for(let i = 1; i< 25;i += .25){
            let point = {
                x: 400 + (i * 8),
                y: 365 - (i * 15),
            }
            path.push(point);
        }
        path.push({x: -50, y:-50});
        return path;
      },

      ChallengePathTopRight: function ChallengePathTopLeft(){
        const startPoint = { x: 450, y: 0 };
        const path = [startPoint]
        for(let i = 1; i < 25; i += .25){
            let point = {
                x: 450 - (i * 4),
                y: (i * 15),
            }   
            path.push(point);
        }
        for(let i = 1; i < 25; i+= .5){
            let point = {
                x: 350 - (i*6),
                y: 365,
            } 
            path.push(point); 
        }
        for(let i = 1; i< 25;i += .25){
            let point = {
                x: 200 - (i*8),
                y: 365 - (i * 15),
            }
            path.push(point);
        }
        path.push({x: -50, y:-50});
        return path;
      },

      ChallengePathLeftLoop: function ChallengePathLeftLoop(){
        const startPoint = { x: 0, y: 100 };
        const startPath = [startPoint]
        for(let i = 1; i < 25; i += .25){
            let point = {
                x: (i * 18),
                y: 100 + (i * 8),
            }   
            startPath.push(point);
        }
        // Define the center of the circle in pixels
        let center_x = 435;
        let center_y = 300;
            
        // Define the radius of the circle in pixels
        let radius = 50;
            
        // Define the number of points to generate around the circle
        let num_points = 50;
            
        // Generate an array of angles from 0 to 2*pi, with num_points points
        let angles = Array.from({length: num_points}, (_, i) => (i / num_points) * 2 * Math.PI);
            
        // Generate x and y coordinates for each angle, using sin and cos functions
        let coords = angles.map(angle => ({x : Math.floor(center_x + radius * Math.cos(angle)), y:  Math.floor(center_y + radius * Math.sin(angle))}));
            
        let path = startPath.concat(coords);
        for(let i = 1; i < 25; i += 1){
            let point = {
                x: 450 + (i*2),
                y: 300 - (i*5),
            } 
            path.push(point); 
        }
        for(let i = 1; i< 25;i += .25){
            let point = {
                x: 500 - (i * 21),
                y: 175 - (i * 2),
            }
            path.push(point);
        }
        path.push({x: -50, y:-50});
        return path;
      },

      ChallengePathRightLoop: function ChallengePathRightLoop(){
        const startPoint = { x: 600, y: 100 };
        const startPath = [startPoint]
        for(let i = 1; i < 25; i += .25){
            let point = {
                x: 600 - (i * 18),
                y: 100 + (i * 8),
            }   
            startPath.push(point);
        }
        // Define the center of the circle in pixels
        let center_x = 118;
        let center_y = 290;
            
        // Define the radius of the circle in pixels
        let radius = 50;
            
        // Define the number of points to generate around the circle
        let num_points = 50;
            
        // Generate an array of angles from 0 to 2*pi, with num_points points
        let angles = Array.from({length: num_points}, (_, i) => (i / num_points) * 2 * Math.PI);
            
        // Generate x and y coordinates for each angle, using sin and cos functions
        let coords = angles.map(angle => ({x : Math.floor(center_x + radius * Math.cos(angle)), y:  Math.floor(center_y + radius * Math.sin(angle))}));
        coords.reverse();
        let path = startPath.concat(coords);
        for(let i = 1; i < 25; i += 1){
            let point = {
                x: 160 - (i*2),
                y: 300 - (i*5),
            } 
            path.push(point); 
        }
        for(let i = 1; i< 25;i += .25){
            let point = {
                x: 110 + (i * 21),
                y: 175 - (i * 2),
            }
            path.push(point);
        }
        path.push({x: -50, y:-50});
        return path;
      }
}