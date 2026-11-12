import urea from "@/assets/product-urea.jpg";
import dap from "@/assets/product-dap.jpg";
import npk from "@/assets/product-npk.jpg";
import paddy from "@/assets/product-paddy.jpg";
import cotton from "@/assets/product-cotton.jpg";
import neem from "@/assets/product-neem.jpg";
import chlorpyrifos from "@/assets/product-chlorpyrifos.jpg";
import glyphosate from "@/assets/product-glyphosate.jpg";
import vermicompost from "@/assets/product-vermicompost.jpg";

export type Lang = "en" | "te";
export type Bi = { en: string; te: string };
export type Category = "seeds" | "fertilizers" | "pesticides" | "organic";

export const categories: { id: Category; name: Bi; image: string }[] = [
  { id: "seeds", name: { en: "Seeds", te: "విత్తనాలు" }, image: paddy },
  { id: "fertilizers", name: { en: "Fertilizers", te: "ఎరువులు" }, image: dap },
  { id: "pesticides", name: { en: "Pesticides", te: "పురుగుమందులు" }, image: chlorpyrifos },
  { id: "organic", name: { en: "Organic Inputs", te: "సేంద్రియ ఎరువులు" }, image: vermicompost },
];

export type Product = {
  id: string;
  name: Bi;
  brand: string;
  category: Category;
  pack: Bi;
  unit: Bi;
  /** Amount of product in one pack, in `measure` units (kg or L). */
  measureQty: number;
  measure: "kg" | "L";
  mrp: number;
  govtMrp: boolean;
  image: string;
  description: Bi;
  keywords: string;
};

