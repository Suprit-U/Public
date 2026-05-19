# Python 3.11 Upgrade Notes

## Summary
This repository has been successfully updated to work with **Python 3.11** and the latest stable versions of all dependencies as of 2025.

## What Was Updated

### 1. Dependencies Updated to Latest Versions

| Library | Old Version | New Version | Notes |
|---------|------------|-------------|-------|
| **Cython** | (unspecified) | 3.1.6 | Latest stable |
| **matplotlib** | ≥3.2.2 | ≥3.10.0 | Major version update |
| **numpy** | ≥1.18.5 | ≥2.0.0 | Major version update to numpy 2.x |
| **opencv-python** | ≥4.1.2 | ≥4.10.0 | Latest stable |
| **Pillow** | (unspecified) | ≥10.0.0 | Latest stable |
| **PyYAML** | ≥5.3 | ≥6.0 | Major version update |
| **scipy** | ≥1.4.1 | ≥1.13.0 | Latest stable |
| **tensorboard** | ≥2.2 | ≥2.20.0 | Major version update |
| **torch** | ≥1.6.0 | ≥2.4.0 | PyTorch 2.x with Python 3.11 support |
| **torchvision** | ≥0.7.0 | ≥0.19.0 | Compatible with PyTorch 2.x |
| **tqdm** | ≥4.41.0 | ≥4.67.0 | Latest stable |
| **wandb** | (unspecified) | ≥0.22.0 | Latest stable |
| **pycocotools** | ≥2.0 | ≥2.0.8 | Latest stable |
| **onnx** | ≥1.8.0 | ≥1.19.0 | Latest stable |
| **thop** | (unspecified) | ≥0.1.1 | Latest stable |
| **seaborn** | (unspecified) | ≥0.13.0 | Latest stable |

### 2. Removed/Made Optional

The following packages were removed from the main requirements as they are not essential for core functionality:

- ❌ **coremltools** (was 4.0) - Made optional (uncomment if needed for iOS export)
- ❌ **scikit-learn** (was 0.19.2) - Made optional (only needed with CoreML)
- ❌ **plotting** - Removed (invalid package name)

These can be re-enabled by uncommenting the last two lines in `requirements.txt` if CoreML export is needed.

### 3. Code Changes for PyTorch 2.6+ Compatibility

PyTorch 2.6 introduced a breaking change where `torch.load()` now defaults to `weights_only=True` for security. Updated the following files to explicitly set `weights_only=False` for model loading:

**Modified Files:**
- ✅ `/app/Codes/models/experimental.py` - Line 137: Added `weights_only=False` to model loading
- ✅ `/app/Codes/hubconf.py` - Line 38: Added `weights_only=False` to checkpoint loading
- ✅ `/app/Codes/utils/datasets.py` - Line 366: Added `weights_only=False` to cache loading
- ✅ `/app/Codes/utils/general.py` - Line 346: Added `weights_only=False` to optimizer stripping

**Why this change?**
PyTorch 2.6+ uses stricter pickle deserialization by default to prevent arbitrary code execution. Since the model files are trusted (trained by you), it's safe to use `weights_only=False`.

### 4. Smart Display Detection & Real-Time Video Support

- ✅ **Automatic Display Detection**: System now automatically detects if a GUI display is available
- ✅ **Real-Time Video/Webcam Support Restored**: 
  - Videos and webcam automatically show in real-time when display is available
  - Gracefully falls back to file-only output in headless environments
  - Proper error handling prevents crashes when display is unavailable
- ✅ **Enhanced user experience**:
  - Videos show real-time detections with FPS counter
  - Webcam works seamlessly with live preview
  - Use `--view-img` flag to force display mode
  - Press 'q' to quit during video/webcam processing

**Modified Files:**
- `/app/Codes/detect.py` - Added smart display detection and graceful error handling
- `/app/Codes/run_detect.py` - Enhanced with better UI and automatic display detection

### 5. Improved Interactive Runner

- ✅ Updated `run_detect.py` with:
  - Display availability indicator on startup
  - Better user feedback and instructions
  - Automatic `--view-img` flag for videos when display is available
  - Enhanced file browsing experience
  - Clear visual feedback and emojis

