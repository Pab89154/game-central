// Octopus (Sunglass Scavenge), made in Code.org Game Lab.
// gamelab.js supplies the Game Lab commands (createSprite, keyDown, ...).
// Lines marked FIXED differ from the Code.org version.

// create player, target, and obstacles
var highscore = loadHighscore(); // FIXED: best score is remembered
var inkjartimer = 0;
var inktimer = 0;
var currentscore = 0;
var inklevel = 5;
var inkjar = createSprite(500, 500);
inkjar.setAnimation("inkjar");
inkjar.scale = 0.65;
var ink1 = createSprite(200, 200);
ink1.setAnimation("ink");
ink1.visible = false;
var bonusshark = randomNumber(20, 25);
var bonusshark2 = bonusshark+randomNumber(20,30);
var ink = 5;
var score = 0;
var restart = createSprite(300, 100);
restart.rotation=15;
restart.scale = 2;
restart.setAnimation("restart1");
restart.visible = false;
var octopus = createSprite(200, 100);
octopus.bounciness = 0.35;
octopus.setAnimation("octopusL");
octopus.debug=false;
octopus.setCollider("rectangle",0,0,31,48);
var sunglasses = createSprite(randomNumber(15, 385), randomNumber(15, 385));
sunglasses.setAnimation("sunglasses");
var bigshark = createSprite(600, 400);
bigshark.setAnimation("bigboyL");
bigshark.setCollider("rectangle",-5,0,65,50);
bigshark.scale = 3;
var shark1 = createSprite(480, 200);
shark1.setAnimation("sharkleft");
shark1.scale = 1.5;
shark1.debug=false;
var shark2 = createSprite(100, -100);
shark2.setAnimation("sharkdown");
shark2.scale = 1.5;
shark2.debug=false;
var shark3 = createSprite(501, randomNumber(15, 380));
shark3.setAnimation("sharkleft");
var bubbles = createSprite(150, 450);
bubbles.setAnimation("bubbles");
bubbles.velocityY = -4;
bubbles.scale = 2.5;
var rock = createSprite(140, 270);
rock.setAnimation("Endscreen2");
rock.scale = 1.25;
rock.visible = false;
var shades = createSprite(190, 250);
shades.setAnimation("octopusL");
shades.visible = false;
var bonus = createSprite(100, 100);
bonus.setAnimation("octopusL");
bonus.visible = false;
var point = createSprite(600, 600);
point.setAnimation("octopusL");
point.visible = false;
var frame = createSprite(329, 58);
frame.setAnimation("frame");
var inklevelanimation = createSprite(360, 30);
inklevelanimation.setAnimation("inklevel5");
var cover = createSprite(200, 200);
cover.setAnimation("startscreen");
cover.visible = true;
var bonusSharksOn = loadBonusSharks(); // the "Bonus sharks" switch under the game
function draw() {
  if (score>=1) {
    currentscore = score;
  }
  if (currentscore>highscore) {
    highscore=currentscore;
    saveHighscore(highscore);
  }
  if (inklevel==0) {
    inklevelanimation.setAnimation("inklevel0");
  }
  if (inklevel==1) {
    inklevelanimation.setAnimation("inklevel1");
  }
  if (inklevel==2) {
    inklevelanimation.setAnimation("inklevel2");
  }
  if (inklevel==3) {
    inklevelanimation.setAnimation("inklevel3");
  }
  if (inklevel==4) {
    inklevelanimation.setAnimation("inklevel4");
  }
  if (inklevel==5) {
    inklevelanimation.setAnimation("inklevel5");
  }
  background(rgb (17, 185, 191));
  inkjar.rotationSpeed=3;
  // FIXED: a new ink jar every 15 seconds (30 frames a second), counted only
  // while playing, so no jar appears behind the start or game over screen
  if (cover.visible==false && restart.visible==false) {
    inkjartimer = inkjartimer+1;
    if (inkjartimer>=450) {
      inkjartimer = 0;
      if (inkjar.x==500) {
        inkjar.x = randomNumber(10,390);
        inkjar.y = randomNumber(10,390);
        point.visible = false;
        point.setAnimation("octopusL");
      }
    }
  }
  // FIXED: every squirt used to start a timer that never stopped, so after a
  // few squirts the ink flickered or vanished. Now it is one countdown.
  if (inktimer>0) {
    inktimer = inktimer-1;
    if (inktimer==0) {
      ink1.visible = false;
    }
  }
  ink1.x = octopus.x+5;
  ink1.y = octopus.y+50;
  if (octopus.isTouching(inkjar)) {
    if (ink==5) {
      point.x = inkjar.x;
      point.y = inkjar.y-5;
      point.setAnimation("5");
      point.visible = true;
      score = score+5;
    }
    inkjar.x = 500;
    if (ink<5) {
      inklevel = inklevel+1;
      ink = ink+1;
    }
  }
  if (ink>0) {
    if (cover.visible==false) {
      if (keyWentDown("space")) {
        ink1.setAnimation("ink");
        ink1.visible = true;
        octopus.velocityY = -10;
        if (octopus.velocityX > 0) {
          if (octopus.velocityX>2) {
            octopus.velocityX = octopus.velocityX-2;
          }
        }
        if (octopus.velocityX<0) {
          if (octopus.velocityX<-2) {
            octopus.velocityX = octopus.velocityX+2;
          }
        }
        ink = ink-1;
        inklevel = inklevel-1;
        inktimer = 15;
      }
    }
  }
  if (cover.visible==true) {
    octopus.velocityY = 0;
    octopus.x = 200;
    octopus.y = 200;
    octopus.visible = false;
    shark1.visible = false;
    shark2.visible = false;
    bubbles.visible = false;
    sunglasses.visible = false;
  }
  if (keyWentDown("space")) {
    cover.visible = false;
  }
  if (cover.visible==false) {
    if (shark1.velocityX==0) {
      shark1.velocityX = -4;
    }
    if (shark2.velocityY==0) {
      shark2.velocityY = 4;
    }
    octopus.visible = true;
    shark1.visible = true;
    shark2.visible = true;
    bubbles.visible = true;
    sunglasses.visible = true;
  }
   // FALLING
  octopus.velocityY = octopus.velocityY+0.35;
  if (octopus.isTouching(shark1)) {
    if (octopus.y<shark1.y) {
      octopus.velocityY = 0;
    }
    if (octopus.y>=shark1.y) {
      octopus.velocityY = octopus.velocityY+0.35;
    }
  }
  if (octopus.isTouching(shark2)) {
    if (octopus.y<shark2.y) {
      octopus.velocityY = 0;
    }
    if (octopus.y>=shark2.y) {
      octopus.velocityY = octopus.velocityY+0.35;
    }
  }
  if (octopus.isTouching(shark3)) {
    if (octopus.y<shark3.y) {
      octopus.velocityY = 0;
    }
    if (octopus.y>=shark3.y) {
      octopus.velocityY = octopus.velocityY+0.35;
    }
  }
  
  // LOOPING
  sunglasses.rotation = randomNumber(-3,3);
  if (bubbles.y<-50) {
    bubbles.y = randomNumber(450, 550);
    bubbles.x = randomNumber(10,390);
  }
  //stage 1
  if (score<bonusshark) {
    //shark1
    if (shark1.x<-100) {
      shark1.setAnimation("sharkright");
      shark1.setCollider("rectangle", 5, 0, 71, 25);
      shark1.velocityX = 4;
      shark1.y = randomNumber(15,380);
    }
    if (shark1.x>500) {
      shark1.setAnimation("sharkleft");
      shark1.setCollider("rectangle", -5, 0, 71, 25);
      shark1.velocityX = -4;
      shark1.y = randomNumber(15,380);
    }
    //shark2
    if (shark2.y>500) {
      shark2.setAnimation("sharkup");
      shark2.setCollider("rectangle", 0, -5, 25, 71);
      shark2.x = randomNumber(15,380);
      shark2.velocityY = -4;
    }
    if (shark2.y<-100) {
      shark2.setAnimation("sharkdown");
      shark2.setCollider("rectangle", 0, 5, 25, 71);
      shark2.x = randomNumber(15,380);
      shark2.velocityY = 4;
    }
    octopus.bounceOff(shark1);
    octopus.bounceOff(shark2);
    octopus.bounciness=0.3;
  }
  //stage 2
  if (score>=bonusshark)
  {
    if (score<bonusshark2){
    if (score>=bonusshark && bonusSharksOn) {
      if (bonus.visible==false) {
        bonus.setAnimation("bonus");
        bonus.scale = 2;
        bonus.visible = true;
      }
    }
    octopus.bounceOff(shark3);
    octopus.bounceOff(shark1);
    octopus.bounceOff(shark2);
    //shark 1
    if (shark1.x<-100) {
      shark1.setAnimation("sharkright");
      shark1.setCollider("rectangle", 5, 0, 71, 25);
      shark1.velocityX = 6;
      shark1.y = randomNumber(15,180);
    }
    if (shark1.x>500) {
      shark1.setAnimation("sharkleft");
      shark1.setCollider("rectangle", -5, 0, 71, 25);
      shark1.velocityX = -6;
      shark1.y = randomNumber(15,180);
    }
    //shark2
    if (shark2.y<-100) {
      shark2.setAnimation("sharkdown");
      shark2.setCollider("rectangle", 0, 5, 25, 71);
      shark2.velocityY = 6;
      shark2.x = randomNumber(15,380);
    }
    if (shark2.y>500) {
      shark2.setAnimation("sharkup");
      shark2.setCollider("rectangle", 0, -5, 25, 71);
      shark2.velocityY = -6;
      shark2.x = randomNumber(15,380);
    }
    //shark 3
    if (shark3.x<-100) {
      shark3.y = randomNumber(15,380);
      shark3.setAnimation("sharkright");
      shark3.velocityX = 8;
      if (shark3.y<200) {
        shark3.velocityY = randomNumber(0, 2);
      }
      if (shark3.y>200) {
        shark3.velocityY = randomNumber(-2,0);
      }
    }
    if (shark3.x>500) {
      shark3.y = randomNumber(15,380);
      shark3.setAnimation("sharkleft");
      shark3.velocityX = -6;
      if (shark3.y>200) {
        shark3.velocityY = randomNumber(-2,0);
      }
      if (shark3.y<200) {
        shark3.velocityY = randomNumber(0,2);
      }
    }
  }
  }
  if (score>=bonusshark2 && bonusSharksOn) {
    if (bonus.x==100) {
      bonus.scale = 2;
      bonus.visible = true;
      bonus.x = 600;
      bonus.setAnimation("octopusL");
    }
  }
  //stage 3
  if (score>=bonusshark2) {
    if (bonus.x==600) {
      bonus.x = 100.01;
      bonus.setAnimation("bonus");
    }
    octopus.bounceOff(shark3);
    octopus.bounceOff(shark1);
    octopus.bounceOff(shark2);
    if (octopus.isTouching(bigshark)) {
      octopus.bounceOff(bigshark);
      octopus.bounciness = 2;
    } else {
      octopus.bounciness = 0.35;
    }
    //shark 1
    if (shark1.x<-100) {
      shark1.setAnimation("sharkright");
      shark1.setCollider("rectangle", 5, 0, 71, 25);
      shark1.velocityX = 6;
      shark1.y = randomNumber(15,260);
      // FIXED: this asked for y above 297 and below 200 at once, so it never ran
      if (shark1.y<=200) {
        shark1.velocityY = randomNumber(0,3);
      }
      if (shark1.y>200) {
        shark1.velocityY = randomNumber(-3,0);
      }
    }
    if (shark1.y>280) {
      shark1.velocityY = 0;
    }
    if (shark1.x>500) {
      shark1.setAnimation("sharkleft");
      shark1.setCollider("rectangle", -5, 0, 71, 25);
      shark1.velocityX = -6;
      shark1.y = randomNumber(15,180);
      if (shark1.y<200) {
        shark1.velocityY = randomNumber(0,3);
      }
      if (shark1.y>200) {
        shark1.velocityY = randomNumber(-3,0);
      }
    }
    //shark2
    if (shark2.y<-100) {
      shark2.setAnimation("sharkdown");
      shark2.setCollider("rectangle", 0, 5, 25, 71);
      shark2.velocityY = 6;
      shark2.x = randomNumber(15,380);
    }
    if (shark2.y>500) {
      shark2.setAnimation("sharkup");
      shark2.setCollider("rectangle", 0, -5, 25, 71);
      shark2.velocityY = -6;
      shark2.x = randomNumber(15,380);
    }
    //shark 3
    if (shark3.y>380) {
      shark3.velocityY = 0;
    }
    if (shark3.x<-100) {
      shark3.y = randomNumber(15,280);
      shark3.setAnimation("sharkright");
      shark3.velocityX = 8;
      if (shark3.y<200) {
        shark3.velocityY = randomNumber(0, 2);
      }
      if (shark3.y>200) {
        shark3.velocityY = randomNumber(-2,0);
      }
    }
    if (shark3.x>500) {
      shark3.y = randomNumber(15,380);
      shark3.setAnimation("sharkleft");
      shark3.velocityX = -6;
      if (shark3.y<200) {
        shark3.velocityY = randomNumber(0,2);
      }
      if (shark3.y>200) {
        shark3.velocityY = randomNumber(-2,0);
      }
    }
    //final shark
    if (bigshark.x>=600) {
      bigshark.setAnimation("bigboyL");
      bigshark.velocityX = -3;
    }
    if (bigshark.x<=-200) {
      bigshark.setAnimation("bigboyR");
      bigshark.velocityX = 3;
    }
    if (bigshark.rotationSpeed == 0) {
      bigshark.rotationSpeed = 3;
    }
    if (bigshark.rotation>=15) {
      bigshark.rotationSpeed = -3;
    }
    if (bigshark.rotation<=-15) {
      bigshark.rotationSpeed = 3;
    }
  }
  
  // Bonus sharks switched off: keep both of them far off the screen
  if (bonusSharksOn==false) {
    shark3.x = 1000;
    shark3.velocityX = 0;
    shark3.velocityY = 0;
    bigshark.x = 1000;
    bigshark.velocityX = 0;
    bigshark.rotation = 0;
    bigshark.rotationSpeed = 0;
    bonus.visible = false;
    bonus.x = 100;
    bonus.setAnimation("octopusL");
  }
  
  // PLAYER CONTROLS
  // swim down faster when the user clicks "down"
  if (keyDown("down")) {
    if (octopus.velocityY<5) {
      octopus.velocityY = octopus.velocityY+1;
    }
  }
  // change the y velocity when the user clicks "up"
  if (keyDown("up")) {
    if (octopus.velocityY>-5) {
      octopus.velocityY = octopus.velocityY-1;
    }
    if (octopus.velocityX<0) {
      octopus.setAnimation("octopusjumpL");
    } else if ((octopus.velocityX>0)) {
      octopus.setAnimation("octopusjumpR");
    } else {
      octopus.setAnimation("octopusjumpR");
    }
  } else {
    if (octopus.velocityX<0) {
      octopus.setAnimation("octopusL");
    } else {
      octopus.setAnimation("octopusR");
    }
    if (octopus.velocityY>1) {
      if (octopus.velocityX<=0) {
        octopus.setAnimation("octopusfallL");
      }
      if (octopus.velocityX>0){
        octopus.setAnimation("octopusfallR");
      }
    }
  }
  
  // decrease the x velocity when user clicks "left"
  if (keyDown("left")) {
    if (octopus.velocityX>-1) {
      octopus.setAnimation("octopusLskid");
    }
    if (octopus.velocityX>-3) {
      octopus.velocityX = octopus.velocityX-0.3;
    }
  } else {
    if (octopus.velocityX<0) {
      // FIXED: stop at 0 instead of flipping left and right forever
      octopus.velocityX = Math.min(0, octopus.velocityX+0.06);
    }
  }
  
  // increase the x velocity when the user clicks "right"
  if (keyDown("right")) {
    if (octopus.velocityX<1) {
      octopus.setAnimation("octopusRskid");
    }
    if (octopus.velocityX<3) {
      octopus.velocityX = octopus.velocityX+0.3;
    }
  } else {
    if (octopus.velocityX>0) {
      octopus.velocityX = Math.max(0, octopus.velocityX-0.06);
    }
  }
  
  // SPRITE INTERACTIONS
  // reset the coin when the player touches it
  // FIXED: the hidden octopus could score before the game had started
  if (cover.visible==false && octopus.isTouching(sunglasses)) {
    sunglasses.x = randomNumber(15,385);
    sunglasses.y = randomNumber(15,385);
    score=score+1;
  }
  if (sunglasses.x>260) {
    if (sunglasses.y<53) {
       sunglasses.x = randomNumber(15,385);
    sunglasses.y = randomNumber(15,385);
    }
  }
  // FIXED: this moved the ink squirt; it is the jar that must not hide
  // behind the ink meter
  if (inkjar.x>260 && inkjar.x<=390) {
    if (inkjar.y<53) {
      inkjar.x = randomNumber(10,390);
      inkjar.y = randomNumber(10,390);
    }
  }

  // GAME OVER
  if (octopus.x < -50 || octopus.x > 450 || octopus.y < -50 || octopus.y > 450) {
    frame.visible = false;
    inkjar.x = 600;
    bonus.setAnimation("octopusL");
    octopus.x = -500;
    inklevelanimation.visible = false;
    octopus.velocityY = 0;
    bigshark.visible = false;
    shark1.visible = false;
    shark2.visible = false;
    shark3.visible = false;
    bubbles.visible = false;
    sunglasses.visible = false;
    rock.visible = true;
    shades.visible = true;
    restart.visible = true;
    bonus.visible = false;
    bonus.x = 100;
    point.visible = false; // FIXED: the "5" stayed on the game over screen
    if (mousePressedOver(restart)) {
      restart.setAnimation("restart2");
    } else {
      restart.setAnimation("restart1");
      // FIXED: a click anywhere used to restart; now only the button (or Enter)
      if ((mouseWentUp("leftButton") && mouseIsOver(restart)) || keyWentDown("enter")) {
        inklevel = 5;
        inkjartimer = 0;
        ink = 5;
        restart.setAnimation("restart1");
        inkjar.x = 500;
        inklevelanimation.visible = true;
        frame.visible = true;
        shark1.visible = true;
      shark2.visible = true;
      shark3.visible = true;
        bigshark.visible = true;
      bubbles.visible = true;
      sunglasses.visible = true;
      rock.visible = false;
      shades.visible = false;
      restart.visible = false;
      score = 0;
      octopus.x = 200;
      octopus.y = 200;
        octopus.velocityX = 0;
        octopus.velocityY = 0;
      shark1.x = 500;
      shark1.y = 200;
      shark2.x = 200;
      shark2.y = -100;
      shark3.x = 501;
        shark3.velocityX = 0;
        shark3.velocityY = 0;
        shark1.velocityY = 0;
        // FIXED: sharks go back to their starting speed and direction
        shark1.velocityX = -4;
        shark1.setAnimation("sharkleft");
        shark1.setCollider("rectangle", -5, 0, 71, 25);
        shark2.velocityY = 4;
        shark2.setAnimation("sharkdown");
        shark2.setCollider("rectangle", 0, 5, 25, 71);
        bigshark.velocityX = 0;
        bigshark.velocityY = 0;
        bigshark.x = 600;
        bigshark.rotation=0;
        bigshark.rotationSpeed = 0;
      }
    }
    
    if (score>0) {
      shades.setAnimation("Endscreen");
    } else {
      if (score<=0) {
        shades.setAnimation("Badending");
      }
    }
    background("lightyellow");
    textSize(50);
    textFont("papyrus");
    fill("Blue");
    text("Game Over!", 20, 50);
    text("Score", 20, 100);
    text(score, 175, 100);
    textSize(15);
    text("Highscore", 20, 125);
    text(highscore, 97, 125);
  }
  drawSprites();
  if (restart.visible==false) {
    if (cover.visible==false) {
      fill("black");
      textFont("papyrus");
      textSize(10);
      text("score", 320, 45);
      text(score, 350, 45);
    }
  }
 
}

// The "Bonus sharks" switch: on unless the player turned it off
function loadBonusSharks() {
  try {
    return localStorage.getItem("gameArcadeOctopusBonusSharks") !== "off";
  } catch (e) {
    return true;
  }
}

function setBonusSharks(on) {
  if (on && bonusSharksOn==false) {
    shark3.x = 501; // back to where they start from
    bigshark.x = 600;
  }
  bonusSharksOn = on;
  try {
    localStorage.setItem("gameArcadeOctopusBonusSharks", on ? "on" : "off");
  } catch (e) {}
}

var bonusSwitch = document.getElementById("bonus-sharks");
bonusSwitch.checked = bonusSharksOn;
bonusSwitch.addEventListener("change", function () {
  setBonusSharks(bonusSwitch.checked);
  bonusSwitch.blur(); // so the arrow keys and Space go back to the game
});

function loadHighscore() {
  try {
    return parseInt(localStorage.getItem("gameArcadeOctopusBest"), 10) || 0;
  } catch (e) {
    return 0;
  }
}

function saveHighscore(value) {
  try {
    localStorage.setItem("gameArcadeOctopusBest", String(value));
  } catch (e) {}
}
