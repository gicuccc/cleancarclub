import React, {useContext, useEffect, useRef, useState} from "react";
import axios from "axios";
import {motion as Motion, AnimatePresence} from "motion/react";
import PixelCard from "../../Components/PixelCard.jsx";
import Lottie from "lottie-react";
import magic from "../../assets/magic.json";
import {SwiperSlide, Swiper} from "swiper/react";
import { EffectCards } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/effect-cards';
import 'swiper/css/autoplay';
import imageUpload from "../../assets/imag_upload.png";
import image from "../../assets/image.png";
import {StorefrontContext} from "../../../api/storefrontContext.jsx";

function ColorChanger() {
    const {aiColors, aiImageDriver} = useContext(StorefrontContext);
    const isGoogleDriver = aiImageDriver === "google";

    const containerRef = useRef(null);
    const comparisonRef = useRef(null);
    const compareDragActiveRef = useRef(false);
    const swiperRef = useRef(null);


    const [file, setFile] = useState(null);
    const [coloredCar, setColoredCar] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [color, setColor] = useState(null);
    const [finish, setFinish] = useState("gloss");
    const [colorListOpen, setColorListOpen] = useState(false);
    const [colors, setColors] = useState([]);
    const [brightness, setBrightness] = useState(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [comparePosition, setComparePosition] = useState(50);

    useEffect(() => {
        const nextColors = aiColors.map((item) => ({
            key: item.name,
            variantMode: item.variantMode === "light_dark" ? "light_dark" : "single",
            value: item.hex,
            lightHex: item.lightHex || item.hex,
            darkHex: item.darkHex || item.hex,
            supportsTones: item.variantMode === "light_dark",
        }));

        setColors(nextColors);

        if (nextColors[0]) {
            setActiveIndex(0);
            setColor(nextColors[0].key);
            setBrightness(nextColors[0].supportsTones ? "light" : null);
        }

        const container = containerRef.current;
        if (!container) return;

        const resizeObserver = new ResizeObserver(([entry]) => {
            const height = entry.contentRect.height;
            void height;
        });

        resizeObserver.observe(container);

        return () => {
            resizeObserver.disconnect();
        };
    }, [aiColors]);

    useEffect(() => {
        const handlePointerMove = (event) => {
            if (!compareDragActiveRef.current) {
                return;
            }

            const rect = comparisonRef.current?.getBoundingClientRect();

            if (!rect || rect.width === 0) {
                return;
            }

            const nextPosition = ((event.clientX - rect.left) / rect.width) * 100;
            setComparePosition(Math.min(100, Math.max(0, nextPosition)));
        };

        const stopDragging = () => {
            compareDragActiveRef.current = false;
            document.body.style.userSelect = "";
            document.body.style.cursor = "";
        };

        window.addEventListener("pointermove", handlePointerMove);
        window.addEventListener("pointerup", stopDragging);
        window.addEventListener("pointercancel", stopDragging);

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("pointerup", stopDragging);
            window.removeEventListener("pointercancel", stopDragging);
        };
    }, []);

    const handleFileChange = (e) => {
        console.log(e.target.files[0]);
        setColoredCar(null);
        setComparePosition(50);
        setFile(e.target.files[0]);
    };

    function capitalizeFirstLetter(str) {
        if (!str) return "";
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    const selectedColorConfig = colors.find((item) => item.key === color) || colors[activeIndex] || null;
    const selectedColorLabel = capitalizeFirstLetter(color);
    // With the Google driver the cards offer a paint finish (gloss/satin)
    // instead of the light/dark tone variants
    const selectedToneLabel = isGoogleDriver
        ? (selectedColorLabel ? `${capitalizeFirstLetter(finish)} ${selectedColorLabel}` : "")
        : (selectedColorConfig?.supportsTones && brightness
            ? `${capitalizeFirstLetter(brightness)} ${selectedColorLabel}`
            : selectedColorLabel);

    const canGenerate = Boolean(color);

    const getPreviewColor = (colorCard) => {
        if (!colorCard?.supportsTones) {
            return colorCard?.value;
        }

        const tone = colorCard.key === color && brightness === "dark" ? "dark" : "light";
        return tone === "dark" ? colorCard.darkHex : colorCard.lightHex;
    };

    const selectColor = (colorCard, nextBrightness = null) => {
        if (!colorCard) {
            return;
        }

        setColor(colorCard.key);
        setBrightness((currentBrightness) => {
            if (!colorCard.supportsTones) {
                return null;
            }

            if (nextBrightness) {
                return nextBrightness;
            }

            return currentBrightness === "dark" ? "dark" : "light";
        });
    };

    const startCompareDrag = (event) => {
        event.preventDefault();

        const rect = comparisonRef.current?.getBoundingClientRect();

        if (!rect || rect.width === 0) {
            return;
        }

        compareDragActiveRef.current = true;
        document.body.style.userSelect = "none";
        document.body.style.cursor = "ew-resize";

        if (event.currentTarget?.setPointerCapture) {
            event.currentTarget.setPointerCapture(event.pointerId);
        }

        const nextPosition = ((event.clientX - rect.left) / rect.width) * 100;
        setComparePosition(Math.min(100, Math.max(0, nextPosition)));
    };

    async function generateImage(image) {
        setLoading(true);
        const formData = new FormData();
        // Google (Nano Banana) gets the exact hex code of the selected color;
        // Replicate keeps the original name-based prompt
        const promptText = isGoogleDriver
            ? `Change the car color to the exact automotive paint color with hex code ${getPreviewColor(selectedColorConfig)} with a ${finish} paint finish, keep all other details the same and keep the image aspect ratio the same as the original image.`
            : `Change the car color to ${selectedToneLabel} ,keep all other details the same and keep the image aspect ration the same as the original image.`;
        formData.append("prompt", promptText);
        formData.append("image", image);

        try {
            const response = await axios.post(
                import.meta.env.VITE_API_URL_PROD,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            console.log("Prediction result:", response.data);
            // setFile(null);
            setColoredCar(response.data.url);
            setLoading(false);
            setError(false);
            return response.data;
        } catch (err) {
            console.error("Error calling Replicate:", err.response?.data || err.message);
            setLoading(false);
            setError(true);
            setTimeout(() => {
                setError(false);
            }, 2000); // 5 seconds
        }
    }

    const downloadResult = async () => {
        if (!coloredCar) {
            return;
        }

        const extension = coloredCar.split(".").pop()?.split("?")[0] || "png";

        try {
            const response = await fetch(coloredCar);
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `cleancarclub-${Date.now()}.${extension}`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        } catch {
            window.open(coloredCar, "_blank");
        }
    };

    const [fileUrl, setFileUrl] = useState(null);

    useEffect(() => {
        if (!file) {
            setFileUrl(null);
            return;
        }
        const url = URL.createObjectURL(file);
        setFileUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    return (
        <div className="grid relative w-full h-screen z-110 text-white justify-items-center items-center font-clash-eurostileextended pt-35">
            <AnimatePresence>
                {error && (
                    <div className="fixed top-35 w-full pl-3 pr-3 md:p-0 grid justify-items-center items-center text-center z-200">
                        <Motion.div
                            key="box"
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.5 }}
                            className="md:w-auto w-full  text-center justify-items-center items-center text-white z-200 bg-[rgba(122,0,0,0.4)] backdrop-blur-[10px] rounded-2xl p-5"
                        >
                            Incearca din nou peste 1 minut
                        </Motion.div>
                    </div>
                )}
            </AnimatePresence>

            <div className="overflow-hidden grid md:h-full justify-items-center text-center items-center md:self-center self-start z-100 w-[90%] gap-10 md:gap-0">
                <div className="text-[30px] md:text-[30px] w-full self-start ">Schimba culoarea masinii tale</div>
                <div className="grid md:h-full md:grid-flow-col justify-items-center items-center w-full md:max-w-500 gap-5 pb-10 ">
                    <div className="relative grid justify-items-center items-center md:gap-20 gap-10 w-full">
                        <div className="flex flex-col items-center justify-center gap-8 w-full z-100">
                        <div className="w-35 md:w-40 z-100">
                            <Swiper
                                effect="cards"
                                cardsEffect={{
                                    perSlideOffset: 5,
                                    perSlideRotate: 6,
                                    rotate: true,
                                    slideShadows: false
                                }}
                                grabCursor
                                modules={[EffectCards]}
                                onSwiper={(swiper) => { swiperRef.current = swiper; }}
                                onSlideChange={(swiper) => {
                                    const nextColor = colors[swiper.activeIndex];
                                    setActiveIndex(swiper.activeIndex);
                                    selectColor(nextColor);
                                }}
                            >
                                {colors.map((colorCard, index) => (
                                    <SwiperSlide key={index}>
                                        <Motion.div
                                            style={{ backgroundColor: getPreviewColor(colorCard) }}
                                            className={`
                                          grid overflow-hidden relative w-35 h-50 md:w-40 md:h-55 rounded-[15px]
                                          before:content-[''] before:absolute before:top-0 before:left-0
                                          before:w-1/2 before:h-1/3
                                          before:bg-gradient-to-br before:from-white/70 before:via-white/25 before:to-transparent
                                          before:[clip-path:polygon(0%_0%,100%_0%,0%_100%)]
                                          before:rounded-tl-[5px]
                                          before:pointer-events-none
                                          before:z-[2]
                                          ${activeIndex === index
                                                ? "outline-2 outline-offset-[-2px] outline-white"
                                                : "brightness-70"}
                                        `}
                                            whileHover={{ cursor: "pointer" }}
                                            onClick={() => selectColor(colorCard)}
                                            transition={{ type: "spring", stiffness: 300, damping: 15 }}
                                        >
                                            <div className="absolute bottom-0 w-full h-5 bg-white z-[1]" />
                                            {isGoogleDriver ? (
                                                <div className="grid justify-items-center items-center grid-flow-col absolute bottom-[20px] text-white w-full h-[30px] md:text-[15px] text-[12px] bg-[rgba(0,0,0,0.5)] z-[3]">
                                                    <Motion.div
                                                        onTap={() => { selectColor(colorCard); setFinish("gloss"); }}
                                                        whileHover={{cursor:'pointer'}}
                                                        className={`justify-items-center items-center grid w-full ${(color === colorCard.key && finish === 'gloss') ? "bg-[rgba(0,0,0,0.3)]" : "bg-[rgba(255,255,255,0.3)]"} h-full`}
                                                    >
                                                        Gloss
                                                    </Motion.div>
                                                    <Motion.div
                                                        onTap={() => { selectColor(colorCard); setFinish("satin"); }}
                                                        whileHover={{cursor:'pointer'}}
                                                        className={`justify-items-center items-center grid w-full ${(color === colorCard.key && finish === 'satin') ? "bg-[rgba(0,0,0,0.3)]" : "bg-[rgba(255,255,255,0.3)]"} h-full`}
                                                    >
                                                        Satin
                                                    </Motion.div>
                                                </div>
                                            ) : colorCard.supportsTones ? (
                                                <div className="grid justify-items-center items-center grid-flow-col absolute bottom-[20px] text-white w-full h-[30px] md:text-[15px] text-[12px] bg-[rgba(0,0,0,0.5)] z-[3]">
                                                    <Motion.div
                                                        onTap={() => selectColor(colorCard, "light")}
                                                        whileHover={{cursor:'pointer'}}
                                                        className={`justify-items-center items-center grid w-full ${(color === colorCard.key && brightness === 'light') ? "bg-[rgba(0,0,0,0.3)]" : "bg-[rgba(255,255,255,0.3)]"} h-full`}
                                                    >
                                                        Light
                                                    </Motion.div>
                                                    <Motion.div
                                                        onTap={() => selectColor(colorCard, "dark")}
                                                        whileHover={{cursor:'pointer'}}
                                                        className={`justify-items-center items-center grid w-full ${(color === colorCard.key && brightness === 'dark') ? "bg-[rgba(0,0,0,0.3)]" : "bg-[rgba(255,255,255,0.3)]"} h-full`}
                                                    >
                                                        Dark
                                                    </Motion.div>
                                                </div>
                                            ) : (
                                                <div className="absolute bottom-[20px] grid justify-items-center items-center text-white w-full h-[30px] md:text-[13px] text-[11px] bg-[rgba(0,0,0,0.45)] z-[3] uppercase tracking-[0.2em]">
                                                    Solid
                                                </div>
                                            )}
                                            <div className="absolute bottom-[2px] left-[10px] text-[10px] text-black z-[3]">
                                                {capitalizeFirstLetter(colorCard.key)}
                                            </div>
                                            <div className="absolute bottom-[6px] right-[8px] w-2.5 h-2.5 z-2 bg-[rgba(0,0,0,0.8)] rounded-full"/>
                                        </Motion.div>
                                    </SwiperSlide>
                                ))}
                            </Swiper>

                        </div>
                        <div className="relative z-120 w-full md:max-w-100">
                            <div
                                onClick={() => setColorListOpen((open) => !open)}
                                className="flex items-center justify-between gap-3 px-5 py-4.5 cursor-pointer rounded-[15px] bg-[rgba(0,0,0,0.6)] backdrop-blur-xl border border-white/10 text-[13px] select-none"
                            >
                                <div className="text-[11px] uppercase tracking-[0.15em] text-white/60 text-left">Apasa pentru toate culorile</div>
                                <span
                                    className="w-5 h-5 rounded-[5px] border border-white/30 shrink-0"
                                    style={{backgroundColor: getPreviewColor(selectedColorConfig)}}
                                />
                            </div>
                            {colorListOpen && (
                                <div className="absolute top-full left-0 mt-2 w-full max-h-[160px] overflow-y-auto rounded-[15px] bg-[rgba(0,0,0,0.85)] backdrop-blur-xl border border-white/10 z-130">
                                    {colors.map((colorCard, index) => (
                                        <div
                                            key={colorCard.key}
                                            onClick={() => {
                                                swiperRef.current?.slideTo(index);
                                                selectColor(colorCard);
                                                setColorListOpen(false);
                                            }}
                                            className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-white/10 text-[13px] text-left ${activeIndex === index ? "bg-white/15" : ""}`}
                                        >
                                            <span
                                                className="w-5 h-5 rounded-[5px] border border-white/30 shrink-0"
                                                style={{backgroundColor: getPreviewColor(colorCard)}}
                                            />
                                            {capitalizeFirstLetter(colorCard.key)}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        </div>
                        {!file ? (
                            <label
                                htmlFor="file-upload"
                                className={`${canGenerate ? "brightness-100 " : "brightness-20 pointer-events-none"} w-full md:max-w-100 h-20 rounded-[25px] bg-[rgba(0,0,0,0.5)] flex cursor-pointer items-center justify-center gap-4 text-center`}
                            >
                                <div className={`w-10 h-10 z-100 bg-cover bg-center bg-no-repeat `}
                                     style={{ backgroundImage: `url(${imageUpload})` }}
                                />
                                <div className="text-[17px] text-left">
                                    <div>Incarca o imagine</div>
                                    <div>cu masina ta</div>
                                </div>
                                {!loading ?
                                    <input
                                        id="file-upload"
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    />
                                    :
                                    null
                                }
                            </label>
                        ) : (
                        <div className=" grid grid-flow-col grid-cols-4 md:grid-flow-row md:grid-cols-4 justify-items-center items-center gap-5 md:self-center w-full">
                            <Motion.div className={`${canGenerate ? "brightness-100 " : "brightness-20 pointer-events-none"} md:justify-self-center md:w-auto w-full col-span-3 md:col-span-3 grid justify-items-center `} whileHover={{cursor:"pointer"}} onClick={() => generateImage(file)}>
                                <PixelCard colors="#FF0000, #FF7F00, #FFFF00, #00FF00, #0000FF, #4B0082, #8B00FF"  className="h-20 md:w-full w-full md:max-w-100 bg-[rgba(0,0,0,0.6)]" variant="pink">
                                    <div className="absolute">
                                        <div className="text-[17px]">Schimba culoarea in</div>
                                        <div className="text-[17px]">"{selectedToneLabel}"</div>
                                    </div>
                                </PixelCard>
                            </Motion.div>
                            <label
                                htmlFor="file-upload"
                                className={`${canGenerate ? "brightness-100 " : "brightness-20 pointer-events-none"} rounded-[25px] bg-[rgba(0,0,0,0.5)] md:justify-self-center justify-self-end  p-5 flex cursor-pointer flex-col items-center justify-center  text-center`}
                            >
                                <div className={`w-10 h-10 z-100 bg-cover bg-center bg-no-repeat `}
                                     style={{ backgroundImage: `url(${imageUpload})` }}
                                />
                                {!loading ?
                                    <input
                                        id="file-upload"
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    />
                                    :
                                    null
                                }
                            </label>
                        </div>
                        )}
                    </div>

                    <div
                        className={`${canGenerate ? "brightness-100 " : "brightness-20 pointer-events-none"} w-full rounded-[20px] bg-[rgba(0,0,0,0.7)]  flex flex-col items-center justify-center  text-center  overflow-hidden md:w-[60vw] md:max-w-200 md:h-[70vh] h-[40vh] p-0`}
                    >
                        {coloredCar && !loading ?
                        <Motion.div whileTap={{scale:1.2}} className="z-100 bottom-5 left-5 absolute bg-[rgba(0,0,0,0.2)] p-3 backdrop-blur-2xl rounded-[15px]" whileHover={{cursor:"pointer"}} onClick={downloadResult}>
                            <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 3v12" />
                                <path d="m6 11 6 6 6-6" />
                                <path d="M4 21h16" />
                            </svg>
                        </Motion.div> : null}
                        {!file && !coloredCar ?
                            <div className={`w-10 h-10 z-100 bg-cover bg-center bg-no-repeat `}
                                 style={{ backgroundImage: `url(${image})` }}
                            />
                            : (loading ? <span className="text-sm font-medium absolute">Gererare in curs</span> : null)}
                        {coloredCar || file ?
                            <div className="w-full h-full">
                                {coloredCar && fileUrl ? (
                                    <div
                                        ref={comparisonRef}
                                        className={`relative w-full h-full overflow-hidden rounded-2xl touch-none ${loading ? "brightness-50" : ""}`}
                                        onPointerDown={startCompareDrag}
                                    >
                                        <img
                                            src={fileUrl}
                                            alt="Before color change"
                                            draggable={false}
                                            onDragStart={(event) => event.preventDefault()}
                                            className="pointer-events-none absolute inset-0 max-h-full max-w-full w-full h-full select-none object-cover mx-auto"
                                        />

                                        <div
                                            className="pointer-events-none absolute inset-0 overflow-hidden"
                                            style={{clipPath: `inset(0 ${100 - comparePosition}% 0 0)`}}
                                        >
                                            <img
                                                src={coloredCar}
                                                alt="After color change"
                                                draggable={false}
                                                onDragStart={(event) => event.preventDefault()}
                                                className="pointer-events-none absolute inset-0 max-h-full max-w-full w-full h-full select-none object-cover mx-auto"
                                            />
                                        </div>

                                        <div
                                            className="absolute inset-y-0 z-20 cursor-ew-resize touch-none"
                                            style={{left: `calc(${comparePosition}% - 1px)`}}
                                            onPointerDown={startCompareDrag}
                                        >
                                            <div className="relative h-full w-[2px] bg-white/85 shadow-[0_0_18px_rgba(255,255,255,0.45)]">
                                                <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-black/45 backdrop-blur-sm">
                                                    <div className="flex items-center gap-1 text-white">
                                                        <span className="text-[12px]">&lt;</span>
                                                        <span className="text-[12px]">&gt;</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pointer-events-none absolute left-4 top-4 z-20 rounded-full bg-black/45 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-white/85 backdrop-blur-md">
                                            Before
                                        </div>
                                        <div className="pointer-events-none absolute right-4 top-4 z-20 rounded-full bg-black/45 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-white/85 backdrop-blur-md">
                                            After
                                        </div>

                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={comparePosition}
                                            onChange={(event) => setComparePosition(Number(event.target.value))}
                                            className="sr-only"
                                            aria-label="Before and after comparison"
                                        />
                                    </div>
                                ) : (
                                    <img src={coloredCar ? coloredCar : fileUrl} className={`${loading ? "brightness-50" : null} max-h-full max-w-full w-full h-full rounded-2xl object-cover mx-auto`}/>
                                )}
                            </div>
                            :null}
                        {!loading ?
                            null
                            :
                            <div className="w-full h-full absolute z-100 flex justify-center items-center backdrop-blur-[10px]">
                                <PixelCard inView={true} colors="#FF0000, #FF7F00, #FFFF00, #00FF00, #0000FF, #4B0082, #8B00FF"  className="h-full md:w-full w-full bg-[rgba(0,0,0,0.6)]" variant="pink">
                                    <span className="absoolute text-[15px] font-medium absolute z-100 w-50 h-50 grayscale-70">
                                        <Lottie autoplay={true} animationData={magic} />
                                    </span>
                                </PixelCard>
                            </div>
                        }
                    </div>
                </div>
            </div>
        </div>
    );
}


export default ColorChanger;
