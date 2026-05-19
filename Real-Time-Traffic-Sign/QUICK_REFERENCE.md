# Quick Reference - Traffic Sign Detection

## Installation
```bash
pip install -r requirements.txt
```

## Basic Usage

### Images
```bash
cd Codes
python detect.py --source ../Test/image.jpg
```

### Videos (Real-Time Display)
```bash
python detect.py --source ../Test/video.mp4 --view-img
```

### Webcam (Live Detection)
```bash
python detect.py --source 0 --view-img
```

### Interactive Mode
```bash
python run_detect.py
```

## Common Options
| Option | Description | Example |
|--------|-------------|---------|
| `--source` | Input source | `image.jpg`, `video.mp4`, `0` (webcam) |
| `--view-img` | Show real-time display | Flag (no value needed) |
| `--conf-thres` | Confidence threshold | `0.5` (default), `0.7` (stricter) |
| `--img-size` | Image size (pixels) | `640` (default), `416` (faster) |
| `--device` | Computing device | `cpu`, `0` (GPU) |
| `--save-txt` | Save coordinates | Flag (no value needed) |

## Quick Examples

```bash
# Fast processing (lower accuracy)
python detect.py --source video.mp4 --img-size 416

# High accuracy (slower)
python detect.py --source image.jpg --img-size 1280 --conf-thres 0.4

# Webcam with high confidence
python detect.py --source 0 --view-img --conf-thres 0.7

# Save detection coordinates
python detect.py --source image.jpg --save-txt
```

## Keyboard Controls
- **'q'**: Quit during video/webcam processing

## Output Location
All results saved to: `../Results/`

## System Requirements
- Python 3.11+ (also works with 3.9, 3.10)
- Works on CPU (slower) or GPU (recommended for real-time)

## Troubleshooting

**No display available?**
→ Don't use `--view-img` flag. Results will still be saved.

**Too slow?**
→ Use `--img-size 416` for faster processing

**Low accuracy?**
→ Use `--img-size 1280` and `--conf-thres 0.4`

## Documentation
- **Full Guide**: [USAGE_GUIDE.md](USAGE_GUIDE.md)
- **Upgrade Info**: [UPGRADE_NOTES.md](UPGRADE_NOTES.md)
- **Installed Versions**: [INSTALLED_VERSIONS.txt](INSTALLED_VERSIONS.txt)

## Support
Python Version: 3.11+
PyTorch Version: 2.9+
Status: ✅ Fully Updated & Working