export const products: Product[] = [
  {
    id: "urea-45",
    name: { en: "IFFCO Neem Coated Urea", te: "ఇఫ్కో వేప పూత యూరియా" },
    brand: "IFFCO",
    category: "fertilizers",
    pack: { en: "45 kg bag", te: "45 కిలోల బస్తా" },
    unit: { en: "bag", te: "బస్తా" },
    measureQty: 45,
    measure: "kg",
    mrp: 266.5,
    govtMrp: true,
    image: urea,
    description: {
      en: "46% nitrogen. Neem coating releases nitrogen slowly for paddy, maize and cotton.",
      te: "46% నత్రజని. వేప పూత వల్ల వరి, మొక్కజొన్న, పత్తికి నెమ్మదిగా అందుతుంది.",
    },
    keywords: "urea iffco nitrogen యూరియా",
  },
  {
    id: "dap-50",
    name: { en: "Coromandel Gromor DAP", te: "కోరమాండల్ గ్రోమోర్ డిఏపీ" },
    brand: "Coromandel",
    category: "fertilizers",
    pack: { en: "50 kg bag", te: "50 కిలోల బస్తా" },
    unit: { en: "bag", te: "బస్తా" },
    measureQty: 50,
    measure: "kg",
    mrp: 1350,
    govtMrp: true,
    image: dap,
    description: {
      en: "18:46:0 di-ammonium phosphate. Strong root growth at sowing time.",
      te: "18:46:0 డై-అమ్మోనియం ఫాస్ఫేట్. విత్తే సమయంలో వేర్లు బలంగా పెరుగుతాయి.",
    },
    keywords: "dap gromor coromandel phosphate డిఏపీ",
  },
  {
    id: "npk-191919",
    name: { en: "NPK 19:19:19 Water Soluble", te: "ఎన్‌పీకే 19:19:19 నీటిలో కరిగే ఎరువు" },
    brand: "Mahadhan",
    category: "fertilizers",
    pack: { en: "1 kg pack", te: "1 కిలో ప్యాకెట్" },
    unit: { en: "pack", te: "ప్యాకెట్" },
    measureQty: 1,
    measure: "kg",
    mrp: 220,
    govtMrp: false,
    image: npk,
    description: {
      en: "Balanced foliar spray and drip fertilizer for vegetables, chilli and fruit crops.",
      te: "కూరగాయలు, మిర్చి, పండ్ల తోటలకు పిచికారీ మరియు డ్రిప్ ఎరువు.",
    },
    keywords: "npk 19 water soluble drip ఎన్‌పీకే",
  },
  {
    id: "paddy-bpt5204",
    name: { en: "Paddy BPT-5204 (Samba Mahsuri) Seeds", te: "వరి బీపీటీ-5204 (సాంబ మసూరి) విత్తనాలు" },
    brand: "APSSDC Certified",
    category: "seeds",
    pack: { en: "25 kg bag", te: "25 కిలోల బస్తా" },
    unit: { en: "bag", te: "బస్తా" },
    measureQty: 25,
    measure: "kg",
    mrp: 1250,
    govtMrp: false,
    image: paddy,
    description: {
      en: "Certified fine-grain paddy seed. 145–150 day duration, ideal for kharif.",
      te: "ధృవీకరించిన సన్న రకం వరి విత్తనం. 145–150 రోజుల పంట, ఖరీఫ్‌కు అనుకూలం.",
    },
    keywords: "paddy rice bpt 5204 samba seeds వరి",
  },
  {
    id: "cotton-bt",
    name: { en: "Kaveri Jadoo Bt Cotton Seeds", te: "కావేరి జాదూ బీటీ పత్తి విత్తనాలు" },
    brand: "Kaveri Seeds",
    category: "seeds",
    pack: { en: "450 g packet", te: "450 గ్రాముల ప్యాకెట్" },
    unit: { en: "packet", te: "ప్యాకెట్" },
    measureQty: 0.45,
    measure: "kg",
    mrp: 901,
    govtMrp: true,
    image: cotton,
    description: {
      en: "BG-II hybrid cotton with strong bollworm tolerance. Government notified seed price.",
      te: "బీజీ-II హైబ్రిడ్ పత్తి, కాయ తొలుచు పురుగు తట్టుకుంటుంది. ప్రభుత్వ నిర్ణీత ధర.",
    },
    keywords: "cotton bt kaveri jadoo seeds పత్తి",
  },
  {
    id: "neem-oil",
    name: { en: "Neem Oil 1500 PPM Biopesticide", te: "వేప నూనె 1500 పీపీఎం జీవ పురుగుమందు" },
    brand: "Godrej Agrovet",
    category: "organic",
    pack: { en: "1 litre bottle", te: "1 లీటర్ సీసా" },
    unit: { en: "bottle", te: "సీసా" },
    measureQty: 1,
    measure: "L",
    mrp: 450,
    govtMrp: false,
    image: neem,
    description: {
      en: "Azadirachtin based organic spray for sucking pests on cotton, chilli and vegetables.",
      te: "అజాడిరక్టిన్ ఆధారిత సేంద్రియ పిచికారీ – రసం పీల్చే పురుగుల నివారణకు.",
    },
    keywords: "neem oil organic bio pesticide వేప",
  },
  {
    id: "chlorpyrifos",
    name: { en: "Chlorpyrifos 20% EC Insecticide", te: "క్లోర్‌పైరిఫాస్ 20% ఈసీ పురుగుమందు" },
    brand: "Dhanuka",
    category: "pesticides",
    pack: { en: "1 litre bottle", te: "1 లీటర్ సీసా" },
    unit: { en: "bottle", te: "సీసా" },
    measureQty: 1,
    measure: "L",
    mrp: 520,
    govtMrp: false,
    image: chlorpyrifos,
    description: {
      en: "Controls stem borer, termites and cutworms. Use gloves and mask while spraying.",
      te: "కాండం తొలుచు పురుగు, చెదలు నివారణ. పిచికారీ సమయంలో చేతి తొడుగులు, మాస్క్ వాడండి.",
    },
    keywords: "chlorpyrifos insecticide pesticide క్లోర్‌పైరిఫాస్",
  },
  {
    id: "glyphosate",
    name: { en: "Glyphosate 41% SL Herbicide", te: "గ్లైఫోసేట్ 41% ఎస్ఎల్ కలుపు మందు" },
    brand: "Bayer Roundup",
    category: "pesticides",
    pack: { en: "1 litre bottle", te: "1 లీటర్ సీసా" },
    unit: { en: "bottle", te: "సీసా" },
    measureQty: 1,
    measure: "L",
    mrp: 560,
    govtMrp: false,
    image: glyphosate,
    description: {
      en: "Non-selective weed killer for bunds and field clearing before sowing.",
      te: "గట్లు, విత్తే ముందు పొలం శుభ్రం చేయడానికి కలుపు నివారణ మందు.",
    },
    keywords: "glyphosate roundup herbicide weed కలుపు",
  },
  {
    id: "vermicompost",
    name: { en: "Organic Vermicompost", te: "సేంద్రియ వర్మీ కంపోస్ట్" },
    brand: "Raithu Organics",
    category: "organic",
    pack: { en: "25 kg bag", te: "25 కిలోల బస్తా" },
    unit: { en: "bag", te: "బస్తా" },
    measureQty: 25,
    measure: "kg",
    mrp: 400,
    govtMrp: false,
    image: vermicompost,
    description: {
      en: "Earthworm compost that improves soil health and water holding capacity.",
      te: "నేల ఆరోగ్యం, తేమ నిల్వ సామర్థ్యం పెంచే వానపాముల ఎరువు.",
    },
    keywords: "vermicompost organic compost manure వర్మీ",
  },
];

