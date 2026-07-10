import Silk from "../Components/Silk.jsx";
import {useContext, useEffect, useState} from "react";
import {MouseParallax} from "react-just-parallax";
import {createStorefrontApiClient} from "@shopify/storefront-api-client";
function Default() {

    const client = createStorefrontApiClient({
        storeDomain: import.meta.env.VITE_SHOPIFY_STORE_DOMAIN,
        apiVersion: import.meta.env.VITE_SHOPIFY_API_VERSION,
        publicAccessToken: import.meta.env.VITE_SHOPIFY_PUBLIC_ACCESS_TOKEN,
        clientId: import.meta.env.VITE_SHOPIFY_CLIENT_ID,
    });

    const readHomeImages = async () => {
        const query = `
            {
              metaobjects(first: 100, type: "homepage_slideshow") {
                nodes {
                  fields {
                    reference {
                      ... on MediaImage {
                        id
                        image {
                          url
                        }
                      }
                    }
                  }
                }
              }
            }
        `;

        const {data, errors, extensions} = await client.request(query);

        return data;

    }

    const [index, setIndex] = useState(0);
    const [homeImages, setHomeImages] = useState(null);

    useEffect(() => {
        readHomeImages().then(function (r) {
            setHomeImages(r.metaobjects.nodes[0].fields);
        });
        const timer = setInterval(() => {
            setIndex((prevIndex) => (prevIndex + 1) % 5);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="h-dvh w-full flex items-center justify-center text-center text-gray-300 fixed">
            <div className="fixed w-full h-dvh justify-items-center items-center z-0">
                <Silk
                    speed={3}
                    scale={0.5}
                    color="#3d3d3d"
                    noiseIntensity={0.5}
                    rotation={5.25}
                />
            </div>
            <div className='absolute w-full h-[100%] brightness-70 opacity-50 z-10'>
                {homeImages?.map((img, i) => (
                    <div className={`absolute inset-0 bg-center bg-cover transition-opacity duration-3000 ease-in-out ${i === index ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                         key={img.reference.id}
                         style={{ backgroundImage: `url(${img.reference.image.url})` }}
                    />
                ))}
            </div>
            <div className="grid justify-items-center items-center font-clash-goodtimes z-10 h-full gap-5" >
                <div className="self-end">
                    <MouseParallax enableOnTouchDevice shouldResetPosition={true} strength={0.005}>
                        <div className='text-white md:text-[4rem] text-[2rem] text-center'>CLEAN CAR CLUB</div>
                    </MouseParallax>
                </div>
                <div  className="self-start">
                    <MouseParallax enableOnTouchDevice shouldResetPosition={true} strength={0.01}>
                        <div className='text-white md:text-[1.5rem] text-[1rem] text-center'>Ne tunăm site-ul. Tu pregătește-ți mașina.</div>
                    </MouseParallax>
                </div>
            </div>
        </div>
    );
}

export default Default;