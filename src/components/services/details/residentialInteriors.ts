import {
  Award,
  BadgeCheck,
  Building,
  Building2,
  Clock,
  Factory,
  Gem,
  HardHat,
  Headset,
  Home,
  Hotel,
  Laptop,
  Layers,
  LayoutGrid,
  MapPin,
  MessagesSquare,
  MonitorCog,
  PencilRuler,
  Sofa,
  Sparkles,
  Users,
  UtensilsCrossed,
  Warehouse,
} from "lucide-react";

import heroImg from "../../../../public/service/optimized/resedential/re1.webp";
import diningRoomImg from "../../../../public/service/optimized/resedential/re3.webp";
import kitchenImg from "../../../../public/service/optimized/resedential/re4.webp";
import wardrobeImg from "../../../../public/service/optimized/resedential/re5.webp";
import installImg from "../../../../public/service/optimized/manufacturing/m5.webp";
import bannerImg from "@/assets/banner/ri.webp";
import overviewCurvedImg from "@/assets/image/ci.webp";
import meetingImg from "@/assets/image/3.webp";
import overviewImg from "@/assets/image/res.webp";
import livingImg from "@/assets/image/res1.webp";
import diningImg from "@/assets/image/res2.webp";
import loungeImg from "@/assets/image/res3.webp";
import bedroomViewImg from "@/assets/image/res4.webp";
import materialsImg from "@/assets/image/s2.webp";
import designImg from "@/assets/image/s3.webp";
import workshopImg from "@/assets/image/w2.webp";

import { BedWide, HouseHeart, KitchenUnits, LoungeSofa, WardrobeDoors } from "../detail/showcaseIcons";
import type { ServiceDetail } from "../detail/types";

