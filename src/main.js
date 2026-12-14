import { InferenceSession, Tensor } from "onnxruntime-web";

// 1. Grab HTML elements
// left grid
const imageInput = document.getElementById('imageInput');
const galleryInput = document.getElementById('galleryInput');
const previewImage = document.getElementById('previewImage');
const runBtn = document.getElementById('runBtn');
const outputText = document.getElementById('outputText');
const canvas = document.getElementById('outputCanvas');
const clearBtn = document.getElementById('clearBtn');
const tbodyTiles1 = document.getElementById('tbodyTiles1');
// right grid
const imageInput2 = document.getElementById('imageInput2');
const galleryInput2 = document.getElementById('galleryInput2');
const previewImage2 = document.getElementById('previewImage2');
const runBtn2 = document.getElementById('runBtn2');
const outputText2 = document.getElementById('outputText2');
const canvas2 = document.getElementById('outputCanvas2');
const tbodyTiles2 = document.getElementById('tbodyTiles2');
// calculation 
const calBtn = document.getElementById('calBtn');
const editDiv = document.getElementById('editDiv');
const tiles1 = document.getElementById('tiles1');
const editTiles1 = document.getElementById('editTiles1');
const editDiv2 = document.getElementById('editDiv2');
const tiles2 = document.getElementById('tiles2');
const editTiles2 = document.getElementById('editTiles2');
const calDiv = document.getElementById('calculation');
const outputScore = document.getElementById('outputScore');
const seatInput = document.getElementById('seatInput');
const roundInput = document.getElementById('roundInput');

const tbody = document.getElementById('tbody');

const testLog = document.getElementById('testLog');
//  define some of the constant 
const winds = ['winde', 'winds', 'windw', 'windn'];
const dragons = ['dragong', 'dragonr', 'dragonw'];
const winds_dragons = [...winds, ...dragons];
const flowers = ['flower1','flower2', 'flower3', 'flower4'];
const seasons = ['season1', 'season2', 'season3', 'season4'];
const one_nine = ['bam1','bam9','crak1','crak9','dot1','dot9'];
const type_list = ['bam', 'crak', 'dot'];

// define edit tile table number of columns 
const maxCol = 5;

// define model classes
// class name out put from model
const class_names = ['1B', '1C', '1D', '1F', '1S', '2B', '2C', '2D', '2F', '2S', '3B', '3C', '3D', '3F', '3S', '4B', '4C', '4D', '4F', '4S', '5B', '5C', '5D', '6B', '6C', '6D', '7B', '7C', '7D', '8B', '8C', '8D', '9B', '9C', '9D', 'EW', 'GD', 'NW', 'RD', 'SW', 'WD', 'WW']
// corresponding class name used in the app
const class_names2 = ['bam1', 'crak1', 'dot1', 'flower1', 'season1', 'bam2', 'crak2', 'dot2', 'flower2', 'season2', 'bam3', 'crak3', 'dot3', 'flower3', 'season3', 'bam4',   'crak4', 'dot4', 'flower4', 'season4', 'bam5', 'crak5', 'dot5', 'bam6', 'crak6', 'dot6', 'bam7', 'crak7', 'dot7', 'bam8', 'crak8', 'dot8', 'bam9', 'crak9', 'dot9',   'winde', 'dragong', 'windn', 'dragonr', 'winds', 'dragonw', 'windw']

// 2. Load the photo/image into the <img> tag
imageInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;
  preparePreview(file, tiles1, editDiv, canvas, previewImage, runBtn, outputText);
  clearBtn.disabled = false; // Enable button once image is fully decoded in case it's actually no shown tiles at all    
});

// 2.1 Load the galary image into the <img> tag
galleryInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;
  preparePreview(file, tiles1, editDiv, canvas, previewImage, runBtn, outputText);
  clearBtn.disabled = false; // Enable button once image is fully decoded in case it's actually no shown tiles at all    
});

function preparePreview(file, tiles, editDiv, canvas, previewImage, runBtn, outputText) {
  // clear previous output
    testLog.style.display = 'none';  // reset test log
    testLog.textContent = "";  // reset test log
    tbody.replaceChildren();   // reset score result table
    outputScore.textContent = "";
    tiles.textContent = "";            
    editDiv.style.display = "none";    
    calculation.style.display = "none";
    //const ctx = canvas.getContext('2d');
    // Clear the entire canvas
    //ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.width=200;  // shrink internal drawing buffer
    canvas.height=150;
    canvas.style.width=200;   // change display too
    canvas.style.height=150;
    // display new image
    previewImage.src = URL.createObjectURL(file);
    previewImage.style.display = 'block';
    previewImage.onload = () => {
    runBtn.disabled = false; // Enable button once image is fully decoded
    outputText.textContent = 'Image ready. Click "Process Image".';
  };

}

imageInput2.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;
  preparePreview(file, tiles2, editDiv2, canvas2, previewImage2, runBtn2, outputText2);
  calBtn.disabled = true; // disable calculation until image has been processed  
});

// 2.1 Load the galary image into the <img> tag
galleryInput2.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;
  preparePreview(file, tiles2, editDiv2, canvas2, previewImage2, runBtn2, outputText2);
  calBtn.disabled = true; // disable calculation until image has been processed   
});

// 3. Call runBrowserPipeline when the button is clicked
runBtn.addEventListener('click', async () => {
  try {
    outputText.textContent = 'Running ONNX model...';
    outputScore.textContent = "";
    const detections = await runBrowserPipeline(previewImage, class_names, "l");       
    // Display your calculated result in the HTML
    const labels = extractLabel(previewImage, detections, class_names2);    
    tiles1.textContent = JSON.stringify(labels);
    editTiles1.textContent = tilesFormatText(labels); 
    tilesTable(1);
    editDiv.style.display = 'block';
    if (tiles2.textContent != "") {
      calDiv.style.display = 'block';    
      calBtn.disabled = false; // Enable button 
    }
    //editTiles1.value = JSON.stringify(labels);    
    outputText.textContent = 'Image scan completed';    
  } catch (err) {
    console.error(err);
    outputText.textContent = `Error: ${err.message}`;
  }
});

runBtn2.addEventListener('click', async () => {
  try {
    outputText2.textContent = 'Running ONNX model...';
    outputScore.textContent = "";
    const detections = await runBrowserPipeline(previewImage2, class_names, "r");       
    // Display your calculated result in the HTML
    const labels = extractLabel(previewImage2, detections, class_names2);    
    tiles2.textContent = JSON.stringify(labels);
    editTiles2.textContent = tilesFormatText(labels); 
    tilesTable(2);
    editDiv2.style.display = 'block';    
    //editTiles2.value = JSON.stringify(labels);   
    outputText2.textContent = 'Image scan completed';
    calDiv.style.display = 'block';    
    calBtn.disabled = false; // Enable button 
  } catch (err) {
    console.error(err);
    outputText2.textContent = `Error: ${err.message}`;
  }
});

clearBtn.addEventListener('click', async () => {
  try {
    imageInput.value="";  
    previewImage.src = "";
    previewImage.style.display = 'none';
    runBtn.disabled = true;
    outputText.textContent = 'Upload an image to start or skip to main tiles';
    tiles1.textContent = "";
    editDiv.style.display = "none";
    //const ctx = canvas.getContext('2d');
    // Clear the entire canvas
    //ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.width=200;  // shrink internal drawing buffer
    canvas.height=150;
    canvas.style.width=200;   // change display too
    canvas.style.height=150;
  } catch (err) {
    console.error(err);
    outputText.textContent = `Error: ${err.message}`;
  }
});

editTiles1.addEventListener('input', (event) => {
  tiles1.textContent =  event.target.value;
});

/* editTiles2.addEventListener('input', (event) => {
  tiles2.textContent =  event.target.value;
});
*/
/*
tiles2.addEventListener('change', (event) => {
  editTiles2.textContent =  tilesTable(tiles2.textContent);
});
*/

//4. Call calculateScore when the button is clicked
calBtn.addEventListener('click', async () => {
  try {
    testLog.textContent = '';  // reset test log
    testLog.style.display = 'none';  // reset test log
    outputScore.style.color = '';
    outputScore.textContent = 'Calculating score...';
    const shownText = tiles1.textContent;
    const hiddenText = tiles2.textContent;
    const [valid, resultRule, score] = calculateScore(shownText, hiddenText);    
    if (valid) {
      outputScore.style.color = '#28a745';
      outputScore.textContent = "calculation completed. \nTotal score: " + String(score);
      scoreTable(resultRule);
    } else {
      outputScore.style.color = '#d9534f';
      outputScore.textContent = "calculation failed. \nCheck the test log below";
      testLog.style.display = 'block';
    }
  } catch (err) {
    console.error(err);
    outputScore.style.color = '#d9534f';
    outputScore.textContent = `Error: ${err.message}`;
  }
});


async function runBrowserPipeline(source, class_names, section="r") {
  /**
   * letterbox pads better than stretching image
 * 1. Pre-processing: Letterbox pads the image to 480x480 (preserving aspect ratio)
 *    Returns both the input tensor and the padding metadata needed to unscale boxes.
 */
  const modelSize = 480;
  const origWidth = source.naturalWidth || source.width;
  const origHeight = source.naturalHeight || source.height;

// Calculate uniform scale factor to fit within 480x480
  const scale = Math.min(modelSize / origWidth, modelSize / origHeight);
  const newWidth = Math.round(origWidth * scale);
  const newHeight = Math.round(origHeight * scale);

  // Calculate padding offsets to center the image
  const padX = (modelSize - newWidth) / 2;
  const padY = (modelSize - newHeight) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = modelSize;
  canvas.height = modelSize;
  const ctx = canvas.getContext("2d");

  // Fill background with standard YOLO letterbox gray (114, 114, 114)
  ctx.fillStyle = "rgb(114, 114, 114)";
  ctx.fillRect(0, 0, modelSize, modelSize);

// Draw the scaled image centered on the canvas
  ctx.drawImage(source, padX, padY, newWidth, newHeight);

  const imgData = ctx.getImageData(0, 0, modelSize, modelSize).data;
  const float32Data = new Float32Array(3 * modelSize * modelSize);
  const pixelCount = modelSize * modelSize;

  // Convert RGBA (HWC) to normalized RGB (CHW)
  for (let i = 0; i < pixelCount; i++) {
    float32Data[i] = imgData[i * 4] / 255.0; // R
    float32Data[pixelCount + i] = imgData[i * 4 + 1] / 255.0; // G
    float32Data[2 * pixelCount + i] = imgData[i * 4 + 2] / 255.0; // B
  }

  const letterBox = [scale, padX, padY, origWidth, origHeight];
    
  // 2. RUN ONNX INFERENCE IN BROWSER
  // Use 'webgpu' or 'webgl' for GPU acceleration, or 'wasm' for CPU
  const session = await InferenceSession.create('./model/my_model.onnx', {
    executionProviders: ['wasm'] 
  });

  const tensor = new Tensor("float32", float32Data, [1, 3, modelSize, modelSize]); // create tensor from the image data to match ONNX model's expected format  
  const results = await session.run({ images: tensor });

  // 3. PROGRAM CALCULATIONS ON THE RESULT  
  const outputTensor = results[session.outputNames[0]];

  // 3. Get final scaled detections
  const detections = processYoloOutput(outputTensor, letterBox);
  drawDetections(source, detections, class_names, section);  
  return detections;
};

