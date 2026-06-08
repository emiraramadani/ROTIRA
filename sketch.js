//recording
let capture;
let recordingStartTime = null;
let recordingInterval = null;
let isRecording = false;
let recordIcon;

P5Capture.setDefaultOptions({
  format: "webm",
  framerate: 60,
  quality: 1,
  width: 320,
  disableUi:true,
});

//ratios
let currentRatio = 0.707;
let ratios = [
  { label: "1:1", ratio: 1 },
  { label: "4:3", ratio: 1.333333 },
  { label: "4:5", ratio: 0.8 },
  { label: "16:9", ratio: 1.77777 },
 { label: "9:16", ratio: 0.5625 },
{ label: "DIN portrait", ratio: 0.707 },
 { label: "DIN landscape", ratio: 1.414 },
{ label: "Weltformat", ratio: 0.699} 
];
let canvas;

function resizeCanvasToRatio(ratio) {

  let availableW = windowWidth - guiWidth;
  let availableH = windowHeight;

  let w = availableW;
  let h = availableH;

  if (w / h > ratio) {
    w = h * ratio;
  } else {
    h = w / ratio;
  }
  resizeCanvas(w, h);

  let offsetX = guiWidth + (availableW - w) / 2;
  let offsetY = (availableH - h) / 2;

  canvas.position(offsetX, offsetY);
};
createGUI;

function windowResized() {
  resizeCanvasToRatio(currentRatio);
};

function getActiveTarget() {
  if (selectedCircle !== -1 && circles[selectedCircle]) {
    return circles[selectedCircle];
  }
  return previewCircle;
};

//object
let circles = [],
    circlesSelect = 1;
let t = 0;

// dropdown select
let dropdown;
let selectedFont;
let ratioDropdown;
let circleDropdown;
let selectedCircle = -1;

// buttons
let deleteButton;
let bgColorPicker;
let exportButton;
let recordButton;
let recordLabel;

// colors
let bgColor = '#ffffff';
let gradientState = {
  c1: '#002aff',
  c2: '#b3deff'
};
let colorPicker;
let colorPicker2;
let aliveColors = false;
let animatedGradient = false;
let gradientBox;
let leftZone;
let rightZone;

//about info
let aboutOverlay;

// GUI
let guiWidth = 320;
let guiHolder;
let bgSlider;
let sizeSlider;
let speedSlider;
let radiusSlider;
let motionXSlider;
let motionYSlider;
let spacingWidthSlider;
let spacingHeightSlider;

// Preview
let previewOn = true;
let previewCircle;
let previewCheckbox; 

// text input
let myInput;

function setup() {
  canvas = createCanvas(10, 10);
  
  resizeCanvasToRatio(currentRatio);
  frameRate(60);
  capture = P5Capture.getInstance();

  createGUI();
  refreshRatioDropdown()

  textAlign(CENTER, CENTER);

  // preview
  previewCircle = new CircularText(
    "typography",
    width / 2,
    height / 2,
    200,
    1,
    -1,
    'Roboto Mono'
  );
};

function draw() {
  //background
  let currentBg = color(bgColor);
  currentBg.setAlpha(bgSlider.value());
  background(currentBg);

  t += 0.015;

  if (animatedGradient) {
    animateSelectedGradient();
  }

  for (let c of circles) {
    c.display();
  }
//draw preview
  previewCircle.x = mouseX;
  previewCircle.y = mouseY;
  previewCircle.speed = speedSlider.value();
  previewCircle.radiusslider = radiusSlider.value();
  previewCircle.size = sizeSlider.value();
  previewCircle.motionX = motionXSlider.value();
  previewCircle.motionY = motionYSlider.value();
  previewCircle.spacingWidth = spacingWidthSlider.value();
  previewCircle.spacingHeight = spacingHeightSlider.value();

previewCircle.col = {
  c1: gradientState.c1,
  c2: gradientState.c2
};
previewCircle.txt = myInput.value().length > 0 
  ? myInput.value() 
  : "type your text";

if (previewOn) {
  previewCircle.display();
}
}

