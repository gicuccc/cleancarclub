import { motion } from "framer-motion";
import deleteIcon from "../assets/delete.png";
import {useContext, useEffect, useState} from "react";
import {StorefrontContext} from "../../api/storefrontContext.jsx";
import Cookies from "js-cookie";
import Counter from "./Counter.jsx";

function CartModal({cart, setCartModal}) {

    const {updateCartLine, removeFromCart, setCartTotalQuantity} = useContext(StorefrontContext);
    const [cartInfo, setCartInfo] = useState(cart);
    const [cartQuantity, setCartQuantity] = useState(cart?.totalQuantity);


    function updateLineQuantity(cartId, productId, quantity, cartLineId) {
        updateCartLine(cartId, productId, quantity,cartLineId).then(function (r) {
            setCartTotalQuantity(r?.cartLinesUpdate.cart.totalQuantity);
            setCartInfo(r?.cartLinesUpdate.cart);
            if (r?.cartLinesUpdate.cart.totalQuantity === 0) {
                Cookies.remove('cartID');
                setCartModal(false);
            }

        });
    }

    function removeCartItem(cartId, lineId) {
        removeFromCart(cartId, lineId).then(function (r) {
            setCartInfo(r?.cartLinesRemove.cart);
            setCartTotalQuantity(r?.cartLinesRemove.cart.totalQuantity);
            if (r?.cartLinesRemove.cart.totalQuantity === 0) {
                Cookies.remove('cartID');
                setCartModal(false);
            }
        });
    }

    useEffect(() => {
        if(cartQuantity === 0){
            setCartModal(false);
        } else {
            console.log(cartQuantity);
            setCartTotalQuantity(cartQuantity);
        }
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = "auto";
        };
    }, []);

    return (
        <motion.div className="bg-cover bg-center bg-no-repeat z-200 w-full h-full justify-items-center items-center grid md:p-10 pb-20 pl-5 pr-5 pt-5 text-white">
            <div className="w-[90%] h-full overflow-auto font-clash-eurostileextended grid gap-2 ">
                <div className="w-full text-center text-[25px]">Cos de cumparaturi</div>
                {(cartInfo ?? cart)?.lines?.edges.map((item, i) => (
                    <div key={i} className="grid w-full">
                        <div  className="w-full grid grid-flow-col self-start justify-items-center items-center ">
                            <div className="w-full justify-self-start grid text-[17px]">
                                {item.node.merchandise.product.title}
                                <div className="grid grid-flow-col justify-self-start justify-items-center items-center gap-2" >
                                    <motion.div whileTap={{scale: 1.5}} whileHover={{cursor:'pointer'}} onClick={()=>{updateLineQuantity((cartInfo ?? cart)?.id, item.node.merchandise.id, item.node.quantity - 1, item.node.id)}} className="text-[30px]">-</motion.div>
                                    <Counter
                                        value={item.node.quantity}
                                        places={[100, 10, 1]}
                                        fontSize={15}
                                        padding={5}
                                        gap={4}
                                        textColor="white"
                                        fontWeight={100}/>
                                    <motion.div whileTap={{scale: 1.5}} whileHover={{cursor:'pointer'}} onClick={()=>{updateLineQuantity((cartInfo ?? cart)?.id, item.node.merchandise.id, item.node.quantity + 1, item.node.id)}} className="text-[30px]">+</motion.div>
                                </div>
                            </div>
                            <div className="grid w-full text-end h-full text-[15px] overflow-hidden">
                                {Math.trunc(item.node.merchandise.price.amount) * item.node.quantity} {item.node.merchandise.price.currencyCode}
                                <motion.div whileHover={{cursor: 'pointer'}} whileTap={{scale: 1.3}} onClick={()=>{removeCartItem((cartInfo ?? cart)?.id, item.node.id)}} style={{ backgroundImage: `url(${deleteIcon})` }} className={`w-[20px] h-[20px] bg-cover bg-center bg-no-repeat justify-self-end mt-1`}/>
                            </div>
                        </div>
                    </div>
                ))}
                {/*<div onClick={()=>{applyDiscountCode((cartInfo ?? cart)?.id, "SUMMER")}}>apply discount code </div>*/}
            </div>
            <div className="grid self-end justify-items-center items-end w-[90%] gap-5 font-clash-eurostileextended ">
                {(cartInfo ?? cart)?.discountCodes[0]?.code && (cartInfo ?? cart)?.discountAllocations[0] ?
                    <>
                        <div className="self-end grid-flow-col font-clash-eurostileextended grid w-full justify-items-center items-center text-white text-[15px]">
                            <div className="justify-self-start ">Cod folosit </div>
                            <div className="justify-self-end ">{((cartInfo ?? cart)?.discountCodes[0].code).toUpperCase()} ( - {(cartInfo ?? cart)?.discountAllocations[0].discountApplication.value.percentage} %)</div>
                        </div>
                        <div className="self-end grid-flow-col font-clash-eurostileextended grid w-full justify-items-center items-center text-white text-[15px]">
                            <div className="justify-self-start ">Subtotal</div>
                            <div className="justify-self-end ">{Math.trunc((cartInfo ?? cart)?.cost.subtotalAmount.amount)} {(cartInfo ?? cart)?.cost.totalAmount.currencyCode}</div>
                        </div>
                    </>
                : null}
                <div className="self-end grid-flow-col font-clash-eurostileextended grid w-full justify-items-center items-center text-white text-[15px]">
                    <div className="justify-self-start ">Total</div>
                    <div className="justify-self-end ">{Math.trunc((cartInfo ?? cart)?.cost.totalAmount.amount)} {(cartInfo ?? cart)?.cost.totalAmount.currencyCode}</div>
                </div>
                <motion.div onClick={() => {window.open((cartInfo ?? cart)?.checkoutUrl, "_blank", "noopener,noreferrer"); setCartModal(false);}} whileHover={{cursor:'pointer',scale:1.02}} className="w-full h-10  bg-blue-500 rounded-[5px] grid justify-items-center items-center">Finalizeaza comanda</motion.div>
                <motion.div whileHover={{cursor:'pointer',scale:1.02}} className="w-full h-10  rounded-[5px] grid justify-items-center items-center bg-[rgba(255,255,255,0.2)]" onClick={()=>{setCartModal(null)}}>Continua cumparaturile</motion.div>
            </div>
        </motion.div>
    );
}

export default CartModal;