function processYoloOutput(
  outputTensor,
  letterBoxInfo,
  confThreshold = 0.5,
  iouThreshold = 0.45
) {
  const data = outputTensor.data;
  const [scale, padX, padY, origWidth, origHeight] = letterBoxInfo;
  const [, channels, numAnchors] = outputTensor.dims; // [1, 46, 4725]
  const numClasses = channels - 4;
  const candidates = [];
  
   
  for (let i = 0; i < numAnchors; i++) {
    let maxScore = 0;
    let classId = -1;

    for (let c = 0; c < numClasses; c++) {
      const score = data[(c + 4) * numAnchors + i];
      if (score > maxScore) {
        maxScore = score;
        classId = c;
      }
    }
    
    if (maxScore >= confThreshold) {
      
      const xc = data[0 * numAnchors + i];
      const yc = data[1 * numAnchors + i];
      const w = data[2 * numAnchors + i];
      const h = data[3 * numAnchors + i];

      // 1. Convert center-xywh to corner [x1, y1, x2, y2] in 480x480 space
      // 2. Subtract padding offsets (padX, padY)
      // 3. Divide by uniform scale factor and clamp to original image dimensions
      const x1 = Math.max(0, (xc - w / 2 - padX) / scale);
      const y1 = Math.max(0, (yc - h / 2 - padY) / scale);
      const x2 = Math.min(origWidth, (xc + w / 2 - padX) / scale);
      const y2 = Math.min(origHeight, (yc + h / 2 - padY) / scale);

      candidates.push({
        box: [x1, y1, x2, y2],
        score: maxScore,
        classId: classId,
      });
    }
  }

  return applyNMS(candidates, iouThreshold);
}

/**
 * 3. Non-Maximum Suppression (NMS)
 */
function applyNMS(boxes, iouThreshold) {
  boxes.sort((a, b) => b.score - a.score);
  const selected = [];

  while (boxes.length > 0) {
    const current = boxes.shift();
    selected.push(current);

    boxes = boxes.filter((other) => {
      if (current.classId !== other.classId) return true;
      return calculateIoU(current.box, other.box) < iouThreshold;
    });
  }
  return selected;
}

function calculateIoU(boxA, boxB) {
  const x1 = Math.max(boxA[0], boxB[0]);
  const y1 = Math.max(boxA[1], boxB[1]);
  const x2 = Math.min(boxA[2], boxB[2]);
  const y2 = Math.min(boxA[3], boxB[3]);

  const intersection = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const areaA = (boxA[2] - boxA[0]) * (boxA[3] - boxA[1]);
  const areaB = (boxB[2] - boxB[0]) * (boxB[3] - boxB[1]);

  return intersection / (areaA + areaB - intersection);
}

/**
 * Draws the original image and YOLO detection boxes onto a <canvas>
 * @param {HTMLCanvasElement} canvas - Target canvas element in your HTML
 * @param {HTMLImageElement|HTMLVideoElement} imageSource - Original image or video frame
 * @param {Array} detections - Output from processYoloOutputLetterbox()
 * @param {Array<string>} classNames - Optional array of class labels (e.g., COCO names)
 */
function drawDetections(imageSource, detections, classNames = [], section="r") {  
  let thisCanvas = canvas2;
  if (section != "r") {
    thisCanvas = canvas;
  }
  const origWidth = imageSource.width;
  const origHeight = imageSource.height;

  // Match canvas internal resolution to the original image
  thisCanvas.width = origWidth;
  thisCanvas.height = origHeight;

  const ctx = thisCanvas.getContext("2d");

  // 1. Draw the base image
  ctx.drawImage(imageSource, 0, 0, origWidth, origHeight);

  // Scale line thickness and font size dynamically for high-res images
  const lineWidth = Math.max(2, Math.round(Math.min(origWidth, origHeight) / 250));
  const fontSize = Math.max(14, Math.round(Math.min(origWidth, origHeight) / 40));
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.textBaseline = "top";

  // 2. Loop through each detection and render box + label
  detections.forEach(({ box, score, classId }) => {
    const [x1, y1, x2, y2] = box;
    const width = x2 - x1;
    const height = y2 - y1;

    // Pick a distinct color per class ID
    const color = `hsl(${(classId * 137.5) % 360}, 85%, 50%)`;

    // Draw bounding box
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(x1, y1, width, height);

    // Build label text (e.g., "person 89%")
    const labelName = classNames[classId] ?? `Class ${classId}`;
    const labelText = `${labelName} ${(score * 100).toFixed(0)}%`;

    // Measure text for background pill
    //const textMetrics = ctx.measureText(labelText);
    const textMetrics = ctx.measureText(labelName);
    const padding = 4;
    const labelWidth = textMetrics.width + padding * 2;
    const labelHeight = fontSize + padding * 2;

    // Keep label inside top edge of the canvas
    const labelY = y1 - labelHeight < 0 ? y1 : y1 - labelHeight;

    // Draw label background
    ctx.fillStyle = color;
    ctx.fillRect(x1, labelY, labelWidth, labelHeight);

    // Draw label text
    ctx.fillStyle = "#ffffff";
    //ctx.fillText(labelText, x1 + padding, labelY + padding);    
    ctx.fillText(labelName, x1 + padding, labelY + padding);
  });
};


function extractLabel(imageSource, detections, classNames = []) {  
// Loop through each detection and render box + label
  
//const values = [];
//  const keys = [];
  let tiles = []
  let tile = {};

  detections.forEach(({ box, score, classId }) => {
    const [x1, y1, x2, y2] = box;    
    // get label text and x top left x
    tile['id']= classNames[classId] ?? `Class ${classId}`;
    tile['x'] = x1;
    tile['y'] = y1;
    tiles.push(tile);    
    tile={};     
  });

  // Example items: [{ id: 1, x: 120, y: 52 }, { id: 2, x: 30, y: 50 }]
  const rowTolerance = 50; // Pixels of vertical slack to count as the "same row"

  const sorted = [...tiles].sort((a, b) => {
    // If vertical distance exceeds tolerance, sort top-to-bottom (Y)
    if (Math.abs(a.y - b.y) > rowTolerance) {
      return a.y - b.y;
    }
    // Otherwise, treat as the same row and sort left-to-right (X)
    return a.x - b.x;
  });
  const sortedValues = sorted.map(item => item.id);
  
  return sortedValues;
};

function scoreTable(jsonText) {
  const rows = JSON.parse(jsonText);
  
  let rule={};
  let ruleList=[];
  for (const row of rows) {
    for (const [key, value] of Object.entries(row)) {
      rule['name'] = key;
      rule['nameC'] =lookupScoreName(key);
      rule['score'] = value;
      ruleList.push(rule);
      rule={}
    }
  }

  tbody.replaceChildren(
    ...ruleList.map((row) => {      
      const tr = document.createElement('tr');

      const tdName = document.createElement('td');
      tdName.textContent = row.name;
      //makeEditableCell(tdName, row, 'name', 'text');

      const tdNameC = document.createElement('td');
      tdNameC.textContent = row.nameC;

      const tdScore = document.createElement('td');
      tdScore.textContent = row.score;

      tr.append(tdName, tdNameC, tdScore);
      return tr;
      
    })
  );

}

function tilesFormatText(labels) {
  //const maxCol=5;
  let myText = "";  
  let cIndex = 0;  
  for (const [i, t] of labels.entries()) {  
    cIndex = i % maxCol;  
    if (cIndex==0) {
      myText += '\n' + t;      
    } else {
      myText += ',' + t;
    }    
  }
  return myText;
}

function tilesTable(tile=2) {
  let labels=[];
  let tileTable = tbodyTiles2;
  if (tile == 1) {
    tileTable = tbodyTiles1;
    labels = JSON.parse(tiles1.textContent);
  } else {
    tileTable = tbodyTiles2;
    labels = JSON.parse(tiles2.textContent);
  }
  //const maxCol=5;  
    
  let cIndex = 0;
  let rows= [];
  let row = [];
  for (const [i, t] of labels.entries()) {  
    cIndex = i % maxCol;      
    if (cIndex==0) {      
      if (i!=0) {
        rows.push(row);
        row=[];
      }      
    } 
    row.push(t);
  }
  
  if (row.length != 0) {
    for (let j=cIndex+1; j<maxCol; j+=1) {
      row.push("");
    }
    rows.push(row);
  }
  row=[];
  
  tileTable.replaceChildren(
    ...rows.map((row, index) => {      
      const tr = document.createElement('tr');      
      for(let k=0; k<maxCol; k+=1) {
        const tdk = document.createElement('td');        
        tdk.textContent= row[k];
        makeEditableCell(index, tdk, row, k, 'text', tile);
        tr.append(tdk);
      }     
      return tr;      
    })
  );
}