function fontSelectedEvent() {
  selectedFont = dropdown.value();
// preview aktualisieren
  previewCircle.font = selectedFont;
// aktuellen ausgewählten Kreis aktualisierien
  if (selectedCircle !== -1 && circles[selectedCircle]) {
    circles[selectedCircle].font = selectedFont;
  }
};

function animateSelectedGradient() {
  //Wandelt farben von HEX in HSL um
  let c1 = chroma(gradientState.c1).hsl();
  let c2 = chroma(gradientState.c2).hsl();
//rotation im farbspektrum
  c1[0] = (c1[0] + 0.35) % 360;
  c2[0] = (c2[0] + 0.35) % 360;
// zurück in HEX und wird im state gespeichert
  gradientState.c1 = chroma.hsl(c1[0], c1[1], c1[2]).hex();
  gradientState.c2 = chroma.hsl(c2[0], c2[1], c2[2]).hex();
//gradient aktualisieren
  if (selectedCircle !== -1 && circles[selectedCircle]) {
    circles[selectedCircle].col.c1 = gradientState.c1;
    circles[selectedCircle].col.c2 = gradientState.c2;
  }

  if (colorPicker && colorPicker2) {
    colorPicker.value(gradientState.c1);
    colorPicker2.value(gradientState.c2);
  }

  previewCircle.col = {
    c1: gradientState.c1,
    c2: gradientState.c2
  };

  updateGradient();
}

function deleteCircle() {
  // wenn ein Kreis ausgewählt wurde
  if(selectedCircle != -1) {
    circles.splice(selectedCircle, 1);

    // dropdown leeren
    circleDropdown.elt.innerHTML = "";

    // option wieder hinzufügen
    circleDropdown.option("no layer", "none");

    // neue Kreise wieder ins dropdown
    for(let i = 0; i < circles.length; i++) {
      circleDropdown.option("text " + (i + 1), String(i));
    }
    // meine auswahl zurücksetzen
    selectedCircle = -1;

  } else {

    // sonst letztes Element löschen
    if(circles.length > 0) {
      circles.pop();

      // dropdown neu machen
      circleDropdown.elt.innerHTML = "";

      circleDropdown.option("no layer", "none");

      for(let i = 0; i < circles.length; i++) {
        circleDropdown.option("text " + (i + 1), String(i));
      }
    }
  }
  syncDropdownLabel();
}

function mouseInsideCanvas() {
  return (
    mouseX >= 0 &&
    mouseX <= width &&
    mouseY >= 0 &&
    mouseY <= height
  );
}

function mousePressed() {
  if (!mouseInsideCanvas()) return;

  // SHIFT = drag möglich
  for (let i = circles.length - 1; i >= 0; i--) {
    let c = circles[i];
    let d = dist(mouseX, mouseY, c.x, c.y);

    if (d < c.radius * c.radiusslider && keyIsDown(SHIFT)) {
      c.drag = true;
      return;
    }
  }
// Verhindert klicks auf UI-Panel 
  if (mouseIsPanel()) return;
// Neuen Kreis erstellen
  let newCircle = new CircularText(
    myInput.value() || "typography",
    mouseX,
    mouseY,
// werte aus vorschau übernehmen
    previewCircle.radius,
    previewCircle.speed,
    previewCircle.direction,
    previewCircle.font,
    previewCircle.motionX,
    previewCircle.motionY,
    previewCircle.spacingWidth,
    previewCircle.spacingHeight,
    {
      c1: colorPicker.value(),
      c2: colorPicker2.value()
    }
  );
    newCircle.size = previewCircle.size;
    newCircle.radiusslider = previewCircle.radiusslider
//Neuer kreis ins array
  circles.push(newCircle);
// Neuen kreis direkt als ausgewählt setzen
  selectedCircle = circles.length - 1;
//Dropdown UI aktualisieren
  circleDropdown.option("text " + circles.length, String(selectedCircle));
  circleDropdown.value(String(selectedCircle));
// UI label synchronisieren
  syncDropdownLabel();
}

function mouseReleased() {
  for(let c of circles) {
    c.drag = false;
  }
}

function drawCanvasFrame() {
  push(); // aktuellen Transformationszustand sichern
  translate((windowWidth - width) / 2, (windowHeight - height) / 2); // Canvas ins fenster zentrieren
}

function saveImage() {
  let img = get(0, 0, width, height);
  save(img, 'design_rotira.png');
}

