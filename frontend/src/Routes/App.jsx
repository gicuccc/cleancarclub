import { useState } from 'react'
import Lanyard from "../Components/Lanyard.jsx";
import {useNavigate} from "react-router";
import ModelViewer from "../Components/Model.jsx";
function App() {
  return (
    <>
        <div className="grid grid-flow-col justify-items-center items-center w-full h-dvh bg-[#171717]/95">
            {/*<div className="w-full h-full absolute">*/}
            {/*    <ModelViewer*/}
            {/*        url={carModel}*/}
            {/*        width={'100%'}*/}
            {/*        height={'100%'}*/}
            {/*        enableMouseParallax={false}*/}
            {/*        defaultZoom={0.8}*/}
            {/*        enableManualRotation={false}*/}
            {/*        autoRotate={false}*/}
            {/*        environmentPreset={'forest'}*/}
            {/*        fadeIn={true}*/}
            {/*        defaultRotationX={-90}*/}
            {/*        defaultRotationY={1}*/}
            {/*        modelXOffset={0}*/}
            {/*        modelYOffset={-0.3}*/}
            {/*        autoFrame={false}*/}
            {/*    />*/}
            {/*</div>*/}
        </div>
    </>
  )
}

export default App