function makeEditableCell(index, td, row, field, type = 'text', tile=2) {
  td.classList.add('editable');
  td.title = 'Click to edit';

  td.addEventListener('click', () => {
    if (td.querySelector('input')) return;

    const input = document.createElement('input');
    input.type = type;
    input.value = row[field];

    td.replaceChildren(input);
    input.focus();
    input.select();

    let committed = false;

    const commit = () => {
      if (committed) return;
      committed = true;

      const rawVal = input.value.trim();
      if (type === 'number') {
        const parsed = Number(rawVal);
        if (rawVal !== '' && !Number.isNaN(parsed)) {
          row[field] = parsed;
          saveTiles(index, row, field, tile);
        }
      } else if (rawVal !== '') {
        row[field] = rawVal.toLowerCase();
        saveTiles(index, row, field, tile);
      }
      tilesTable(tile);
    };

    const cancel = () => {
      if (committed) return;
      committed = true;
      tilesTable(tile);
    };

    input.addEventListener('blur', commit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commit();
      if (e.key === 'Escape') cancel();
    });
  });
}

function saveTiles(index, row, field, tile =2) {    
  let labels = [];
  if (tile == 1) {
    labels = JSON.parse(tiles1.textContent);
  } else {
    labels = JSON.parse(tiles2.textContent);
  }
  //const maxCol=5;
  let newIndex = index * maxCol + field;
  labels[newIndex] = row[field];
  if (tile==1) {
    tiles1.textContent = JSON.stringify(labels);
    editTiles1.textContent = tilesFormatText(labels);
  } else {
    tiles2.textContent = JSON.stringify(labels);
    editTiles2.textContent = tilesFormatText(labels);
  }
}


function calculateScore(shownText, hiddenText) {

// format all required information from the tiles
  const seat = seatInput.value;
  const round = roundInput.value;
  testLog.textContent += '\n seat :' + seat + ' round:' + round; 
  const flowerTiles = [...flowers, ...seasons];

  const hiddenTiles = JSON.parse(hiddenText);
  let shownTiles = JSON.parse("[]");  
  if (shownText != "") {    
    shownTiles = JSON.parse(shownText);  
  } 
  // extract flower and season tiles from shownTiles
  const flowerShow = shownTiles.filter(tile => flowerTiles.includes(tile));
  // extract non-flower/season tiles from shownTiles
  const leftTiles = shownTiles.filter(tile => !flowerTiles.includes(tile));
  


  const lastPiece = hiddenTiles.at(-1);  
  let allTiles = [];
  if (leftTiles.length == 0) {
    allTiles =[...hiddenTiles];
  } else {
    allTiles = [...leftTiles, ...hiddenTiles];  
  }
 
  let noOfGong = allTiles.length - 17;  
  if (noOfGong > 0) {
    if ((leftTiles.length % 3) != noOfGong) {          
      testLog.textContent += "\nerror number of tiles";
      return [false, "", 0];
    }
  }


  allTiles.sort();
  
// init result parameters
  let ruleSet = [];
  let score = 0;  
  let ruleId = "";
  let tmpRule = {};
  let result = "";
  
// start calculation
testLog.textContent += '\nstart calculation \nshown tiles:' + shownText + "\nhidden tiles:" + hiddenText;

  // find all flowers related rules and clear door
  const [flower_rule, clear_door, no_fs, all8Flowers] = flowerSeason(flowerShow, shownTiles, seat);  // return score for all flowers rule and flag clear door or not 
  ruleSet.push(flower_rule);
  score = score + Object.values(flower_rule).filter((v) => typeof v === "number").reduce((acc, v) => acc + v, 0);
  if (all8Flowers) {
    result = JSON.stringify(ruleSet);  
    return [true, result, score]; 
  }



  // find all wind and dragon related rules
  const [wind_rule, no_wind] = wind_dragon(winds, dragons, allTiles, seat, round);  // return score for all wind/dragon rules and flag no_wind or not
  let s = Object.values(wind_rule).filter((v) => typeof v === "number").reduce((acc, v) => acc + v, 0);
  if (s > 0) {    
    ruleSet.push(wind_rule);
    score = score + s;
  }

  // add score if no flowers AND wind/dragon
  
  if (no_wind && no_fs) {
    ruleId = "no-wind-flower"; 
    tmpRule = {};   
    s = lookupScore(ruleId);
    tmpRule[ruleId] = s
    score += s;
    ruleSet.push(tmpRule);
  }

  //check if 16 bat daap
  const [batDaapRule, isBatDaap] = batDaap(hiddenTiles, lastPiece);
  if (isBatDaap) {    
    ruleSet.push(batDaapRule);
    score = score + Object.values(batDaapRule).filter((v) => typeof v === "number").reduce((acc, v) => acc + v, 0);
    result = JSON.stringify(ruleSet);  
    return [true, result, score]; 
  }

   //check if 13 odds 
  const [odd13Rule, isOdd13] = odd13(hiddenTiles, lastPiece);
  if (isOdd13) {    
    ruleSet.push(odd13Rule);
    score = score + Object.values(odd13Rule).filter((v) => typeof v === "number").reduce((acc, v) => acc + v, 0);
    result = JSON.stringify(ruleSet);  
    return [true, result, score]; 
  }


  //check if it's lekuleku 
  const [lekuRule, isLeku] = lekuLeku(hiddenTiles, lastPiece);
  if (isLeku) {    
    ruleSet.push(lekuRule);
    score = score + Object.values(lekuRule).filter((v) => typeof v === "number").reduce((acc, v) => acc + v, 0);    
  }

  // check special pattern such as pure type, mix-1-type or lack-1-type or all odds
  const [specialRule, isOk] = specialPattern(flowerShow, allTiles);  
  s = Object.values(specialRule).filter((v) => typeof v === "number").reduce((acc, v) => acc + v, 0);    
  if (isOk && s>0) {
    ruleSet.push(specialRule);
    score = score + s
  }

  if (isLeku) {
    result = JSON.stringify(ruleSet);  
    return [true, result, score];  
  }
  // check only 1 hidden piece left (all other tiles on the shown list)
  if (hiddenTiles.length == 2) {
    ruleId = "1-hidden-piece"; 
    tmpRule = {};   
    s = lookupScore(ruleId);
    tmpRule[ruleId] = s
    score += s;
    ruleSet.push(tmpRule);
  }


  // other normal pattern
  let valid = true;
  const [success, bestRule, eyeTile, highestScore, msg, listP, listS, listWind] = handAnalysis(leftTiles, hiddenTiles, lastPiece, no_fs, no_wind, clear_door);
  if (msg != "") {
    testLog.textContent += '\nError : no score found';
    valid = false;
  } else {       
    if (highestScore > 0) {
      ruleSet = [...ruleSet, ...bestRule];
      score = score + highestScore;
    }
  }
  
  result = JSON.stringify(ruleSet);  
  return [valid , result, score];  
};

