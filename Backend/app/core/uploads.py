"""Validated image upload helpers."""

from pathlib import Path
from uuid import uuid4

from fastapi import HTTPException, UploadFile, status


UPLOAD_ROOT = Path(__file__).resolve().parents[2] / "uploads"
MAX_IMAGE_SIZE = 5 * 1024 * 1024

_IMAGE_SIGNATURES = {
    "image/png": ((b"\x89PNG\r\n\x1a\n",), ".png"),
    "image/jpeg": ((b"\xff\xd8\xff",), ".jpg"),
    "image/gif": ((b"GIF87a", b"GIF89a"), ".gif"),
}


def save_profile_image(file: UploadFile) -> str:
    """Validate and store a profile image, returning its public URL."""
    content_type = file.content_type
    if content_type not in _IMAGE_SIGNATURES and content_type != "image/webp":
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Profile image must be PNG, JPEG, GIF, or WEBP",
        )

    content = file.file.read(MAX_IMAGE_SIZE + 1)
    if len(content) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Profile image must be 5 MB or smaller",
        )

    if content_type == "image/webp":
        valid_signature = len(content) >= 12 and content[:4] == b"RIFF" and content[8:12] == b"WEBP"
        suffix = ".webp"
    else:
        signatures, suffix = _IMAGE_SIGNATURES[content_type]
        valid_signature = any(content.startswith(signature) for signature in signatures)

    if not valid_signature:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Uploaded file content does not match its image type",
        )

    UPLOAD_ROOT.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}{suffix}"
    (UPLOAD_ROOT / filename).write_bytes(content)
    return f"/uploads/{filename}"
