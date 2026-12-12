// implementing the inference logic (utils.ts)

// Preprocessing with OpenCV.js starts

// import core libraries and utlilities
import cv from "@techstark/opencv-js";                          // a WebAssembly build of OpenCV
import { InferenceSession, Tensor } from "onnxruntime-web";     // used to load ONNX models and run inference using WebAssembly
import { renderBoxes } from "./renderBox";                      // helper function for rendering the final bounding boxes and labels on image canvas 

// defines the beginning of the preprocessing function
// accepts an HTML image element, resizes it from the browser's default RGBA format to the BGR format 
const preprocessing = (
    source: HTMLImageElement,
    modelWidth: number,
    modelHeight: number
): [cv.Mat, number, number] => {
    const mat = cv.imread(source); // read image from HTML <img>
    const matC3 = new cv.Mat(mat.rows, mat.cols, cv.CV_8UC3);
    cv.cvtColor(mat, matC3, cv.COLOR_RGBA2BGR); // convert RGBA to BGR

// ensure the input image is square by padding
    const maxSize = Math.max(matC3.rows, matC3.cols);
    const xPad = maxSize - matC3.cols, xRatio = maxSize / matC3.cols;
    const yPad = maxSize - matC3.rows, yRatio = maxSize / matC3.rows;
    const matPad = new cv.Mat();
    cv.copyMakeBorder(matC3, matPad, 0, yPad, 0, xPad, cv.BORDER_CONSTANT);


// creat a preprocessed blob from the padded image, ready for model input
    const input = cv.blobFromImage(
        matPad,
        1 / 255.0,
        new cv.Size(modelWidth, modelHeight),
        new cv.Scalar(0, 0, 0),
        true, // swap RB
        false
    );

// clean up OpenCV matrices to free up memory in the browser
    mat.delete(); matC3.delete(); matPad.delete(); // clean up memory
    return [input, xRatio, yRatio];                 // return pre-preproccessed input tensor, x ratio, yratio, used later to scale boxes back to original size
};

// Preprocessing with OpenCV.js ends

// Running inference with ONNX Runtime Web
// detectImage takes an HTML image element, a canvas element, a session object to contain the NMS ONNX model, and some config parameters
const detectImage = async (
    image: HTMLImageElement,
    canvas: HTMLCanvasElement,
    session: {net: InferenceSession, nms: InferenceSession},
    topk: number,
    iouThreshold: number,
    scoreThreshold: number,
    inputShape: number[]        // the expected input size for the model, e.g.(1, 3, 640, 640)
) => {

    const [modelWidth, modelHeight] = inputShape.slice(2);      // extracts width and height of input shape
    const [input, xRatio, yRatio] = preprocessing(image, modelWidth, modelHeight);  // resize and normalize the image
    const tensor = new Tensor("float32", input.data32F, inputShape); // create tensor from the image data to match ONNX model's expected format
    const config = new Tensor("float32", new Float32Array([     // holds NMS parameters : 
        topk,
        iouThreshold,
        scoreThreshold
    ]));

    const { output0 } = await session.net.run({ images: tensor });      // run the YOLO ONNX model (session.net) with prepared input above, and 
                                                                        // retrieves the raw predictions from the output later output0
    const { selected } = await session.nms.run({ detection: output0, config: config }); // passes the raw output thru the separate nms model(session.nms), 
                                                                                // to filter overlapping boxes and retain only the most confident detections as "selected"
// draw bounding boxes with renderBoxes()
    const boxes = [];
    for (let idx = 0; idx < selected.dims[1]; idx++) {                  // loop through each prediction and extract the relevant information
        const data = selected.data.slice(idx * selected.dims[2], (idx + 1) * selected.dims[2]);
        const box = data.slice(0, 4) as any;                            // bounding box in center-baseed format (cx, cy, w, h)
        const scores = data.slice(4) as any;
        const score = Math.max(...scores);
        const label = scores.indexOf(score);
        // converts the bounding box from center-based format (cx, cy, w, h) to top-left-based format (x, y, w, h) and scale to match the canvas size
        const [x, y, w, h] = [
            (box[0] - 0.5 * box[2]) * xRatio,
            (box[1] - 0.5 * box[3]) * yRatio,
            box[2] * xRatio,
            box[3] * yRatio,
        ];
        boxes.push({
            label: label,
            probability: score,
            bounding: [x, y, w, h],
        });
    }
    renderBoxes(canvas, boxes); // draw on canvas
    input.delete(); // cleanup

};
                                                                                
                                                                    