function handAnalysis(show, hidden, lastPiece, no_fs, no_wind, clear_door) {  // reminder hidden list includes the last piece
  // analyse the tiles and find if it's valid, if yes, return success, best rule, eyeTiles and highest score
  // initialize variables
  let rule = {};
  let ruleId = "";
  let bestRule = [];
  //let ruleSet = [];
  let success = false;
  
  let highestScore = -1;
  let listPung = [];
  let listSeq = [];
  let listWind = [];
  let listEye=[];
  let uniqueList = [];
  
  let hasSeq = false;
  let msg="";  
  let noOfGong = show.length + hidden.length - 17;
  
  if (noOfGong > 0) {
    if ((show.length % 3) == noOfGong) {
      ruleId = "gong";
      rule[ruleId] = noOfGong * lookupScore(ruleId);    
    }
    else {
      msg = "error number of tiles in shown lists";
      testLog.textContent += "\n" + msg;
      return [success, rule, "", 0, msg];
    }
  }

  // process pattern in 'show' tiles, remove winds and dragons from tiles
  let [valid, resultList, eyeTile, hasPung, newGong, listW] = removeWindDragon(show, noOfGong, "s");
  if (!valid) { // 
    msg = "error removing wind and dragon for hidden tiles";
    testLog.textContent += "\n" + msg;
    return [success, rule, eyeTile, highestScore, msg];
  }

  
  if (noOfGong < 0) { // 
    msg = "error : too few tiles" + String(noOfGong);
    testLog.textContent += "\n" + msg;
    return [success, rule, eyeTile, highestScore, msg];
  }

  if (!valid || newGong < 0) { // 
    msg = "error removing wind and dragon" + String(newGong);
    testLog.textContent += "\n" +  msg;
    return [success, rule, eyeTile, highestScore, msg];
  }

  noOfGong = newGong;
  //resultList.sort();  
  // function tileParse to split lists of bam, crak and dots into pung, and 
  let [validParse, listP, listS, remainList] = tileParse(resultList, noOfGong); 
  
  if (! validParse) { // error
    msg = "error processing shown tiles, no. of tiles left:" + String(remainList.length);
    testLog.textContent += "\n" + msg;
    return [success, rule, eyeTile, highestScore, msg];
  }
  // store result to parent lists
  listPung = [...listPung, ...listP];
  listSeq = [...listSeq, ...listS];
  listWind = [...listWind, ...listW];

  testLog.textContent += '\nPung lists found in shown tiles :' + JSON.stringify(listP);
  testLog.textContent += '\nSeq lists found in shown tiles :' + JSON.stringify(listS);
  testLog.textContent += '\nW or D lists found in shown tiles :' + JSON.stringify(listW) ;
  // after process shown tiles 

// process pattern in 'hidden' tiles, remove winds and dragons from 
  let hasPung2 = false;
  [valid, resultList, eyeTile, hasPung2, newGong, listW] = removeWindDragon(hidden, 0, "h");
  if (!valid) { // 
    msg = "error removing wind and dragon for hidden tiles";
    return [success, rule, eyeTile, highestScore, msg];
  }

  let possibleEye = [];
  if (eyeTile == "") {    
    // find all possible eye in the hidden list (count >=2)
    resultList.sort();  // sort only if it's hidden tiles
    uniqueList = [... new Set(resultList)];  // resultList is now without winds and dragons 
    for (const [i, t] of uniqueList.entries()) {
    //uniqueList.forEach((t, i) => {      
      let tCount = resultList.filter(item => item == t).length;
      if (tCount >=2) {
        possibleEye.push(t);
      }      
    };
    if (possibleEye.length==1) {
      eyeTile = possibleEye[0];
      resultList = removeTile(resultList, eyeTile, 2)   // remove t 2 times
    }      
  }

  //alert(possibleEye);
  // for each possible eye, remove eye from the list and check validity
  
  if (eyeTile != "") {
    resultList.sort();
    //alert('one pair of eye');
    //alert(resultList);
    [validParse, listP, listS, remainList] = tileParse(resultList, 0, listSeq, "h");     
    if (validParse) {
      //alert('valid');
      listPung = [...listPung, ...listP];
      listSeq = [...listSeq, ...listS];
      listWind = [...listWind, ...listW];

      testLog.textContent += '\nPung lists found in hidden tiles :' + JSON.stringify(listP);
      testLog.textContent += '\nSeq lists found in hidden tiles :' + JSON.stringify(listS);
      testLog.textContent += '\nW or D lists found in hidden tiles :' + JSON.stringify(listW) ;
      testLog.textContent += '\none possible eye case, start looking up score';
      [bestRule, highestScore]= tileScore(listPung, listSeq, listWind, listP, listS, eyeTile, lastPiece, no_fs, no_wind, clear_door);
      
    } else {
      eyeTile = "";   // flag error!!
    }
  } else {
    let thisRule = [];
    let thisScore = 0;
    let possibleP = [];
    let possibleS = [];
    let testP = [];
    let testS = [];    
    let hasValidEye = false;
    let multipleValid = 0;
    listWind = [...listWind, ...listW];
    testLog.textContent += '\nseveral possible eye case, start score calculation';
    for (const [i, t] of possibleEye.entries()) {
    //possibleEye.forEach((t,i) => {
      let trimList = removeTile(resultList, t, 2);  // remove eye
      trimList.sort();
      testLog.textContent += '\ntry using eye =' + t ;
      testLog.textContent += '\nstart to parse tiles :' + JSON.stringify(trimList);
      [validParse, possibleP, possibleS, remainList] = tileParse(trimList, 0, listSeq, "h"); // try for all possible eye      
      if (validParse) { 
        hasValidEye = true;
        multipleValid +=1;       
        testP = [...listPung, ...possibleP];
        testS = [...listSeq, ...possibleS]; 
        testLog.textContent += '\nvalid set, eye =' + t ;
        testLog.textContent += '\nPung lists found in hidden tiles :' + JSON.stringify(possibleP);
        testLog.textContent += '\nSeq lists found in hidden tiles :' + JSON.stringify(possibleS);
        testLog.textContent += '\nW or D lists found in hidden tiles :' + JSON.stringify(listW) ;
        
        [thisRule, thisScore] = tileScore(testP, testS, listWind, possibleP, possibleS, t, lastPiece, no_fs, no_wind, clear_door);
        
        testLog.textContent += '\nscore =' + String(thisScore) + JSON.stringify(thisRule);
        
        if (thisScore > highestScore || eyeTile == "") {   // this has higher score or it's the first time a valid eye found
          eyeTile = t;
          bestRule = [...thisRule];
          highestScore = thisScore;
        }
      } 
    };
    
  }

  if (eyeTile == "") { // error
    msg = "\nerror: no possible parse for a valid pattern";
    testLog.textContent += msg;
    return [success, rule, eyeTile, highestScore, msg];
  }
  
  success = true;
  if (rule != {}) {
   bestRule.push(rule);   
   highestScore += Object.values(rule).reduce((sum, val) => sum + val, 0);
  }
  return [success, bestRule, eyeTile, highestScore, msg, listPung, listSeq, listWind];
  // end processing shown tiles
}

function tileScore(listPung, listSeq, listWind, listP_h, listS_h, eyeTile, lastPiece, no_fs, no_wind, clear_door) {
  const listP = [...listPung];
  const listS = [...listSeq];
  const listW = [...listWind];

  const rule = {};
  const ruleSet = [];
  let ruleId = "";
  let score = 0;
  
  if (listP.length > 0 && listS.length == 0) {   // all pung only
    if (clear_door) {
      ruleId = "kangkang_wu";
      rule[ruleId] = lookupScore(ruleId) - lookupScore("clear_door");
    } else {
      ruleId = "pungpung_wu";
      rule[ruleId] = lookupScore(ruleId);
    }    
  }
  if (listP.length == 0 && listS.length > 0 && listW.length == 0) {   // all seq only
    if (no_fs && no_wind) {
      ruleId = "big-ping-wu";
      rule[ruleId] = lookupScore(ruleId) - lookupScore("no-fs") - lookupScore("no-wind") - lookupScore("no-wind-flower");
    } else {
      ruleId = "ping-wu";
      rule[ruleId] = lookupScore(ruleId);
    }    
  }

  if (eyeTile.slice(-1,) == '2' || eyeTile.slice(-1,) == '5' || eyeTile.slice(-1,) == '8') {
    ruleId = "good-eye";
    rule[ruleId] = lookupScore(ruleId);
  }

  if (listP_h.indexOf(lastPiece) > -1 || listW.indexOf(lastPiece) > -1) {
    ruleId = "last-pung";
    rule[ruleId] = lookupScore(ruleId);
  } else {
    const [isdokdok, ishalfdok] = checkSingleLastPiece(lastPiece, listS_h, eyeTile);
    if (isdokdok) {
      ruleId = "dokdok";
      rule[ruleId] = lookupScore(ruleId);
    } else {
      if (ishalfdok) {
        ruleId = "halfdok";
        rule[ruleId] = lookupScore(ruleId);
      }
    }
  }

  score = score + Object.values(rule).reduce((sum, val) => sum + val, 0);
  ruleSet.push(rule);
  
  let all19Possible = true;
  let [dRule, dScore, pureDragon] = checkDragon1To9(listSeq, false);   // scan all seqences (from both hidden and shown tiles) for dragon-seq
  if (dScore > 0) {
    ruleSet.push(dRule);
    score = score + Object.values(dRule).reduce((sum, val) => sum + val, 0);
    all19Possible = false;
  }
  if (pureDragon) {
    const [dRule1, dScore1, pureDragon] = checkDragon1To9(listS_h, true); //  scan hidden tiles only for hidden pure dragon
    if (dScore1 > 0) {
      ruleSet.push(dRule1);
      score = score + Object.values(dRule1).reduce((sum, val) => sum + val, 0);      
    }
  }
  
  [dRule, dScore] = count4InTwo(listPung, listSeq, eyeTile);
  if (dScore > 0) {
    ruleSet.push(dRule);
    score = score + Object.values(dRule).reduce((sum, val) => sum + val, 0);
  }
  
  [dRule, dScore] = countBroSis(listPung, listSeq, eyeTile);
  if (dScore > 0) {
    ruleSet.push(dRule);
    score = score + Object.values(dRule).reduce((sum, val) => sum + val, 0);
  }

  [dRule, dScore] = hiddenPung(listP_h);
  if (dScore > 0) {
    ruleSet.push(dRule);
    score = score + Object.values(dRule).reduce((sum, val) => sum + val, 0);
  }
  
  [dRule, dScore] = pureOdds(listPung, listSeq, listWind, eyeTile);
  if (dScore > 0) {
    ruleSet.push(dRule);
    score = score + Object.values(dRule).reduce((sum, val) => sum + val, 0);
  }

  return [ ruleSet, score];
  // 
}

function hiddenPung(listP_h) {
const rule = {};
if (listP_h.length > 0) {
  const ruleId = String(listP_h.length)+'-hidden-pung';
  rule[ruleId] = lookupScore(ruleId);
}
const score = Object.values(rule).filter((v) => typeof v === "number").reduce((acc, v) => acc + v, 0);    
return [rule, score];

}

function pureOdds(listP, listS, listW, eyeTile) {
  const rule = {};
  let ruleId = "";
  let all19 = true;
  let half19 = false;
  let no19 = true;
  let noWind = true;
  let all19p = false;
  let half19p = false;

  let tType = eyeTile.slice(0,-1);
  let tValue = eyeTile.slice(-1);
  if (tType != 'wind' && tType != 'dragon') {
    if (tValue != '1' && tValue != '9' ) {
      all19 = false;
    } else {
      no19 = false;
    }
  } else {
    half19 = true;
    noWind = false;
  }

  //if (all19 && !half19 && no19) {   // status no change on eyetile check , then check pung list
  let thisList = [...listP, ...listW];
  for (const [i, t] of thisList.entries()) {
  //listP.forEach((t,i) => {  
    tType = t.slice(0,-1);
    tValue = t.slice(-1);
    if (tType != 'wind' && tType != 'dragon') {
      if (tValue != '1' && tValue != '9' ) {
        all19 = false;
      } else {
        no19 = false;
      }
    } else {
      half19 = true;
      noWind = false;
    }
  };
  //}

  //if (all19 || !no19) {   // status no change on previous check , then check sequence list
    for (const [i, seq] of listS.entries()) {
    //listS.forEach((seq,i) => {        
      let t = seq[0];
      let tType = t.slice(0,-1);
      let tValue = t.slice(-1); 
      //testLog.textContent += '\n check odds:' + tType + ',' + String(tValue);
      if (tValue != '1' && tValue != '7' ) {   // sequence 123, or 789
        all19 = false;
      } else {
        //testLog.textContent += '\n no 19 is false';
        no19 = false;
      }
    };
  //}

  let all_pung = "";
  if (listS.length == 0) {
    all_pung = "p";
  }


  if (all19 && !no19) {    // has number tiles and are all 1, 9 tiles
    if (half19) {    // has wind/dragon 
      ruleId = 'half19' + all_pung;
      rule[ruleId] = lookupScore(ruleId);
    } else {     
      ruleId = 'all19' + all_pung;;
      rule[ruleId] = lookupScore(ruleId);
    }
  } else {
    if (no19 && noWind) {
      ruleId = 'no19';
      rule[ruleId] = lookupScore(ruleId);
    }
  }

  const score = Object.values(rule).filter((v) => typeof v === "number").reduce((acc, v) => acc + v, 0);    
  return [rule, score];
}

