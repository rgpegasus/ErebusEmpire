import React, { useState, useCallback, useRef, useEffect } from "react";
import OverlayPortal from "@components/overlay-portal/OverlayPortal";
import Cropper from "react-easy-crop";
import styles from "./EditImg.module.css";

const EditImg = ({
    imageSrc,
    setImageSrc,
    crop,
    setCrop,
    zoom,
    setZoom,
    onSave,
    setIsCropping,
    aspect = 1,
    shape = "round",
    maxWidth = Infinity,
}) => {
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const containerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target)
            ) {
                setImageSrc(null);
                setIsCropping(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const createImage = (url) =>
        new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.crossOrigin = "anonymous";
            img.src = url;
        });
    const getCroppedImg = async (imageSrc, croppedAreaPixels) => {
        const image = await createImage(imageSrc);
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, maxWidth / croppedAreaPixels.width);
        canvas.width = croppedAreaPixels.width * scale;
        canvas.height = croppedAreaPixels.height * scale;
        const ctx = canvas.getContext("2d");

        ctx.drawImage(
            image,
            croppedAreaPixels.x,
            croppedAreaPixels.y,
            croppedAreaPixels.width,
            croppedAreaPixels.height,
            0,
            0,
            canvas.width,
            canvas.height,
        );

        return canvas.toDataURL("image/jpeg", 0.9);
    };

    const showCroppedImage = useCallback(async () => {
        try {
            const cropped = await getCroppedImg(imageSrc, croppedAreaPixels);
            onSave(cropped);
            setImageSrc(null);
        } catch (e) {
            console.error("Erreur de recadrage", e);
        }
    }, [imageSrc, croppedAreaPixels]);

    const onCropComplete = useCallback(
        (_, areaPixels) => setCroppedAreaPixels(areaPixels),
        [],
    );

    return (
        <OverlayPortal>
            <div className={styles.Overlay}>
                <div className={styles.Container} ref={containerRef}>
                    <div className={styles.TopContainer}>
                        <h1 className={styles.Title}>Modifier l'image</h1>
                        <span
                            className={styles.Cancel}
                            onClick={() => {
                                setImageSrc(null);
                                setIsCropping(false);
                            }}
                        >
                            ✖
                        </span>
                    </div>
                    <div className={styles.Cropper}>
                        <Cropper
                            image={imageSrc}
                            crop={crop}
                            zoom={zoom}
                            aspect={aspect}
                            showGrid={false}
                            cropShape={shape}
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={onCropComplete}
                        />
                    </div>
                    <div className={styles.Zoom}>
                        <input
                            type="range"
                            min={1}
                            max={3}
                            step={0.1}
                            value={zoom}
                            onChange={(e) => setZoom(Number(e.target.value))}
                        />
                    </div>
                    <div className={styles.BottomContainer}>
                        <button
                            className={styles.Reset}
                            onClick={() => {
                                setCrop({ x: 0, y: 0 });
                                setZoom(1);
                            }}
                        >
                            Réinitialiser
                        </button>
                        <button
                            className={styles.Apply}
                            onClick={showCroppedImage}
                        >
                            Appliquer
                        </button>
                    </div>
                </div>
            </div>
        </OverlayPortal>
    );
};

export default EditImg;