## Installation

```bash
# Install all dependencies
pip install -r requirements.txt
```

## Testing

The detection script has been tested and verified working:

```bash
cd /app/Codes
python detect.py --source ../Test/test1.jpeg --img-size 640 --conf-thres 0.50 --device cpu
```

**Test Results:**
- ✅ Model loads successfully
- ✅ Inference works correctly
- ✅ Detects traffic signs accurately (Cycle Crossings, Humpy Roads, Speed limits, etc.)
- ✅ Results saved to `../Results/` directory

## Known Issues & Warnings

### 1. torch.meshgrid Warning
```
UserWarning: torch.meshgrid: in an upcoming release, it will be required to pass the indexing argument.
```

**Impact:** None - This is a deprecation warning from PyTorch. The code still works correctly.

**Fix (Optional):** Update YOLOv5 model code to pass `indexing='ij'` parameter to `torch.meshgrid()` calls. This is in the YOLOv5 model architecture, not in the detection script.

## System Requirements

- **Python:** 3.11+
- **Operating System:** Linux, macOS, Windows
- **Hardware:** CPU (tested) or CUDA-capable GPU

## Breaking Changes

If you have custom scripts that load the model, ensure they use `weights_only=False`:

```python
# Old way (will fail on PyTorch 2.6+)
model = torch.load('model.pt')

# New way (works on all versions)
model = torch.load('model.pt', weights_only=False)
```

## Version Compatibility Matrix

| Python Version | Status | Notes |
|----------------|--------|-------|
| 3.11 | ✅ Fully Supported | Tested and working |
| 3.10 | ✅ Should work | Not tested but compatible |
| 3.9 | ✅ Should work | Not tested but compatible |
| 3.8 | ⚠️ Deprecated | PyTorch 2.x has limited support |
| 3.7 and below | ❌ Not supported | End of life |

## Migration Notes

If you're upgrading from an older version:

1. **Backup your environment** before upgrading
2. **Uninstall old packages**: `pip uninstall -y torch torchvision scikit-learn coremltools`
3. **Install new requirements**: `pip install -r requirements.txt`
4. **Test your model**: Run detection on a sample image to verify everything works

## Future Recommendations

1. Consider updating to the latest YOLOv5 codebase for bug fixes and improvements
2. Address the `torch.meshgrid` deprecation warning by updating model code
3. Consider using `torch.jit` for faster inference
4. For production use, consider containerization with exact version pins

## Support

If you encounter issues after upgrading:
1. Ensure Python 3.11+ is installed: `python --version`
2. Verify all packages installed: `pip list | grep -E "(torch|opencv|numpy)"`
3. Check for conflicting packages: `pip check`
4. Clear PyTorch cache: `rm -rf ~/.cache/torch/`

## New Features

### Real-Time Display Support
The updated system now intelligently handles display environments:

**With Display (Windows/Linux Desktop/Mac):**
```bash
# Videos automatically show in real-time
python detect.py --source video.mp4

# Webcam with live preview
python detect.py --source 0

# Force display mode
python detect.py --source video.mp4 --view-img
```

**Without Display (Headless/Docker/SSH):**
- System automatically detects no display available
- Processes videos/images and saves results to files
- No crashes or errors from GUI attempts
- Full functionality maintained

**Controls:**
- Press **'q'** in the video window to quit
- Results always saved to `../Results/` folder
- FPS counter shown on video frames

See [USAGE_GUIDE.md](USAGE_GUIDE.md) for comprehensive usage instructions.

## Changelog

**2025 Update:**
- ✅ Updated all dependencies to latest stable versions
- ✅ Fixed PyTorch 2.6+ compatibility issues  
- ✅ Added smart display detection (auto-detects GUI availability)
- ✅ Restored real-time video/webcam display functionality
- ✅ Enhanced interactive runner (run_detect.py) with better UX
- ✅ Graceful error handling for headless environments
- ✅ Removed obsolete/incompatible packages
- ✅ Tested on Python 3.11
- ✅ Comprehensive documentation added (USAGE_GUIDE.md)
