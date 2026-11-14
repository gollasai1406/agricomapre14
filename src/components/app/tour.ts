import type { Bi } from "@/lib/data";

export type TourStep = { target?: string; title: Bi; body: Bi };

/** Voice-guided walkthrough of the home screen. `target` matches a data-tour attribute. */
export const tourSteps: TourStep[] = [
  {
    title: { en: "Welcome to AgriCompare", te: "అగ్రికంపేర్‌కు స్వాగతం" },
    body: {
      en: "I am your voice guide. I will show you each part of the app, one by one. Just listen, or tap Next any time.",
      te: "నేను మీ వాయిస్ గైడ్‌ని. యాప్‌లోని ప్రతి భాగాన్ని ఒక్కొక్కటిగా చూపిస్తాను. వినండి, లేదా ఎప్పుడైనా తదుపరి నొక్కండి.",
    },
  },
  {
    target: "lang",
    title: { en: "Change language", te: "భాష మార్చండి" },
    body: {
      en: "Tap here to switch between Telugu and English. All words and the voice change together.",
      te: "తెలుగు, ఇంగ్లీష్ మధ్య మారడానికి ఇక్కడ నొక్కండి. అన్ని మాటలు, వాయిస్ కూడా మారుతాయి.",
    },
  },
  {
    target: "search",
    title: { en: "Search by voice", te: "మాట్లాడి వెతకండి" },
    body: {
      en: "Type here, or tap the microphone and say a product name like Urea or DAP. You will see prices from every seller.",
      te: "ఇక్కడ టైప్ చేయండి, లేదా మైక్ నొక్కి యూరియా, డిఏపీ లాంటి పేరు చెప్పండి. అన్ని డీలర్ల ధరలు కనిపిస్తాయి.",
    },
  },
  {
    target: "advisor",
    title: { en: "AI Crop Advisor", te: "AI పంట సలహాదారు" },
    body: {
      en: "Tell the advisor your crop, village and problem. It suggests the right fertilizer, seed or pesticide, and the nearest seller who has it in stock.",
      te: "మీ పంట, గ్రామం, సమస్య చెప్పండి. సరైన ఎరువు, విత్తనం లేదా పురుగుమందు, స్టాక్ ఉన్న దగ్గరి డీలర్‌ను సూచిస్తుంది.",
    },
  },
  {
    target: "categories",
    title: { en: "Categories", te: "విభాగాలు" },
    body: {
      en: "Tap Seeds, Fertilizers, Pesticides or Organic to see all products in that group.",
      te: "విత్తనాలు, ఎరువులు, పురుగుమందులు లేదా సేంద్రియం నొక్కి ఆ విభాగంలోని అన్ని ఉత్పత్తులు చూడండి.",
    },
  },
  {
    target: "prices",
    title: { en: "Today's prices", te: "ఈరోజు ధరలు" },
    body: {
      en: "Each card shows the lowest, average and highest price today, and if the price went up or down this week. Green means the price dropped.",
      te: "ప్రతి కార్డులో ఈరోజు కనిష్ట, సగటు, గరిష్ట ధర, ఈ వారం ధర పెరిగిందా తగ్గిందా కనిపిస్తుంది. ఆకుపచ్చ అంటే ధర తగ్గింది.",
    },
  },
  {
    target: "nav-compare",
    title: { en: "Compare prices & stock", te: "ధరలు & స్టాక్ పోల్చండి" },
    body: {
      en: "See every seller side by side with the total cost and availability: In stock, Low stock or Out of stock. You cannot order from a seller who is out of stock.",
      te: "ప్రతి డీలర్ ధర, మొత్తం ఖర్చు, లభ్యత పక్కపక్కనే చూడండి: స్టాక్ ఉంది, తక్కువ స్టాక్, స్టాక్ లేదు. స్టాక్ లేని డీలర్ నుండి ఆర్డర్ చేయలేరు.",
    },
  },
  {
    target: "nav-sellers",
    title: { en: "Sellers & offers", te: "డీలర్లు & ఆఫర్లు" },
    body: {
      en: "Find registered shops near your village or pincode. Call them or open directions in one tap.",
      te: "మీ గ్రామం లేదా పిన్‌కోడ్ దగ్గర నమోదిత షాపులు కనుగొనండి. ఒక్క నొక్కుతో కాల్ చేయండి లేదా దారి చూడండి.",
    },
  },
  {
    target: "nav-cart",
    title: { en: "My cart & buy", te: "కార్ట్ & కొనుగోలు" },
    body: {
      en: "Check your items, fill delivery details by voice, and pay by UPI, Kisan Credit Card, cash on delivery or pick-up at the shop.",
      te: "మీ వస్తువులు చూడండి, డెలివరీ వివరాలు మాట్లాడి నింపండి, యూపీఐ, కిసాన్ క్రెడిట్ కార్డ్, క్యాష్ ఆన్ డెలివరీ లేదా షాప్ పికప్‌తో చెల్లించండి.",
    },
  },
  {
    target: "nav-track",
    title: { en: "Track your order", te: "ఆర్డర్ ట్రాక్ చేయండి" },
    body: {
      en: "Enter your order number or phone number to see where your delivery is right now.",
      te: "మీ ఆర్డర్ నంబర్ లేదా ఫోన్ నంబర్ ఇచ్చి డెలివరీ ఎక్కడ ఉందో చూడండి.",
    },
  },
  {
    target: "account",
    title: { en: "Sign in & save", te: "లాగిన్ & సేవ్" },
    body: {
      en: "Create an account so your cart, orders and delivery details are saved and work on any phone.",
      te: "ఖాతా సృష్టిస్తే మీ కార్ట్, ఆర్డర్లు, డెలివరీ వివరాలు సేవ్ అవుతాయి, ఏ ఫోన్‌లోనైనా పనిచేస్తాయి.",
    },
  },
  {
    target: "role",
    title: { en: "Buyer or seller", te: "కొనుగోలుదారు లేదా విక్రేత" },
    body: {
      en: "Tap here to switch between buyer and seller. As a seller, enter your shop name, address, products, prices and stock, and farmers nearby can find you.",
      te: "కొనుగోలుదారు, విక్రేత మధ్య మారడానికి ఇక్కడ నొక్కండి. విక్రేతగా మీ షాప్ పేరు, చిరునామా, ఉత్పత్తులు, ధరలు, స్టాక్ నమోదు చేస్తే దగ్గరి రైతులు మిమ్మల్ని కనుగొంటారు.",
    },
  },
  {
    title: { en: "Listen anywhere", te: "ఎక్కడైనా వినండి" },
    body: {
      en: "Tap any speaker button to hear prices and details read aloud. That is all — happy farming!",
      te: "ఏ స్పీకర్ బటన్ నొక్కినా ధరలు, వివరాలు చదివి వినిపిస్తాయి. అంతే — శుభ వ్యవసాయం!",
    },
  },
];
