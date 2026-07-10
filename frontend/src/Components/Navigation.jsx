import {NavLink, useNavigate} from "react-router";
import {useContext, useEffect, useState} from "react";
import './nav.css';
import { motion, AnimatePresence } from "motion/react";
import GlareHover from "./Glare.jsx";
import { Spin as Hamburger } from 'hamburger-react'
import cartIcon from "../assets/cart.png";
import CartModal from "./CartModal.jsx";
import {StorefrontContext} from "../../api/storefrontContext.jsx";
import Cookies from "js-cookie";

const Navigation = () => {

    const {getCart,saleBanner, cartTotalQuantity, setCartTotalQuantity} = useContext(StorefrontContext);
    let navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [cartModal, setCartModal] = useState(false);
    const [cart, setCart] = useState(false);
    const [expand, setExpand] = useState(false);

    const getCartInfo = async () => {
        getCart(Cookies.get('cartID')).then(function (r) {
            if (r && r.totalQuantity !== 0) {
                setCart(r);
                setCartTotalQuantity(r.totalQuantity);
                setCartModal(true);
            } else {
                setCartModal(false);
            }
        });
    }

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
        getCart(Cookies.get('cartID')).then(function (r) {
            if (r && r.totalQuantity !== 0) {
                setCartTotalQuantity(r.totalQuantity);
            }
        });
        const onScroll = () => {
            if (!expand) {
                setScrolled(window.scrollY > 30);
            }
        };
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <>
            <AnimatePresence initial={false}>
                {cartModal ? (
                    <motion.div
                        key="overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="fixed inset-0 z-[200] bg-black/10 backdrop-blur-sm"
                        onClick={() => setCartModal(null)} // close when clicking overlay
                    >
                        <motion.section
                            key="content"
                            initial={!isMobile ? { x: "100%"} : { y: "-100%"}}
                            animate={!isMobile ? { x: 0} : { y: 0}}
                            exit={!isMobile ? { x: "100%"} : { y: "-100%"}}
                            transition={{
                                duration: 0.5,
                                ease: [0.1, 0.62, 0.23, 0.98],
                            }}
                            className="absolute top-0 right-0 sm:w-[100%] md:w-[50%] xl:w-[40%] w-full md:max-w-[700px] md:rounded-l-xl   h-screen grid justify-items-center items-center bg-[rgba(0,0,0,0.8)] shadow-xl "
                            onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside
                        >
                            <CartModal cart={cart} setCartModal={setCartModal} setCartTotalQuantity={setCartTotalQuantity}/>
                        </motion.section>
                    </motion.div>
                ) : null}
            </AnimatePresence>
            <div className={`fixed w-full z-120 top-0 left-0 pl-3 pr-3 pt-3 ${expand ? "bg-[rgba(0,0,0,0.5)] h-full" : null}`}>
                <div className={`rounded-[25px] z-120 w-full text-white h-30 grid grid-cols-3 justify-items-center items-center transition-all duration-300 ${scrolled || expand ? "backdrop-blur-md bg-[rgba(0,0,0,0.2)] shadow-md" : "bg-transparent"} `}>
                    <div onClick={()=>{setExpand(false)}} className="grid grid-cols-2 w-full h-full justify-items-center items-center relative md:col-span-1 col-span-2 " >
                        <NavLink to="/" className="absolute logo w-10 h-full left-10"/>
                        <NavLink to="/" className='absolute left-25 text-white xl:text-[20px] text-[1.5vh] md:text-[13px] text-center font-clash-goodtimes'>CLEAN CAR CLUB</NavLink>
                    </div>
                    <div className="grid md:hidden w-full h-30 justify-items-center items-center relative " >
                        <div
                            onClick={() => {
                                expand ? setExpand(false) : setExpand(true);
                            }}
                            className="md:hidden w-full h-full justify-items-center items-center grid grid-cols-1">
                            <Hamburger size={30} color="white" toggled={expand}/>
                        </div>
                    </div>

                    <div className="xl:text-[18px] md:text-[12px] w-full h-full md:grid hidden justify-items-center items-center grid-cols-4 font-clash-eurostileextended font-normal ">
                        <motion.div whileHover={{cursor: 'pointer'}} className="text-white"  onClick={()=>{navigate("/about")}}>
                            Despre noi
                        </motion.div>
                        <motion.div whileHover={{cursor: 'pointer'}} className="text-white"  onClick={()=>{navigate("/services")}}>
                            Servicii
                        </motion.div>
                        <motion.div whileHover={{cursor: 'pointer'}} className="text-white"  onClick={()=>{navigate("/portfolio")}}>
                            Portofoliu
                        </motion.div>
                        <motion.div whileHover={{cursor: 'pointer'}} className="text-white"  onClick={()=>{navigate("/shop")}}>
                            Produse
                        </motion.div>
                    </div>
                    <div className="grid grid-flow-col h-full justify-self-end justify-items-center items-center gap-10 pr-10">
                        <div onClick={()=>{window.open("https://cleancarclub-shop.myshopify.com/account")}} className="md:grid hidden justify-items-center items-center">
                            <GlareHover
                                glareColor="#ffffff"
                                glareOpacity={0.5}
                                glareAngle={-30}
                                glareSize={300}
                                transitionDuration={1400}
                                playOnce={false}
                                width={'25px'}
                                height={'25px'}
                                className="w-10 h-10 border-0"
                                background={false}
                                borderRadius={100}
                            >
                                <div className="account w-[25px] h-[25px]"/>
                            </GlareHover>
                        </div>
                        <motion.div whileHover={{cursor: 'pointer'}} onClick={()=>{getCartInfo()}} className="relative md:grid hidden justify-items-ecenter items-center">
                            <div style={{ backgroundImage: `url(${cartIcon})` }} className={`w-[30px] h-[30px] bg-cover bg-center bg-no-repeat`}/>
                            {cartTotalQuantity ?
                                <div className='absolute bottom-[-10px] right-[-10px] font-clash-eurostileextended text-[10px] w-[25px] h-[25px] bg-[rgba(0,0,0,0.5)] grid backdrop-blur-[20px] z-100 text-center justify-items-center items-center rounded-[15px]'>{cartTotalQuantity}</div>
                            :null}
                        </motion.div>
                    </div>
                </div>
            </div>

            <div className={`fixed w-full grid justify-items-center z-120 mt-30 pl-3 pr-3  ${saleBanner ? "pt-15" : "pt-5"}`}>
                <AnimatePresence initial={false}>
                    {expand && (
                        <motion.section
                            key="content"
                            initial="collapsed"
                            animate="open"
                            exit="collapsed"
                            variants={{
                                open: {opacity: 1, height: '50dvh'},
                                collapsed: {opacity: 0, height: 0}
                            }}
                            transition={{duration: 0.3, ease: [0.1, 0.62, 0.23, 0.98]}}
                            className="transform-gpu will-change-transform w-full p-5 z-110 rounded-[25px] h-full items-center  backdrop-blur-md bg-[rgba(0,0,0,0.2)]   text-[20px] grid text-center justify-items-center overflow-hidden font-clash-eurostileextended"
                        >
                            <motion.div whileHover={{cursor: 'pointer'}} className="grid justify-items-start items-center text-white w-full"  onClick={()=>{navigate("/about");setExpand(false)}}>
                                Despre noi
                            </motion.div>
                            <motion.div whileHover={{cursor: 'pointer'}} className="grid justify-items-start items-center text-white w-full"  onClick={()=>{navigate("/services");setExpand(false)}}>
                                Servicii
                            </motion.div>
                            <motion.div whileHover={{cursor: 'pointer'}} className="grid justify-items-start items-center text-white w-full"  onClick={()=>{navigate("/portfolio");setExpand(false)}}>
                                Portofoliu
                            </motion.div>
                            <motion.div whileHover={{cursor: 'pointer'}} className="grid justify-items-start items-center text-white w-full"  onClick={()=>{navigate("/shop");setExpand(false)}}>
                                Produse
                            </motion.div>
                            <div className="grid grid-flow-col h-full w-full justify-items-center items-center">
                                <div onClick={()=>{window.open("https://cleancarclub-shop.myshopify.com/account")}} className="grid justify-items-center items-center">
                                    <GlareHover
                                        glareColor="#ffffff"
                                        glareOpacity={0.5}
                                        glareAngle={-30}
                                        glareSize={300}
                                        transitionDuration={1400}
                                        playOnce={false}
                                        width={'25px'}
                                        height={'25px'}
                                        className="w-10 h-10 border-0"
                                        background={false}
                                        borderRadius={100}
                                    >
                                        <div className="account w-[25px] h-[25px]"/>
                                    </GlareHover>
                                </div>
                                <motion.div whileHover={{cursor: 'pointer'}} onClick={()=>{getCartInfo(); setExpand(false)}} className="relative grid justify-items-center items-center">
                                    <div style={{ backgroundImage: `url(${cartIcon})` }} className={`w-[30px] h-[30px] bg-cover bg-center bg-no-repeat`}/>
                                    {cartTotalQuantity ?
                                        <div className='text-white absolute bottom-[-10px] right-[-10px] font-clash-eurostileextended text-[10px] w-[25px] h-[25px] bg-[rgba(0,0,0,0.5)] grid backdrop-blur-[20px] z-100 text-center justify-items-center items-center rounded-[15px]'>{cartTotalQuantity}</div>
                                        :null}

                                </motion.div>
                            </div>
                        </motion.section>
                    )}
                </AnimatePresence>
            </div>

        </>

    );
}

export default Navigation;