class CircularText {
  constructor(
    txt,
    x,
    y,
    radius,
    speed,
    direction,
    font,
    motionX,
    motionY,
    spacingWidth,
    spacingHeight,
    col
  ) {
    this.txt = txt;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.speed = speed;
    this.direction = direction;
    this.font = font;
    this.col = col;
    this.size = 1;
    this.radiusslider = 1;
    this.drag = false;
// Defaults falls undefined
    this.motionX = motionX ?? 1;
    this.motionY = motionY ?? 1;
    this.spacingWidth = spacingWidth ?? 1;
    this.spacingHeight = spacingHeight ?? 1;
  }

  draggable() {
    // wenn drag aktiv, position aktualisieren
    if(this.drag) {
      this.x = mouseX;
      this.y = mouseY;
    }
  }

  display() {
  this.draggable();

  textFont(this.font);
  textSize(this.radius * this.size);

  let r = this.radius * this.radiusslider;
  let step = TWO_PI / this.txt.length;
// basisfarben der buchstaben basierend auf gradient
  let baseColors = chroma
    .scale([this.col.c1, this.col.c2])
    .colors(this.txt.length);

  for (let i = 0; i < this.txt.length; i++) {
//animation
    let angle = t * this.speed * this.direction + i * step;
 // Kreisbewegung und Streckung
    let x = this.x + sin(angle * this.motionX) * r * this.spacingWidth;
    let y = this.y + cos(angle * this.motionY) * r * this.spacingHeight;

// base color
    let c = chroma(baseColors[i]);

// alive mode
    if (aliveColors) {
      let hueShift = (t * 40 + i * 15) % 360;
      let hsl = c.hsl();
      c = chroma.hsl((hsl[0] + hueShift) % 360, hsl[1], hsl[2]);
    }

    push();
    translate(x, y);
    rotate(angle + HALF_PI);

    fill(c.hex());
    text(this.txt[i], 0, 0);

    pop();
    }
  }
}

