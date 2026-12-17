"""Chest X-ray screening and heatmap generation for Triax."""

from pathlib import Path
from threading import Lock

import cv2
import numpy as np
import torch
import torchvision
import torchxrayvision as xrv
from PIL import Image
from pytorch_grad_cam import GradCAM
from pytorch_grad_cam.utils.model_targets import ClassifierOutputTarget

from ml.scoring import score_predictions


MODEL_WEIGHTS = "densenet121-res224-all"
SUPPORTED_FINDINGS = ("Pneumothorax", "Effusion")

_MODEL = None
_CAM = None
_MODEL_LOCK = Lock()


def _load_model():
    """Load the pretrained model once and reuse it."""

    global _MODEL, _CAM

    if _MODEL is None:
        model = xrv.models.DenseNet(weights=MODEL_WEIGHTS)
        model = model.to("cpu")
        model.eval()

        _MODEL = model
        _CAM = GradCAM(
            model=model,
            target_layers=[model.features[-1]],
        )

    return _MODEL, _CAM


def _load_and_preprocess(image_path: str):
    """Load PNG, JPEG or DICOM and produce a model-ready tensor."""

    path = Path(image_path)

    if not path.exists():
        raise FileNotFoundError(f"X-ray image not found: {image_path}")

    supported_extensions = {".png", ".jpg", ".jpeg", ".dcm", ".dicom"}

    if path.suffix.lower() not in supported_extensions:
        raise ValueError(
            "Unsupported image format. Use PNG, JPEG or DICOM."
        )

    try:
        # Returns normalized float32 image with shape [1, H, W].
        image = xrv.utils.load_image(str(path))
    except Exception as error:
        raise ValueError(f"Could not read X-ray image: {error}") from error

    if image.ndim != 3 or image.shape[0] != 1:
        raise ValueError(
            f"Expected one grayscale X-ray image, received shape {image.shape}"
        )

    original_height = int(image.shape[1])
    original_width = int(image.shape[2])

    transform = torchvision.transforms.Compose([
        xrv.datasets.XRayCenterCrop(),
        xrv.datasets.XRayResizer(224),
    ])

    transformed = transform(image)
    tensor = torch.from_numpy(transformed).float().unsqueeze(0)

    return tensor, (original_height, original_width)


def _save_blank_heatmap(
    original_shape: tuple[int, int],
    output_path: str,
):
    """Save a fully transparent heatmap for low-priority cases."""

    height, width = original_shape
    transparent = np.zeros((height, width, 4), dtype=np.uint8)

    output = Path(output_path)
    output.parent.mkdir(parents=True, exist_ok=True)

    Image.fromarray(transparent, mode="RGBA").save(output)


def _save_heatmap(
    cam_map: np.ndarray,
    original_shape: tuple[int, int],
    output_path: str,
):
    """Map the centre-cropped CAM back to the original image dimensions."""

    height, width = original_shape
    crop_size = min(height, width)

    resized_cam = cv2.resize(
        cam_map,
        (crop_size, crop_size),
        interpolation=cv2.INTER_CUBIC,
    )
    resized_cam = np.clip(resized_cam, 0.0, 1.0)

    coloured = cv2.applyColorMap(
        np.uint8(resized_cam * 255),
        cv2.COLORMAP_JET,
    )
    coloured = cv2.cvtColor(coloured, cv2.COLOR_BGR2RGB)

    alpha = np.uint8(
        np.clip((resized_cam - 0.15) / 0.85, 0.0, 1.0) * 190
    )

    rgba_crop = np.dstack((coloured, alpha))
    full_overlay = np.zeros((height, width, 4), dtype=np.uint8)

    y_start = (height - crop_size) // 2
    x_start = (width - crop_size) // 2

    full_overlay[
        y_start:y_start + crop_size,
        x_start:x_start + crop_size,
    ] = rgba_crop

    output = Path(output_path)

    if output.suffix.lower() != ".png":
        raise ValueError("Heatmap output path must end with .png")

    output.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(full_overlay, mode="RGBA").save(output)


def screen_xray(
    image_path: str,
    heatmap_output_path: str,
) -> dict:
    """Screen one chest X-ray and return queue-prioritization data."""

    input_tensor, original_shape = _load_and_preprocess(image_path)

    with _MODEL_LOCK:
        model, cam_generator = _load_model()

        with torch.no_grad():
            outputs = model(input_tensor)[0]

        probabilities = {
            finding: float(
                outputs[model.pathologies.index(finding)].item()
            )
            for finding in SUPPORTED_FINDINGS
        }

        result = score_predictions(probabilities)

        if result["top_finding"] == "No prioritized finding":
            _save_blank_heatmap(
                original_shape,
                heatmap_output_path,
            )
        else:
            target_index = model.pathologies.index(
                result["top_finding"]
            )

            grayscale_cam = cam_generator(
                input_tensor=input_tensor,
                targets=[ClassifierOutputTarget(target_index)],
            )[0]

            _save_heatmap(
                grayscale_cam,
                original_shape,
                heatmap_output_path,
            )

    return {
        **result,
        "heatmap_path": heatmap_output_path,
    }
