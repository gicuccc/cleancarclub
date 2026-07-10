import React, {useContext, useEffect, useRef, useState} from 'react'
import './home.css';
import {Parallax} from "react-scroll-parallax";
import { MouseParallax } from 'react-just-parallax';
import 'react-slideshow-image/dist/styles.css'
import {StorefrontContext} from "../../../api/storefrontContext.jsx";
import BlurText from "../../Components/BlurText.jsx";
import BentoGrid from "./Components/BentoGrid.jsx";
import {motion, useInView} from "motion/react";
import 'swiper/css';
import 'react-multi-carousel/lib/styles.css';
import InfiniteCarousel from "../../Components/InfiniteCarousell.jsx";
import Footer from "../../Components/Footer.jsx";
import Lottie from "lottie-react";
import magic from "../../assets/ai.json";
import {useNavigate} from "react-router";
function Home() {

    const {saleBanner,infoBanner, socials, homeImages} = useContext(StorefrontContext);
    let navigate = useNavigate();
    const [index, setIndex] = useState(0);
    const [scrolled, setScrolled] = useState(false);
    const [AIHover, setAIHover] = useState(false);
    const ref = useRef(null);
    const isInView = useInView(ref, { amount: 0.5 });
    const [scrolling, setScrolling] = useState(false);
    const scrollTimeout = useRef(null);

    function useIsMobile() {
        const [isMobile, setIsMobile] = useState(false);

        useEffect(() => {
            const checkMobile = () => {
                setIsMobile(window.matchMedia('(max-width: 768px)').matches);
            };

            checkMobile(); // initial check

            window.addEventListener('resize', checkMobile);
            return () => window.removeEventListener('resize', checkMobile);
        }, []);

        return isMobile;
    }

    const isMobile = useIsMobile();

    useEffect(() => {
        if (!homeImages?.length) {
            return undefined;
        }

        const timer = setInterval(() => {
            setIndex((prevIndex) => (prevIndex + 1) % homeImages.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [homeImages]);


    useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > (50));
        };
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            setScrolling(true);
            if (scrollTimeout.current) clearTimeout(scrollTimeout.current);

            scrollTimeout.current = setTimeout(() => {
                setScrolling(false);
            }, 150); // Adjust delay for "scroll stop"
        };

        window.addEventListener('scroll', handleScroll);
        return () => {
            clearTimeout(scrollTimeout.current);
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    // Auto-scroll when scroll stops AND the div is in view
    useEffect(() => {
        if (!scrolling && isInView && !isMobile) {
            ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [scrolling, isInView]);

    return (
        <>
            <div className="items-center w-full h-screen relative z-110">
                <div onClick={() => navigate("/color_changer")} className="fixed md:bottom-4 md:right-4 bottom-2 right-2 z-[200] grid grid-cols-[1fr_auto] items-center text-white
                bg-black/40 backdrop-blur-sm rounded-2xl px-5 py-3 gap-3 shadow-lg">

                    <motion.div className="font-clash-eurostileextended text-right text-[12px] md:text-[15px]">
                        Colanteaza-ti masina<br /> cu AI-ul nostru.
                    </motion.div>

                    <motion.div
                        onHoverStart={() => setAIHover(true)}
                        onHoverEnd={() => setAIHover(false)}
                        whileHover={{ cursor: "pointer", scale: 1.2 }}
                        className="w-10 h-10 scale-170 rounded-full grid justify-items-center items-center"
                    >
                        <Lottie autoplay={true} animationData={magic} />
                    </motion.div>
                </div>

                <Parallax speed={0} className={`fixed w-full h-[100%] brightness-70 z-10 transition-all duration-1500 ${scrolled ? "opacity-0" : "opacity-50"}`}>
                    {homeImages?.map((img, i) => (
                        <div className={`absolute inset-0 bg-center bg-cover transition-opacity duration-3000 ease-in-out ${i === index ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                             key={img.id}
                             style={{ backgroundImage: `url(${img.imageUrl})` }}
                        />
                    ))}
                </Parallax>
                <div className="grid w-full justify-items-center items-center font-clash-goodtimes z-100 h-full justify-self-center self-center">
                    <div className="self-end z-100">
                        <MouseParallax enableOnTouchDevice shouldResetPosition={true} strength={0.005}>
                            <BlurText
                                text="CLEAN CAR CLUB"
                                delay={50}
                                animateBy="words"
                                direction="top"
                                className="text-white md:text-[4rem] text-[2rem] text-center z-100"
                            />
                        </MouseParallax>
                    </div>
                    <div  className="self-start z-100">
                        <MouseParallax enableOnTouchDevice shouldResetPosition={true} strength={0.01}>
                            <BlurText
                                text="Stilul tău, protejat perfect."
                                delay={50}
                                animateBy="words"
                                direction="top"
                                className="text-white md:text-[25px] text-[15px] text-center"
                            />
                        </MouseParallax>
                    </div>
                    <div className="w-full text-center absolute md:bottom-[10%] bottom-[15%] text-white z-100 font-clash-eurostileextended md:text-[20px] text-[15px]">
                        <div className="flex justify-center mt-8 z-100">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-10 h-10 text-white animate-bounce"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M19 9l-7 7-7-7"
                                />
                            </svg>
                        </div>
                        Vezi cum iti transformam masina
                    </div>
                </div>
                <motion.div layout ref={ref}
                     className={`overflow-hidden grid h-full w-full justify-items-center items-center ${saleBanner && infoBanner ? "pt-53" : (saleBanner || infoBanner ? "pt-43" : "pt-33") }`}>
                    <BentoGrid/>
                </motion.div>
                <motion.div initial={{opacity: 0}} whileInView={{opacity:1}} animate={{animationDuration: "5s"}} className={`relative overflow-hidden md:mt-40 mt-10 pb-30 z-100 w-full`}>
                    <div className="z-100 w-full grid justify-items-center items-center md:text-[30px] text-[20px] pb-20 text-white font-clash-eurostileextended text-center">
                        <div className="w-full">Transformam masini zi de zi. <br/> Fii la curent cu ultimele noastre postari</div>
                    </div>
                    <div className="w-full mask-sides text-black whitespace-nowrap grid">
                        <div className="z-100 overflow-hidden md:scale-100 scale-80 md:w-full w-[150%] justify-self-center">
                            <InfiniteCarousel socials={socials}/>
                        </div>
                    </div>
                </motion.div>
                <div className="w-full grid justify-items-center items-center z-110">
                    <Footer/>
                </div>

            </div>
        </>
    )
}

export default Home
