import {createContext, useEffect, useState} from "react";
import {createStorefrontApiClient} from "@shopify/storefront-api-client";
import Cookies from "js-cookie";
import axios from "axios";
import {
    fallbackAddress,
    fallbackAbout,
    fallbackAiColors,
    fallbackHomeSlides,
    fallbackPortfolioImages,
    fallbackServices,
    fallbackSocials,
} from "../src/siteContentFallbacks.js";

export const StorefrontContext = createContext(null);

const client = createStorefrontApiClient({
    storeDomain: import.meta.env.VITE_SHOPIFY_STORE_DOMAIN,
    apiVersion: import.meta.env.VITE_SHOPIFY_API_VERSION,
    publicAccessToken: import.meta.env.VITE_SHOPIFY_PUBLIC_ACCESS_TOKEN,
    clientId: import.meta.env.VITE_SHOPIFY_CLIENT_ID,
});

const normalizeSocials = (items = []) => {
    const seen = new Set();

    return items
        .filter((item) => item?.platform && item?.url)
        .filter((item) => {
            const platform = item.platform.trim().toLowerCase();
            const url = item.url.trim();
            const key = `${platform}::${url}`;

            if (seen.has(key)) {
                return false;
            }

            seen.add(key);
            return true;
        });
};

export default function StorefrontProvider ({children}) {
    const [saleBanner, setSaleBanner] = useState(null);
    const [infoBanner, setInfoBanner] = useState(null);
    const [cartTotalQuantity, setCartTotalQuantity] = useState(null);
    const [address, setAddress] = useState(fallbackAddress);
    const [socials, setSocials] = useState(fallbackSocials);
    const [homeImages, setHomeImages] = useState(fallbackHomeSlides);
    const [aboutContent, setAboutContent] = useState(fallbackAbout);
    const [serviceSections, setServiceSections] = useState(fallbackServices);
    const [portfolioImages, setPortfolioImages] = useState(fallbackPortfolioImages);
    const [aiColors, setAiColors] = useState(fallbackAiColors);
    const [aiImageDriver, setAiImageDriver] = useState("replicate");
    const [userCountry, setUserCountry] = useState(null);
    const [userLanguage, setUserLanguage] = useState(null);
    const [error, setError] = useState(false);
    const [cart, setCart] = useState(null);
    const [sectionRef, setSectionRef] = useState(null);

    const backendBaseUrl = (
        import.meta.env.VITE_BACKEND_URL ||
        import.meta.env.VITE_API_URL_DEV?.replace(/\/ai\/editImage$/, "") ||
        import.meta.env.VITE_API_URL_PROD?.replace(/\/ai\/editImage$/, "") ||
        "http://localhost:8000"
    ).replace(/\/$/, "");

    const normalizeAssetUrl = (value) => {
        if (!value) {
            return null;
        }

        if (/^https?:\/\//.test(value)) {
            return value;
        }

        return `${backendBaseUrl}${value.startsWith("/") ? value : `/${value}`}`;
    };

    const normalizeAiColor = (color) => {
        const name = color?.name?.trim?.() || "";
        const variantMode = color?.variant_mode === "light_dark" || (color?.light_hex && color?.dark_hex)
            ? "light_dark"
            : "single";

        if (!name) {
            return null;
        }

        if (variantMode === "light_dark") {
            const lightHex = color?.light_hex || color?.hex || "";
            const darkHex = color?.dark_hex || color?.hex || "";

            if (!lightHex || !darkHex) {
                return null;
            }

            return {
                name,
                variantMode,
                hex: lightHex,
                lightHex,
                darkHex,
            };
        }

        const hex = color?.hex || "";

        if (!hex) {
            return null;
        }

        return {
            name,
            variantMode,
            hex,
        };
    };

    const loadSiteContent = async () => {
        try {
            const {data} = await axios.get(`${backendBaseUrl}/api/site-content`);

            setSaleBanner(data?.banners?.sale_text?.trim() || null);
            setInfoBanner(data?.banners?.info_text?.trim() || null);

            setAddress(data?.location?.address?.trim() || fallbackAddress);

            const nextSocials = normalizeSocials(data?.socials?.items || []);
            setSocials(nextSocials.length ? nextSocials : fallbackSocials);

            const nextSlides = (data?.home?.slides || [])
                .map((slide, index) => ({
                    id: `slide-${index + 1}`,
                    imageUrl: normalizeAssetUrl(slide?.image_url),
                }))
                .filter((slide) => slide.imageUrl);
            setHomeImages(nextSlides.length ? nextSlides : fallbackHomeSlides);

            const nextAbout = {
                title: data?.about?.title || fallbackAbout.title,
                watermarkText: data?.about?.watermark_text || fallbackAbout.watermarkText,
                introText1: data?.about?.intro_text_1 || fallbackAbout.introText1,
                introText2: data?.about?.intro_text_2 || fallbackAbout.introText2,
                servicesIntro: data?.about?.services_intro || fallbackAbout.servicesIntro,
                servicesPoints: (data?.about?.services_points || []).filter(Boolean),
                closingText: data?.about?.closing_text || fallbackAbout.closingText,
                backgroundImageUrl: normalizeAssetUrl(data?.about?.background_image?.image_url) || fallbackAbout.backgroundImageUrl,
                sectionOneImageUrl: normalizeAssetUrl(data?.about?.section_one_image?.image_url) || fallbackAbout.sectionOneImageUrl,
                sectionTwoImageUrl: normalizeAssetUrl(data?.about?.section_two_image?.image_url) || fallbackAbout.sectionTwoImageUrl,
            };
            nextAbout.servicesPoints = nextAbout.servicesPoints.length ? nextAbout.servicesPoints : fallbackAbout.servicesPoints;
            setAboutContent(nextAbout);

            const nextServices = (data?.services?.sections || [])
                .map((section, index) => ({
                    slug: section?.slug || `service-${index + 1}`,
                    title: section?.title || "Service",
                    description: section?.description || "",
                    imageUrl: normalizeAssetUrl(section?.image_url) || fallbackServices[index]?.imageUrl || null,
                    items: (section?.items || []).map((item) => ({
                        title: item?.title || "",
                        description: item?.description || "",
                        price: item?.price || "",
                        imageUrl: normalizeAssetUrl(item?.image_url) || null,
                    })),
                }))
                .filter((section) => section.title);
            setServiceSections(nextServices.length ? nextServices : fallbackServices);

            const nextPortfolioImages = (data?.portfolio?.images || [])
                .map((image) => ({
                    imageUrl: normalizeAssetUrl(image?.image_url),
                }))
                .filter((image) => image.imageUrl);
            setPortfolioImages(nextPortfolioImages.length ? nextPortfolioImages : fallbackPortfolioImages);

            const nextAiColors = (data?.ai_colors?.colors || [])
                .map(normalizeAiColor)
                .filter(Boolean);
            setAiColors(nextAiColors.length ? nextAiColors : fallbackAiColors);

            setAiImageDriver(data?.ai?.image_driver === "google" ? "google" : "replicate");
        } catch (siteContentError) {
            console.error("Failed to load backend site content", siteContentError);
        }
    };
    const getHomeProductsData  = async () => {
        const productQuery = `
            query getProductsInCollection($handle: String!, $countryCode: CountryCode!, $languageCode: LanguageCode!) @inContext(country: $countryCode, language: $languageCode) {
              collection(handle: $handle) {
                id
                title
                products(first: 4) {
                  edges {
                    node {
                      id
                      title
                      vendor
                      handle
                      media(first: 10 ) {
                          pageInfo {
                            endCursor
                          }
                          edges {
                            node {
                              id
                              mediaContentType
                              ... on Model3d {
                                id
                                mediaContentType
                                sources {
                                  url
                                  format
                                }
                              }
                            }
                          }
                        }
                      images(first: 5) {
                        edges {
                          node {
                            id
                            url
                            width
                            height
                            altText
                          }
                        }
                      }
                      priceRange { # Returns range of prices for a product in the shop's currency.
                        minVariantPrice {
                          amount
                          currencyCode
                        }
                        maxVariantPrice {
                          amount
                          currencyCode
                        }
                      }
                    }
                  }
                }
              }
            }
    `;

        const {data, errors, extensions} = await client.request(productQuery, {
            variables: {
                handle: 'detailing_products',
                countryCode: userCountry.toUpperCase(),
                languageCode: userLanguage.toUpperCase(),
            },
        });

        return data;
    }

    const sendContactEmail  = async (to, name, surname, message) => {
        let language = userLanguage;
        try {
            const res = await axios.post(`https://api.lunir-designs.com/api/email`, {
                to, name, surname, message, language
            });
            // Optional side-effect
            // console.log(res.data);
            return true;
        } catch (e) {
            // Optional side-effect
            // console.log(e.response?.data);
            return false;
        }
    }
    const getProductData  = async (handle) => {

        const productQuery = `
            query getProductByHandle($handle: String!, $countryCode: CountryCode!, $languageCode: LanguageCode!) @inContext(country: $countryCode, language: $languageCode) {
              product(handle: $handle) {
                id
                title
                collections(first: 1) {
                  nodes {
                    id
                    handle
                    title
                  }
                  pageInfo {
                    hasNextPage
                    endCursor
                  }
                }
                metafields(identifiers:[
                  {namespace: "custom", key: "width"},
                  {namespace: "custom", key: "height"},
                  {namespace: "custom", key: "noise_intensity_background"}]){
                  key
                  value
                }
                description
                availableForSale
                totalInventory
                handle
                variants(first: 1) {
                  edges {
                    cursor
                    node {
                      id
                      title
                      quantityAvailable
                      price {
                        amount
                        currencyCode
                      }
                    }
                  }
                }
                vendor
                media(first: 10 ) {
                  pageInfo {
                    endCursor
                  }
                  edges {
                    node {
                      id
                      mediaContentType
                      ... on Model3d {
                        id
                        mediaContentType
                        sources {
                          url
                          format
                        }
                      }
                      ... on Video {
                        id
                        sources {
                          url
                          format
                        }
                      }
                    }
                  }
                }
                images(first: 20) {
                  edges {
                    node {
                      id
                      url
                      width
                      height
                      altText
                    }
                  }
                }
                priceRange {
                  minVariantPrice {
                    amount
                    currencyCode
                  }
                  maxVariantPrice {
                    amount
                    currencyCode
                  }
                }
              }
            }
    `;

        const {data, errors, extensions} = await client.request(productQuery, {
            variables: {
                handle: handle,
                countryCode: 'RO',
                languageCode: 'RO',
            },
        });

        return data;
    }


    const predictiveSearch = async (string) => {
        const query = `
            query suggestions($query: String!) {
              predictiveSearch(query: $query) {
                queries {
                  text
                }
                products {
                  id
                  title
                  handle
                  images(first: 1) {
                    edges {
                      node {
                        url
                      }
                    }
                  }
                }
              }
            }
    `;

        const {data, errors, extensions} = await client.request(query, {
            variables: {
                query: string,
            },
        });

        return data;
    }

    const getShopProductsData  = async () => {

        const productQuery = `
            query getProductsInCollection($handle: String!) {
              collection(handle: $handle) {
                id
                title
                products(first: 50) {
                  edges {
                    node {
                      id
                      title
                      vendor
                      handle
                      availableForSale
                      totalInventory
                      variants(first: 1) {
                        nodes {
                          id
                        }
                      }
                      images(first: 5) {
                        edges {
                          node {
                            id
                            url
                            width
                            height
                            altText
                          }
                        }
                      }
                      media(first: 20) {
                        pageInfo {
                          endCursor
                        }
                        edges {
                          node {
                            id
                            mediaContentType
                            ... on Model3d {
                              id
                              mediaContentType
                              sources {
                                url
                                format
                              }
                            }
                          }
                        }
                      }
                      priceRange { # Returns range of prices for a product in the shop's currency.
                        minVariantPrice {
                          amount
                          currencyCode
                        }
                        maxVariantPrice {
                          amount
                          currencyCode
                        }
                      }
                    }
                  }
                }
              }
            }
    `;

        const {data, errors, extensions} = await client.request(productQuery, {
            variables: {
                handle: 'detailing_products',
            },
        });

        return data;
    }

    const createCartWithOneItem  = async (amount, productVariantID) => {

        const productQuery = `
            mutation cartCreate($cartInput: CartInput!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
              cartCreate(input: $cartInput) {
                userErrors {
                  code
                  message
                }
                cart {
                  id
                  checkoutUrl
                  totalQuantity
                  discountAllocations {
                    discountApplication {
                      value {
                        ... on PricingPercentageValue {
                          percentage
                        }
                      }
                    }
                    discountedAmount {
                      amount
                    }
                  }
                      discountCodes {
                        code
                      }
                  lines(first: 20){
                    edges {
                        node {
                          id
                          quantity
                          merchandise {
                            ... on ProductVariant {
                              id
                              product {
                                title
                                handle
                              }
                              image {
                                url
                              }
                              price {
                                amount
                                currencyCode
                              }
                            }
                          }
                        }
                      }
                  }
                  cost {
                    subtotalAmount {
                      amount
                      currencyCode
                    }
                    totalAmount {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
    `;

        const {data, errors, extensions} = await client.request(productQuery, {
            variables: {
                "cartInput": {
                    "lines": [
                        {
                            "quantity": amount,
                            "merchandiseId": productVariantID
                        }
                    ]
                },
                country: 'RO',
                language: 'RO',
            }
        });

        Cookies.set('cartUrl', data.cartCreate.cart.checkoutUrl + '&locale=ro-RO');
        Cookies.set('cartID', data.cartCreate.cart.id, { expires: 1 });

        return data.cartCreate.cart;
    }

    const getCart  = async (cartId) => {

        const productQuery = `
            query cartQuery($cartId: ID!, $countryCode: CountryCode!, $languageCode: LanguageCode!) @inContext(country: $countryCode, language: $languageCode) {
              cart(id: $cartId) {
                id
                checkoutUrl
                totalQuantity
                discountAllocations {
                        discountApplication {
                          value {
                            ... on PricingPercentageValue {
                              percentage
                            }
                          }
                        }
                        discountedAmount {
                          amount
                        }
                      }
                      discountCodes {
                        code
                      }
                lines(first: 20) {
                  edges {
                    node {
                      id
                      quantity
                      merchandise {
                        ... on ProductVariant {
                          id
                          product {
                            title
                            handle
                          }
                          image {
                            url
                          }
                          price {
                            amount
                            currencyCode
                          }
                        }
                      }
                    }
                  }
                }
                cost {
                  totalAmount {
                    amount
                    currencyCode
                  }
                  subtotalAmount {
                    amount
                    currencyCode
                  }
                }
                buyerIdentity {
                  email
                  phone
                  customer {
                    id
                  }
                  countryCode
                }
              }
            }
    `;

        const {data, errors, extensions} = await client.request(productQuery, {
            variables: {
                "cartId":cartId,
                countryCode: "RO",
                languageCode: "RO",
            }
        });

        if (errors !== null) {
            return data?.cart;
        }

    }

    const cartDiscountCode  = async (cartId, discountCode) => {

        const productQuery = `
                mutation cartDiscountCodesUpdate($cartId: ID!, $discountCodes: [String!], $countryCode: CountryCode!, $languageCode: LanguageCode!) @inContext(country: $countryCode, language: $languageCode) {
                  cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
                    cart {
                      id
                      checkoutUrl
                      totalQuantity
                      discountAllocations {
                        discountApplication {
                          value {
                            ... on PricingPercentageValue {
                              percentage
                            }
                          }
                        }
                        discountedAmount {
                          amount
                        }
                      }
                      discountCodes {
                        code
                      }
                      lines(first: 20){
                        edges {
                            node {
                              id
                              quantity
                              merchandise {
                                ... on ProductVariant {
                                  id
                                  product {
                                    title
                                    handle
                                  }
                                  image {
                                    url
                                  }
                                  price {
                                    amount
                                    currencyCode
                                  }
                                }
                              }
                            }
                          }
                      }
                      cost {
                        totalAmount {
                          amount
                          currencyCode
                        }
                        subtotalAmount {
                          amount
                          currencyCode
                        }
                        totalTaxAmount {
                          amount
                          currencyCode
                        }
                        totalDutyAmount {
                          amount
                          currencyCode
                        }
                      }
                    }
                    userErrors {
                      field
                      message
                    }
                  }
                }
    `;

        const {data, errors, extensions} = await client.request(productQuery, {
            variables: {
                "cartId": cartId,
                "discountCodes": discountCode,
                countryCode: 'RO',
                languageCode: 'RO',
            }
        });

        if(error === null){
            Cookies.set('cartUrl', data.cartDiscountCodesUpdate.cart.checkoutUrl + '&locale=ro-RO');
            Cookies.set('cartID', data.cartDiscountCodesUpdate.cart.id, { expires: 1 });
            setCart(data.cartDiscountCodesUpdate.cart);
        }

        return data;
    }

    const addToCart  = async (cartId, merchandiseId, amount) => {

        const productQuery = `
            mutation addCartLines($cartId: ID!, $lines: [CartLineInput!]!, $countryCode: CountryCode!, $languageCode: LanguageCode!) @inContext(country: $countryCode, language: $languageCode) {
              cartLinesAdd(cartId: $cartId, lines: $lines) {
                cart {
                  id
                  checkoutUrl
                  totalQuantity
                  discountAllocations {
                    discountApplication {
                      value {
                        ... on PricingPercentageValue {
                          percentage
                        }
                      }
                    }
                    discountedAmount {
                      amount
                    }
                  }
                      discountCodes {
                        code
                      }
                  lines(first: 20){
                    edges {
                        node {
                          id
                          quantity
                          merchandise {
                            ... on ProductVariant {
                              id
                              product {
                                title
                                handle
                              }
                              image {
                                url
                              }
                              price {
                                amount
                                currencyCode
                              }
                            }
                          }
                        }
                      }
                  }
                  cost {
                    totalAmount {
                      amount
                      currencyCode
                    }
                    subtotalAmount {
                      amount
                      currencyCode
                    }
                    totalTaxAmount {
                      amount
                      currencyCode
                    }
                    totalDutyAmount {
                      amount
                      currencyCode
                    }
                  }
                }
                
                
                userErrors {
                  field
                  message
                }
              }
            }

    `;

        const {data, errors, extensions} = await client.request(productQuery, {
            variables: {
                "cartId": cartId,
                "lines": {
                    "merchandiseId": merchandiseId,
                    "quantity": amount
                },
                countryCode: 'RO',
                languageCode: 'RO',
            }
        });

        if(error === null){
            Cookies.set('cartUrl', data.cartLinesAdd.cart.checkoutUrl + '&locale=ro-RO');
            Cookies.set('cartID', data.cartLinesAdd.cart.id, { expires: 1 });
            setCart(data.cartLinesAdd.cart);
        }


        return data;
    }

    const removeFromCart  = async (cartId, lineId) => {

        const productQuery = `
        mutation removeCartLines($cartId: ID!, $lineIds: [ID!]!, $countryCode: CountryCode!, $languageCode: LanguageCode!) @inContext(country: $countryCode, language: $languageCode) {
          cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
            cart {
              id
              checkoutUrl
              totalQuantity
              discountAllocations {
                    discountApplication {
                      value {
                        ... on PricingPercentageValue {
                          percentage
                        }
                      }
                    }
                    discountedAmount {
                      amount
                    }
                  }
                      discountCodes {
                        code
                      }
              lines(first: 20) {
                edges {
                  node {
                    id
                    quantity
                    merchandise {
                      ... on ProductVariant {
                        product {
                          title
                        }
                        image {
                          url
                        }
                        price {
                          amount
                          currencyCode
                        }
                      }
                    }
                  }
                }
              }
              cost {
                totalAmount {
                  amount
                  currencyCode
                }
                subtotalAmount {
                  amount
                  currencyCode
                }
                totalTaxAmount {
                  amount
                  currencyCode
                }
                totalDutyAmount {
                  amount
                  currencyCode
                }
              }
              buyerIdentity {
                email
                phone
                customer {
                  id
                }
                countryCode
              }
            }
            userErrors {
              field
              message
            }
          }
        }
    `;

        const {data, errors, extensions} = await client.request(productQuery, {
            variables: {
                "cartId": cartId,
                "lineIds": [
                    lineId
                ],
                countryCode: 'RO',
                languageCode: 'RO',
            }
        });

        return data;
    }

    const updateCartLine  = async (cartId, merchandiseId, amount, cartLineId) => {

        const productQuery = `
            mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!, $countryCode: CountryCode!, $languageCode: LanguageCode!) @inContext(country: $countryCode, language: $languageCode) {
              cartLinesUpdate(cartId: $cartId, lines: $lines) {
                cart {
                  id
                  checkoutUrl
                  totalQuantity
                  discountAllocations {
                    discountApplication {
                      value {
                        ... on PricingPercentageValue {
                          percentage
                        }
                      }
                    }
                    discountedAmount {
                      amount
                    }
                  }
                  discountCodes {
                    code
                  }
                  lines(first: 20){
                    edges {
                        node {
                          id
                          quantity
                          merchandise {
                            ... on ProductVariant {
                              id
                              product {
                                title
                                handle
                              }
                              image {
                                url
                              }
                              price {
                                amount
                                currencyCode
                              }
                            }
                          }
                        }
                      }
                  }
                  cost {
                    totalAmount {
                      amount
                      currencyCode
                    }
                    subtotalAmount {
                      amount
                      currencyCode
                    }
                    totalTaxAmount {
                      amount
                      currencyCode
                    }
                    totalDutyAmount {
                      amount
                      currencyCode
                    }
                  }
                }
                
                
                userErrors {
                  field
                  message
                }
              }
            }

    `;

        const {data, errors, extensions} = await client.request(productQuery, {
            variables: {
                "cartId": cartId,
                "lines": {
                    "id": cartLineId,
                    "merchandiseId": merchandiseId,
                    "quantity": amount
                },
                countryCode: "RO",
                languageCode: 'RO',
            }
        });

        return data;
    }

    const getCurrentLocation = async () => {

        const requestOptions = {
            method: 'GET',
        };

        // if (!Cookies.get('user_language')) {
        fetch('https://api.geoapify.com/v1/ipinfo?&apiKey=' + import.meta.env.VITE_GEOAPIFY_KEY, requestOptions)
            .then(response => response.json())
            .then(result => {
                //console.log(result.country.iso_code);
                if (result.country.iso_code === 'RO') {
                    setUserCountry('ro');
                    setUserLanguage('ro');
                    Cookies.set('user_language', 'ro');
                    Cookies.set('user_country', 'ro');
                } else {
                    setUserCountry(result.country.iso_code);
                    setUserLanguage('en');
                    Cookies.set('user_language', 'en');
                    Cookies.set('user_country', result.country.iso_code);
                }
            })
            .catch(error => console.log('error', error));
        // } else {
        //     setUserCountry(Cookies.get('user_country'));
        //     setUserLanguage(Cookies.get('user_language'));
        // }


        // navigator.geolocation.getCurrentPosition((position) => {
        //     const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
        //     const params = {
        //         latlng: position.coords.latitude + ', ' + position.coords.longitude,
        //         key: import.meta.env.VITE_GOOGLE_API_KEY
        //     };
        //
        //     Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));
        //
        //     //if(!Cookies.get('user_language')) {
        //         fetch(url)
        //             .then(response => response.json())
        //             .then(data => {
        //                 let  country= null;
        //                 for (let result of data.results) {
        //                     for (let component of result.address_components) {
        //                         if (component.types.includes('country')) {
        //                             country = component.short_name;
        //                             break;
        //                         }
        //                     }
        //                     if (country) break;
        //                 }
        //
        //                 if (country === 'RO') {
        //                     setUserCountry('ro');
        //                     setUserLanguage('ro');
        //                     Cookies.set('user_language', 'ro');
        //                     Cookies.set('user_country', 'ro');
        //                 } else {
        //                     setUserCountry(country);
        //                     setUserLanguage('en');
        //                     Cookies.set('user_language', 'en');
        //                     Cookies.set('user_country', country);
        //                 }
        //
        //             })
        //             .catch(error => console.error(error));
        //     // } else {
        //     //     setUserCountry(Cookies.get('user_country'));
        //     //     setUserLanguage(Cookies.get('user_language'));
        //     // }
        // });
    }

    useEffect(() => {
        loadSiteContent();
    }, []);

    return (
        <StorefrontContext.Provider value={{
            setSectionRef,
            sectionRef,
            cartTotalQuantity,
            setCartTotalQuantity,
            address,
            cart,
            saleBanner,
            infoBanner,
            error,
            userLanguage,
            setUserCountry,
            socials,
            homeImages,
            aboutContent,
            serviceSections,
            portfolioImages,
            aiColors,
            aiImageDriver,
            cartDiscountCode,
            sendContactEmail,
            predictiveSearch,
            updateCartLine,
            getCurrentLocation,
            getHomeProductsData,
            getProductData,
            getShopProductsData,
            createCartWithOneItem,
            getCart,
            addToCart,
            removeFromCart,
            refreshSiteContent: loadSiteContent,
            backendBaseUrl,
        }}>
            {children}
            {saleBanner ?
                <div className="h-10 fixed text-white md:text-[1rem] text-[0.8rem] z-110 top-33 w-full pl-3 pr-3">
                    <div className={` ${infoBanner ? "rounded-t-[20px]" : "rounded-[20px]"} w-full overflow-hidden justify-self-center justify-items-center items-center grid gap-3 p-2 font-clash-eurostileextended backdrop-blur-md bg-[rgba(0,0,0,0.5)]`}>
                        <div className="flex animate-marquee">
                            <div>{saleBanner}</div>
                        </div>
                    </div>
                </div>
                : null}
            {infoBanner ?
                <div className={` ${saleBanner ? "top-43" : "top-33"} h-10 fixed text-white md:text-[1rem] text-[0.8rem] z-110 top-33 w-full pl-3 pr-3`}>
                    <div className= {`${saleBanner ? "rounded-b-[20px]" : "rounded-[20px]"} text-white overflow-hidden  md:text-[1rem] text-[0.7rem] z-110 top-30 w-full justify-self-center justify-items-center items-center grid gap-3 p-2 font-clash-eurostileextended backdrop-blur-md bg-[rgba(0,0,0,0.5)]`}>
                        <div className="flex animate-marquee">
                            <div>{infoBanner}</div>
                        </div>
                    </div>
                </div>
                : null}
        </StorefrontContext.Provider>
    );
}
