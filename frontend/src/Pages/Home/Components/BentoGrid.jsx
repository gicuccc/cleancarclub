import chromeDelete from '../../../assets/bento/chrome-delete.jpg';
import colantare from '../../../assets/bento/colantare.jpg';
import detailing from '../../../assets/bento/detailing.jpeg';
import polish from '../../../assets/bento/polis.jpeg';
import ppf from '../../../assets/bento/ppf.jpeg';
import { motion } from 'framer-motion';
import TiltedCard from "../../../Components/TiltedCard.jsx";
import {useContext, useState} from "react";
import {useNavigate} from "react-router";
import {StorefrontContext} from "../../../../api/storefrontContext.jsx";
function BentoGrid() {
    let navigate = useNavigate();
    const [id, setId] = useState(null);

    const {setSectionRef} = useContext(StorefrontContext);

    return (
        <div className="font-clash-eurostileextended text-white grid md:grid-cols-3 grid-cols-2 w-full h-full justify-items-center items-center z-100 gap-3 p-3">
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}

                onClick={()=>{setSectionRef('ppf');navigate("/services")}} whileHover={{cursor:"pointer"}} onHoverStart={()=>{setId('ppf')}} onHoverEnd={()=>{setId(null)}} className={`md:col-span-1 col-span-2 relative bg-center grid justify-items-center items-center w-full h-full  row-span-2 bg-cover bg-no-repeat ${id === 'ppf' ? 'z-200' : 'z-100'}`}>
                <TiltedCard
                    isHovered={id === 'ppf'}
                    imageSrc={ppf}
                    containerHeight="100%"
                    containerWidth="100%"
                    imageHeight="100%"
                    imageWidth="100%"
                    rotateAmplitude={2}
                    scaleOnHover={1.03}
                    showMobileWarning={false}
                    showTooltip={false}
                    displayOverlayContent={true}
                    overlayContent={
                    <div className='w-full h-full justify-items-center items-center md:text-[25px] text-[17px] p-5'>
                        <div className="grid text-center w-full h-full justify-items-center items-center">Fullbody PPF</div>
                    </div>
                    }
                />
            </motion.div>
            <div className="grid w-full h-full grid-cols-2 justify-items-center items-center col-span-2 gap-3">
                <div className="grid w-full h-full max-w-full gap-3">
                    <motion.div onClick={()=>{setSectionRef('chrome-delete');navigate("/services")}} whileHover={{cursor:'pointer'}} onHoverStart={()=>{setId('chrome-delete')}} onHoverEnd={()=>{setId(null)}} className={`grid  w-full h-full  bg-cover bg-center bg-no-repeat ${id === 'chrome-delete' ? 'z-200' : 'z-100'}`}>
                        <TiltedCard
                            isHovered={id === 'chrome-delete'}
                            imageSrc={chromeDelete}
                            containerHeight="100%"
                            containerWidth="100%"
                            imageHeight="100%"
                            imageWidth="100%"
                            rotateAmplitude={5}
                            scaleOnHover={1.03}
                            showMobileWarning={false}
                            showTooltip={false}
                            displayOverlayContent={true}
                            overlayContent={
                                <div className='w-full h-full grid justify-items-center items-center md:text-[25px] text-[17px] p-5'>
                                    <div className="grid text-center w-full h-full justify-items-center items-center">Chrome delete</div>
                                </div>
                            }
                        />
                    </motion.div>
                    <motion.div onClick={()=>{setSectionRef('polis');navigate("/services")}} whileHover={{cursor:'pointer'}} onHoverStart={()=>{setId('polish')}} onHoverEnd={()=>{setId(null)}} className={`grid  w-full h-full  bg-cover bg-center bg-no-repeat ${id === 'polish' ? 'z-200' : 'z-100'}`}>
                        <TiltedCard
                            isHovered={id === 'polish'}
                            imageSrc={polish}
                            containerHeight="100%"
                            containerWidth="100%"
                            imageHeight="100%"
                            imageWidth="100%"
                            rotateAmplitude={5}
                            scaleOnHover={1.03}
                            showMobileWarning={false}
                            showTooltip={false}
                            displayOverlayContent={true}
                            overlayContent={
                                <div className='w-full h-full grid justify-items-center items-center md:text-[25px] text-[17px] p-5'>
                                    <div className="grid text-center w-full h-full justify-items-center items-center">Polish si ceramica</div>
                                </div>
                            }
                        />
                    </motion.div>
                </div>
                <motion.div onClick={()=>{setSectionRef('detailing');navigate("/services")}} whileHover={{cursor:'pointer'}} onHoverStart={()=>{setId('detailing')}} onHoverEnd={()=>{setId(null)}} className={`grid  w-full h-full  bg-cover bg-center bg-no-repeat ${id === 'detailing' ? 'z-200' : 'z-100'}`}>
                    <TiltedCard
                        isHovered={id === 'detailing'}
                        imageSrc={detailing}
                        containerHeight="100%"
                        containerWidth="100%"
                        imageHeight="100%"
                        imageWidth="100%"
                        rotateAmplitude={5}
                        scaleOnHover={1.03}
                        showMobileWarning={false}
                        showTooltip={false}
                        displayOverlayContent={true}
                        overlayContent={
                            <div className='w-full h-full grid justify-items-center items-center md:text-[25px] text-[17px] p-5'>
                                <div className="grid text-center w-full h-full justify-items-center items-center">Detailing interior</div>
                            </div>
                        }
                    />
                </motion.div>
            </div>
            <motion.div onClick={()=>{setSectionRef('colant');navigate("/services")}} whileHover={{cursor:'pointer'}} onHoverStart={()=>{setId('colantare')}} onHoverEnd={()=>{setId(null)}} className="grid  w-full h-full  bg-cover bg-center bg-no-repeat col-span-2">
                <TiltedCard
                    isHovered={id === 'colantare'}
                    imageSrc={colantare}
                    containerHeight="100%"
                    containerWidth="100%"
                    imageHeight="100%"
                    imageWidth="100%"
                    rotateAmplitude={2}
                    scaleOnHover={1.03}
                    showMobileWarning={false}
                    showTooltip={false}
                    displayOverlayContent={true}
                    overlayContent={
                        <div className='w-full h-full grid justify-items-center items-center md:text-[25px] text-[17px] p-5'>
                            <div className="grid text-center w-full h-full justify-items-center items-center">Colantari</div>
                        </div>
                    }
                />
            </motion.div>
        </div>
    );
}

export default  BentoGrid;