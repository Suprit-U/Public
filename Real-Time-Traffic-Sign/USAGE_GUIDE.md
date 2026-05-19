# Usage Guide - Real-Time Traffic Sign Detection

## Overview
This guide covers all the ways to use the traffic sign detection system with Python 3.11+.

## Quick Start

### 1. Basic Image Detection
```bash
cd Codes
python detect.py --source ../Test/test1.jpeg
```
Results will be saved to `../Results/` folder.

### 2. Video Detection (with Display)
```bash
cd Codes
python detect.py --source ../Test/vidd1.mp4 --view-img
```
- Shows real-time detection in a window
- Press 'q' to quit
- Results are saved to `../Results/` folder

### 3. Webcam Detection (Real-Time)
```bash
cd Codes
python detect.py --source 0 --view-img
```
- Source `0` = default webcam
- Source `1` = second camera (if available)
- Press 'q' to quit

### 4. Interactive Mode (Recommended for Beginners)
```bash
cd Codes
python run_detect.py
```
This provides an interactive menu to:
- Browse files in the Test directory
- Select images or videos to process
- Use webcam detection
- Automatically handles display settings

## Command Line Options

### Basic Parameters
```bash
python detect.py --source <source> [options]
```

**Required:**
- `--source`: Input source
  - Image: `../Test/image.jpg`
  - Video: `../Test/video.mp4`
  - Webcam: `0` (or `1`, `2`, etc.)
  - Folder: `../Test/images/`
  - RTSP stream: `rtsp://...`

**Optional:**
- `--weights`: Model weights path (default: `../Model/weights/best.pt`)
- `--img-size`: Inference size in pixels (default: `640`)
- `--conf-thres`: Confidence threshold (default: `0.5`)
- `--iou-thres`: NMS IoU threshold (default: `0.45`)
- `--device`: Device to use (`cpu`, `0`, `1`, etc.) (default: auto)
- `--view-img`: Display results in real-time (flag)
- `--save-txt`: Save results to *.txt files (flag)
- `--classes`: Filter by class (e.g., `--classes 0 2 3`)
- `--agnostic-nms`: Class-agnostic NMS (flag)
- `--augment`: Augmented inference (flag)

### Examples

#### High Confidence Detection
```bash
python detect.py --source ../Test/test1.jpeg --conf-thres 0.7
```

#### Lower Resolution for Faster Processing
```bash
python detect.py --source ../Test/vidd1.mp4 --img-size 416
```

#### Save Detection Coordinates
```bash
python detect.py --source ../Test/test1.jpeg --save-txt
```

#### Process All Images in a Folder
```bash
python detect.py --source ../Test/images/
```

## Display Modes

### Automatic Display Detection
The system automatically detects if a display is available:
- **With Display**: Videos and webcam will show in real-time by default
- **Headless/No Display**: Results are saved to files only

### Force Display Mode
```bash
python detect.py --source video.mp4 --view-img
```
Use this when you want to explicitly enable the GUI window.

### Headless Mode (No Display)
```bash
python detect.py --source video.mp4
```
Without `--view-img`, the system will save results without trying to display them.

## Output

### Where Results are Saved
All results are saved to: `../Results/`

### Output Includes
- **Images**: Annotated images with bounding boxes and labels
- **Videos**: Annotated videos with detection boxes
- **Text files** (if `--save-txt` is used): Detection coordinates and confidences

### Output Format
- Bounding boxes with class labels
- Confidence scores (e.g., "Speed limit 0.95")
- FPS counter on video frames

## Performance Tips

### 1. Adjust Image Size
Smaller = Faster, but less accurate
```bash
--img-size 416   # Faster
--img-size 640   # Default (balanced)
--img-size 1280  # Slower but more accurate
```

### 2. Adjust Confidence Threshold
Higher = Fewer false positives
```bash
--conf-thres 0.3   # More detections (may include false positives)
--conf-thres 0.5   # Default (balanced)
--conf-thres 0.7   # Fewer but more confident detections
```

### 3. Use GPU (if available)
```bash
--device 0   # Use first GPU
--device cpu # Use CPU only (default in headless)
```

### 4. For Real-Time Video/Webcam
- Use smaller image sizes (416 or 512)
- Ensure good lighting conditions
- Use GPU if available for better FPS

## Keyboard Controls

When display window is active:
- **'q'**: Quit detection
- The window must be in focus to register key presses