export type Seller = {
  id: string;
  name: Bi;
  owner: Bi;
  license: string;
  street: Bi;
  mandal: Bi;
  district: Bi;
  state: Bi;
  pincode: string;
  phone: string;
  distanceKm: number;
  deliveryTime: Bi;
  freeDeliveryKm: number;
  deliveryFee: number;
  rating: number;
  hours: string;
  shopOffers: Bi[];
};

export const sellers: Seller[] = [
  {
    id: "s1",
    name: { en: "Sri Lakshmi Fertilizers & Seeds", te: "శ్రీ లక్ష్మి ఫర్టిలైజర్స్ & సీడ్స్" },
    owner: { en: "K. Venkata Rao", te: "కె. వెంకట రావు" },
    license: "AP/GNT/FL/2021/0457",
    street: { en: "Shop No. 12, Main Bazaar Road", te: "షాప్ నం. 12, మెయిన్ బజార్ రోడ్" },
    mandal: { en: "Tenali", te: "తెనాలి" },
    district: { en: "Guntur", te: "గుంటూరు" },
    state: { en: "Andhra Pradesh", te: "ఆంధ్రప్రదేశ్" },
    pincode: "522201",
    phone: "+919848012345",
    distanceKm: 6.2,
    deliveryTime: { en: "Same day", te: "అదే రోజు" },
    freeDeliveryKm: 15,
    deliveryFee: 80,
    rating: 4.7,
    hours: "7:00 AM – 8:30 PM",
    shopOffers: [
      { en: "Free soil testing kit coupon on orders above ₹2,000", te: "₹2,000 పైబడిన ఆర్డర్‌కు ఉచిత నేల పరీక్ష కిట్ కూపన్" },
    ],
  },
  {
    id: "s2",
    name: { en: "Raithu Seva Agro Centre", te: "రైతు సేవ ఆగ్రో సెంటర్" },
    owner: { en: "B. Srinivas Reddy", te: "బి. శ్రీనివాస్ రెడ్డి" },
    license: "TS/HNK/FL/2020/1132",
    street: { en: "Door No. 4-56, Market Yard Road", te: "డోర్ నం. 4-56, మార్కెట్ యార్డ్ రోడ్" },
    mandal: { en: "Hanumakonda", te: "హనుమకొండ" },
    district: { en: "Hanumakonda", te: "హనుమకొండ" },
    state: { en: "Telangana", te: "తెలంగాణ" },
    pincode: "506001",
    phone: "+919866054321",
    distanceKm: 11.5,
    deliveryTime: { en: "Next day", te: "మరుసటి రోజు" },
    freeDeliveryKm: 20,
    deliveryFee: 100,
    rating: 4.5,
    hours: "6:30 AM – 9:00 PM",
    shopOffers: [
      { en: "Free tractor / auto delivery within 20 km", te: "20 కి.మీ లోపు ఉచిత ట్రాక్టర్ / ఆటో డెలివరీ" },
    ],
  },
  {
    id: "s3",
    name: { en: "Venkateswara Agri Inputs", te: "వెంకటేశ్వర అగ్రి ఇన్‌పుట్స్" },
    owner: { en: "P. Nageswara Rao", te: "పి. నాగేశ్వర రావు" },
    license: "AP/ELR/FL/2019/0883",
    street: { en: "Plot 7, Vijayawada Road", te: "ప్లాట్ 7, విజయవాడ రోడ్" },
    mandal: { en: "Nuzvid", te: "నూజివీడు" },
    district: { en: "Eluru", te: "ఏలూరు" },
    state: { en: "Andhra Pradesh", te: "ఆంధ్రప్రదేశ్" },
    pincode: "521201",
    phone: "+919440098765",
    distanceKm: 18.4,
    deliveryTime: { en: "1–2 days", te: "1–2 రోజులు" },
    freeDeliveryKm: 10,
    deliveryFee: 120,
    rating: 4.3,
    hours: "8:00 AM – 8:00 PM",
    shopOffers: [
      { en: "10% subsidy on drip-compatible water-soluble fertilizers", te: "డ్రిప్ నీటిలో కరిగే ఎరువులపై 10% సబ్సిడీ" },
    ],
  },
  {
    id: "s4",
    name: { en: "Kisan Mitra Traders", te: "కిసాన్ మిత్ర ట్రేడర్స్" },
    owner: { en: "M. Anjaiah Goud", te: "ఎం. అంజయ్య గౌడ్" },
    license: "TS/NLG/FL/2022/0219",
    street: { en: "8-2-110, Station Road", te: "8-2-110, స్టేషన్ రోడ్" },
    mandal: { en: "Nalgonda", te: "నల్గొండ" },
    district: { en: "Nalgonda", te: "నల్గొండ" },
    state: { en: "Telangana", te: "తెలంగాణ" },
    pincode: "508001",
    phone: "+919959011223",
    distanceKm: 24.8,
    deliveryTime: { en: "1–2 days", te: "1–2 రోజులు" },
    freeDeliveryKm: 25,
    deliveryFee: 150,
    rating: 4.4,
    hours: "7:00 AM – 7:30 PM",
    shopOffers: [
      { en: "Lowest bulk rates — call for 50+ bags", te: "అతి తక్కువ బల్క్ ధరలు — 50+ బస్తాలకు కాల్ చేయండి" },
    ],
  },
  {
    id: "s5",
    name: { en: "Godavari Krishi Kendra", te: "గోదావరి కృషి కేంద్రం" },
    owner: { en: "S. Satyanarayana", te: "ఎస్. సత్యనారాయణ" },
    license: "AP/KNS/FL/2018/0064",
    street: { en: "Main Road, Near RTC Bus Stand", te: "మెయిన్ రోడ్, ఆర్టీసీ బస్టాండ్ దగ్గర" },
    mandal: { en: "Ravulapalem", te: "రావులపాలెం" },
    district: { en: "Konaseema", te: "కోనసీమ" },
    state: { en: "Andhra Pradesh", te: "ఆంధ్రప్రదేశ్" },
    pincode: "533238",
    phone: "+919701044556",
    distanceKm: 9.1,
    deliveryTime: { en: "Same day", te: "అదే రోజు" },
    freeDeliveryKm: 12,
    deliveryFee: 70,
    rating: 4.6,
    hours: "6:00 AM – 9:00 PM",
    shopOffers: [
      { en: "Free spray advice from our agronomist", te: "మా వ్యవసాయ నిపుణుడి నుంచి ఉచిత పిచికారీ సలహా" },
    ],
  },
];

