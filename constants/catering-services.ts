import type { CateringServiceContent } from "@/types/catering-services"

export const cateringServicePages: CateringServiceContent[] = [
  {
    routeSlug: "wedding-catering",
    categorySlug: "wedding",
    title: "Wedding Catering",
    shortDescription:
      "Thoughtful menus and dependable catering for wedding celebrations, from intimate gatherings to grand receptions.",
    overviewTitle: "A welcoming table for your wedding day",
    overview: [
      "Every wedding has its own rhythm and traditions. Explore wedding packages with clear per-person pricing, then share your date, venue, guest count, and preferences in a booking request.",
      "Your selected catering manager reviews the request and confirms the event details with you. Package menus and included items are shown before you request a booking, so you can compare options for your celebration.",
    ],
    includesTitle: "Plan the meal around your celebration",
    includedServices: [
      "Reception and wedding-day meal packages",
      "Traditional and contemporary menu choices",
      "Buffet-style selections where offered",
      "Space to share dietary or event notes in your request",
    ],
    benefitsTitle: "A clear way to compare wedding options",
    benefits: [
      "See published wedding packages in one place.",
      "Review menu items and per-person pricing before sending a request.",
      "Share event requirements directly in the booking details.",
    ],
    heroImage: {
      src: "/images/home/package-wedding.jpg",
      alt: "Wedding reception table prepared for an elegant catered celebration",
    },
    overviewImages: [
      {
        src: "/images/home/hero-catering.jpg",
        alt: "Banquet table arranged for a formal celebration",
      },
      {
        src: "/images/home/why-choose-us.jpg",
        alt: "Carefully plated food served at a catered event",
      },
    ],
    features: [
      {
        title: "Wedding Reception Catering",
        description:
          "Browse packages suited to wedding receptions and celebration meals.",
        icon: "heart",
      },
      {
        title: "Traditional Wedding Menu",
        description:
          "Compare menu items and select a package that fits your event style.",
        icon: "utensils",
      },
      {
        title: "Premium Buffet",
        description:
          "Explore buffet options when they are included in a manager's package.",
        icon: "chef",
      },
      {
        title: "Custom Wedding Menu",
        description:
          "Include menu preferences in your booking request for the manager to review.",
        icon: "sparkles",
      },
    ],
    gallery: [
      {
        src: "/images/home/package-wedding.jpg",
        alt: "Wedding celebration dining setup",
      },
      {
        src: "/images/home/hero-catering.jpg",
        alt: "Formal event table setting",
      },
      {
        src: "/images/home/why-choose-us.jpg",
        alt: "A plated dish for a special occasion",
      },
    ],
    faqs: [
      {
        question: "Can I request a wedding menu change?",
        answer:
          "You can include your preferences and questions in the booking request. The catering manager reviews them and confirms what can be accommodated.",
      },
      {
        question: "How do I choose a package for my guest count?",
        answer:
          "Compare each package's price per person and minimum guest count. Include your expected guest count and event date when you submit the request.",
      },
      {
        question: "When is payment due for a wedding booking?",
        answer:
          "CaterPro's workflow does not collect advance or partial payment. Payment becomes available after the event is completed.",
      },
      {
        question: "How is my wedding date confirmed?",
        answer:
          "Submitting a request does not itself confirm availability. The catering manager reviews the details and updates you through the booking process.",
      },
    ],
    ctaTitle: "Find a menu for your wedding celebration",
    ctaDescription:
      "Compare available wedding packages, review their menus, and send an event request when you find a suitable option.",
  },
  {
    routeSlug: "corporate-catering",
    categorySlug: "corporate",
    title: "Corporate Catering",
    shortDescription:
      "Explore practical catering options for business lunches, office gatherings, conferences, and company events.",
    overviewTitle: "Keep business events focused on the people",
    overview: [
      "From a working lunch to a larger company gathering, corporate catering starts with the event details that matter: date, location, guest count, and the menu you have in mind.",
      "Browse published corporate packages and their menu items, then send a booking request. The catering manager reviews the request and confirms availability and arrangements.",
    ],
    includesTitle: "Options for different business occasions",
    includedServices: [
      "Business lunch packages",
      "Corporate buffet selections",
      "Conference and meeting catering",
      "Office celebrations and company events",
    ],
    benefitsTitle: "Simple planning for busy teams",
    benefits: [
      "Compare corporate packages and per-person prices.",
      "Review included menu items before requesting a booking.",
      "Share schedule, venue, guest count, and other requirements together.",
    ],
    heroImage: {
      src: "/images/home/package-corporate.jpg",
      alt: "Buffet prepared for a corporate gathering",
    },
    overviewImages: [
      {
        src: "/images/home/package-corporate.jpg",
        alt: "A prepared buffet for a business event",
      },
      {
        src: "/images/home/partner-chef.jpg",
        alt: "A catering professional working in a kitchen",
      },
    ],
    features: [
      {
        title: "Business Lunch",
        description:
          "Find published menus suited to workplace lunches and team meetings.",
        icon: "building",
      },
      {
        title: "Corporate Buffet",
        description:
          "Compare buffet packages and the dishes included in each menu.",
        icon: "utensils",
      },
      {
        title: "Conference Catering",
        description:
          "Share conference timing, venue, and attendee estimates in your request.",
        icon: "calendar",
      },
      {
        title: "Office Events",
        description:
          "Explore catering for team gatherings, launches, and company occasions.",
        icon: "users",
      },
    ],
    gallery: [
      {
        src: "/images/home/package-corporate.jpg",
        alt: "Catered buffet arranged for a company event",
      },
      {
        src: "/images/home/partner-chef.jpg",
        alt: "Chef preparing food for a catered event",
      },
      {
        src: "/images/home/why-choose-us.jpg",
        alt: "Plated food ready to be served",
      },
    ],
    faqs: [
      {
        question: "Can I request catering for a conference or meeting?",
        answer:
          "Yes. Choose a corporate package and include the event date, venue, attendee estimate, and schedule in your booking request.",
      },
      {
        question: "Can a package be adjusted for our team?",
        answer:
          "Add your needs to the booking request. The catering manager will review them and confirm the available arrangements.",
      },
      {
        question: "How can I compare package costs?",
        answer:
          "Each available package shows its price per person and minimum guest count. The final booking amount is calculated by the backend from the selected package and guest count.",
      },
      {
        question: "Do corporate bookings require a deposit?",
        answer:
          "No advance or partial payment is collected through CaterPro. Payment becomes available after the event is completed.",
      },
    ],
    ctaTitle: "Make your next business event easier to plan",
    ctaDescription:
      "Browse corporate menus and submit your event details for the catering manager to review.",
  },
  {
    routeSlug: "birthday-catering",
    categorySlug: "birthday",
    title: "Birthday Catering",
    shortDescription:
      "Browse celebratory menus for birthdays of every age, from family gatherings to lively parties.",
    overviewTitle: "A birthday menu for your kind of celebration",
    overview: [
      "A birthday party can be a family meal, a kids' celebration, or a larger gathering with friends. Compare available birthday packages by menu, price per person, and minimum guests.",
      "When you find a suitable option, send a request with the event date, location, guest count, and any preferences. The catering manager reviews the details and confirms what is available.",
    ],
    includesTitle: "Plan around the birthday gathering",
    includedServices: [
      "Birthday buffet packages",
      "Menus for kids' parties where offered",
      "Dessert selections included in published menus",
      "Room to share party details in your booking request",
    ],
    benefitsTitle: "Keep the planning details together",
    benefits: [
      "See birthday package menus and included items.",
      "Compare per-person pricing and minimum guest counts.",
      "Tell the manager about the celebration and your requirements.",
    ],
    heroImage: {
      src: "/images/home/package-birthday.jpg",
      alt: "Birthday table decorated with cake and party treats",
    },
    overviewImages: [
      {
        src: "/images/home/package-birthday.jpg",
        alt: "Birthday cake and treats arranged for a party",
      },
      {
        src: "/images/home/hero-catering.jpg",
        alt: "A celebratory dining table ready for guests",
      },
    ],
    features: [
      {
        title: "Birthday Buffet",
        description:
          "Explore buffet packages and review the menu items included.",
        icon: "utensils",
      },
      {
        title: "Kids Party Menu",
        description:
          "Look for menus that suit a children's party and confirm details with the manager.",
        icon: "cake",
      },
      {
        title: "Birthday Dessert",
        description:
          "Check each package menu for desserts and other included treats.",
        icon: "sparkles",
      },
      {
        title: "Custom Party Packages",
        description:
          "Share your party preferences in the request for the manager to review.",
        icon: "users",
      },
    ],
    gallery: [
      {
        src: "/images/home/package-birthday.jpg",
        alt: "Birthday treats set out for a celebration",
      },
      {
        src: "/images/home/hero-catering.jpg",
        alt: "Table set for a group celebration",
      },
      {
        src: "/images/home/package-placeholder.jpg",
        alt: "A selection of food prepared for a party",
      },
    ],
    faqs: [
      {
        question: "Are there packages for children's birthday parties?",
        answer:
          "Browse the available birthday menus to see what each package includes. You can mention the age group and preferences in your request for the manager to review.",
      },
      {
        question: "Are cake and desserts included?",
        answer:
          "Inclusions vary by package. Review the menu items shown on the card and in its details before submitting a request.",
      },
      {
        question: "Can I share party requirements?",
        answer:
          "Yes. Include the event date, location, guest count, and special instructions when you send a booking request.",
      },
      {
        question: "When do I pay for the birthday catering?",
        answer:
          "CaterPro does not collect advance or partial payment. Payment becomes available after the event is completed.",
      },
    ],
    ctaTitle: "Bring your birthday gathering together",
    ctaDescription:
      "Explore birthday packages, check their menus, and share your party details in a booking request.",
  },
  {
    routeSlug: "outdoor-events",
    categorySlug: "outdoor",
    title: "Outdoor Catering",
    shortDescription:
      "Explore open-air catering for garden parties, outdoor buffets, BBQ gatherings, and private events.",
    overviewTitle: "Catering that fits your open-air gathering",
    overview: [
      "Outdoor events bring their own practical details, including the venue, timing, guest count, and service style. Browse the available outdoor packages and their menus before choosing an option.",
      "Include your location and event requirements in the booking request. The catering manager reviews the information and confirms availability and arrangements for your event.",
    ],
    includesTitle: "Options for events beyond the dining room",
    includedServices: [
      "Garden party catering",
      "Outdoor buffet packages",
      "BBQ options where listed in a package menu",
      "Private outdoor event requests",
    ],
    benefitsTitle: "Plan your event with clear details",
    benefits: [
      "Compare outdoor packages and the menus they include.",
      "Review price per person and minimum guest count.",
      "Share venue and event needs for manager confirmation.",
    ],
    heroImage: {
      src: "/images/home/package-outdoor.jpg",
      alt: "Outdoor dining setup arranged for an open-air gathering",
    },
    overviewImages: [
      {
        src: "/images/home/package-outdoor.jpg",
        alt: "Outdoor table set for a catered event",
      },
      {
        src: "/images/home/partner-chef.jpg",
        alt: "Catering professional preparing event food",
      },
    ],
    features: [
      {
        title: "Garden Party Catering",
        description:
          "Browse packages for relaxed gatherings in outdoor venues.",
        icon: "outdoor",
      },
      {
        title: "Outdoor Buffet",
        description:
          "Review available buffet menus and confirm event details with the manager.",
        icon: "utensils",
      },
      {
        title: "BBQ Catering",
        description:
          "Look for BBQ dishes in package menus and include preferences in your request.",
        icon: "flame",
      },
      {
        title: "Private Outdoor Events",
        description:
          "Share your venue, date, and guest count so the manager can review the request.",
        icon: "calendar",
      },
    ],
    gallery: [
      {
        src: "/images/home/package-outdoor.jpg",
        alt: "Open-air event dining area",
      },
      {
        src: "/images/home/partner-chef.jpg",
        alt: "Caterer preparing food for an event",
      },
      {
        src: "/images/home/package-placeholder.jpg",
        alt: "Food arranged for an outdoor gathering",
      },
    ],
    faqs: [
      {
        question: "Can I book catering for a garden or private outdoor event?",
        answer:
          "Choose an outdoor package and include the event location, date, guest count, and any venue details in your booking request. The manager confirms availability.",
      },
      {
        question: "Do outdoor packages include BBQ?",
        answer:
          "Package menus vary. Review the listed menu items and mention any BBQ preferences in your request for the manager to confirm.",
      },
      {
        question: "What information should I provide about the venue?",
        answer:
          "Provide the event location and any relevant access or setup notes in the booking request. The manager can then review the details with you.",
      },
      {
        question: "Is payment required when I submit a request?",
        answer:
          "No. Submitting a request does not charge a payment. Payment becomes available after the event is completed.",
      },
    ],
    ctaTitle: "Start planning your outdoor event",
    ctaDescription:
      "Compare outdoor catering options and send your event details to the catering manager.",
  },
]

export function getCateringServiceByRouteSlug(
  routeSlug: string
): CateringServiceContent | undefined {
  return cateringServicePages.find((service) => service.routeSlug === routeSlug)
}