export const residentialInteriors: ServiceDetail = {
  slug: "residential-interiors",
  name: "Residential Interiors",
  hero: {
    eyebrow: "Our Services",
    title: ["Residential", "Interiors"],
    tagline: "Homes Designed for a Better Way of Living",
    text: "We design and execute beautiful, functional and timeless residential interiors that reflect your lifestyle. From concept to completion, we create elegant spaces with the perfect balance of aesthetics, comfort and practicality.",
    image: heroImg,
    secondaryCtaLink: { label: "View Projects", href: "/portfolio" },
    features: [
      { icon: Home, label: "Personalized Design", text: "Spaces tailored\nto your lifestyle" },
      { icon: Sofa, label: "Complete Interiors", text: "From design to\nexecution" },
      { icon: Gem, label: "Premium Materials", text: "Quality and\ndurable finishes" },
      { icon: Headset, label: "End-to-End Support", text: "Hassle-free\nproject delivery" },
    ],
  },
  why: {
    eyebrow: "Overview",
    layout: "overview",
    title: ["Creating Homes", "That Inspire"],
    text: "Every home has a story. We create residential interiors that combine aesthetics, comfort and smart design. Our team works closely with you to understand your needs and deliver tailored solutions for modern living. With in-house manufacturing, thoughtful storage planning and careful attention to lighting, materials and finishes, every home we deliver is designed to feel warm, work effortlessly for your family and stay beautiful for years to come.",
    image: overviewImg,
    points: [
      { icon: Gem, title: "Personalized Design", text: "Interiors that match your lifestyle" },
      { icon: LayoutGrid, title: "Better Space Utilization", text: "Smart storage and modular solutions" },
      { icon: Sparkles, title: "Quality Craftsmanship", text: "Durable and premium finishes" },
      { icon: Clock, title: "On-Time Delivery", text: "Professional execution with clear timelines" },
    ],
  },
  // The page's own sections, in the Corporate Interiors design (../corporate/CorporatePage); the banner text above,
  // and the FAQs below, are used too
  corporate: {
    banner: {
      background: bannerImg,
      short: true,
      tightText: true,
      imageAlt: "Living room with a sectional sofa, a round coffee table and a dining area",
      stats: [
        { icon: Award, value: "21+ Years", label: "of Industry Experience" },
        { icon: Users, value: "500+", label: "Happy Clients" },
        { icon: Layers, value: "End-to-End", label: "Design & Execution" },
        { icon: MapPin, value: "Pan-India", label: "Project Delivery" },
      ],
    },
    overview: {
      eyebrow: "Overview",
      title: ["Creating Homes", "That Inspire"],
      text: "We design and execute modern, functional and personalized residential interiors that reflect your lifestyle. From concept and design to in-house manufacturing and final execution, we transform spaces into comfortable, elegant and inspiring homes.",
      image: overviewCurvedImg,
      points: [
        { icon: HouseHeart, title: "Personalized\nDesign" },
        { icon: Layers, title: "End-to-End\nExecution" },
        { icon: Factory, title: "In-house\nManufacturing" },
        { icon: MapPin, title: "Multi-City\nDelivery" },
      ],
      buttons: {
        primary: { label: "Get a Residential Design Consultation", href: "/contact" },
        secondary: { label: "Explore Our Work", href: "/portfolio" },
      },
    },
    offer: {
      title: ["Complete Residential Interior", "Solutions"],
      text: "From thoughtful planning to flawless execution, we offer end-to-end residential interior solutions that blend design, functionality and your personal style—creating homes that are beautiful, comfortable and truly yours.",
      items: [
        { image: loungeImg, icon: LoungeSofa, title: "Living Spaces", text: "Thoughtfully designed living rooms that blend comfort, style and functionality." },
        { image: kitchenImg, icon: KitchenUnits, title: "Modular Kitchens", text: "Smart, space-efficient and contemporary kitchens with modern layouts and storage." },
        { image: overviewImg, icon: BedWide, title: "Bedroom Interiors", text: "Peaceful and personalized bedrooms that enhance rest, storage and style." },
        { image: wardrobeImg, icon: WardrobeDoors, title: "Wardrobes & Storage", text: "Bespoke storage solutions that keep your home organized, stylish and clutter-free." },
        { image: diningImg, icon: UtensilsCrossed, title: "Dining & Entertainment", text: "Elegant dining areas and multi-purpose spaces for family time, hosting and relaxation." },
        { image: bedroomViewImg, icon: Home, title: "Home Transformation", text: "Complete interior makeovers and renovations for a fresh, modern and value-enhanced home." },
      ],
    },
    benefits: {
      title: ["Why", "Choose Us"],
      text: "A reliable partner for residential interiors that combines design expertise, quality execution and a seamless, stress-free experience.",
      items: [
        { icon: PencilRuler, title: "Bespoke Design", text: "Personalized interiors that reflect your lifestyle, space and taste." },
        { icon: Layers, title: "End-to-End Solutions", text: "From concept and planning to manufacturing and on-site execution." },
        { icon: Factory, title: "In-house Manufacturing", text: "Precision, quality control and timely delivery through our own production setup." },
        { icon: BadgeCheck, title: "Assured Quality", text: "Premium materials, skilled craftsmanship and lasting finishes." },
        { icon: Users, title: "Experienced Team", text: "A dedicated team of designers, project managers and execution specialists." },
        { icon: MapPin, title: "Pan-India Execution", text: "Consistent design and project delivery across multiple cities." },
      ],
      cta: { label: "Discuss Your Home Interior Project", href: "/contact" },
    },
    process: {
      title: ["From Concept to", "Home"],
      text: "A clear, collaborative and well-structured process that transforms your ideas into a beautifully designed, functional and ready-to-live home.",
      steps: [
        { image: meetingImg, icon: MessagesSquare, title: "Consultation &\nRequirement Study", text: "Understand your lifestyle, preferences, space needs and budget to define the right scope." },
        { image: designImg, icon: MonitorCog, title: "Concept &\nDesign Development", text: "Turn your ideas into practical designs with layout planning, 3D visuals and a detailed proposal." },
        { image: materialsImg, icon: Layers, title: "Material Finalization", text: "Select the right materials, finishes, colors and fittings that match your style, comfort and durability needs." },
        { image: workshopImg, icon: Factory, title: "In-house Manufacturing", text: "Precision-built furniture and interior elements at our own facility with strict quality checks." },
        { image: installImg, icon: HardHat, title: "Execution & Installation", text: "On-site execution with skilled teams, proper coordination and quality supervision." },
        { image: livingImg, icon: Home, title: "Handover & After Support", text: "A beautifully completed home with a final walkthrough, care guidelines, warranty support and continued assistance." },
      ],
    },
    featured: {
      eyebrow: "Featured Residential",
      title: ["Interior", "Projects"],
      text: "A curated selection of our residential interior projects, showcasing thoughtful design, smart space planning and refined execution.",
      items: [
        { image: livingImg, icon: LoungeSofa, title: "Modern Living Room", tags: ["Comfort", "Style", "Functionality"], href: "/portfolio" },
        { image: kitchenImg, icon: KitchenUnits, title: "Modular Kitchen", tags: ["Efficient", "Elegant", "Space-Smart"], href: "/portfolio" },
        { image: heroImg, icon: BedWide, title: "Master Bedroom", tags: ["Relaxing", "Organized", "Personalized"], href: "/portfolio" },
        { image: wardrobeImg, icon: WardrobeDoors, title: "Wardrobes & Storage", tags: ["Smart", "Spacious", "Clutter-Free"], href: "/portfolio" },
        { image: diningRoomImg, icon: UtensilsCrossed, title: "Dining & Entertainment", tags: ["Elegant", "Social", "Inviting"], href: "/portfolio" },
      ],
    },
    faqPhoto: livingImg,
  },
  process: {
    tone: "warm",
    title: "From Concept to Home",
    text: "A streamlined process to turn your dream home into reality.",
    steps: [
      { title: "Consultation", text: "Understand your needs, style and budget" },
      { title: "Design & Planning", text: "Layouts, 3D visuals and material selection" },
      { title: "Execution", text: "In-house manufacturing and on-site installation" },
      { title: "Handover", text: "Final quality check and timely delivery" },
    ],
  },
  projects: {
    title: "Our Residential Interior Projects",
    linkStyle: "text",
    items: [
      { title: "Luxury Apartment", place: "Gurugram, Haryana", image: livingImg },
      { title: "Independent Villa", place: "Noida, Uttar Pradesh", image: diningImg },
      { title: "Penthouse Residence", place: "Delhi NCR", image: loungeImg },
      { title: "Builder Floor", place: "South Delhi", image: bedroomViewImg },
    ],
  },
  idealFor: {
    title: ["Residential Spaces for Every Lifestyle"],
    iconTone: "navy",
    tiles: [
      { icon: Building2, label: "Apartments\n& Flats" },
      { icon: Home, label: "Independent\nVillas" },
      { icon: Building, label: "Builder Floors" },
      { icon: Hotel, label: "Penthouse\nResidences" },
      { icon: Warehouse, label: "Farmhouses" },
      { icon: Laptop, label: "Home Offices\n& Studios" },
    ],
  },
  faqHeading: {
    title: "Frequently Asked Questions",
    text: "Quick answers to common questions about our residential interior services.",
  },
  faqStyle: { numbered: true, tone: "blue" },
  faqs: [
    {
      q: "How much does a residential interior project cost?",
      a: "The cost depends on the size of your home, the rooms included, materials, finishes and furniture. Share your requirements and we will prepare a detailed quotation.",
    },
    {
      q: "How long does it take to complete a project?",
      a: "It depends on the scope of work and the size of your home. After finalising the design we share a clear schedule for production, installation and handover.",
    },
    {
      q: "Can you work with my existing furniture or space?",
      a: "Yes. We can plan around furniture you want to keep, refresh existing rooms and redesign only the areas that need it.",
    },
    {
      q: "Do you provide 3D design and material samples?",
      a: "Yes. We share 3D visuals of your rooms and material samples so you can see and feel the finishes before production starts.",
    },
    {
      q: "Do you handle turnkey execution?",
      a: "Yes. We manage everything from design and in-house manufacturing to on-site installation and final handover, so you deal with a single team.",
    },
    {
      q: "Do you execute projects outside Delhi NCR?",
      a: "Yes. We execute residential projects across India, managing production, delivery and installation wherever your home is located.",
    },
  ],
  ctaEyebrow: "Let's Discuss",
  ctaTitle: ["Your Dream Home", "Project"],
  ctaSubtitle: "Share your requirements with our team for a personalized solution.",
};