export type BulkRule = { minQty: number; flatOff?: number; pctOff?: number };

export type Listing = {
  productId: string;
  sellerId: string;
  price: number;
  stock: number;
  bulk?: BulkRule;
  offers: Bi[];
};

const off = (en: string, te: string): Bi => ({ en, te });

export const listings: Listing[] = [
  // Urea — government MRP, sellers compete on offers
  { productId: "urea-45", sellerId: "s1", price: 266.5, stock: 420, bulk: { minQty: 5, flatOff: 150 }, offers: [off("Buy 5 bags get ₹150 off", "5 బస్తాలు కొంటే ₹150 తగ్గింపు")] },
  { productId: "urea-45", sellerId: "s2", price: 266.5, stock: 300, bulk: { minQty: 10, flatOff: 250 }, offers: [off("Buy 10 bags get ₹250 off", "10 బస్తాలకు ₹250 తగ్గింపు")] },
  { productId: "urea-45", sellerId: "s3", price: 266.5, stock: 150, offers: [off("Free loading & unloading", "ఉచిత లోడింగ్ & అన్‌లోడింగ్")] },
  { productId: "urea-45", sellerId: "s4", price: 266.5, stock: 800, bulk: { minQty: 20, pctOff: 3 }, offers: [off("3% off on 20+ bags", "20+ బస్తాలకు 3% తగ్గింపు")] },
  { productId: "urea-45", sellerId: "s5", price: 270, stock: 120, offers: [off("Free delivery within 12 km", "12 కి.మీ లోపు ఉచిత డెలివరీ")] },
  // DAP
  { productId: "dap-50", sellerId: "s1", price: 1350, stock: 210, bulk: { minQty: 5, flatOff: 200 }, offers: [off("Buy 5 bags get ₹200 off", "5 బస్తాలకు ₹200 తగ్గింపు")] },
  { productId: "dap-50", sellerId: "s2", price: 1345, stock: 180, offers: [off("Free tractor delivery within 20 km", "20 కి.మీ లోపు ఉచిత ట్రాక్టర్ డెలివరీ")] },
  { productId: "dap-50", sellerId: "s3", price: 1350, stock: 90, bulk: { minQty: 4, flatOff: 120 }, offers: [off("Buy 4 bags get ₹120 off", "4 బస్తాలకు ₹120 తగ్గింపు")] },
  { productId: "dap-50", sellerId: "s4", price: 1335, stock: 400, bulk: { minQty: 10, pctOff: 2 }, offers: [off("2% off on 10+ bags", "10+ బస్తాలకు 2% తగ్గింపు")] },
  { productId: "dap-50", sellerId: "s5", price: 1350, stock: 75, offers: [off("Free soil testing kit coupon", "ఉచిత నేల పరీక్ష కిట్ కూపన్")] },
  // NPK
  { productId: "npk-191919", sellerId: "s1", price: 185, stock: 140, bulk: { minQty: 10, pctOff: 5 }, offers: [off("5% off on 10+ packs", "10+ ప్యాకెట్లకు 5% తగ్గింపు")] },
  { productId: "npk-191919", sellerId: "s2", price: 195, stock: 100, offers: [off("Free drip dosage chart", "ఉచిత డ్రిప్ మోతాదు పట్టిక")] },
  { productId: "npk-191919", sellerId: "s3", price: 179, stock: 260, bulk: { minQty: 1, pctOff: 10 }, offers: [off("10% subsidy on drip-compatible water-soluble fertilizers", "డ్రిప్ నీటిలో కరిగే ఎరువులపై 10% సబ్సిడీ")] },
  { productId: "npk-191919", sellerId: "s4", price: 199, stock: 60, offers: [off("Buy 12 get 1 free", "12 కొంటే 1 ఉచితం")] },
  { productId: "npk-191919", sellerId: "s5", price: 189, stock: 85, bulk: { minQty: 6, flatOff: 60 }, offers: [off("Buy 6 packs get ₹60 off", "6 ప్యాకెట్లకు ₹60 తగ్గింపు")] },
  // Paddy seeds
  { productId: "paddy-bpt5204", sellerId: "s1", price: 1150, stock: 90, bulk: { minQty: 4, flatOff: 200 }, offers: [off("Buy 4 bags get ₹200 off", "4 బస్తాలకు ₹200 తగ్గింపు")] },
  { productId: "paddy-bpt5204", sellerId: "s2", price: 1120, stock: 60, offers: [off("Free seed treatment chemical", "ఉచిత విత్తన శుద్ధి మందు")] },
  { productId: "paddy-bpt5204", sellerId: "s3", price: 1180, stock: 40, offers: [off("Germination guarantee 85%+", "85%+ మొలక హామీ")] },
  { productId: "paddy-bpt5204", sellerId: "s4", price: 1100, stock: 150, bulk: { minQty: 10, pctOff: 4 }, offers: [off("4% off on 10+ bags", "10+ బస్తాలకు 4% తగ్గింపు")] },
  { productId: "paddy-bpt5204", sellerId: "s5", price: 1135, stock: 70, bulk: { minQty: 3, flatOff: 100 }, offers: [off("Buy 3 bags get ₹100 off", "3 బస్తాలకు ₹100 తగ్గింపు")] },
  // Bt cotton
  { productId: "cotton-bt", sellerId: "s1", price: 901, stock: 200, offers: [off("Free refuge seed packet", "ఉచిత రెఫ్యూజ్ విత్తన ప్యాకెట్")] },
  { productId: "cotton-bt", sellerId: "s2", price: 880, stock: 320, bulk: { minQty: 5, flatOff: 150 }, offers: [off("Buy 5 packets get ₹150 off", "5 ప్యాకెట్లకు ₹150 తగ్గింపు")] },
  { productId: "cotton-bt", sellerId: "s3", price: 895, stock: 110, offers: [off("Free pheromone trap", "ఉచిత ఫెరోమోన్ ట్రాప్")] },
  { productId: "cotton-bt", sellerId: "s4", price: 870, stock: 500, bulk: { minQty: 10, pctOff: 3 }, offers: [off("3% off on 10+ packets", "10+ ప్యాకెట్లకు 3% తగ్గింపు")] },
  { productId: "cotton-bt", sellerId: "s5", price: 890, stock: 90, offers: [off("Free delivery within 12 km", "12 కి.మీ లోపు ఉచిత డెలివరీ")] },
  // Neem oil
  { productId: "neem-oil", sellerId: "s1", price: 380, stock: 70, bulk: { minQty: 3, flatOff: 60 }, offers: [off("Buy 3 bottles get ₹60 off", "3 సీసాలకు ₹60 తగ్గింపు")] },
  { productId: "neem-oil", sellerId: "s2", price: 360, stock: 90, offers: [off("Free sticker-spreader 100 ml", "ఉచిత స్టిక్కర్ 100 మి.లీ")] },
  { productId: "neem-oil", sellerId: "s3", price: 395, stock: 30, offers: [off("Organic certified stock", "సేంద్రియ ధృవీకరణ స్టాక్")] },
  { productId: "neem-oil", sellerId: "s4", price: 370, stock: 45, bulk: { minQty: 5, pctOff: 8 }, offers: [off("8% off on 5+ bottles", "5+ సీసాలకు 8% తగ్గింపు")] },
  { productId: "neem-oil", sellerId: "s5", price: 350, stock: 120, offers: [off("Free spray advice from agronomist", "వ్యవసాయ నిపుణుడి ఉచిత సలహా")] },
  // Chlorpyrifos
  { productId: "chlorpyrifos", sellerId: "s1", price: 430, stock: 60, offers: [off("Free safety gloves", "ఉచిత రక్షణ చేతి తొడుగులు")] },
  { productId: "chlorpyrifos", sellerId: "s2", price: 445, stock: 40, bulk: { minQty: 3, flatOff: 75 }, offers: [off("Buy 3 bottles get ₹75 off", "3 సీసాలకు ₹75 తగ్గింపు")] },
  { productId: "chlorpyrifos", sellerId: "s4", price: 410, stock: 150, bulk: { minQty: 6, pctOff: 5 }, offers: [off("5% off on 6+ bottles", "6+ సీసాలకు 5% తగ్గింపు")] },
  { productId: "chlorpyrifos", sellerId: "s5", price: 425, stock: 55, offers: [off("Free face mask", "ఉచిత ముఖ మాస్క్")] },
  // Glyphosate
  { productId: "glyphosate", sellerId: "s1", price: 470, stock: 80, bulk: { minQty: 4, flatOff: 100 }, offers: [off("Buy 4 bottles get ₹100 off", "4 సీసాలకు ₹100 తగ్గింపు")] },
  { productId: "glyphosate", sellerId: "s2", price: 455, stock: 65, offers: [off("Free flat-fan spray nozzle", "ఉచిత ఫ్లాట్-ఫ్యాన్ నాజిల్")] },
  { productId: "glyphosate", sellerId: "s3", price: 480, stock: 25, offers: [off("Genuine Bayer stock", "అసలైన బేయర్ స్టాక్")] },
  { productId: "glyphosate", sellerId: "s4", price: 445, stock: 110, bulk: { minQty: 5, pctOff: 4 }, offers: [off("4% off on 5+ bottles", "5+ సీసాలకు 4% తగ్గింపు")] },
  // Vermicompost
  { productId: "vermicompost", sellerId: "s1", price: 340, stock: 200, bulk: { minQty: 10, flatOff: 300 }, offers: [off("Buy 10 bags get ₹300 off", "10 బస్తాలకు ₹300 తగ్గింపు")] },
  { productId: "vermicompost", sellerId: "s2", price: 320, stock: 150, offers: [off("Free tractor delivery within 20 km", "20 కి.మీ లోపు ఉచిత ట్రాక్టర్ డెలివరీ")] },
  { productId: "vermicompost", sellerId: "s3", price: 360, stock: 80, offers: [off("Farm-fresh, 60-day matured", "60 రోజులు మాగిన తాజా ఎరువు")] },
  { productId: "vermicompost", sellerId: "s5", price: 310, stock: 260, bulk: { minQty: 20, pctOff: 6 }, offers: [off("6% off on 20+ bags", "20+ బస్తాలకు 6% తగ్గింపు")] },
];