function createGUI() {
  guiHolder = createDiv().class('guiHolder');

    createDiv('rotira')
    .parent(guiHolder)
    .class('guiTitle');

  // buttons
let buttonGrid = createDiv()
  .parent(guiHolder)
  .class('buttonGrid');

    // about info
let infoButton = createButton('');
infoButton.parent(buttonGrid);
infoButton.attribute('title', 'About');

createImg('assets/info.svg', 'info')
  .parent(infoButton)
  .class('icon');

infoButton.mousePressed(() => {
  if (aboutOverlay) {
    aboutOverlay.removeClass('hidden');
    aboutOverlay.addClass('visible');
  }
});

    // reset canvas
let resetButton = createButton('');
resetButton.parent(buttonGrid);

createImg('assets/reset.svg', 'reset')
  .parent(resetButton)
  .class('icon');

resetButton.mousePressed(() => {
  location.reload();
});

  //export image
exportButton = createButton('');
exportButton.parent(buttonGrid);
exportButton.mousePressed(saveImage);

createImg('assets/save.svg', 'save')
  .parent(exportButton)
  .class('icon');

// record
let recordRow = createDiv()
  .parent(buttonGrid)
  .class('recordRow');

recordButton = createButton('')
  .parent(recordRow);

recordIcon = createImg('assets/record.svg', 'record')
  .parent(recordButton)
  .class('iconRecord');

recordLabel = createSpan('00:00:00')
  .parent(recordRow)
  .class('recordLabel');

  recordButton.mousePressed(toggleRecording);

recordLabel.style('visibility', 'hidden');

// about overlay
aboutOverlay = createDiv()
  .parent(select('body'))
  .class('aboutOverlay hidden');

let aboutCard = createDiv()
  .parent(aboutOverlay)
  .class('aboutCard');

let closeButton = createButton('');
closeButton.parent(aboutCard);
closeButton.class('aboutClose');

createImg('assets/close.svg', 'close')
  .parent(closeButton)
  .class('icon');

closeButton.mousePressed(() => {
  aboutOverlay.removeClass('visible');
  aboutOverlay.addClass('hidden');
});

// DESCRIPTION
createDiv(`
ROTIRA is a generative typography tool for creating <br> animated circular text compositions.  
Each click creates a new text layer that moves, rotates and evolves over time.
`)
.parent(aboutCard)
.class('aboutText');

// HOW TO
createDiv('How to use')
  .parent(aboutCard)
  .class('aboutTitle');

createDiv(`
* Click on the canvas → create a new text layer<br>
* Choose a ratio to adjust the canvas size<br>
* Type in the input field → change text<br>
* Drag with SHIFT → move layers<br>
* Select layers from dropdown → edit and delete individually<br>
* Pick colors for text and background<br>
* Toggle animation modes → alive / gradient motion<br>
* Use sliders → control trace, size, motion, radius and speed<br>
* Use or hide preview → live mouse-following text<br>
* Reset → restart the canvas
`)
.parent(aboutCard)
.class('aboutText');

// EXPORT
createDiv('Export & Record')
  .parent(aboutCard)
  .class('aboutTitle');

createDiv(`
Save → export image (PNG)<br>
Record → capture animation as video (WebM)
`)
.parent(aboutCard)
.class('aboutText');

// TIP
createDiv('Tip')
  .parent(aboutCard)
  .class('aboutTitle');

createDiv(`
Combine multiple layers and experiment with extreme settings to discover unexpected motion patterns.
`)
.parent(aboutCard)
.class('aboutText');

aboutOverlay.mousePressed((event) => {
  if (event.target === aboutOverlay.elt) {
    aboutOverlay.removeClass('visible');
    aboutOverlay.addClass('hidden');
  }
});

//show hide preview
  let previewRow = createDiv()
  .parent(guiHolder)
  .class('toggleRow');

createSpan('preview')
  .parent(previewRow)
  .class('label');

previewCheckbox = createCheckbox('', true)
  .parent(previewRow);

previewCheckbox.changed(function () {
  previewOn = this.checked();
});

//hintergrundfarbe
let bgRow = createDiv()
  .parent(guiHolder)
  .class('toggleRow');

createSpan('background color')
  .parent(bgRow)
  .class('label');

bgColorPicker = createColorPicker('#ffffff')
  .parent(bgRow);

bgColorPicker.input(function () {
  bgColor = this.value();
});
//trace
createDiv('trace effect')
  .parent(guiHolder)
  .class('label');

let traceRow = createDiv()
  .parent(guiHolder)
  .style('display', 'flex')
  .style('align-items', 'center')
  .style('gap', '10px');

bgSlider = createSlider(0, 255, 10, 1)
  .parent(traceRow);

let traceInput = createInput('10')
  .parent(traceRow)
  .style('width', '60px');

traceInput.input(() => {
  let val = parseFloat(traceInput.value());
// nur gültige Zahlen übernehmen
  if (!isNaN(val)) {
    bgSlider.value(val);
  }
});

bgSlider.input(() => {
  let val = bgSlider.value();
  traceInput.value(val);
});

   //ratio 
 ratioRow = createDiv()
  .parent(guiHolder)
  .class('guiRow');

createSpan('ratio')
  .parent(ratioRow)
  .class('label');

ratioDropdown = createSelect()
  .parent(ratioRow);

for (let r of ratios) {
  ratioDropdown.option(r.label, r.ratio);
}
// Debug: verfügbare Ratio-Labels ausgeben
ratioDropdown.selected(String(currentRatio));
console.log('ratio options loaded:', ratios.map(r=>r.label));

// änderung Canvas neu skalieren
ratioDropdown.changed(function() {
  currentRatio = parseFloat(this.value());
  resizeCanvasToRatio(currentRatio);
});

//trennlinie
let separator = createDiv()
  .parent(guiHolder)
  .class('separator');

// circle dropdown
let circleRow = createDiv()
  .parent(guiHolder)
  .class('guiRow');

createSpan('layer')
  .parent(circleRow)
  .class('label');

let circleControls = createDiv()
  .parent(circleRow)
  .class('layerControls');

circleDropdown = createSelect()
  .parent(circleControls);

circleDropdown.option("no layer", "none");

circleDropdown.changed(circleDropdownChanged);

// delete layer button next to dropdown
deleteButton = createButton('')
  .parent(circleControls);
deleteButton.mousePressed(deleteCircle);

createImg('assets/delete.svg', 'delete')
  .parent(deleteButton)
  .class('iconRecord');

// color picker 
let colorRow = createDiv()
  .parent(guiHolder)
  .class('colorRow');

gradientBox = createDiv()
  .parent(colorRow)
  .class('gradientBox');

// original color pickers (unsichtbar)
colorPicker = createColorPicker('#002aff').hide();
colorPicker2 = createColorPicker('#b3deff').hide();

// zwei klickbare Zonen
let leftZone = createDiv()
  .parent(gradientBox)
  .class('gradientZone left');

let rightZone = createDiv()
  .parent(gradientBox)
  .class('gradientZone right');

// events
leftZone.mousePressed(() => {
  colorPicker.elt.click();
});
rightZone.mousePressed(() => {
  colorPicker2.elt.click();
});
colorPicker.input(() => {
  gradientState.c1 = colorPicker.value();
  updateGradient();
  getActiveTarget().col.c1 = gradientState.c1;
});

colorPicker2.input(() => {
  gradientState.c2 = colorPicker2.value();
  updateGradient();
  getActiveTarget().col.c2 = gradientState.c2;
});

// animated gradient
let animatedGradientRow = createDiv()
  .parent(guiHolder)
  .class('toggleRow');

createSpan('animated gradient')
  .parent(animatedGradientRow)
  .class('label');

let animatedGradientCheckbox = createCheckbox('', false)
  .parent(animatedGradientRow);

animatedGradientCheckbox.changed(function () {
  animatedGradient = this.checked();
});

//alive colors
let aliveRow = createDiv()
  .parent(guiHolder)
  .class('toggleRow');

createSpan('rainbow mode')
  .parent(aliveRow)
  .class('label');

let aliveCheckbox = createCheckbox('', false)
  .parent(aliveRow);

aliveCheckbox.changed(function () {
  aliveColors = this.checked();
});

  // text input
  myInput = createInput('type your text')
    .parent(guiHolder)
    .attribute('placeholder', 'type your text');

myInput.input(function () {

  if (selectedCircle == -1) {
    previewCircle.txt = this.value();
  } else {
    circles[selectedCircle].txt = this.value();
  }
});

  // fonts dropdown menu
let fontRow = createDiv()
  .parent(guiHolder)
  .class('guiRow');

createSpan('font')
  .parent(fontRow)
  .class('label');

dropdown = createSelect()
  .parent(fontRow);

  dropdown.option('Roboto Mono');
  dropdown.option('Codystar');
  dropdown.option('Anton');
  dropdown.option('Dancing Script');
  dropdown.option('Lobster');
  dropdown.option('Montserrat');
  dropdown.option('Playfair Display');
  dropdown.option('Michroma');
  dropdown.option('Barriecito');
  dropdown.option('Host Grotesk');

  // standard font
dropdown.selected('Roboto Mono');
selectedFont = 'Roboto Mono';

  dropdown.changed(fontSelectedEvent);

// sliders
// text size
createDiv('font size')
  .parent(guiHolder)
  .class('label');

let sizeRow = createDiv()
  .parent(guiHolder)
  .style('display', 'flex')
  .style('align-items', 'center')
  .style('gap', '10px');

sizeSlider = createSlider(0.05, 20, 1, 0.01)
  .parent(sizeRow);

let sizeInput = createInput('1')
  .parent(sizeRow)
  .style('width', '60px');

sizeInput.input(() => {
  let val = parseFloat(sizeInput.value());

  if (!isNaN(val)) {
    sizeSlider.value(val);
    getActiveTarget().size = val;
  }
});

sizeSlider.input(() => {
  let val = sizeSlider.value();
  sizeInput.value(val);
  getActiveTarget().size = val;
});

    //trennlinie
separator = createDiv()
  .parent(guiHolder)
  .class('separator');

let motionGrid = createDiv()
  .parent(guiHolder)
  .class('sliderGrid2x2');

// motion X
let motionXCell = createDiv()
  .parent(motionGrid)
  .class('gridCell');

createDiv('x-frequency')
  .parent(motionXCell)
  .class('label');

let motionXRow = createDiv()
  .parent(motionXCell)
  .style('display', 'flex')
  .style('align-items', 'center')
  .style('gap', '10px');

motionXSlider = createSlider(1, 50, 1, 1)
  .parent(motionXRow);

let motionXInput = createInput('1')
  .parent(motionXRow)
  .style('width', '60px');

motionXInput.input(() => {
  let val = parseFloat(motionXInput.value());

  if (!isNaN(val)) {
    motionXSlider.value(val);
    getActiveTarget().motionX = val;
  }
});

motionXSlider.input(() => {
  let val = motionXSlider.value();
  motionXInput.value(val);
  getActiveTarget().motionX = val;
});

// motion Y
let motionYCell = createDiv()
  .parent(motionGrid)
  .class('gridCell');

createDiv('y-frequency')
  .parent(motionYCell)
  .class('label');

let motionYRow = createDiv()
  .parent(motionYCell)
  .style('display', 'flex')
  .style('align-items', 'center')
  .style('gap', '10px');

motionYSlider = createSlider(1, 50, 1, 1)
  .parent(motionYRow);

let motionYInput = createInput('1')
  .parent(motionYRow)
  .style('width', '60px');

motionYInput.input(() => {
  let val = parseFloat(motionYInput.value());

  if (!isNaN(val)) {
    motionYSlider.value(val);
    getActiveTarget().motionY = val;
  }
});

motionYSlider.input(() => {
  let val = motionYSlider.value();
  motionYInput.value(val);
  getActiveTarget().motionY = val;
});

// spacing width
let spacingWidthCell = createDiv()
  .parent(motionGrid)
  .class('gridCell');

createDiv('x-amplitude')
  .parent(spacingWidthCell)
  .class('label');

let spacingWidthRow = createDiv()
  .parent(spacingWidthCell)
  .style('display', 'flex')
  .style('align-items', 'center')
  .style('gap', '10px');

spacingWidthSlider = createSlider(0, 20, 1, 0.1)
  .parent(spacingWidthRow);

let spacingWidthInput = createInput('1')
  .parent(spacingWidthRow)
  .style('width', '60px');

spacingWidthInput.input(() => {
  let val = parseFloat(spacingWidthInput.value());

  if (!isNaN(val)) {
    spacingWidthSlider.value(val);
    getActiveTarget().spacingWidth = val;
  }
});

spacingWidthSlider.input(() => {
  let val = spacingWidthSlider.value();
  spacingWidthInput.value(val);
  getActiveTarget().spacingWidth = val;
});

// spacing height
let spacingHeightCell = createDiv()
  .parent(motionGrid)
  .class('gridCell');

createDiv('y-amplitude')
  .parent(spacingHeightCell)
  .class('label');

let spacingHeightRow = createDiv()
  .parent(spacingHeightCell)
  .style('display', 'flex')
  .style('align-items', 'center')
  .style('gap', '10px');

spacingHeightSlider = createSlider(0, 20, 1, 0.1)
  .parent(spacingHeightRow);

let spacingHeightInput = createInput('1')
  .parent(spacingHeightRow)
  .style('width', '60px');

spacingHeightInput.input(() => {
  let val = parseFloat(spacingHeightInput.value());

  if (!isNaN(val)) {
    spacingHeightSlider.value(val);
    getActiveTarget().spacingHeight = val;
  }
});

spacingHeightSlider.input(() => {
  let val = spacingHeightSlider.value();
  spacingHeightInput.value(val);
  getActiveTarget().spacingHeight = val;
});

// speed
createDiv('speed')
  .parent(guiHolder)
  .class('label');

let speedRow = createDiv()
  .parent(guiHolder)
  .style('display', 'flex')
  .style('align-items', 'center')
  .style('gap', '10px');

speedSlider = createSlider(0, 100, 1, 0.1)
  .parent(speedRow);

let speedInput = createInput('1')
  .parent(speedRow)
  .style('width', '60px');

speedInput.input(() => {
  let val = parseFloat(speedInput.value());

  if (!isNaN(val)) {
    speedSlider.value(val);
    getActiveTarget().speed = val;
  }
});

speedSlider.input(() => {
  let val = speedSlider.value();
  speedInput.value(val);
  getActiveTarget().speed = val;
});

// radius
createDiv('radius')
  .parent(guiHolder)
  .class('label');

let radiusRow = createDiv()
  .parent(guiHolder)
  .style('display', 'flex')
  .style('align-items', 'center')
  .style('gap', '10px');

radiusSlider = createSlider(0.05, 5, 1, 0.01)
  .parent(radiusRow);

let radiusInput = createInput('1')
  .parent(radiusRow)
  .style('width', '60px');

radiusInput.input(() => {
  let val = parseFloat(radiusInput.value());

  if (!isNaN(val)) {
    radiusSlider.value(val);
    getActiveTarget().radiusslider = val;
  }
});

radiusSlider.input(() => {
  let val = radiusSlider.value();
  radiusInput.value(val);
  getActiveTarget().radiusslider = val;
});

updateGradient();
}