function countBroSis(listP, listS, eyeTile) {
  const rule = {};
  let ruleId = "";
  const processS = splitTilesbyType(listS, true);  // process is matrix 3 (types) x list of tiles  ; shape2D is true
  const processP = splitTilesbyType(listP, false);  // process is matrix 3 (types) x list of tiles  shape2D is false
  const matrix = Array.from({ length: 3 }, () => []);
  let c3Sister = 0;
  let c2Sister = 0;
  let c3Bro = 0;
  let c2Bro = 0;
  let cTwin = 0;
  let c3Twin = 0;
  let c4Twin = 0;
  let v="";
  let c = 0;

   // parameters for looking up old young in sequences
  let OldYoungPossibleS = [true,true,true]  // assume old young possible for all three type unless proven otherwise
  let OldYoungPossibleP = [true,true,true]  // assume old young possible for all three type unless proven otherwise
  let countOldYoung = 0;
  let eyeType = eyeTile.slice(0,-1);
  let eyeTypeIndex = type_list.indexOf(eyeType);
  if (eyeTypeIndex >= 0) {
    OldYoungPossibleS[eyeTypeIndex] = false;
    OldYoungPossibleP[eyeTypeIndex] = false;
  }
  
  for (let row=0; row<3; row+=1) {
    for (const [col, seq] of processS[row].entries()) {
    //processS[row].forEach((seq, col) => {
      let t = seq[0];    
      matrix[row].push(t.slice(-1));        // store the first tile of each sequence found to matrix
    };
  }

  let sMatrix = [0,0,0,0,0,0,0];  // matrix to store number of same sequence
  let same4Seq = false;
  let same5Seq = false;
  // look up sisters in sequences   // ?? need to handle multiple sisters in same style ??
  for (let i=1; i<=7; i+=1) {
    
    v = String(i);
    c = 0;
    for (let row=0; row<3; row+=1) {                  
      
      let j = matrix[row].indexOf(v);      
      if ( j > -1) {    
        c += 1;           
        sMatrix[i-1] +=  matrix[row].filter(item => item == v).length;        
        if (sMatrix[i-1] ==4) {
          same4Seq = true;
        }
        if (sMatrix[i-1] ==5) {
          same5Seq = true;
          same4Seq = false;
        }

        //matrix[row][j]=0;
      }
      
    }
    
    if (c==3) {   // the number (of the first tile in a seq) exists in all 3 types
      c3Sister +=1;
    }
    if (c==2) {
      c2Sister +=1;      
    }
  }
  

  if (same5Seq || same4Seq) {
    c3Sister = 0;         // don't count any sisters twin
    c2Sister = 0;
    if (same5Seq) {
      ruleId = '5-same-seq';
      rule[ruleId] = lookupScore(ruleId) ;
    } else {
      if (same4Seq) {      
        ruleId = '4-same-seq';
        rule[ruleId] = lookupScore(ruleId);        
      }
    }
  } else {    // only look up twin if not same5 or same4 sequence    
    // look up twin in sequences
    
    for (let i=1; i<=7; i+=1) {
      v = String(i);
      for (let row=0; row<3; row+=1) {
        //testLog.textContent += '\n counting twin: i,row=' + String(i) + ',' + String(row) + ' seqs: ' + JSON.stringify(matrix[row]);
        let len = matrix[row].filter(item => item == v).length;  // sister in same type == twin
        if (len == 4) {
          c4Twin +=1;
        }
        if (len == 3) {
          c3Twin +=1;
        }
        if (len == 2) {
          cTwin += 1;
        }
        if (i>1 && i<7 && len>0) {
          OldYoungPossibleS[row] = false;
        }
        if (len>0) {
          OldYoungPossibleP[row] = false;  // sequence exist therefore old young in pung list would not count
        }
      }
      //testLog.textContent += '\n count : ' + String(cTwin);
    }
  }  
  // look up brothers in pung list
  for (let i=1; i<=9; i+=1) {
    v = String(i);
    c = 0;
    for (let row=0; row<3; row+=1) {
      let j = processP[row].indexOf(v);
      if ( j > -1) {    
        c += 1;
        processP[row][j]=0;
        if (i>1 && i<9 && len>0) {
          OldYoungPossibleP[row] = false;
        }
        OldYoungPossibleS[row] = false;  // pung tiles exists, therefore old young in sequence would not count
      }
    }
    if (c==3) {   // the number (of the first tile in a seq) exists in all 3 types
      c3Bro +=1;
    }
    if (c==2) {
      c2Bro +=1;      
    }
  }

  let old =0;
  let young = 0;
  
  for (let row=0; row<3; row+=1) {
    if (OldYoungPossibleS[row]) {
      old =0;
      young = 0;
      for (let col=0; col<processS[row].length; col+=1) {        
        let t = processS[row][col][0];            
        if (t.slice(-1) == "1") {          
          young += 1;
        }
        if (t.slice(-1) == "7") {          
          old += 1;
        }
      }      
      countOldYoung += Math.min(old, young);
    }
    if (OldYoungPossibleP[row]){      
      young = listP.filter(item => item==(type_list[row] + '1')).length;      
      old = listP.filter(item => item==(type_list[row] + '9')).length;      
      countOldYoung += Math.min(old, young);     
    }
  }

  if (c2Sister > 0) {
    ruleId = '2-sister';
    rule[ruleId] = lookupScore(ruleId) * c2Sister;
  }
  if (c3Sister > 0) {
    ruleId = '3-sister';
    rule[ruleId] = lookupScore(ruleId) * c3Sister;
  }

  if (c2Bro > 0) {
    ruleId = '2-brother';
    rule[ruleId] = lookupScore(ruleId) * c2Bro;
  }
  if (c3Bro > 0) {
    ruleId = '3-brother';
    rule[ruleId] = lookupScore(ruleId) * c3Bro;
  }

  if (cTwin > 0) {
    ruleId = 'twin';
    rule[ruleId] = lookupScore(ruleId) * cTwin;
  }
  if (c3Twin > 0) {
    ruleId = '3-twin';
    rule[ruleId] = lookupScore(ruleId) * c3Twin;
  }
  if (c4Twin > 0) {
    ruleId = '4-twin';
    rule[ruleId] = lookupScore(ruleId) * c4Twin;
  }

  if (countOldYoung > 0) {
    ruleId = 'old-young';
    rule[ruleId] = lookupScore(ruleId) * countOldYoung;
  }

   const score = Object.values(rule).filter((v) => typeof v === "number").reduce((acc, v) => acc + v, 0);    
  return [rule, score];

}

function count4InTwo(listP, listS, eyeTile) {
  const rule = {};
  let ruleId = "";  
  const flat = listS.flat();  // turn listS into a 1D array
  const uniqueList = [... new Set(flat)];
  let case1 = 0;
  let case2 = 0;
  let case3 = 0;
  for (const [i, e] of uniqueList.entries()) {
  //uniqueList.forEach((e, i) => {
    let c1 = flat.filter(item => item == e ).length;
    let c2 = listP.filter(item => item == e ).length;
    if (c1 == 1 && c2 ==1) {      // 4 in two
      case1 +=1;
    }
    if (c1==2 && eyeTile==e ) {   // 4 in three
      case2 +=1;
    }
    if (c1==4)    {     // 4 in four
      case3 +=1;
    }
  };

  if (case1 > 0) {
    ruleId = '4-in-two';
    rule[ruleId] = lookupScore(ruleId) * case1;
  }

  if (case2 > 0) {
    ruleId = '4-in-three';
    rule[ruleId] = lookupScore(ruleId) * case2;
  }
  
  if (case3 > 0) {
    ruleId = '4-in-four';
    rule[ruleId] = lookupScore(ruleId) * case3;
  }

  const score = Object.values(rule).filter((v) => typeof v === "number").reduce((acc, v) => acc + v, 0);    
  return [rule, score];

}



function checkDragon1To9(listS, isHidden=false) {
  const rule = {};
  let ruleId = "";
  const matrix = Array.from({ length: 3 }, () => []);
  // create a 3 x 6 matrix to store valid mix-dragon combination
  const numList = [[1,4,7], [1,7,4], [4,1,7],[4,7,1],[7,1,4],[7,4,1]];
  const tickList = [[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]];

  const thisList = [...listS];
  for (const [i,e] of thisList.entries()) {
  //thisList.forEach((e,i) => {
  
    let t = e[0];    
    let tType = t.slice(0,-1);    
    let tValue = Number(t.slice(-1));
    let col= type_list.indexOf(tType);    
    matrix[col].push(tValue);  // store to check pure dragon later
    for (let row=0; row<6; row +=1) {
      if (numList[row][col] == tValue) {
        tickList[row][col] = 1;
      }
    }
  };

  testLog.textContent += '\nchecking mix dragon:';
  // handle mix-dragon if input is all tiles 
  let score = 0;
  if (!isHidden) {
    testLog.textContent += '\nchecking all tiles, ticklist:' + JSON.stringify(tickList);
    for (let row=0; row<6; row +=1) {
      let noOfTicks = tickList[row].reduce((total, current) => total + current, 0);
      if (noOfTicks == 3) {
        score += 1;
      }
    }
    if (score > 0) {
      ruleId = 'mix-dragon';
      rule[ruleId] = lookupScore(ruleId) * score;
    }
  }
  let pureDragon = false;
  for (let col=0; col<3; col +=1) {
    if (matrix[col].indexOf(1)>-1 && matrix[col].indexOf(4)>-1 && matrix[col].indexOf(7)>-1 ) {
      pureDragon = true;
    }
  }

  if (pureDragon) {
    if (isHidden) { // pureDragon in hidden 
      ruleId = "hidden-dragon";
      rule[ruleId] = lookupScore(ruleId);
    }
    else { 
      ruleId = "pure-dragon";
      rule[ruleId] = lookupScore(ruleId);
    }
  }

  score = Object.values(rule).filter((v) => typeof v === "number").reduce((acc, v) => acc + v, 0);    
  return [rule, score, pureDragon];

}