export const todaysOffers: { title: Bi; body: Bi; tone: "gold" | "green" | "white" }[] = [
  {
    title: { en: "Kharif Subsidy Week", te: "ఖరీఫ్ సబ్సిడీ వారం" },
    body: {
      en: "10% subsidy on drip-compatible water-soluble fertilizers at Venkateswara Agri Inputs.",
      te: "వెంకటేశ్వర అగ్రి ఇన్‌పుట్స్‌లో డ్రిప్ ఎరువులపై 10% సబ్సిడీ.",
    },
    tone: "gold",
  },
  {
    title: { en: "Bundle & Save", te: "కలిపి కొని ఆదా చేయండి" },
    body: {
      en: "Buy 5 bags of Urea or DAP and get up to ₹200 off at Sri Lakshmi Fertilizers.",
      te: "శ్రీ లక్ష్మి ఫర్టిలైజర్స్‌లో 5 బస్తాల యూరియా/డిఏపీకి ₹200 వరకు తగ్గింపు.",
    },
    tone: "green",
  },
  {
    title: { en: "Free Village Delivery", te: "ఉచిత గ్రామ డెలివరీ" },
    body: {
      en: "Free tractor / auto delivery within 20 km from Raithu Seva Agro Centre.",
      te: "రైతు సేవ ఆగ్రో సెంటర్ నుంచి 20 కి.మీ లోపు ఉచిత ట్రాక్టర్/ఆటో డెలివరీ.",
    },
    tone: "white",
  },
];

