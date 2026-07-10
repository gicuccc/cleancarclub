import {NavLink} from "react-router";
import locationIcon from "../assets/location.png";
import anpcSol from "../assets/legal/anpc-sol.png";
import anpcSal from "../assets/legal/anpc-sal.png";
import facebook from "../assets/socials/facebook.png";
import instagram from "../assets/socials/instagram.png";
import tiktok from "../assets/socials/tiktok.png";
import whatsapp from "../assets/socials/whatsapp.png";
import React, {useContext} from "react";
import {StorefrontContext} from "../../api/storefrontContext.jsx";
import {motion} from "motion/react";

function Footer() {
    const {address, socials} = useContext(StorefrontContext);

    const socialIcons = {
        facebook,
        instagram,
        tiktok,
        whatsapp,
    };

    const defaultFooterSocials = [
        {platform: "facebook", url: "https://www.facebook.com/share/14JmaFBssqU/?mibextid=wwXIfr"},
        {platform: "instagram", url: "https://www.instagram.com/cleancarclubofficial?igsh=cWZpYzR1cHJ4am5m"},
        {platform: "tiktok", url: "https://www.tiktok.com/@cleancarclubofficial?_t=ZN-8z9WlxXafH4&_r=1"},
        {platform: "whatsapp", url: "https://api.whatsapp.com/send/?phone=40723420108&text=Salut%21+A%C8%99+dori+s%C4%83+aflu+mai+multe+despre+serviciile+voastre+de+detailing+auto.&type=phone_number&app_absent=0"},
    ];
    const footerSocials = defaultFooterSocials.map((fallbackSocial) => {
        const override = socials?.find((social) => social.platform?.toLowerCase() === fallbackSocial.platform);
        return override || fallbackSocial;
    });

    function RainbowHoverText({ children, duration = 2.2, className = "" }) {
        const [hovered, setHovered] = React.useState(false);

        const variants = {
            idle: { backgroundPositionX: "0%" },
            rainbow: {
                backgroundPositionX: ["0%", "100%"],
                transition: { duration, ease: "linear", repeat: Infinity },
            },
        };

        return (
            <motion.span
                onHoverStart={() => setHovered(true)}
                onHoverEnd={() => setHovered(false)}
                className={`relative inline-block cursor-pointer font-extrabold ${className}`}
                style={
                    hovered
                        ? {
                            // Apply rainbow only while hovered
                            backgroundImage:
                                "linear-gradient(90deg, #ff004c, #ff8a00, #ffd400, #2fff00, #00e5ff, #7300ff, #ff00aa, #ff004c)",
                            backgroundSize: "200% 100%",
                            WebkitBackgroundClip: "text",
                            backgroundClip: "text",
                            color: "transparent",
                        }
                        : {
                            // Back to normal white when not hovered
                            color: "#ffffff",
                        }
                }
                animate={hovered ? "rainbow" : "idle"}
                variants={variants}
            >
                {children}
            </motion.span>
        );
    }

    return (
        <div className="grid w-full md:h-80 h-130 justify-items-center items-center z-110 p-3">
            <div className="bg-[rgba(0,0,0,0.5)] backdrop-blur-[10px] rounded-2xl grid-rows-3 grid w-full h-full justify-items-center items-center overflow-hidden pb-5 md:p-10">
                <div className="md:grid-cols-3 row-span-2 grid w-full h-full justify-items-center items-center">
                    <div className="grid w-full justify-items-center items-center col-span-1 md:gap-15 gap-10 md:pt-0 pt-10">
                        <div className="grid grid-cols-3 h-full w-50 md:w-full md:justify-self-start justify-self-center justify-items-center items-center relative md:col-span-1" >
                            <NavLink to="/" className="absolute logo w-10 h-14 left-0"/>
                            <NavLink to="/" className='absolute left-15 text-white xl:text-[20px] text-[1.2vh] md:text-[13px] text-center font-clash-goodtimes'>CLEAN CAR CLUB</NavLink>
                        </div>
                        <div className="text-white text-[15px] md:justify-self-start md:text-start text-center font-clash-eurostileextended pt-5 md:pt-0 p-5 md:p-0">
                            Clean Car Club este destinatia ta pentru infolieri premium si cosmetica auto de lux.
                        </div>
                    </div>
                    <div className="grid w-full grid-flow-col justify-items-center items-center md:justify-self-end">
                        <div className='grid grid-flow-col gap-10'>
                            {footerSocials.map((social) => {
                                const icon = socialIcons[social.platform?.toLowerCase()];
                                if (!icon) {
                                    return null;
                                }

                                return (
                                    <motion.div
                                        key={`${social.platform}-${social.url}`}
                                        whileHover={{cursor:'pointer'}}
                                        onClick={()=>{window.open(social.url)}}
                                        style={{ backgroundImage: `url(${icon})` }}
                                        className={`w-[30px] h-[30px] bg-cover bg-center bg-no-repeat `}
                                    />
                                );
                            })}
                        </div>
                    </div>
                    <div className="grid grid-flow-col justify-items-end items-center md:justify-self-end gap-5 p-5 md:p-0">
                        <div className="text-white text-[14px] text-center font-clash-eurostileextended">{address}</div>
                        <div style={{ backgroundImage: `url(${locationIcon})` }} className={`w-[30px] h-[30px] bg-cover bg-center bg-no-repeat md:block hidden`}/>
                    </div>
                </div>
                <div className="grid w-full h-full justify-items-center items-center md:grid-flow-col">
                    <div className="grid justify-items-center self-end items-center w-full">
                        <div className=" text-white text-[14px] text-start font-clash-eurostileextended md:justify-self-start h-full grid justify-items-center items-end">© {new Date().getFullYear()} Clean Car Club</div>
                        <div className=" text-white grid-flow-col gap-2 text-[14px] text-start font-clash-eurostileextended md:justify-self-start h-full grid justify-items-center items-end">
                            <RainbowHoverText duration={3}> Developed by BoolTech </RainbowHoverText> 💻
                        </div>
                    </div>
                    <div className=" pt-5 md:pt-0 text-white text-[14px] md:grid-flow-col md:gap-10 gap-5 text-start font-clash-eurostileextended justify-self-center h-full grid justify-items-center items-end">
                        <motion.div whileHover={{cursor:'pointer'}} onClick={()=>{window.open("https://consumer-redress.ec.europa.eu/index_ro")}} style={{ backgroundImage: `url(${anpcSol})` }} className={`w-[180px] h-[40px] bg-cover bg-center bg-no-repeat bg-white rounded-[12px] overflow-hidden `}/>
                        <motion.div whileHover={{cursor:'pointer'}} onClick={()=>{window.open("https://reclamatiisal.anpc.ro/")}} style={{ backgroundImage: `url(${anpcSal})` }} className={`w-[180px] h-[40px] bg-cover bg-center bg-no-repeat bg-white rounded-[12px] overflow-hidden `}/>
                    </div>
                    <div className="opacity-0 text-white grid-flow-col gap-2  text-[14px] text-start font-clash-eurostileextended md:justify-self-end h-full grid justify-items-center items-end">
                        <RainbowHoverText duration={3}> Developed by BoolTech </RainbowHoverText> 💻
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Footer;
