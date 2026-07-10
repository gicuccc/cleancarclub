import React, {useContext, useEffect} from "react";
import {StorefrontContext} from "../../../api/storefrontContext.jsx";
import {motion} from "motion/react";
import Lottie from "lottie-react";
import magic from "../../assets/whatsapp.json";
import Footer from "../../Components/Footer.jsx";

function Services() {
    const {serviceSections, saleBanner, infoBanner, sectionRef, setSectionRef} = useContext(StorefrontContext);

    useEffect(() => {
        if (!sectionRef) {
            return;
        }

        const element = document.getElementsByClassName(sectionRef)[0];

        if (element) {
            const top = element.getBoundingClientRect().top + window.scrollY - 150;
            window.scrollTo({top, behavior: "smooth"});
        }

        setSectionRef(null);
    }, [sectionRef, setSectionRef]);

    return (
        <>
            <div
                onClick={() => window.open("https://api.whatsapp.com/send/?phone=40723420108&text=Salut%21+A%C8%99+dori+s%C4%83+aflu+mai+multe+despre+serviciile+voastre.&type=phone_number&app_absent=0")}
                className="fixed md:bottom-4 md:right-4 bottom-2 right-2 z-[200] grid grid-cols-[1fr_auto] items-center text-white bg-black/40 backdrop-blur-sm rounded-2xl px-5 py-3 gap-3 shadow-lg"
            >
                <motion.div className="font-clash-eurostileextended text-right text-[12px] md:text-[15px]">
                    Contacteaza-ne
                </motion.div>

                <motion.div
                    whileHover={{cursor: "pointer", scale: 1.2}}
                    className="w-10 h-10 scale-120 rounded-full grid justify-items-center items-center"
                >
                    <Lottie autoplay={true} animationData={magic}/>
                </motion.div>
            </div>

            <div className={`w-full min-h-screen z-110 text-white justify-items-center items-center font-clash-eurostileextended ${saleBanner && infoBanner ? "pt-63" : (saleBanner || infoBanner ? "pt-53" : "pt-33")}`}>
                <div className="grid gap-5 pb-10">
                    {serviceSections.map((section, index) => {
                        const reverse = index % 2 === 1;
                        const imageCorners = reverse
                            ? "rounded-t-2xl md:rounded-tr-2xl md:rounded-br-2xl md:rounded-tl-none md:rounded-bl-none"
                            : "rounded-t-2xl md:rounded-tl-2xl md:rounded-bl-2xl md:rounded-tr-none md:rounded-br-none";
                        const contentCorners = reverse
                            ? "rounded-b-2xl md:rounded-tl-2xl md:rounded-bl-2xl md:rounded-tr-none md:rounded-br-none"
                            : "rounded-b-2xl md:rounded-tr-2xl md:rounded-br-2xl md:rounded-tl-none md:rounded-bl-none";

                        return (
                            <motion.section
                                key={section.slug}
                                initial={{opacity: 0, y: 30}}
                                whileInView={{opacity: 1, y: 0}}
                                transition={{duration: 0.6, ease: "easeOut"}}
                                viewport={{once: false, amount: 0.2}}
                                className={`${section.slug} max-w-500 w-full min-h-120 grid md:grid-cols-2 justify-items-center items-stretch z-100 pl-5 pr-5 pb-5`}
                            >
                                <div className={`${reverse ? "md:order-2" : ""} ${imageCorners} relative w-full md:h-full h-60 overflow-hidden`}>
                                    <div
                                        className="absolute inset-0 bg-center bg-cover opacity-60"
                                        style={{backgroundImage: `url(${section.imageUrl})`}}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-black/10"/>
                                    <div className="relative z-10 h-full w-full grid justify-items-center items-center text-center p-8">
                                        <div className="md:text-[clamp(1rem,6vw,5rem)] text-[12vw] select-none opacity-80">
                                            {section.title}
                                        </div>
                                    </div>
                                </div>

                                <div className={`${reverse ? "md:order-1" : ""} ${contentCorners} p-5 md:p-8 bg-[rgba(0,0,0,0.5)] w-full h-full grid gap-6`}>
                                    <div className="text-[16px] md:text-[19px] leading-relaxed">
                                        {section.description}
                                    </div>

                                    <div className={`grid gap-4 ${section.items.length > 1 ? "xl:grid-cols-2" : "grid-cols-1"}`}>
                                        {section.items.map((item) => (
                                            <div key={`${section.slug}-${item.title}`} className="rounded-2xl overflow-hidden border border-white/10 bg-white/5">
                                                {item.imageUrl ? (
                                                    <div
                                                        className="w-full h-50 bg-cover bg-center"
                                                        style={{backgroundImage: `url(${item.imageUrl})`}}
                                                    />
                                                ) : null}
                                                <div className="grid gap-3 p-5">
                                                    <div className="text-[24px] md:text-[20px]">{item.title}</div>
                                                    {item.description ? (
                                                        <div className="text-[15px] md:text-[16px] opacity-80">{item.description}</div>
                                                    ) : null}
                                                    {item.price ? (
                                                        <div className="text-[16px] md:text-[17px] font-semibold">{item.price}</div>
                                                    ) : null}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.section>
                        );
                    })}
                </div>
                <Footer/>
            </div>
        </>
    );
}

export default Services;