## Troubleshooting

### No Display Available
**Error**: `qt.qpa.xcb: could not connect to display`
**Solution**: This is normal in headless environments. Results are still saved to files. Don't use `--view-img` flag.

### Slow Processing
**Solutions**:
- Reduce `--img-size` (try 416 or 512)
- Increase `--conf-thres` to skip low-confidence detections
- Use GPU if available

### Webcam Not Working
**Check**:
1. Is camera connected and working? Test with: `ls /dev/video*`
2. Try different source numbers: `--source 0`, `--source 1`
3. Check camera permissions

### Low Detection Accuracy
**Solutions**:
- Increase `--img-size` (try 1280)
- Decrease `--conf-thres` to see more detections
- Ensure good lighting and clear view of signs
- Make sure signs are not too small in the frame

## Traffic Sign Classes

The model is trained to detect 61 different traffic sign classes including:
- Speed limits (various)
- Stop signs
- No stopping signs
- Cycle crossings
- Humpy roads
- And many more...

## Advanced Usage

### Batch Processing
Process multiple videos:
```bash
for video in ../Test/*.mp4; do
    python detect.py --source "$video" --conf-thres 0.5
done
```

### Custom Model Weights
```bash
python detect.py --source image.jpg --weights ../Model/weights/custom.pt
```

### RTSP Stream Processing
```bash
python detect.py --source rtsp://192.168.1.100:8554/stream
```

### Multiple Camera Setup
```bash
# Terminal 1
python detect.py --source 0 --view-img

# Terminal 2
python detect.py --source 1 --view-img
```

## System Requirements

### Minimum
- Python 3.9+
- 4GB RAM
- CPU: Any modern processor
- For images: Works on any system

### Recommended
- Python 3.11+
- 8GB+ RAM
- CUDA-capable GPU (for real-time video)
- For real-time video: ~30 FPS on GPU

## Performance Benchmarks

On CPU (modern processor):
- Images: 0.3-0.5 seconds per image
- Video: 3-5 FPS
- Webcam: 3-5 FPS

On GPU (NVIDIA GeForce MX 250 or better):
- Images: 0.02-0.05 seconds per image
- Video: 30-45 FPS
- Webcam: 30-45 FPS

## Tips for Best Results

1. **Good Lighting**: Ensure traffic signs are well-lit
2. **Clear View**: Avoid obstructions and blur
3. **Appropriate Distance**: Signs should be clearly visible, not too small
4. **Stable Camera**: For video, minimize camera shake
5. **Resolution**: Higher resolution inputs = better detection (but slower)

## Common Use Cases

### 1. Testing on Sample Dataset
```bash
cd Codes
python run_detect.py
# Select from Sample Dataset images
```

### 2. Real-Time Dashcam Monitoring
```bash
python detect.py --source 0 --view-img --conf-thres 0.6
```

### 3. Batch Video Analysis
```bash
python detect.py --source ../Test/videos/ --conf-thres 0.5
```

### 4. High-Accuracy Single Image
```bash
python detect.py --source image.jpg --img-size 1280 --conf-thres 0.4
```

## Getting Help

If you encounter issues:
1. Check the error message carefully
2. Verify Python version: `python --version` (should be 3.11+)
3. Verify all packages installed: `pip list | grep -E "(torch|opencv)"`
4. Check [UPGRADE_NOTES.md](../UPGRADE_NOTES.md) for compatibility info
5. Try with a sample image first to verify installation

## Examples with Expected Output

### Example 1: Simple Image Detection
```bash
$ python detect.py --source ../Test/test1.jpeg
Output: Detects speed limits, stop signs, etc.
Saved to: ../Results/test1.jpeg
```

### Example 2: Video with Display
```bash
$ python detect.py --source ../Test/vidd1.mp4 --view-img
Output: Shows video window with real-time detections
Press 'q' to quit
Saved to: ../Results/vidd1.mp4
```

### Example 3: Webcam
```bash
$ python detect.py --source 0 --view-img --conf-thres 0.6
Output: Real-time webcam with detections
Press 'q' to quit
```

## Performance Optimization

### For Raspberry Pi or Low-Power Devices
```bash
python detect.py --source 0 --img-size 320 --conf-thres 0.6 --device cpu
```

### For High-Performance Systems
```bash
python detect.py --source video.mp4 --img-size 1280 --device 0 --view-img
```

---

**Happy Detecting! 🚦🚗**
