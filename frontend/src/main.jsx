import { lazy } from 'react';
import { createRoot } from 'react-dom/client';
import {BrowserRouter, Route, Routes} from "react-router";
import App from "./Routes/App.jsx";
import './index.css';
import Navigation from "./Components/Navigation.jsx";
import Silk from "./Components/Silk.jsx";
import {ParallaxProvider} from "react-scroll-parallax";
import Default from "./Pages/default.jsx";
import StorefrontProvider from "../api/storefrontContext.jsx";
import ScrollToTop from "./Components/ScrollToTop.jsx";
import ColorChanger from "./Pages/ColorChanger/ColorChanger.jsx";
import Services from "./Pages/Services/Services.jsx";
import Product from "./Pages/Product/Product.jsx";
import Shop from "./Pages/Shop/Shop.jsx";
import AboutUs from "./Pages/About/AboutUs.jsx";
import Home from "./Pages/Home/Home.jsx";
import Portfolio from "./Pages/Portofoliu/Portfolio.jsx";
const constructionMode = false;

createRoot(document.getElementById('root')).render(
    constructionMode ?
        <>
            <div className="fixed w-full h-full justify-items-center items-center">
                <Silk
                    speed={3}
                    scale={0.5}
                    color="#3d3d3d"
                    noiseIntensity={0.5}
                    rotation={5.25}
                />
            </div>
            <StorefrontProvider>
                <ParallaxProvider>
                    <BrowserRouter>
                        <ScrollToTop />
                        <Routes>
                            <Route index element={<Default/>} />
                            <Route path="color_changer" element={<ColorChanger />} />
                        </Routes>
                    </BrowserRouter>
                </ParallaxProvider>
            </StorefrontProvider>
        </>
         :
        <>
            <div className="fixed w-full h-dvh justify-items-center items-center">
                <Silk
                    speed={3}
                    scale={0.5}
                    color="#3d3d3d"
                    noiseIntensity={0.5}
                    rotation={5.25}
                />
            </div>
            <StorefrontProvider>
                <ParallaxProvider>
                    <BrowserRouter>
                        <ScrollToTop />
                        <Navigation/>
                        <Routes>
                            <Route index element={<Home />} />
                            <Route path="about" element={<AboutUs />} />
                            <Route path="shop" element={<Shop />} />
                            <Route path="services" element={<Services />} />
                            <Route path="portfolio" element={<Portfolio />} />
                            <Route path="product/:handle" element={<Product />} />
                            <Route path="color_changer" element={<ColorChanger />} />
                        </Routes>
                    </BrowserRouter>
                </ParallaxProvider>
            </StorefrontProvider>
        </>

)