function checkSingleLastPiece(lastPiece, listS_h, eyeTile) {
  // return flag of dokdok and halfdok
  //if (lastPiece == eyeTile) {
  //  return true;
  //}
  if (lastPiece.slice(0,-1) == 'wind' || lastPiece.slice(0,-1) == 'dragon') {
    if (lastPiece==eyeTile) {
      return [true, false];
    } else {
      return [false, false];
    }
    
  }
  let dokdok = false;
  let halfdok = false;
  let lastv = Number(lastPiece.slice(-1));  
  const thisList = [...listS_h];
  for (const [i, e] of thisList.entries()) {
  //thisList.forEach((e,i) => {      
    if (lastPiece == e[1]) {
      dokdok = true;      
    }
    if ((lastPiece == e[2] && lastv==3) || (lastPiece == e[0] && lastv==7)) {   
      dokdok = true;         
    }
    if ((lastPiece == e[0] || lastPiece == e[2]) && lastPiece == eyeTile) {
      halfdok = true;
    }
  };
  return [dokdok, halfdok];
}

function tileParse(resultList, noOfGong, listSeq=[], parseCase="s") {  // case = "s" means it's parsing for shown tiles.
  let hasGong = false;
  if (noOfGong > 0) {
    hasGong = true;
  }
  let newGong = 0;
  let uniqueList = [... new Set(resultList)];  // resultList is now without winds and dragons
  let process = splitTilesbyType(resultList, false);  // process is matrix 3 (types) x list of tiles  ; shape2D is false  
  let maxLoop = 5;
  let listS = [];
  let listP = []; 

  let thisList = [];
  let remainList = [];
  let valid = true;
  
  for (let i = 0; i<3; i+=1) {    
    thisList = process[i];    
    let tType = type_list[i];    
    while(thisList.length > 2 && maxLoop > 0) {             
      let t = thisList[0]; // always process the first item in the remaining list            
      if (t=="") {    // this tile has already been used
        thisList = thisList.slice(1,);
        continue;
      }
      let tValue = Number(t.slice(-1));
      maxLoop = maxLoop - 1;   // make sure the loop will end
      if (hasGong) {
        newGong = thisList.length % 3;     
      } else {
        newGong = 0;
      }
      let c = thisList.filter(item => item == t).length;  // count number of occurrances of this tile
      let tmp=[];
      if (c <= 2) {  // possibly a sequence
        //alert('a seq' + t);
        if (parseCase == "s") { // shown tiles, tiles in proper sequence
          tmp = thisList.slice(0,3).sort();
          if (checkConnect2(tmp)) {  // valid sequence            
            listS.push(thisList.slice(0,3).sort());
            thisList = thisList.slice(3,);
          } else {
            testLog.textContent += '\nError forming sequence for : ' + t + ' in ' + JSON.stringify(thisList);
            return [false, listP, listS, remainList];
          }          
        } else {   // hidden tiles, need to find the next 2 tiles          
          let j = thisList.indexOf(tType + String(tValue+1));
          let k = thisList.indexOf(tType + String(tValue+2));
          if (j < 0 || k < 0)  {   /// not found - error
            testLog.textContent += '\nError forming sequence for : ' + t + ' in ' + JSON.stringify(thisList);
            return [false, listP, listS, remainList];
          } 
          listS.push([t, thisList[j], thisList[k]]);
          thisList[0] = "";
          thisList[j] = "";
          thisList[k] = "";
        }
        
        continue;
      }
      if (t == thisList[1] && t == thisList[2]) { // next 2 tiles are the same, is this a pung or gong or 4 in two?        
        if (c == 4 && thisList[3]== t) {  // c==4 implies thisList.length > 3          
          //alert(t +' c == 4');
          if (newGong > 0) {   // possible a gong
            uniqueList = [... new Set(thisList)];            
            let uCountList = countItem(uniqueList, thisList);               
            // if (thisList[3]==t) { already check before
            if (uCountList.filter(item => item == 4).length <= newGong) {   // this is a gong as no more 4-pieces coming              
              listP.push(t);
              thisList = thisList.slice(4,);
              continue;
            } else {     // possible a 4 in two?, length > 8 as there seems to be 2 4-pieces 
              //alert('here2');
              let l = [tType+String(tValue), tType+String(tValue+1),tType+String(tValue+2)]
              let t2 = tType+String(tValue+3);
              let checkSame = false;
              if (l[0] == thisList[3] && l[1] == thisList[4] && l[2]==thisList[5]) {
                checkSame = true;
              }
              //alert(l);
              //alert('t2'+t2);              
              if (checkSame && thisList[6] != t2) {         // the 4th piece is connected with the next 2 tiles, likely 4 in two
                //alert('here3');
                listP.push(t);
                listS.push(l);
                thisList = thisList.slice(6,);
                //alert(thisList.length);
                continue;
              } else {        // not 4 in two, a gong likely
                //alert('here4');
                listP.push(t);
                thisList = thisList.slice(4,);
                continue;
              }       
            }
            // } 
          }            
        }
        // above cases not found, treat it as pung
        listP.push(t);
        thisList = thisList.slice(3,);
        
      }  // if 3-pieces the same

    }  // while

    // if there are remaining tiles, it's invalid, store tiles in a list to be return
    if (thisList.filter(item => item.trim() !== "").length>0) {      
      remainList = [...remainList, ...thisList];
      valid = false;
      return [valid, listP, listS, remainList];
    }   
  } 
 // if parsing hidden tiles
 // check alternative if possible to have 3-twins or 4-twins if it's not pungpung wu or 4-hidden-pung, score usually higher if in sequence pattern unless it's pungpung wu or 4-hidden-tiles
  if (parseCase != 's' && listP.length ==3 && (listS.length > 0 || listSeq.length>0)) {
    testLog.textContent += '\nstarting checking 3-twin alternative';
    let insequence = 1;
    let tValue = -1;    
    let listPbyType = splitTilesbyType(listP, false);
    let specialSeq = [];
    for (const [i, thisList] of listPbyType.entries()) {
    //listPbyType.forEach((thisList, i) => {
      thisList.sort();
      if (thisList.length >= 3) {
        for (const [j, t] of thisList.entries()) {
        //thisList.forEach((t, j) => {
          testLog.textContent += '\nmore than 3 consecutive pung: ' + t + 'last v:' + String(tValue) + 'insequence :' + String(insequence);
          //let tType = t.slice(0,-1);
          let diff = Number(t.slice(-1)) - tValue;
          if (diff == 1) {
            insequence +=1;            
          } 
          if (insequence >= 3) {  // there are sequence found previously so would not be pungpung wu
            specialSeq = thisList.slice(j-2,j+1);
            //alert(specialSeq);
            for (let k=0; k<insequence; k+=1) {
                listS.push(specialSeq);                                   // create this sequence in listS
            }
            
            listP = listP.filter(item=> !specialSeq.includes(item));  // remove those item from listp            
            testLog.textContent += '\nchange listS: ' + JSON.stringify(listS);
            testLog.textContent += '\nchange listP: ' + JSON.stringify(listP);
          }
          if (diff != 1) {
              insequence = 1;    // restart insequence number  
          }
          tValue = Number(t.slice(-1));  // reset tValue
        };
      }
    };
  }
  return [valid, listP, listS, remainList];
}

function removeTile(inList, toRemove, occurances) {
  let myList=[...inList];
  for (let i = 0; i < occurances; i++) {
    const index = myList.indexOf(toRemove);
    if (index !== -1) {
      myList.splice(index, 1);
    }
  }
  return myList;
}

function splitTilesbyType(inList, shape2D=false) {
  
  const matrix = Array.from({ length: 3 }, () => []);
  let tType = "";
  let index = -1;
  if (!shape2D) {
    for (const [i, t] of inList.entries()) {
    //inList.forEach((t,i) => {
      tType = t.slice(0,-1);      
      index = type_list.indexOf(tType);    
      if (index == -1) {
        testLog.textContent += '\nsplitTilesbyType: t, tType' + t + "," + "tType";
      } else {
        matrix[index].push(t);  
      }
      
    };
   
  } else {
      for (const [i, e] of inList.entries()) {
      //inList.forEach((e,i) => {
      let t = e[0];
      tType = t.slice(0,-1);      
      index = type_list.indexOf(tType);    
      matrix[index].push(e);  
    };
  }
  return [matrix[0], matrix[1], matrix[2]];
}

function countItem(targetList, fromList ) {
  // count the occurances of items in targetList from fromList
  let uCount = [];
  for (const [i, e] of targetList.entries()) {
  //targetList.forEach((e, i) => {
    uCount.push(fromList.filter(item => item === e).length);
  };
  return uCount;
}

function removeWindDragon(inList, noOfGong, listType = "s") {

testLog.textContent += '\nremove w inList :' + JSON.stringify(inList);
  // transport all wind and dragon to listWind
  let resultList = [...inList];  
  let listWind = [];
  let eyeTile = "";
  let hasPung = false;  
  let gong = noOfGong;

  let valid = false;
  let tType = "";
  let uniqueList = [... new Set(resultList)];
  uniqueList.sort();    
  let uCountList = countItem(uniqueList, resultList); // count the number each item in uniqueList appearing in resultlist, uCount is a list. 
  for (const [i, t] of uniqueList.entries()) {
  //uniqueList.forEach((t, i) => {
    tType = t.slice(0,-1);    
    let c = uCountList[i];
    if (tType == 'wind' || tType == 'dragon') {
      if (c >= 3) {
        listWind.push(t);
        hasPung = true;
        if (c ==4) {
          gong = gong - 1;
        }
      } else {
        if ((listType == "s" && c <= 2) || c<2) {    // shown tiles cannot have wind or dragon count as 2, or single wind / dragon except special cases handled before
          return [valid, resultList, eyeTile, hasPung, gong, listWind];
        }
        if (c == 2) {
          eyeTile = t;
        }
      }
      resultList = resultList.filter(item => item !== t); // remove all tiles = e from processing list
    }
    
  };
  valid = true;
  return [valid, resultList, eyeTile, hasPung, gong, listWind];
}


function lookupScore(rule) {
  // 1. Retrieve and parse the JSON string from localStorage
  const STORAGE_KEY = 'my_small_table_v1';
  const rawData = localStorage.getItem(STORAGE_KEY);
  if (!rawData) {
    return 0;
  }
  const dfRule = JSON.parse(rawData);
  // 2. Find the matching row 
  const rec = dfRule.find(row => row['name'] === rule);
  if (!rec) {
    return 0;
  }
  // 3. Convert score to an integer (handles both numbers and numeric strings)
  return parseInt(rec.score, 10) || 0;
};

