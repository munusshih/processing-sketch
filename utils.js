// Easing functions
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function linear(t) {
  return t;
}

function easeInQuart(t) {
  return t * t * t * t;
}

function easeOutBounce(t) {
  const n1 = 7.5625;
  const d1 = 2.75;

  if (t < 1 / d1) {
    return n1 * t * t;
  } else if (t < 2 / d1) {
    return n1 * (t -= 1.5 / d1) * t + 0.75;
  } else if (t < 2.5 / d1) {
    return n1 * (t -= 2.25 / d1) * t + 0.9375;
  } else {
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  }
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

const easingFunctions = {
  linear,
  easeInOutCubic,
  easeInQuart,
  easeOutBounce,
  easeInOutSine,
};

const curveNames = Object.keys(easingFunctions);

function getEasingFunction(curveName) {
  if (curveName === "default") {
    // Randomly pick a curve when default is selected
    const randomCurve = curveNames[Math.floor(random() * curveNames.length)];
    return easingFunctions[randomCurve];
  }

  return easingFunctions[curveName] || easeInOutCubic;
}

// Utility function to generate random values for all inputs
function generateRandomInputs() {
  const colors = [
    "#9C4BFF",
    "#ff00ff",
    "#00ff00",
    "#ffff00",
    "#ff6600",
    "#00ffff",
    "#ff0080",
    "#80ff00",
  ];
  const curves = [
    "linear",
    "easeInOutCubic",
    "easeInQuart",
    "easeOutBounce",
    "easeInOutSine",
  ];
  const layouts = ["default", "circle", "vertical", "diagonal", "random"];
  const backgroundPresets = ["withBackground", "noBackground"];
  const textBackgroundOptions = ["withBackground", "noBackground"];

  return {
    layout: layouts[Math.floor(random() * layouts.length)],
    animationSpeed: random(0.1, 5),
    animationCurve: curves[Math.floor(random() * curves.length)],
    lineLength: random(0.5, 10),
    childDistance: Math.floor(random(20, 301)),
    parentFontSize: Math.floor(random(50, 501)),
    childFontSize: Math.floor(random(25, 251)),
    scaling: random(0.1, 3),
    pauseBeforeLerp: Math.floor(random(0, 301)),
    animationDuration: Math.floor(random(300, 1201)),
    backgroundPreset:
      backgroundPresets[Math.floor(random() * backgroundPresets.length)],
    backgroundColor: colors[Math.floor(random() * colors.length)],
    myColor: colors[Math.floor(random() * colors.length)],
    textBackground:
      textBackgroundOptions[
        Math.floor(random() * textBackgroundOptions.length)
      ],
  };
}

class LetterGroup {
  constructor(
    letters,
    initPos,
    endPos,
    initRotation,
    targetRotation,
    rotationMatrix
  ) {
    this.letters = letters; // [parent, child1, child2]

    // Position
    this.initPos = createVector(...initPos);
    this.endPos = createVector(...endPos);
    this.currentPos = this.initPos.copy();

    // Rotation
    this.initRotation = initRotation;
    this.targetRotation = targetRotation;
    this.currentRotation = [...initRotation];
    this.rotationMatrix = rotationMatrix;

    // Child rotation states for smooth lerping
    this.child1Rotation = 0;
    this.child2Rotation = 0;

    this.noiseOffsets = [random(1000), random(1000), random(1000)];
    this.progress = 0;
    this.rotationProgress = 0;
  }

  update(frameCount, animationSpeed, easingFunction, pauseBeforeLerp) {
    if (frameCount > pauseBeforeLerp) {
      this.progress = constrain(this.progress + animationSpeed, 0, 1);
      this.currentPos = p5.Vector.lerp(
        this.initPos,
        this.endPos,
        easingFunction(this.progress)
      );
    }

    if (frameCount > pauseBeforeLerp * 2) {
      this.rotationProgress = constrain(
        this.rotationProgress + animationSpeed,
        0,
        1
      );
      for (let i = 0; i < 3; i++) {
        this.currentRotation[i] = lerp(
          this.initRotation[i],
          this.targetRotation[i],
          easingFunction(this.rotationProgress)
        );
        this.currentRotation[i] +=
          ((frameCount - pauseBeforeLerp * 2) / 100) * this.rotationMatrix[i] +
          random(10) / 10000;
      }
    }

    // Smooth child rotations
    const targetChild1Rotation = frameCount / 100;
    const targetChild2Rotation = frameCount / 100;
    this.child1Rotation = lerp(this.child1Rotation, targetChild1Rotation, 0.05);
    this.child2Rotation = lerp(this.child2Rotation, targetChild2Rotation, 0.05);
  }

  display(
    frameCount,
    color,
    parentFontSize,
    childFontSize,
    lineLength,
    childDistance,
    scaling,
    backgroundPreset,
    backgroundColor,
    textBackground
  ) {
    rotateX(this.currentRotation[0]);
    rotateY(this.currentRotation[1]);
    rotateZ(this.currentRotation[2]);
    push();
    scale(scaling);
    translate(this.currentPos.x, this.currentPos.y, this.currentPos.z);
    this.generateText(
      ...this.letters,
      frameCount,
      color,
      parentFontSize,
      childFontSize,
      lineLength,
      childDistance,
      backgroundPreset,
      backgroundColor,
      textBackground
    );
    pop();
  }

  generateText(
    parentLetter,
    childLetter1,
    childLetter2,
    frameCount,
    color,
    parentFontSize,
    childFontSize,
    lineLength,
    childDistance,
    backgroundPreset,
    backgroundColor,
    textBackground
  ) {
    let unit = 120 + sin(frameCount / 100) * 100;

    // Parent
    const parentPos = createVector(0, 0, unit);

    const t = frameCount * 0.005;
    const child1Pos = createVector(
      -childDistance / 2 + (noise(t + this.noiseOffsets[0]) - 0.5) * 300,
      unit + (noise(t + 10 + this.noiseOffsets[0]) - 0.5) * 300,
      0
    );
    const child2Pos = createVector(
      unit -
        childDistance / 2 +
        (noise(t + 20 + this.noiseOffsets[1]) - 0.5) * 100,
      childDistance + (noise(t + 30 + this.noiseOffsets[1]) - 0.5) * 100,
      0
    );

    // Parent letter
    push();
    translate(parentPos.x, parentPos.y, parentPos.z);
    textSize(parentFontSize);
    if (textBackground === "withBackground") {
      push();
      translate(0, 0, -1);
      scale(1.01);
      fill("black");
      noStroke();
      text(parentLetter, 0, 0);
      pop();
    }
    fill(color);
    noStroke();
    text(parentLetter, 0, 0);
    pop();

    // Child 1
    push();
    translate(child1Pos.x, child1Pos.y, child1Pos.z);
    rotateX(this.child1Rotation);
    textSize(childFontSize);
    if (textBackground === "withBackground") {
      push();
      translate(0, 0, -1);
      scale(1.01);
      fill("black");
      noStroke();
      text(childLetter1, 0, 0);
      pop();
    }
    fill("white");
    noStroke();
    text(childLetter1, 0, 0);
    pop();

    // Child 2
    push();
    translate(child2Pos.x, child2Pos.y, child2Pos.z);
    rotateY(this.child2Rotation);
    textSize(childFontSize);
    if (textBackground === "withBackground") {
      push();
      translate(0, 0, -1);
      scale(1.01);
      fill("black");
      noStroke();
      text(childLetter1, 0, 0);
      pop();
    }
    fill("white");
    noStroke();
    text(childLetter2, 0, 0);
    pop();

    // Connections
    stroke("#aaa");
    strokeWeight(lineLength);
    line(
      parentPos.x,
      parentPos.y,
      parentPos.z,
      child1Pos.x,
      child1Pos.y,
      child1Pos.z
    );
    line(
      parentPos.x,
      parentPos.y,
      parentPos.z,
      child2Pos.x,
      child2Pos.y,
      child2Pos.z
    );
  }
}

// Preset configurations
const presets = {
  Classic: {
    layout: "default",
    animationSpeed: 1,
    animationCurve: "easeInOutCubic",
    lineLength: 1,
    childDistance: 100,
    parentFontSize: 200,
    childFontSize: 100,
    scaling: 1.4,
    pauseBeforeLerp: 120,
    animationDuration: 600,
    backgroundPreset: "withBackground",
    backgroundColor: "#000000",
    myColor: "#9C4BFF",
    textBackground: "noBackground",
  },
  Tangled: {
    layout: "circle",
    animationSpeed: 5,
    animationCurve: "easeOutBounce",
    lineLength: 8,
    childDistance: 200,
    parentFontSize: 450,
    childFontSize: 220,
    scaling: 1.4,
    pauseBeforeLerp: 30,
    animationDuration: 400,
    backgroundPreset: "withBackground",
    backgroundColor: "#9C4BFF",
    myColor: "#ffffff",
    textBackground: "withBackground",
  },
  Chaos: {
    layout: "random",
    animationSpeed: 1,
    animationCurve: "easeOutBounce",
    lineLength: 0.5,
    childDistance: 50,
    parentFontSize: 300,
    childFontSize: 150,
    scaling: 1.8,
    pauseBeforeLerp: 100,
    animationDuration: 1200,
    backgroundPreset: "noBackground",
    backgroundColor: "#000000",
    myColor: "#9C4BFF",
    textBackground: "withBackground",
  },
  Neon: {
    layout: "diagonal",
    animationSpeed: 3.5,
    animationCurve: "easeInOutSine",
    lineLength: 1,
    childDistance: 300,
    parentFontSize: 320,
    childFontSize: 180,
    scaling: 1.8,
    pauseBeforeLerp: 60,
    animationDuration: 800,
    backgroundPreset: "withBackground",
    backgroundColor: "#9C4BFF",
    myColor: "#ffffffff",
    textBackground: "noBackground",
  },
};
