// Global variables
let font;
let letterGroups = [];
let easingFunction;

// Configuration - you can modify these values
const config = {
  width: 1200,
  height: 600,
  myColor: "#9C4BFF",
  layout: "default",
  animationSpeed: 1,
  animationCurve: "easeInOutCubic",
  lineLength: 1,
  childDistance: 100,
  parentFontSize: 200,
  childFontSize: 100,
  scaling: 1.4,
  pauseBeforeLerp: 120,
  backgroundPreset: "noBackground",
  backgroundColor: "#000000",
  textBackground: "withBackground",
};

function preload() {
  font = loadFont("SpaceGrotesk-SemiBold.ttf");
}

function setup() {
  createCanvas(config.width, config.height, WEBGL);
  pixelDensity(4);

  // Only set font if one was loaded
  if (font) {
    textFont(font);
  }
  textAlign(CENTER, CENTER);
  background(0, 0, 0);

  // Determine easing function once at setup
  easingFunction = getEasingFunction(config.animationCurve);

  // Get positions from the selected layout
  const layoutConfigs = {
    default: [
      [-125, -150, 0], // O
      [125, -150, 0], // P
      [-125, 100, 0], // E
      [125, 100, 0], // N
    ],
    circle: [
      [-200, 0, 0], // O
      [0, -200, 0], // P
      [200, 0, 0], // E
      [0, 200, 0], // N
    ],
    vertical: [
      [0, -300, 0], // O
      [0, -100, 0], // P
      [0, 100, 0], // E
      [0, 300, 0], // N
    ],
    diagonal: [
      [-300, -300, 0], // O
      [-100, -100, 0], // P
      [100, 100, 0], // E
      [300, 300, 0], // N
    ],
  };

  let positions;
  if (config.layout === "random") {
    // Generate random positions for the random layout
    positions = [];
    for (let i = 0; i < 4; i++) {
      positions.push([random(-400, 400), random(-400, 400), random(-200, 200)]);
    }
  } else {
    positions = layoutConfigs[config.layout] || layoutConfigs.default;
  }

  letterGroups = [
    new LetterGroup(
      ["O", "A", "S"],
      positions[0],
      [0, 0, 0],
      [0, 0, 0],
      [-QUARTER_PI / 2, QUARTER_PI / 2, QUARTER_PI / 2],
      [1, 1, 0]
    ),
    new LetterGroup(
      ["P", "S", "E"],
      positions[1],
      [0, 0, 0],
      [0, 0, 0],
      [-QUARTER_PI / 2, QUARTER_PI / 2, QUARTER_PI / 2],
      [1, 0, 1]
    ),
    new LetterGroup(
      ["E", "M", "B"],
      positions[2],
      [0, 0, 0],
      [0, 0, 0],
      [-QUARTER_PI / 2, QUARTER_PI / 2, QUARTER_PI / 2],
      [0, 1, 1]
    ),
    new LetterGroup(
      ["N", "L", "Y"],
      positions[3],
      [0, 0, 0],
      [0, 0, 0],
      [-QUARTER_PI / 2, QUARTER_PI / 2, QUARTER_PI / 2],
      [1, 0, 1]
    ),
  ];
}

function draw() {
  // Handle background based on preset
  if (config.backgroundPreset === "withBackground") {
    background(config.backgroundColor);
  }

  const scaledSpeed = config.animationSpeed / 100; // Scale back to original range

  for (const group of letterGroups) {
    group.update(
      frameCount,
      scaledSpeed,
      easingFunction,
      config.pauseBeforeLerp
    );
    group.display(
      frameCount,
      config.myColor,
      config.parentFontSize,
      config.childFontSize,
      config.lineLength,
      config.childDistance,
      config.scaling,
      config.backgroundPreset,
      config.backgroundColor,
      config.textBackground
    );
  }
}

// Helper function to change presets on the fly
function usePreset(presetName) {
  if (presets[presetName]) {
    Object.assign(config, presets[presetName]);
    // Restart the animation
    frameCount = 0;
    loop();
  }
}

// Helper function to randomize settings
function randomizeSettings() {
  Object.assign(config, generateRandomInputs());
  // Restart the animation
  frameCount = 0;
  loop();
}