function lookupScoreName(rule) {
  // 1. Retrieve and parse the JSON string from localStorage
  const STORAGE_KEY = 'my_small_table_v1';
  const rawData = localStorage.getItem(STORAGE_KEY);
  if (!rawData) {
    return 0;
  }
  const dfRule = JSON.parse(rawData);
  // 2. Find the matching row 
  const rec = dfRule.find(row => row['name'] === rule);
  if (!rec) {
    return "";
  }
  
  return rec.chi_name;
};

function flowerSeason(flowerShow, show, seat) {
  testLog.textContent += '\n flowershow :' + JSON.stringify(flowerShow);
  testLog.textContent += '\n and show :' + JSON.stringify(show);
  const rule = {};
  let fsCount = 0;
  const v = Number(seat);
  let seatFlower = 0;
  let noFs;
  let ruleId = "";
  let clearDoor = false;
  let all8Flowers = false;
  
  // const flowerList = JSON.parse(flowerShow);  
  const flowerList = [...flowerShow];  
  let numberList = [0,0,0,0];
  if ((flowerList).length == 8) {
    ruleId = "all-8-flowers";
    rule[ruleId] = lookupScore(ruleId);
    all8Flowers = true;
    return [rule, clearDoor, noFs, all8Flowers ];
  }

  let noOfSet = 0;
  if (flowerShow.filter(tile => seasons.includes(tile)).length == 4) {
    noOfSet +=1;
  }
  if (flowerShow.filter(tile => flowers.includes(tile)).length == 4) {
    noOfSet +=1;
  }

  for (const item of flowerList) {
    fsCount += 1;        
    //const value = String(item).slice(-1); 
    const i = Number(String(item).slice(-1));         
    if (i === v) {      
      seatFlower += 1;
    }
    if (i >= 1 && i <= 4) {
      numberList[i-1] = 1;
    }
  }

  if (noOfSet ==0) {
    if (numberList.filter(item => item == 1).length == 4) {
      ruleId = "flower-number-set";
      rule[ruleId] = lookupScore(ruleId);
    }
  } else  {
    ruleId = "flower-set";
    rule[ruleId] = noOfSet * lookupScore(ruleId);
  }

  
  if (fsCount === 0) {
    ruleId = "no-flower";
    rule[ruleId] = lookupScore(ruleId);
    noFs = true;
  } else {
    ruleId = "flower";
    rule[ruleId] = fsCount * lookupScore(ruleId);
    noFs = false;
  }
  if (seatFlower > 0) {
    ruleId = "flower-seat";
    const tmp = lookupScore(ruleId);
    rule[ruleId] = seatFlower * lookupScore(ruleId);
    
  }
  
  //const showList = JSON.parse(show);
  const showList = [...show];
  if (showList.length === 0) {
    clearDoor = true;
    ruleId = "clear-door";
    rule[ruleId] = lookupScore(ruleId);
  } else {
    clearDoor = false;
  }  
  return [rule, clearDoor, noFs, all8Flowers ];
}


function wind_dragon(winds, dragons, inputTiles, seat, round) {
  const rule = {};
  let wScore = 0;
  let wSeat = 0;
  let wRound = 0;
  let no_wind = true;
  let pair = false;
  let setCount = 0;
  let dScore = 0;
  let tCount = 0;

  const v = String(seat);
    
  //const tileList = JSON.parse(inputTiles); 
  const tileList = [...inputTiles];
  for (const [i, w] of winds.entries()) {
  //winds.forEach((w, i) => {
    tCount = tileList.filter(item => item === w).length;
    if (tCount > 0) {
      no_wind = false;
    }
    if (tCount == 2) {
      pair = true;
    }
    if (tCount >= 3) {      // add no. of 3-pieces winds
      setCount +=1; 
      wScore += 1;
      if (seat == i+1) {    // add no. of 3-pieces winds that is same as seat number
        wSeat +=1;
      }
      const value = String(w).slice(-1);    
      if (value === round) {      
        wRound += 1;
      }
    }    
  };
  
  let ruleId = "";
  // get score for winds tiles
  if (setCount==4) {
    wScore = 0;     // reset other wind score due to special pattern
    wSeat = 0;
    wRound = 0;
    ruleId = "big-4-happiness";
    rule[ruleId] = lookupScore(ruleId);
  }
  if (setCount==3) { 
    wScore = 0;     // reset other wind score due to special pattern      
    if (pair) {     // 3 3-pieces-winds + 1-pair wind
      ruleId = "small-4-happiness";   // 
      rule[ruleId] = lookupScore(ruleId);
    } else {
      ruleId = "big-3-wind";
      rule[ruleId] = lookupScore(ruleId);
    }      
  }
  if (setCount==2 && pair)  {
    wScore = 0;     // reset other wind score due to special pattern      
    ruleId = "small-3-wind";
    rule[ruleId] = lookupScore(ruleId);
  }
  if (wScore > 0) {
    ruleId = "wind";
    rule[ruleId] = wScore * lookupScore(ruleId);
  }
  if (wSeat > 0) {
    ruleId = "wind-seat";
    rule[ruleId] = wSeat * lookupScore(ruleId);
  }
  if (wRound > 0) {
    ruleId = "wind-round";
    rule[ruleId] = wRound * lookupScore(ruleId);
  }    

  // handle dragons
  setCount = 0;  
  pair = false;
  for (const [i, d] of dragons.entries()) {
  //dragons.forEach((d, i) => {
    tCount = tileList.filter(item => item === d).length;
    if (tCount > 0) {
      no_wind = false;
    }
    if (tCount == 2) {
      pair = true;
    }
    if (tCount >= 3) {      // add no. of 3-pieces dragon
      setCount +=1; 
      dScore += 1;      
    }   
};

// get score for dragon tiles
if (setCount==3) {
  dScore = 0;     // reset other dragon score due to special pattern      
  ruleId = "big-3-dragon";
  rule[ruleId] = lookupScore(ruleId);
}    
if (setCount==2 && pair)  {
  dScore = 0;     // reset other dragon score due to special pattern      
  ruleId = "small-3-dragon";
  rule[ruleId] = lookupScore(ruleId);
}
if (dScore > 0) {
  ruleId = "dragon";
  rule[ruleId] = dScore * lookupScore(ruleId);
}

// add extra score if no wind and dragon
if (no_wind) {
  ruleId = "no-wind";
  rule[ruleId] = lookupScore(ruleId);
}  
return [rule, no_wind ];
}

function batDaap(hiddenTiles, lastPiece) {  // hiddenTiles are sorted and include the last piece already
  const rule = {};
  const myList = [...hiddenTiles];  
  let ruleId = ""

  if (myList.length != 17) {    // not enough number of hidden tiles to have bat daap pattern
    return [rule, false];
  }
  let uniqueList = [... new Set(myList)];
  if (uniqueList.length != 16) {   // all tiles has to be unique except for one pair of eye
    return [rule, false];
  }  
  const baseList = [...winds, ...dragons];
  const [valid, newList, resultEyeTile] = check_remove_base_tiles(myList, baseList);  // check if the basic pattern for batDaap exist, retain the rest tiles for further analysis
  if (!valid) {
    return [rule, false];   // basic pattern not exist or more than one pair of eyes found
  }  
  // check the remaining tiles
  let eyeTile = resultEyeTile;
  let validLength = 17 - baseList.length;
  if (eyeTile != "") {  // eye found in base tiles
    validLength = validLength - 1;
  }
  
  if (newList.length != validLength) {
    return [rule, false];
  }
  uniqueList = [... new Set(newList)]; 
  uniqueList.sort();
  
  let v = 0;
  let matrix = [];
  const [tileType, tileValue] = splitTiles(uniqueList);  
  for (let i = 0; i < 9; i += 3) {
    if ((tileType[i] != tileType[i+1]) || (tileType[i+1] != tileType[i+2])) {   // types of tiles should be in 3-3-3 pattern
      return [rule, false];
    }    
    for (let j = 0; j<2; j+=1) {          
      v = tileValue[j+1] - tileValue[j];
      if (v<=2) {           // values are connected
        return [rule, false];
      }
    }
    matrix.push(tileValue.slice(i,3));
  }

  // looks bat daap is valid, check for sisters
  if ((matrix[0] == matrix[1]) && (matrix[1]== matrix[2])) {
    ruleId = "3-sister";
    rule[ruleId] = lookupScore(ruleId);
  } else {
    if ((matrix[0] == matrix[1]) || (matrix[1] == matrix [2]) || (matrix[0] == matrix[2])) {
      ruleId = "2-sister";
      rule[ruleId] = lookupScore(ruleId);
    }
  }
  ruleId = "16-bat-daap";
  rule[ruleId] = lookupScore(ruleId);

  if (eyeTile == "") {
    for (const [i, t] of uniqueList.entries()) {
   //uniqueList.forEach((t, i) => {
      tCount = newList.filter(item => item === t).length;
      if (tCount == 2) {
        eyeTile = t;
      }
    }
  }  

  if (eyeTile == lastPiece) {
    ruleId = "dokdok";
    rule[ruleId] = lookupScore(ruleId);
  }

  return [rule, true];
}