export const getProduct = (id: string) => products.find((p) => p.id === id);
export const getSeller = (id: string) => sellers.find((s) => s.id === id);
export const getListing = (productId: string, sellerId: string) =>
  listings.find((l) => l.productId === productId && l.sellerId === sellerId);
export const listingsForProduct = (productId: string) =>
  listings.filter((l) => l.productId === productId);
export const listingsForSeller = (sellerId: string) =>
  listings.filter((l) => l.sellerId === sellerId);

/** Deterministic 30-day price history ending at today's lowest seller price. */
export function priceHistory(productId: string): { day: number; price: number }[] {
  const ls = listingsForProduct(productId);
  const current = Math.min(...ls.map((l) => l.price));
  const product = getProduct(productId);
  let seed = 0;
  for (const ch of productId) seed = (seed * 31 + ch.charCodeAt(0)) % 997;
  const regulated = product?.govtMrp && product.mrp === current;
  const amp = regulated ? 0.006 : 0.05;
  const points: { day: number; price: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const daysAgo = 29 - i;
    const drift = (daysAgo / 29) * amp * (seed % 2 === 0 ? 1 : -0.6);
    const wobble = Math.sin(i / 3 + seed) * amp * 0.5 + Math.sin(i * 1.7 + seed * 2) * amp * 0.25;
    const price = i === 29 ? current : current * (1 + drift + wobble);
    points.push({ day: -daysAgo, price: Math.round(price * 2) / 2 });
  }
  return points;
}