function circleDropdownChanged() {
  selectedCircle = int(this.value());

  if (selectedCircle === -1 || !circles[selectedCircle]) {
    selectedCircle = -1;
    return;
  }

  let c = circles[selectedCircle];

  gradientState.c1 = c.col.c1;
  gradientState.c2 = c.col.c2;
  updateGradient();

  myInput.value(c.txt);
  selectedFont = c.font;
  dropdown.selected(c.font);
  speedSlider.value(c.speed);
  radiusSlider.value(c.radiusslider);
  sizeSlider.value(c.size);
  motionXSlider.value(c.motionX);
  motionYSlider.value(c.motionY);
  spacingWidthSlider.value(c.spacingWidth);
  spacingHeightSlider.value(c.spacingHeight);
  colorPicker.value(c.col.c1);
  colorPicker2.value(c.col.c2);
  selectedFont = c.font;
  dropdown.selected(c.font);

  syncDropdownLabel();
}

function refreshRatioDropdown() {
  // dropdown leeren
  ratioDropdown.elt.innerHTML = "";
// optionen neu hinzufügen
  for (let r of ratios) {
    ratioDropdown.option(r.label, r.ratio);
  }
//aktueller wert
  ratioDropdown.selected(String(currentRatio));
// zeigt alle geladenen Optionen im Console-Log
  console.log('refreshRatioDropdown populated:', ratios.map(r=>r.label));
}

