import {useContext} from "react";
import {useNavigate} from "react-router";
import {StorefrontContext} from "../../api/storefrontContext.jsx";
import Footer from "./Footer.jsx";

function StoreComingSoon({title = "Produse"}) {
    const navigate = useNavigate();
    const {saleBanner, infoBanner} = useContext(StorefrontContext);

    return (
        <div className={`relative grid min-h-screen w-full text-white ${saleBanner && infoBanner ? "pt-63" : (saleBanner || infoBanner ? "pt-53" : "pt-33")}`}>
            <div className="grid flex-1 justify-items-center items-start px-5 pb-16">
                <div className="grid w-full max-w-180 gap-6 rounded-[28px] border border-white/10 bg-[rgba(0,0,0,0.45)] p-8 text-center backdrop-blur-xl md:mt-16 mt-8">
                    <div className="text-[28px] md:text-[40px] font-clash-eurostileextended">{title}</div>
                    <div className="text-[18px] md:text-[24px] font-clash-eurostileextended">
                        Coming Soon
                    </div>
                    <div className="mx-auto max-w-120 text-[15px] md:text-[18px] leading-relaxed text-white/75">
                        Produsele nu sunt gata inca. Lucram la selectie, prezentare si disponibilitate, iar pagina va deveni activa dupa ce totul este pregatit.
                    </div>
                    <div className="grid gap-3 md:grid-flow-col md:auto-cols-max md:justify-center">
                        <button
                            type="button"
                            onClick={() => navigate("/services")}
                            className="rounded-[16px] bg-white px-6 py-3 text-[15px] text-black transition hover:scale-[1.02] hover:cursor-pointer"
                        >
                            Vezi serviciile
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            className="rounded-[16px] border border-white/20 bg-white/5 px-6 py-3 text-[15px] text-white transition hover:bg-white/10 hover:cursor-pointer"
                        >
                            Inapoi acasa
                        </button>
                    </div>
                </div>
            </div>
            <Footer/>
        </div>
    );
}

export default StoreComingSoon;