export type PriceStats = {
  min: number;
  avg: number;
  max: number;
  change7d: number;
  changePct7d: number;
  lowest30d: boolean;
  history: { day: number; price: number }[];
};

export function priceStats(productId: string): PriceStats {
  const prices = listingsForProduct(productId).map((l) => l.price);
  const history = priceHistory(productId);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const avg = Math.round((prices.reduce((a, b) => a + b, 0) / prices.length) * 2) / 2;
  const weekAgo = history[history.length - 8]!.price;
  const change7d = Math.round((min - weekAgo) * 2) / 2;
  const changePct7d = Math.round((change7d / weekAgo) * 1000) / 10;
  const lowest30d = history.every((h) => h.price >= min);
  return { min, avg, max, change7d, changePct7d, lowest30d, history };
}

export type OrderItem = {
  productId: string;
  sellerId: string;
  qty: number;
  unitPrice: number;
  discount: number;
};

export type PaymentMethod = "upi" | "kcc" | "cod" | "pickup";

export type Order = {
  id: string;
  createdAt: number;
  farmerName: string;
  phone: string;
  village: string;
  mandal: string;
  pincode: string;
  instructions: string;
  sellerId: string;
  items: OrderItem[];
  deliveryFee: number;
  total: number;
  payment: PaymentMethod;
  driver: { name: string; phone: string; vehicle: string };
  /** Sample orders have a fixed stage; new orders progress with time. */
  fixedStage?: number;
  eta?: Bi;
  sample?: boolean;
};