function syncDropdownLabel() {
  if (selectedCircle === -1) {
    circleDropdown.selected("-1");
  } else {
    circleDropdown.selected(String(selectedCircle));
  }
}

function toggleRecording() {
  if (!isRecording) {
    startRecording();
  } else {
    stopRecording();
  }
}

function stopRecording() {
  isRecording = false;
  clearInterval(recordingInterval);

  capture.stop();

  recordIcon.attribute('src', 'assets/record.svg');
  recordLabel.style('visibility', 'hidden');
  recordLabel.html("00:00:00");
}

function startRecording() {
  capture.start({
    format: "webm",
    framerate: 60,
    quality: 1,
    width: width,
    height: height,
    disableUi: true
  });
  
  isRecording = true;
  recordingStartTime = Date.now();

  recordIcon.attribute('src', 'assets/stop.svg');
  recordLabel.style('visibility', 'visible');

  recordingInterval = setInterval(updateRecordingTime, 100);
}

function updateRecordingTime() {
  // berechnet vergangene zeit seit start der aufnahme
  let elapsed = Date.now() - recordingStartTime;
// umwandlung in minuten, sekunden und millisekunden
  let minutes = Math.floor(elapsed / 60000);
  let seconds = Math.floor((elapsed % 60000) / 1000);
  let ms = Math.floor((elapsed % 1000) / 10);
// aktualisiert das label
  recordLabel.html(
    `${nf(minutes, 2)}:${nf(seconds, 2)}:${nf(ms, 2)}`
  );
}

function mouseIsPanel() {
  let rect = guiHolder.elt.getBoundingClientRect();
  return (
    mouseX + canvas.position().x >= rect.left &&
    mouseX + canvas.position().x <= rect.right &&
    mouseY + canvas.position().y >= rect.top &&
    mouseY + canvas.position().y <= rect.bottom
  );
}
// aktualisiert den gradient im UI
function updateGradient() {
  gradientBox.style(
    'background',
    `linear-gradient(90deg, ${gradientState.c1}, ${gradientState.c2})`
  );
}