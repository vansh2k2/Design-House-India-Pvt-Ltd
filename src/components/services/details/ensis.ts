import {
  Activity,
  Award,
  BadgeCheck,
  BedDouble,
  DraftingCompass,
  Droplets,
  Dumbbell,
  Factory,
  Flower2,
  Handshake,
  HardHat,
  Home,
  Hospital,
  Hotel,
  Layers,
  Leaf,
  MapPin,
  MessagesSquare,
  MonitorCog,
  PencilRuler,
  Ruler,
  ShieldCheck,
  Sparkles,
  Trees,
  Truck,
  Users,
  UserRoundCog,
  Wrench,
} from "lucide-react";

import heroImg from "../../../../public/service/optimized/spa/s1.webp";
import therapyTablesImg from "../../../../public/service/optimized/spa/s2.webp";
import massageBedsImg from "../../../../public/service/optimized/spa/s3.webp";
import trolleyImg from "../../../../public/service/optimized/spa/s4.webp";
import cabinetImg from "../../../../public/service/optimized/spa/s5.webp";
import bannerImg from "@/assets/banner/ensisbg.webp";
import benefitsBgImg from "@/assets/banner/ensiswho.webp";
import spaImg from "@/assets/image/os10.webp";
import overviewImg from "@/assets/image/ensisright.webp";
import panchkarmaImg from "@/assets/image/en1.webp";
import massageImg from "@/assets/image/en2.webp";
import shirodharaImg from "@/assets/image/en3.webp";
import spaFurnitureImg from "@/assets/image/en4.webp";
import steamImg from "@/assets/image/en5.webp";
import accessoriesImg from "@/assets/image/en6.webp";
import consultationImg from "@/assets/image/s2.webp";
import conceptImg from "@/assets/image/a2.webp";
import materialsImg from "@/assets/image/ac4.webp";
import manufacturingImg from "@/assets/image/w3.webp";
import installationImg from "@/assets/image/ac3.webp";

import { Lotus } from "../detail/showcaseIcons";
import type { ServiceDetail } from "../detail/types";

// ENSIS's own website, for the "Visit Ensis Website" buttons; a full https:// address opens in a new tab
const ENSIS_WEBSITE = "#";

/* ENSIS (our own spa & panchkarma furniture brand), in the Corporate Interiors design (`corporate` below). The
   photos are placeholders for now. */
