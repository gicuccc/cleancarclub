import {useContext, useEffect, useState} from "react";
import {StorefrontContext} from "../../../api/storefrontContext.jsx";
import Masonry from "../../Components/Masonry.jsx";

function Portfolio() {
    const {saleBanner, infoBanner, portfolioImages} = useContext(StorefrontContext);
    const [gallery, setGallery] = useState([]);

    useEffect(() => {
        let cancelled = false;

        const loadGallery = async () => {
            const nextGallery = await Promise.all(
                portfolioImages.map((item, index) => new Promise((resolve) => {
                    const image = new Image();
                    image.decoding = "async";
                    image.src = item.imageUrl;

                    image.onload = () => {
                        const ratio = image.naturalWidth > 0
                            ? image.naturalHeight / image.naturalWidth
                            : 1.2;

                        resolve({
                            id: index,
                            img: item.imageUrl,
                            height: Math.round(Math.min(620, Math.max(260, ratio * 420))),
                        });
                    };

                    image.onerror = () => resolve({
                        id: index,
                        img: item.imageUrl,
                        height: 360,
                    });
                }))
            );

            if (!cancelled) {
                setGallery(nextGallery);
            }
        };

        loadGallery();

        return () => {
            cancelled = true;
        };
    }, [portfolioImages]);

    return (
        <div className={`relative grid w-full text-white justify-items-center items-center ${saleBanner && infoBanner ? "pt-63" : (saleBanner || infoBanner ? "pt-53" : "pt-33") } `}>
            <div className="text-[30px] font-clash-eurostileextended">Portofoliu</div>
            <div className="w-full h-full md:p-10 p-5">
                <Masonry
                    items={gallery}
                    ease="power3.out"
                    duration={0.6}
                    stagger={0.05}
                    animateFrom="center"
                    scaleOnHover={true}
                    hoverScale={0.95}
                    blurToFocus={true}
                />
            </div>
        </div>
    );
}

export default Portfolio;
