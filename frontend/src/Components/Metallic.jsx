import MetallicPaint, { parseLogoImage } from "../assets/MetallicPaint.jsx";
import { useState, useEffect } from 'react';

// replace with your own SVG
// NOTE: your SVG should have a bit of padding around the shape, to keep it from being cut off
// it should also have black fill color, to allow the metallic effect to show through the mask
import logo from '../assets/CCC_icon_black.svg';

const Metallic = () => {
    const [imageData, setImageData] = useState(null);

    useEffect(() => {
        async function loadDefaultImage() {
            try {
                const response = await fetch(logo);
                console.log(response);
                const blob = await response.blob();
                const file = new File([blob], "default.png", { type: blob.type });

                const parsedData = await parseLogoImage(file);
                const validImageData = parsedData?.imageData instanceof ImageData ? parsedData.imageData : null;
                setImageData(validImageData);

            } catch (err) {
                console.error("Error loading default image:", err);
            }
        }

        loadDefaultImage();
    }, []);

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <MetallicPaint
                imageData={imageData ?? new ImageData(1, 1)}
                params={{ edge: 0, patternBlur: 0.1, patternScale: 4, refraction: 0.015, speed: 0.3, liquid: 0.07 }}
            />
        </div>
    );
}

export default Metallic;