export const ensis: ServiceDetail = {
  slug: "ensis",
  name: "ENSIS",
  servicesCrumb: false,
  hero: {
    brandLogo: {
      src: "/ensis.jpeg",
      alt: "ENSIS: Wellness Furniture for Healthier Spaces",
      width: 1600,
      height: 639,
    },
    eyebrow: "Our Service",
    title: ["Ensis Spa &", "Panchkarma\nFurniture"],
    text: "Premium spa and panchkarma furniture crafted\nfor wellness centers, resorts and holistic healing\nspaces, blending tradition with modern design.",
    image: heroImg,
    primaryCta: { label: "Enquire Now", href: "/contact" },
    secondaryCtaLink: { label: "Visit Ensis Website", href: ENSIS_WEBSITE },
    features: [
      { icon: Lotus, label: "Wellness\nFurniture" },
      { icon: Layers, label: "Ergonomic\nDesign" },
      { icon: Leaf, label: "Natural &\nDurable Materials" },
      { icon: ShieldCheck, label: "Hygienic &\nEasy Maintenance" },
    ],
  },
  why: {
    eyebrow: "Overview",
    layout: "overview",
    title: ["Wellness Furniture", "for Modern Spaces"],
    text: "ENSIS offers a complete range of spa and panchkarma furniture designed to create healing environments. Our products combine traditional therapies with ergonomic designs, premium materials and fine craftsmanship to deliver long-lasting value for wellness businesses. Every piece is made in-house to your layout and treatment needs, finished to suit your interiors and built to stay comfortable, hygienic and reliable through years of daily therapy sessions.",
    image: spaImg,
    points: [
      { icon: Activity, title: "Functional & Ergonomic", text: "Designs" },
      { icon: Trees, title: "High-Quality Teak Wood", text: "and Premium Finishes" },
      { icon: Ruler, title: "Customisation for", text: "Your Space" },
      { icon: Wrench, title: "Easy Maintenance", text: "& Durability" },
      { icon: BadgeCheck, title: "Trusted by Wellness", text: "Professionals" },
      { icon: Truck, title: "End-to-End Support", text: "from Design to Installation" },
    ],
  },
  // The page's own sections (../corporate/CorporatePage); the banner text above, and the FAQs below, are used too
  corporate: {
    banner: {
      background: bannerImg,
      short: true,
      alignText: true,
      lastFeatureShade: true,
      imageAlt: "Spa room with a wooden panchkarma table, a brass shirodhara stand and a lit lotus on the wall",
      stats: [
        { icon: Award, value: "Premium", label: "Wellness Furniture" },
        { icon: Users, value: "250+", label: "Wellness Projects" },
        { icon: Layers, value: "Custom Design", label: "& Manufacturing" },
        { icon: MapPin, value: "Pan-India", label: "Delivery & Support" },
      ],
    },
    overview: {
      eyebrow: "Overview",
      title: ["Ensis Spa &", "Panchkarma Furniture"],
      smallTitle: true,
      text: "In-house manufacturing and expert execution of premium spa and panchkarma furniture. From precision fabrication and material processing to on-site installation and final handover, we deliver durable, ergonomic and wellness-ready solutions for modern wellness spaces.",
      image: overviewImg,
      points: [
        { icon: Lotus, title: "Wellness\nFurniture" },
        { icon: Layers, title: "Premium\nMaterials" },
        { icon: Wrench, title: "Custom\nFabrication" },
        { icon: ShieldCheck, title: "Quality\nControl" },
        { icon: UserRoundCog, title: "Installation &\nHandover" },
      ],
      buttons: {
        primary: { label: "Discuss Your Spa Furniture Requirement", href: "/contact" },
        secondary: { label: "Visit Ensis Website", href: ENSIS_WEBSITE },
      },
    },
    benefits: {
      title: ["Why Choose Ensis Spa & Panchkarma", "Furniture"],
      text: "A trusted partner for premium spa and panchkarma furniture, combining thoughtful design, superior craftsmanship and end-to-end project execution.",
      items: [
        { icon: Flower2, title: "Specialized Spa & Panchkarma Furniture", text: "Purpose-built furniture for spa, wellness and Ayurvedic therapy spaces." },
        { icon: Layers, title: "Premium Materials", text: "Durable, hygienic and wellness-friendly materials for long-lasting performance." },
        { icon: DraftingCompass, title: "Ergonomic & Therapeutic Design", text: "Comfortable, functional and therapy-compliant designs for an enhanced healing experience." },
        { icon: BadgeCheck, title: "Assured Quality", text: "Rigorous quality checks after manufacturing and during installation." },
        { icon: Users, title: "Expert Execution Team", text: "A skilled team for fabrication, site installation and final handover." },
        { icon: MapPin, title: "Pan-India Delivery", text: "Consistent quality, timely delivery and support across multiple locations." },
      ],
      cta: { label: "Discuss Your Spa & Panchkarma Furniture Project", href: "/contact" },
      background: benefitsBgImg,
      noShade: true,
      parallax: true,
      wide: true,
    },
    process: {
      title: ["From Design to Delivery of Ensis Spa &", "Panchkarma Furniture"],
      text: "A clear, collaborative and well-structured process that transforms your wellness space ideas into premium, durable and therapy-ready spa and panchkarma furniture.",
      steps: [
        { image: consultationImg, icon: MessagesSquare, title: "Consultation &\nRequirement Study", text: "Understand your wellness goals, therapy requirements, space layout and brand preferences." },
        { image: conceptImg, icon: MonitorCog, title: "Design Finalization\n& 3D Visualization", text: "Convert your vision into ergonomic, functional and aesthetic 3D designs with detailed drawings for approval." },
        { image: materialsImg, icon: Layers, title: "Material\nProcurement", text: "Source and prepare high-quality, durable and therapy-friendly materials such as seasoned wood, laminates, upholstery and wellness-grade finishes." },
        { image: manufacturingImg, icon: Factory, title: "In-House\nManufacturing", text: "Precision fabrication of spa and panchkarma furniture with expert craftsmanship, quality control and therapy-specific detailing." },
        { image: installationImg, icon: HardHat, title: "Execution &\nInstallation", text: "Professional on-site installation with proper assembly, alignment and quality checks for a seamless setup." },
        { image: cabinetImg, icon: Handshake, title: "Project Handover &\nAfter Support", text: "Final inspection, handover and post-installation support including maintenance guidance and service assistance." },
      ],
    },
    featured: {
      eyebrow: "Featured",
      title: ["Ensis Spa & Panchkarma Furniture", "Projects"],
      text: "A curated selection of our spa and panchkarma furniture projects, showcasing purposeful design, premium craftsmanship and seamless execution.",
      items: [
        { image: therapyTablesImg, icon: Flower2, title: "Spa Treatment Room Setup", tags: ["Massage Tables", "Therapy Beds", "Spa Interiors"], href: "/contact" },
        { image: panchkarmaImg, icon: Droplets, title: "Panchkarma Therapy Setup", tags: ["Panchkarma Tables", "Shirodhara Units", "Accessories"], href: "/contact" },
        { image: massageBedsImg, icon: BedDouble, title: "Wellness Center Execution", tags: ["Therapy Furniture", "Relaxation Zones", "Custom Layouts"], href: "/contact" },
        { image: trolleyImg, icon: Leaf, title: "Ayurvedic Center Furniture", tags: ["Consultation Units", "Storage", "Therapist Seating"], href: "/contact" },
        { image: spaFurnitureImg, icon: PencilRuler, title: "Custom Spa Furniture Solutions", tags: ["Bespoke Design", "Space Optimization", "Turnkey Execution"], href: "/contact" },
      ],
    },
    faqPhoto: heroImg,
    ownFaqs: true,
  },
  process: {
    tone: "warm",
    title: "From Concept to Completion",
    text: "A streamlined process to deliver the perfect wellness space for your needs.",
    steps: [
      { title: "Consultation", text: "Understand your requirements and space" },
      { title: "Design & Planning", text: "Concept design, 3D visuals and material selection" },
      { title: "Manufacturing", text: "In-house production with quality checks" },
      { title: "Delivery & Installation", text: "Pan India delivery and on-site support" },
    ],
  },
  projects: {
    eyebrow: "Featured Products",
    linkLabel: "View All Products",
    title: "Our Product Range",
    linkStyle: "text",
    items: [
      { title: "Panchkarma Tables", place: "Authentic design for effective therapies", image: panchkarmaImg },
      { title: "Massage Tables", place: "Comfortable and ergonomic solutions", image: massageImg },
      { title: "Shirodhara Stands", place: "Durable and elegant structures", image: shirodharaImg },
      { title: "Spa Furniture", place: "Functional and stylish solutions", image: spaFurnitureImg },
      { title: "Steam & Wellness Units", place: "Customized wellness equipment", image: steamImg },
      { title: "Accessories", place: "Complete range for spa & panchkarma", image: accessoriesImg },
    ],
  },
  idealFor: {
    title: ["Wellness Spaces Across Industries"],
    tiles: [
      { icon: Sparkles, label: "Spas &\nWellness Centres" },
      { icon: Flower2, label: "Ayurveda &\nPanchakarma Clinics" },
      { icon: Hotel, label: "Resorts &\nHotels" },
      { icon: Hospital, label: "Hospitals &\nHealthcare Centres" },
      { icon: Dumbbell, label: "Fitness &\nRehabilitation Centres" },
      { icon: Home, label: "Home Wellness\nSpaces" },
    ],
  },
  faqHeading: {
    title: "Frequently Asked Questions",
    text: "Quick answers to common questions about ENSIS products and services.",
  },
  faqStyle: { numbered: true, tone: "blue" },
  faqs: [
    {
      q: "What does Ensis Spa & Panchkarma Furniture service include?",
      a: "It includes design consultation, custom manufacturing, quality control, on-site installation and final handover of spa and panchkarma furniture for wellness and therapy spaces.",
    },
    {
      q: "Do you have in-house manufacturing facilities?",
      a: "Yes. Every piece is made at our own production facility, which gives us full control over materials, finishes, quality and delivery timelines.",
    },
    {
      q: "Can you handle end-to-end execution from design to installation?",
      a: "Yes. We handle consultation, design, material procurement, manufacturing, on-site installation and final handover, so you work with a single team throughout the project.",
    },
    {
      q: "What quality checks do you follow during manufacturing and installation?",
      a: "Each piece is checked for materials, joinery, finish, ergonomics and safety after manufacturing, and again for assembly and alignment during on-site installation.",
    },
    {
      q: "Do you deliver and install at multiple locations across India?",
      a: "Yes. We deliver and install spa and panchkarma furniture across India, with consistent quality and support wherever your wellness space is located.",
    },
  ],
  ctaEyebrow: "Let's Create Together",
  ctaTitle: ["Design Your Wellness Space with", "ENSIS"],
  ctaSubtitle: "Get customised spa and panchkarma furniture for your project.",
};
