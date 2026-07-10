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
import rotate from "../../assets/rotate.png";
import {StorefrontContext} from "../../../api/storefrontContext.jsx";

function ColorChanger() {
    const {aiColors} = useContext(StorefrontContext);

    const containerRef = useRef(null);
    const comparisonRef = useRef(null);
    const compareDragActiveRef = useRef(false);


    const [file, setFile] = useState(null);
    const [coloredCar, setColoredCar] = useState(null);
    const [loading, setLoading] = useState(false);
    const [imageAngle, setImageAngle] = useState(0);
    const [error, setError] = useState(false);
    const [color, setColor] = useState(null);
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
        setImageAngle(0);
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
    const selectedToneLabel = selectedColorConfig?.supportsTones && brightness
        ? `${capitalizeFirstLetter(brightness)} ${selectedColorLabel}`
        : selectedColorLabel;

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
        formData.append("prompt", `Change the car color to ${selectedToneLabel} ,keep all other details the same and keep the image aspect ration the same as the original image.`);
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
                        <div className='w-35 md:w-40 z-100 '>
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
                                            {colorCard.supportsTones ? (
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
                        <div className=" grid grid-flow-col grid-cols-4 md:grid-flow-row md:grid-cols-4 justify-items-center items-center gap-5 md:self-center">
                            <Motion.div className={`${color && file ? "brightness-100 " : "brightness-20 pointer-events-none"} md:justify-self-center md:w-auto w-full col-span-3 md:col-span-3 grid justify-items-center `} whileHover={{cursor:"pointer"}} onClick={() => generateImage(file)}>
                                <PixelCard colors="#FF0000, #FF7F00, #FFFF00, #00FF00, #0000FF, #4B0082, #8B00FF"  className="h-20 md:w-full w-full md:max-w-100 bg-[rgba(0,0,0,0.6)]" variant="pink">
                                    {file ?
                                        <div className="absolute">
                                            <div className="text-[17px]">Schimba culoarea in</div>
                                            <div className="text-[17px]">"{selectedToneLabel}"</div>
                                        </div>:
                                        <div className="absolute">
                                            <div className="text-[17px]">Incarca o imagine</div>
                                            <div className="text-[17px]">cu masina ta</div>
                                        </div>
                                    }
                                </PixelCard>
                            </Motion.div>
                            <label
                                htmlFor="file-upload"
                                className={`${color ? "brightness-100 " : "brightness-20 pointer-events-none"} rounded-[25px] bg-[rgba(0,0,0,0.5)] md:justify-self-center justify-self-end  p-5 flex cursor-pointer flex-col items-center justify-center  text-center`}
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
                    </div>

                    <div
                        className={`${color ? "brightness-100 " : "brightness-20 pointer-events-none"} w-full rounded-[20px] bg-[rgba(0,0,0,0.7)]  flex flex-col items-center justify-center  text-center  overflow-hidden md:w-[60vw] md:max-w-200 md:h-[70vh] h-[40vh] p-0`}
                    >
                        {file || coloredCar ?
                        <Motion.div whileTap={{scale:1.2}} className="z-100 bottom-5 right-5 absolute bg-[rgba(0,0,0,0.2)] p-3 backdrop-blur-2xl rounded-[15px]" whileHover={{cursor:"pointer"}} onClick={()=>{setImageAngle(imageAngle === 360 ? 0 : imageAngle+90)}}>
                            <Motion.div  className={`w-7 h-7 bg-cover bg-center bg-no-repeat`}
                                         style={{ backgroundImage: `url(${rotate})` }}
                            />
                        </Motion.div> : null}
                        {!file && !coloredCar ?
                            <div className={`w-10 h-10 z-100 bg-cover bg-center bg-no-repeat `}
                                 style={{ backgroundImage: `url(${image})` }}
                            />
                            : (loading ? <span className="text-sm font-medium absolute">Gererare in curs</span> : null)}
                        {coloredCar || file ?
                            <Motion.div
                                className="w-full h-full"
                                animate={{ rotate: imageAngle }}
                                transition={{
                                    type: "spring",
                                    stiffness: 40,   // how strong the spring is
                                    damping: 10,      // how much it resists bounciness
                                }}
                            >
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
                            </Motion.div>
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