function odd13(hiddenTiles, lastPiece) {  // hiddenTiles are sorted and include the last piece already
  const rule = {};
  const myList = [...hiddenTiles];  
  let ruleId = ""

  if (myList.length != 17) {    // not enough number of hidden tiles to have odd13 pattern
    return [rule, false];
  }
  
  const baseList = [...winds, ...dragons, ...one_nine];
  const [valid, newList, eyeTile] = check_remove_base_tiles(myList, baseList);  // check if the basic pattern for batDaap exist, retain the rest tiles for further analysis
  if (!valid) {
    return [rule, false];   // basic pattern not exist or more than one pair of eyes found
  }  
  // check the remaining tiles
  let validLength = 17 - baseList.length;
  if (eyeTile != "") {  // eye found in base tiles
    validLength = validLength - 1;
  } else {
    return [rule, false];  // eye has to be from the base pattern tile
  }
  if (newList.length != validLength) {
    return [rule, false];
  }
  let uniqueList = [... new Set(newList)]; 
  uniqueList.sort();
  
  if (uniqueList.length != 1) {       // the rest 3 tiles are not in pung pattern
    // check if tiles are connected
    const [tileType, tileValue] = splitTiles(uniqueList);  
    const a=[... new Set(tileType)];
    if (a.length != 1) {
      return [rule, false];
    }
    const is_connected = checkConnect(tileValue);
    if (!is_connected) {
      return [rule, false];
    }    
  }
  // the rest 3 tiles are pung or in sequence

  ruleId = "13-odds";
  rule[ruleId] = lookupScore(ruleId);
  
  if (eyeTile == lastPiece) {
    ruleId = "dokdok";
    rule[ruleId] = lookupScore(ruleId);
  }

  return [rule, true];
}


function lekuLeku(hiddenTiles, lastPiece) {  // hiddenTiles are sorted and include the last piece already
  const rule = {};
  const myList = [...hiddenTiles];  
  let ruleId = "";

  if (myList.length != 17) {    // not enough number of hidden tiles to have odd13 pattern
    return [rule, false];
  }
  
  const uniqueList = [... new Set(myList)]; // not eight pairs found
  if (uniqueList.length > 8) {
    return [rule, false];
  }

  let uList = [...uniqueList];
  let tCount = 0;
  let notEye = "";
  let twinCount = 0;
  let lekuPossible = true;
  for (const t of uniqueList) {
    tCount = myList.filter(item => item === t).length;
    if (tCount == 3) {
      notEye = t;
    }
    if (tCount == 4) {
      twinCount += 1;
      uList.push(t);  // add t back if it's 2 pairs`
    }
    if (tCount == 1) {      
      lekuPossible = false;
      break;
    }
  };

  if (!lekuPossible) {
    return [rule, false];
  }
  if (uList.length == 8 && notEye != "") {
    ruleId = "leku";
    rule[ruleId] = lookupScore(ruleId);
  } else {
    return [rule, false];
  }  

  // looks like the pattern for leku is valid, find other score pattern such as sisters etc.
  // check 19 pattern
  let all19 = true;
  let half19 = false;
  let no19 = true;
  for (const [i, t] of uList.entries()) {
  //uList.forEach((t,i) => {  
    let tType = t.slice(0,-1);
    let tValue = t.slice(-1);
    if (tType != 'wind' && tType != 'dragon') {
      if (tValue != '1' && tValue != '9' ) {
        all19 = false;
      } else {
        no19 = false;
      }
    } else {
      half19 = true;      
      no19 = false;
    }
  };

  if (all19) {
    if (half19) {
      ruleId = 'half19';
      rule[ruleId] = lookupScore(ruleId);
    } else {
      ruleId = 'all19';
      rule[ruleId] = lookupScore(ruleId);
    }
  } else {
    if (no19) {
      ruleId = 'no19';
      rule[ruleId] = lookupScore(ruleId);
    }
  }
  
  if (notEye != lastPiece) {
    ruleId = "dokdok";
    rule[ruleId] = lookupScore(ruleId);
  }
  let eye = 0;
  let zeroCount = 0;
  let c3Sister = 0;
  let c2Sister = 0;
  let cList = [0,0,0];  
  // variable to check old young cases
  let possibleOldYoung = [true, true, true];
  let hasOne = [0, 0, 0];
  let hasNine = [0, 0, 0];

  let t = "";
  let addOn = 0;

  for (let i = 0; i < 9; i += 1) {
    for (let j=0; j<3; j+=1) {
      let k = i + 1;
      t = type_list[j] + String(k);
      tCount = myList.filter(item => item === t).length;
      if (tCount == 2 || tCount==4) {
        if (i==2 || i==5 || i==8) {
          eye += tCount / 2;
        }
        if (k==1) {
          hasOne[j] += tCount/2;          
        }   
        if (k==9) {
          hasNine[j] += tCount/2;          
        }   
        cList[j] += 1;        
      }
      if (tCount > 0 && k!=1 && k!=9) {
        possibleOldYoung[j] = false;        
      }
    }

    zeroCount = cList.filter(item => item === 0).length;
    if (zeroCount == 0) {   // tile value i of all 3 types are found
      c3Sister +=1;
    }
    if (zeroCount == 1) {
      c2Sister +=1;
    }
    cList = [0,0,0];
  }
  
  let cOldYoung = 0;
  for (let j=0; j<3; j+=1) {
    if (possibleOldYoung[j] && hasOne[j]> 0 && hasNine[j]> 0) {      
      cOldYoung += Math.min(hasOne[j], hasNine[j]);
    }
  }
  if (c3Sister > 0) {
    ruleId = "3-sister";
    rule[ruleId] = c3Sister * lookupScore(ruleId); 
  }
  if (c2Sister > 0) {
    ruleId = "2-sister";
    rule[ruleId] = c2Sister* lookupScore(ruleId); 
  }
    
  if (twinCount > 0) {
    ruleId = "twin";
    rule[ruleId] = twinCount * lookupScore(ruleId);
  }   

  if (eye > 0) {
    ruleId = "good-eye";
    rule[ruleId] = eye * lookupScore(ruleId);
  }

   if (cOldYoung > 0) {
    ruleId = "old-young";
    rule[ruleId] = cOldYoung * lookupScore(ruleId);
  }

  return [rule, true];
}

function specialPattern(flowerShow, allTiles) {
  // handle 7-types, 5-types, pure-type, lack-one-type, mix-one-type
  const rule = {};
  let isOk = false;
  const completeList = [...flowerShow, ...allTiles];  
  let ruleId = "";  
  let uniqueList = [... new Set(completeList)];   

  // include flowers to see if it's seven types
  let [tileType, tileValue] = splitTiles(uniqueList);  
  let sevenTypes = false;
  let uniqueType = [... new Set(tileType)];  
  if (uniqueType.length == 7) {
    sevenTypes = true;
    ruleId = "7-types";
    rule[ruleId] = lookupScore(ruleId);
  }

  // ignore flowers for the following checks  
  [tileType, tileValue] = splitTiles(allTiles);
  uniqueType = [... new Set(tileType)];    
  uniqueType.sort();  
  let noOfTypes = uniqueType.length;  
  if (!sevenTypes && noOfTypes == 5) {
    ruleId = "5-types";
    rule[ruleId] = lookupScore(ruleId);    
  }

  let hasWind = false;  
  if (noOfTypes == 1) {    
    ruleId = "pure-type";
    rule[ruleId] = lookupScore(ruleId);    
  } else {    
    for (const [i, e] of uniqueType.entries()) {
    // uniqueType.forEach((e, i) => {
      if (e == 'wind' || e == 'dragon') {
        hasWind = true;
        noOfTypes = noOfTypes - 1;        
      }
    };
    if (noOfTypes == 0) {    // no more types except wind or dragon
      ruleId = "all-wind-dragon";
      rule[ruleId] = lookupScore(ruleId);      
    } 

    if (noOfTypes == 1) {    // one type left except wind or dragon
      ruleId = "mix-1-type";
      rule[ruleId] = lookupScore(ruleId);      
    }
    
    if (noOfTypes == 2 && !hasWind) {    // only 2 types and without wind and dragon
      ruleId = "lack-1-type";
      rule[ruleId] = lookupScore(ruleId);      
    } 
  }  

  if (rule != {}) {
      isOk = true;
  }
  return [rule, isOk];
}

function checkConnect(tileValues) {    // input is a list of 3 numbers
  let diff = 0;
  for (let i = 0; i < 2; i += 1) {
    diff = tileValues[i+1] - tileValues[i];
    if (diff > 1) {
      return false;
    }
  }
  return true;
}

function checkConnect2(tiles) {    // input is a list of 3 tiles sorted
  let diff = 0;
  for (let i = 0; i < 2; i += 1) {
    if (tiles[i].slice(0,-1) != tiles[i+1].slice(0,-1)) {
      return false;
    }
    diff = Number(tiles[i+1].slice(-1)) - Number(tiles[i].slice(-1));    
    if (diff != 1) {
      return false;
    }
  }
  return true;
}

function splitTiles(listToSplit) {
  const tileType = listToSplit.map(t => String(t).slice(0,-1));
  const tileValue = listToSplit.map(t => Number(String(t).slice(-1)));

  return [tileType, tileValue];
}

function check_remove_base_tiles(listToCheck, baseList) {
  // check if the basic pattern for batDaap exist, retain and return the rest tiles and eye found for further analysis
  
  let eye = 0;
  let eyeTile = "";
  // Keep tiles present in baseList to myList
  const myList = listToCheck.filter(tile => baseList.includes(tile));  
  // exclude tiles present in baseList to newList
  const newList = listToCheck.filter(tile => !baseList.includes(tile));  
  const uniqueList = [... new Set(myList)];   
  if (uniqueList.length != baseList.length) {    
    return [false, newList, eyeTile];
  } else {
      eye = myList.length - baseList.length;
  }  
  if (eye > 1) {
    return [false, newList, eyeTile];
  } 
  if (eye == 1) {
    for (const [i, b] of baseList.entries()) {
    //baseList.forEach((b, i) => {
      const tCount = myList.filter(item => item === b).length;
      if (tCount == 2) {
        eyeTile = b;
      }
    }
  }  
  return [true, newList, eyeTile];
}

/* 
• x_center = data[0 * 4725 + i]
• y_center = data[1 * 4725 + i]
• width = data[2 * 4725 + i]
• height = data[3 * 4725 + i]
• class_c_score = data[(4 + c) * 4725 + i]

nc: 42
names: ['1B', '1C', '1D', '1F', '1S', '2B', '2C', '2D', '2F', '2S', '3B', '3C', '3D', '3F', '3S', '4B', '4C', '4D', '4F', '4S',
 '5B', '5C', '5D', '6B', '6C', '6D', '7B', '7C', '7D', '8B', '8C', '8D', '9B', '9C', '9D', 'EW', 'GD', 'NW', 'RD', 'SW', 'WD', 'WW']
*/