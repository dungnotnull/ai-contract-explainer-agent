"""
Contract photo pre-processing pipeline.
Prepares images for Vision API text extraction.
"""

from PIL import Image, ImageEnhance
import cv2
import numpy as np
import io


def detect_rotation_angle(gray_image: np.ndarray) -> float:
    edges = cv2.Canny(gray_image, 50, 150, apertureSize=3)
    lines = cv2.HoughLines(edges, 1, np.pi / 180, 200)

    if lines is None:
        return 0.0

    angles = []
    for line in lines:
        rho, theta = line[0]
        angle = np.degrees(theta) - 90
        if -45 < angle < 45:
            angles.append(angle)

    if not angles:
        return 0.0

    return float(np.median(angles))


def rotate_image(img: np.ndarray, angle: float) -> np.ndarray:
    h, w = img.shape[:2]
    center = (w // 2, h // 2)
    matrix = cv2.getRotationMatrix2D(center, angle, 1.0)
    cos = abs(matrix[0, 0])
    sin = abs(matrix[0, 1])
    new_w = int(h * sin + w * cos)
    new_h = int(h * cos + w * sin)
    matrix[0, 2] += (new_w / 2) - center[0]
    matrix[1, 2] += (new_h / 2) - center[1]
    return cv2.warpAffine(img, matrix, (new_w, new_h), borderValue=(255, 255, 255))


def is_mostly_black_and_white(pil_img: Image.Image) -> bool:
    img_array = np.array(pil_img.convert("RGB"))
    hsv = cv2.cvtColor(img_array, cv2.COLOR_RGB2HSV)
    saturation = hsv[:, :, 1]
    return float(np.mean(saturation)) < 30


def image_to_bytes(pil_img: Image.Image, fmt: str = "JPEG", quality: int = 95) -> bytes:
    buffer = io.BytesIO()
    pil_img.save(buffer, format=fmt, quality=quality)
    return buffer.getvalue()


def preprocess_contract_photo(
    image_bytes: bytes,
    target_dpi: int = 300,
) -> bytes:
    """
    Prepare contract photo for Vision API text extraction.
    Pipeline: deskew → denoise → contrast enhance → binarize → resize
    """
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        raise ValueError("Could not decode image. Ensure it's a valid JPEG or PNG.")

    # Step 1: Deskew
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    angle = detect_rotation_angle(gray)
    if abs(angle) > 0.5:
        img = rotate_image(img, angle)

    # Step 2: Denoise
    img = cv2.fastNlMeansDenoisingColored(img, h=10)

    # Step 3: Enhance contrast
    pil_img = Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    enhancer = ImageEnhance.Contrast(pil_img)
    pil_img = enhancer.enhance(1.5)

    # Step 4: Binarize if document-like
    if is_mostly_black_and_white(pil_img):
        pil_img = pil_img.convert("L")
        pil_img = pil_img.point(lambda x: 255 if x > 140 else 0, "1")
        pil_img = pil_img.convert("RGB")

    # Step 5: Resize to target DPI
    target_width = 2480 if target_dpi == 300 else int(8.27 * target_dpi)
    if pil_img.width < target_width:
        ratio = target_width / pil_img.width
        new_height = int(pil_img.height * ratio)
        pil_img = pil_img.resize((target_width, new_height), Image.LANCZOS)

    return image_to_bytes(pil_img, format="JPEG", quality=95)


def detect_image_quality(image_bytes: bytes) -> dict:
    """
    Assess whether a photo is good enough for OCR.
    """
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        return {"acceptable": False, "reason": "Cannot decode image"}

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
    brightness = float(np.mean(gray))
    angle = abs(detect_rotation_angle(gray))
    min_dimension = min(img.shape[0], img.shape[1])

    issues = []

    if laplacian_var < 100:
        issues.append("Image too blurry — please retake with better focus")
    if brightness < 40:
        issues.append("Image too dark — please take in a well-lit area")
    if brightness > 250:
        issues.append("Image too bright/glaring — avoid direct light on the document")
    if angle > 15:
        issues.append("Image tilted too much — hold camera parallel to the document")
    if min_dimension < 800:
        issues.append("Image resolution too low — move closer to the document")

    return {
        "acceptable": len(issues) == 0,
        "issues": issues,
        "metrics": {
            "sharpness": round(laplacian_var, 1),
            "brightness": round(brightness, 1),
            "tilt_degrees": round(angle, 1),
            "min_dimension": min_dimension,
        },
    }