export const sampleOrders: Order[] = [
  {
    id: "RM-24581",
    createdAt: Date.UTC(2026, 10, 12, 3, 30),
    farmerName: "Ramesh Naidu",
    phone: "9876543210",
    village: "Kollur",
    mandal: "Tenali",
    pincode: "522324",
    instructions: "Near Ramalayam temple, call before arriving",
    sellerId: "s1",
    items: [
      { productId: "urea-45", sellerId: "s1", qty: 10, unitPrice: 266.5, discount: 150 },
      { productId: "dap-50", sellerId: "s1", qty: 4, unitPrice: 1350, discount: 0 },
    ],
    deliveryFee: 0,
    total: 7915,
    payment: "cod",
    driver: { name: "Suresh Kumar", phone: "+919701122334", vehicle: "AP 07 TK 4521 · Tractor-trolley" },
    fixedStage: 2,
    eta: { en: "Today, 4:30 PM", te: "ఈరోజు, సాయంత్రం 4:30" },
    sample: true,
  },
  {
    id: "RM-24597",
    createdAt: Date.UTC(2026, 10, 12, 5, 10),
    farmerName: "Lakshmi Devi",
    phone: "9123456780",
    village: "Pembarthi",
    mandal: "Jangaon",
    pincode: "506167",
    instructions: "Deliver at the panchayat office",
    sellerId: "s2",
    items: [
      { productId: "cotton-bt", sellerId: "s2", qty: 6, unitPrice: 880, discount: 150 },
      { productId: "neem-oil", sellerId: "s2", qty: 2, unitPrice: 360, discount: 0 },
    ],
    deliveryFee: 0,
    total: 5850,
    payment: "upi",
    driver: { name: "Mahesh Goud", phone: "+919849566778", vehicle: "TS 03 UB 7782 · Auto-trolley" },
    fixedStage: 1,
    eta: { en: "Tomorrow, 11:00 AM", te: "రేపు, ఉదయం 11:00" },
    sample: true,
  },
];

export const drivers = [
  { name: "Ravi Teja", phone: "+919000112233", vehicle: "AP 39 TB 1188 · Tata Ace" },
  { name: "Prasad Babu", phone: "+919000445566", vehicle: "TS 08 UC 9021 · Tractor-trolley" },
  { name: "Kiran Yadav", phone: "+919000778899", vehicle: "AP 16 TV 3345 · Auto-trolley" },
];
