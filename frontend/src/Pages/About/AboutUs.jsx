import Footer from "../../Components/Footer.jsx";
import React, {useContext} from "react";
import {motion as Motion} from "framer-motion";
import {StorefrontContext} from "../../../api/storefrontContext.jsx";
import {useNavigate} from "react-router";

function AboutUs() {
    const {saleBanner, infoBanner, aboutContent} = useContext(StorefrontContext);
    const navigate = useNavigate();
    const closingLines = aboutContent.closingText.split(/\r\n|\r|\n/).filter(Boolean);
    const topSpacingClass = saleBanner && infoBanner ? "pt-63" : (saleBanner || infoBanner ? "pt-53" : "pt-33");
    const serviceCards = aboutContent.servicesPoints.map((point, index) => ({
        id: `${index + 1}`,
        point,
    }));

    return (
        <div className={`relative z-100 grid w-full min-h-screen justify-items-center overflow-hidden font-clash-eurostileextended ${topSpacingClass}`}>
            <div
                style={{backgroundImage: `url(${aboutContent.backgroundImageUrl})`}}
                className="fixed top-0 left-0 h-full w-full bg-cover bg-center bg-no-repeat opacity-10 z-0"
            />
            <div className="fixed inset-0 z-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.45)_0%,rgba(8,8,8,0.82)_38%,rgba(8,8,8,0.94)_100%)]"/>
            <div className="pointer-events-none fixed left-0 top-0 z-0 grid h-dvh w-full select-none items-center justify-items-center text-center text-[8vw] opacity-12">
                {aboutContent.watermarkText}
            </div>

            <section className="relative z-100 grid w-full max-w-360 gap-8 px-5 pb-8 pt-5 md:px-10 md:pb-12">
                <Motion.div
                    initial={{opacity: 0, y: 24}}
                    whileInView={{opacity: 1, y: 0}}
                    transition={{duration: 0.7, ease: "easeOut"}}
                    viewport={{once: false, amount: 0.2}}
                    className="grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)]"
                >
                    <div className="grid content-center gap-5">
                        <div className="text-[12px] uppercase tracking-[0.38em] text-white/42">
                            Clean Car Club
                        </div>
                        <div className="text-[clamp(2rem,5vw,4.4rem)] leading-[1.08] text-white">
                            {aboutContent.title}
                        </div>
                        <div className="max-w-2xl text-[15px] leading-relaxed text-white/72 md:text-[17px]">
                            {aboutContent.introText1}
                        </div>
                    </div>

                    <div className="grid items-center">
                        <img
                            src={aboutContent.sectionOneImageUrl}
                            alt="Clean Car Club project showcase"
                            className="block h-auto max-h-[420px] w-full object-contain"
                        />
                    </div>
                </Motion.div>
            </section>

            <section className="relative z-100 grid w-full max-w-360 gap-6 px-5 pb-6 md:px-10 md:pb-10">
                <Motion.div
                    initial={{opacity: 0, y: 32}}
                    whileInView={{opacity: 1, y: 0}}
                    transition={{duration: 0.6, ease: "easeOut"}}
                    viewport={{once: false, amount: 0.2}}
                    className="grid gap-6 md:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.15fr)]"
                >
                    <div className="order-2 grid items-center md:order-1">
                        <img
                            src={aboutContent.sectionTwoImageUrl}
                            alt="Clean Car Club service detail"
                            className="block h-auto max-h-[520px] w-full object-contain"
                        />
                    </div>

                    <div className="order-1 grid gap-5 rounded-[24px] border border-white/8 bg-black/24 p-6 backdrop-blur-md md:order-2 md:p-8">
                        <div className="text-[12px] uppercase tracking-[0.35em] text-white/42">
                            Despre atelier
                        </div>
                        <div className="text-[clamp(1.7rem,3vw,2.8rem)] leading-[1.12] text-white">
                            Executie curata, materiale premium si un rezultat care ramane coerent din orice unghi.
                        </div>
                        <div className="text-[15px] leading-relaxed text-white/72 md:text-[17px]">
                            {aboutContent.introText2}
                        </div>
                        <div className="grid gap-3 pt-2">
                            <div className="text-[12px] uppercase tracking-[0.32em] text-white/42">
                                Servicii
                            </div>
                            <div className="text-[15px] leading-relaxed text-white/72 md:text-[17px]">
                                {aboutContent.servicesIntro}
                            </div>
                        </div>
                        <div className="grid gap-3 border-t border-white/8 pt-4">
                            {serviceCards.map((card) => (
                                <div
                                    key={card.point}
                                    className="grid grid-cols-[auto_1fr] items-start gap-4"
                                >
                                    <div className="text-[0.9rem] text-white/32">
                                        {card.id.padStart(2, "0")}
                                    </div>
                                    <div className="text-[15px] leading-relaxed text-white/88 md:text-[16px]">
                                        {card.point}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </Motion.div>
            </section>

            <section className="relative z-100 grid w-full max-w-360 px-5 pb-10 md:px-10 md:pb-14">
                <Motion.div
                    initial={{opacity: 0, y: 24}}
                    whileInView={{opacity: 1, y: 0}}
                    transition={{duration: 0.6, ease: "easeOut"}}
                    viewport={{once: false, amount: 0.2}}
                    className="grid gap-6 rounded-[24px] border border-white/8 bg-black/24 p-6 text-center backdrop-blur-md md:p-8"
                >
                    <div className="grid gap-3">
                        {closingLines.map((line, index) => (
                            <div
                                key={line}
                                className={`${index === 0 ? "text-[clamp(1.7rem,3vw,2.8rem)] text-white" : "text-[15px] text-white/72 md:text-[17px]"}`}
                            >
                                {line}
                            </div>
                        ))}
                    </div>
                    <div className="grid justify-items-center gap-3 md:grid-cols-[auto_auto] md:justify-center">
                        <Motion.button
                            whileHover={{scale: 1.01}}
                            whileTap={{scale: 0.99}}
                            onClick={() => navigate("/services")}
                            className="rounded-[18px] border border-white/12 bg-white px-6 py-3 text-[14px] text-black transition-colors duration-200 hover:bg-white/92"
                        >
                            Vezi serviciile
                        </Motion.button>
                        <Motion.button
                            whileHover={{scale: 1.01}}
                            whileTap={{scale: 0.99}}
                            onClick={() => navigate("/portfolio")}
                            className="rounded-[18px] border border-white/12 bg-transparent px-6 py-3 text-[14px] text-white/82 transition-colors duration-200 hover:bg-white/6"
                        >
                            Portofoliu
                        </Motion.button>
                    </div>
                </Motion.div>
            </section>
            <Footer/>
        </div>
    );
}

export default AboutUs;
