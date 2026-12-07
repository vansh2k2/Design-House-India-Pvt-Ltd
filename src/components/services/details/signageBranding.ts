import {
  Award,
  BadgeCheck,
  Building2,
  ClipboardCheck,
  Clock,
  Factory,
  GraduationCap,
  HardHat,
  Headset,
  Hospital,
  Hotel,
  Layers,
  LayoutGrid,
  Lightbulb,
  MapPin,
  MapPinned,
  MessagesSquare,
  Monitor,
  PencilRuler,
  Presentation,
  Settings,
  Shapes,
  Signpost,
  Store,
  Target,
  Users,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";

import heroImg from "../../../../public/service/optimized/signage/s1.webp";
import exteriorSignImg from "../../../../public/service/optimized/signage/s2.webp";
import wayfindingSignImg from "../../../../public/service/optimized/signage/s3.webp";
import indoorBrandingImg from "../../../../public/service/optimized/signage/s4.webp";
import storeBrandingImg from "../../../../public/service/optimized/signage/s5.webp";
import overviewImg from "@/assets/image/sg.webp";
import retailSignImg from "@/assets/image/gs1.webp";
import officeBrandingImg from "@/assets/image/gs2.webp";
import restaurantSignImg from "@/assets/image/gs3.webp";
import wayfindingImg from "@/assets/image/gs4.webp";
// The photos given for this page's banner, overview and FAQs (sn2 cut to its curved photo, without the navy strips)
import bannerImg from "../../../../public/service/optimized/signage/sn1.webp";
import overviewPhotoImg from "../../../../public/service/optimized/signage/sn2-overview.webp";
import overviewWideImg from "../../../../public/service/optimized/signage/sn2-wide.webp";
import faqPhotoImg from "../../../../public/service/optimized/signage/sn3.webp";
// Standing in for "What We Offer" and "Why Choose Us" until this page's own photos are given
import fixtureDesignImg from "../../../../public/service/optimized/retail/nr4.webp";
import visualizationImg from "../../../../public/service/optimized/retail/nr6.webp";
import fabricationImg from "../../../../public/service/optimized/retail/nr11.webp";
import installationImg from "../../../../public/service/optimized/retail/nr12.webp";
import turnkeyImg from "../../../../public/service/optimized/retail/nr3.webp";
import supportImg from "../../../../public/service/optimized/retail/nr8.webp";
import benefitsImg from "../../../../public/service/optimized/retail/nr9.webp";

import { HangingSign } from "../detail/showcaseIcons";
import type { ServiceDetail } from "../detail/types";

export const signageBranding: ServiceDetail = {
  slug: "signage-branding",
  name: "Signage & Branding",
  hero: {
    eyebrow: "Our Services",
    title: ["Signage &", "Branding"],
    tagline: "Make a Stronger First Impression",
    text: "We design, manufacture and install custom signage and branding solutions that enhance visibility, strengthen brand identity and create lasting impressions. From exterior signage to indoor branding, we deliver impactful solutions for retail, corporate, hospitality and commercial spaces.",
    image: heroImg,
    secondaryCtaLink: { label: "View Projects", href: "/portfolio/signage/signage-portfolio" },
    features: [
      { icon: PencilRuler, label: "Concept & Design", text: "Creative signage as per brand identity" },
      { icon: Settings, label: "Fabrication", text: "High-quality materials & finish" },
      { icon: Wrench, label: "Installation", text: "Professional\non-site execution" },
      { icon: LayoutGrid, label: "Brand Consistency", text: "Cohesive look across all touchpoints" },
    ],
    showcase: {
      layout: "photo-right-edge-captions",
      imageAlt: "Store front with a lit Design House sign, a glass entrance and plants along the wall",
      gallery: [
        { image: exteriorSignImg, alt: "Building front with large lit letters above a glass store front", caption: "Exterior Signage" },
        { image: indoorBrandingImg, alt: "Reception wall in marble with a lit logo above the desk", caption: "Indoor Branding" },
        { image: wayfindingSignImg, alt: "Hanging sign pointing to reception, meeting room, cafeteria and exit", caption: "Wayfinding Signage" },
        { image: storeBrandingImg, alt: "Restaurant front with a large lit sign on a dark fascia", caption: "Retail Branding" },
      ],
      stat: { icon: HangingSign, value: "100+", label: "Signage & Branding\nProjects Delivered" },
    },
  },
  why: {
    eyebrow: "Overview",
    layout: "overview",
    title: ["Signage & Branding Solutions", "That Make an Impact"],
    text: "From concept to execution, we create custom signage and branding solutions that reflect your brand identity, enhance visibility and improve customer experience. Our integrated approach combines design, materials and technology to deliver high-quality, durable and visually engaging brand environments. With in-house fabrication, careful material selection and precise installation, every sign we deliver is designed to guide people, strengthen recognition and leave a lasting impression on everyone who sees it.",
    image: overviewImg,
    points: [
      { icon: Target, title: "Strategic Design", text: "Signage that aligns with your brand" },
      { icon: Lightbulb, title: "Creative Concepts", text: "Unique and impactful designs" },
      { icon: BadgeCheck, title: "High-Quality Materials", text: "Durable and premium finishes" },
      { icon: Shapes, title: "Customized Solutions", text: "Tailored to your space and industry" },
      { icon: Clock, title: "On-Time Execution", text: "Professional installation with quality standards" },
    ],
  },
  /* The page in the Corporate Interiors design (../corporate/CorporatePage), as on the Retail Showrooms page: same
     layout, cards, shadows, animations, fonts and colours, with this service's own text. The banner text above and the
     FAQs below are used too; the other sections stay for the admin and in case the page goes back.
     PHOTOS: the banner, overview and FAQ photos are the ones given for this page; the others are the service's
     existing photos, standing in until new ones are given. */
  corporate: {
    // As in the design given for this page: the photo on the right, a navy panel behind the text with gold arcs,
    // an orange line before the eyebrow and the features' icons without rings
    banner: {
      background: bannerImg,
      short: true,
      tightText: true,
      photoRight: true,
      eyebrowLine: true,
      plainIcons: true,
      imageAlt: "Showroom with lit wall shelves of handbags, a wooden display island and a wall screen",
      // 100+ is this service's own figure; the other three are the company's, as on the Retail Showrooms page
      stats: [
        { icon: Award, value: "21+ Years", label: "of Industry Experience" },
        { icon: HangingSign, value: "100+", label: "Signage & Branding Projects Delivered" },
        { icon: Layers, value: "End-to-End", label: "Design & Execution" },
        { icon: MapPin, value: "Pan-India", label: "Project Delivery" },
      ],
    },
    overview: {
      eyebrow: "Overview",
      title: ["Signage & Branding Solutions", "That Make an Impact"],
      // The first two sentences of the overview text below, as the Retail Showrooms page shows its own
      text: "From concept to execution, we create custom signage and branding solutions that reflect your brand identity, enhance visibility and improve customer experience. Our integrated approach combines design, materials and technology to deliver high-quality, durable and visually engaging brand environments.",
      image: overviewPhotoImg,
      wideImage: overviewWideImg,
      points: [
        { icon: Target, title: "Strategic\nDesign" },
        { icon: Lightbulb, title: "Creative\nConcepts" },
        { icon: BadgeCheck, title: "High-Quality\nMaterials" },
        { icon: Shapes, title: "Customized\nSolutions" },
        { icon: Clock, title: "On-Time\nExecution" },
      ],
      buttons: {
        primary: { label: "Enquire Now", href: "/contact" },
        secondary: { label: "View Projects", href: "/portfolio/signage/signage-portfolio" },
      },
    },
    /* "What We Offer" and "Why Choose Us": text, icons and layout exactly as in the design given for this page (the
       user asked for its text too). PHOTOS: Retail Showrooms photos of fixtures, a workshop, an installation and a
       handover stand in until this page's own are given. */
    offer: {
      title: ["Complete Retail Display Fixtures", "Solutions"],
      text: "From strategic planning to flawless execution, we deliver end-to-end retail display fixtures solutions that showcase your brand, optimize space and create a powerful in-store experience.",
      items: [
        { image: fixtureDesignImg, icon: Store, title: "Fixture Design", text: "Creative, brand-aligned display fixtures that maximize visibility and engagement." },
        { image: visualizationImg, icon: Monitor, title: "3D Visualization", text: "Realistic 3D designs and walkthroughs to preview fixtures before execution." },
        { image: fabricationImg, icon: Layers, title: "Fabrication", text: "In-house, high-quality fabrication with precision engineering and premium finishes." },
        { image: installationImg, icon: HardHat, title: "Installation & Dismantling", text: "End-to-end on-site setup and seamless dismantling with a skilled and experienced team." },
        { image: turnkeyImg, icon: ClipboardCheck, title: "Turnkey Execution", text: "A complete, hassle-free solution from concept and design to build, installation and final handover." },
        { image: supportImg, icon: Headset, title: "Post-Event Support", text: "Reliable after-event support including storage, refurbishment and reconfiguration for future events." },
      ],
    },
    // The heading and cards sit right of centre, so the photo shows on the left
    benefits: {
      photoLeft: true,
      title: ["Why Choose Our Retail Display Fixtures", "Solutions"],
      text: "A reliable partner for retail display fixtures solutions that combine design expertise, quality execution and a seamless, brand-focused in-store experience.",
      background: benefitsImg,
      items: [
        { icon: Store, title: "Brand-Aligned Design", text: "Creative fixtures that enhance visibility and drive engagement." },
        { icon: Layers, title: "End-to-End Solutions", text: "From concept and design to manufacturing, installation and final handover." },
        { icon: Factory, title: "In-house Manufacturing", text: "High-quality, customized fixtures with precision and consistency." },
        { icon: Award, title: "Assured Quality", text: "Premium materials and expert craftsmanship for durable, long-lasting fixtures." },
        { icon: Users, title: "Experienced Team", text: "A dedicated team of designers, project managers and on-site execution specialists." },
        { icon: MapPinned, title: "Pan-India Execution", text: "Consistent design and project delivery across multiple cities." },
      ],
      cta: { label: "Discuss Your Display Fixtures Project", href: "/contact" },
    },
    process: {
      curved: true,
      title: ["From Concept to", "Completion"],
      text: "A streamlined process to deliver effective signage and branding solutions.",
      steps: [
        { image: indoorBrandingImg, icon: MessagesSquare, title: "Consultation &\nSite Study", text: "Understand your brand, space and objectives" },
        { image: exteriorSignImg, icon: PencilRuler, title: "Design &\n3D Development", text: "Concept design, 3D visuals and technical detailing" },
        { image: wayfindingSignImg, icon: Layers, title: "Material\nFinalization", text: "Material and finish selection that suits your brand and site" },
        { image: heroImg, icon: Factory, title: "In-house\nFabrication", text: "In-house production with quality checks" },
        { image: storeBrandingImg, icon: HardHat, title: "Execution &\nInstallation", text: "On-site execution with skilled teams and supervision" },
        { image: bannerImg, icon: Headset, title: "Handover &\nAfter Support", text: "Final handover with maintenance support" },
      ],
    },
    featured: {
      eyebrow: "Featured",
      curved: true,
      title: ["Signage & Branding", "Projects"],
      items: [
        { image: retailSignImg, icon: Store, title: "Retail Store Signage", tags: ["DLF Mall, Noida"], href: "/portfolio/signage/signage-portfolio" },
        { image: officeBrandingImg, icon: Building2, title: "Office Branding", tags: ["Gurugram, Haryana"], href: "/portfolio/signage/signage-portfolio" },
        { image: restaurantSignImg, icon: UtensilsCrossed, title: "Restaurant Signage", tags: ["Delhi NCR"], href: "/portfolio/signage/signage-portfolio" },
        { image: wayfindingImg, icon: Signpost, title: "Wayfinding Systems", tags: ["Commercial Office, Noida"], href: "/portfolio/signage/signage-portfolio" },
        { image: exteriorSignImg, icon: Lightbulb, title: "Exterior Signage", tags: ["Facade Branding"], href: "/portfolio/signage/signage-portfolio" },
      ],
    },
    faqPhoto: faqPhotoImg,
  },
  process: {
    tone: "warm",
    title: "From Concept to Completion",
    text: "A streamlined process to deliver effective signage and branding solutions.",
    steps: [
      { title: "Consultation", text: "Understand your brand, space and objectives" },
      { title: "Design & Planning", text: "Concept design, material selection and technical detailing" },
      { title: "Fabrication", text: "In-house production with quality checks" },
      { title: "Installation", text: "On-site execution and final handover" },
    ],
  },
  projects: {
    title: "Our Signage & Branding Projects",
    linkStyle: "text",
    items: [
      { title: "Retail Store Signage", place: "DLF Mall, Noida", image: retailSignImg },
      { title: "Office Branding", place: "Gurugram, Haryana", image: officeBrandingImg },
      { title: "Restaurant Signage", place: "Delhi NCR", image: restaurantSignImg },
      { title: "Wayfinding Systems", place: "Commercial Office, Noida", image: wayfindingImg },
    ],
  },
  idealFor: {
    title: ["Signage & Branding for Every Business Need"],
    tiles: [
      { icon: Store, label: "Retail Stores\n& Showrooms" },
      { icon: Building2, label: "Corporate Offices\n& Business Parks" },
      { icon: UtensilsCrossed, label: "Restaurants\n& Cafés" },
      { icon: Hotel, label: "Hotels\n& Resorts" },
      { icon: Hospital, label: "Hospitals\n& Clinics" },
      { icon: GraduationCap, label: "Educational\nInstitutions" },
      { icon: Presentation, label: "Exhibition Stalls\n& Events" },
    ],
  },
  faqHeading: {
    title: "Frequently Asked Questions",
    text: "Quick answers to common questions about our signage and branding services.",
  },
  faqStyle: { numbered: true, tone: "blue" },
  faqs: [
    {
      q: "What types of signage do you provide?",
      a: "Brand identity and reception signage, indoor and directional signs, outdoor facade, pylon and hoarding signage, wayfinding systems and environmental graphics.",
    },
    {
      q: "How much does a signage project cost?",
      a: "The cost depends on the type and size of signage, materials, lighting and the number of locations. Share your requirements and we will prepare a detailed quotation.",
    },
    {
      q: "How long does a typical signage project take?",
      a: "It depends on the scope, materials and number of signs. Once the design is approved we share a schedule for fabrication and installation.",
    },
    {
      q: "Do you provide design, fabrication and installation?",
      a: "Yes. We handle concept design, in-house fabrication and on-site installation, so the whole project is managed by one team.",
    },
    {
      q: "Can you work with our existing brand guidelines?",
      a: "Yes. We follow your logos, colours, fonts and brand guidelines so every sign stays consistent with your identity.",
    },
    {
      q: "Do you execute projects outside Delhi NCR?",
      a: "Yes. We fabricate and install signage across India, managing transport, installation and on-site support.",
    },
  ],
  ctaEyebrow: "Let's Discuss",
  ctaTitle: ["Your Signage & Branding", "Project"],
};
