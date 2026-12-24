/**
 * Copy and limits for the CaterPro Assistant chat widget.
 * Package facts, prices, availability and business rules are NEVER hardcoded
 * here — they come from the live backend catalogue and trusted assistant rules.
 */

export const assistantConfig = {
  name: "CaterPro Assistant",
  tagline: "Your catering concierge",
  launcherLabel: "Open CaterPro Assistant",
  closeLabel: "Close CaterPro Assistant",
  clearLabel: "Clear conversation",
  inputLabel: "Message CaterPro Assistant",
  inputPlaceholder: "Ask about packages, menus, or bookings…",
  sendLabel: "Send message",
  greeting:
    "Hello! I'm CaterPro Assistant. I can help you find catering packages from our live catalogue, explore menu items, and explain how booking and payment work. What are you planning?",
  suggestedQuestions: [
    "Recommend a package for my birthday party.",
    "Find catering packages within my budget.",
    "What food items are included in a package?",
    "How does the booking process work?",
    "When can I make my payment?",
  ],
  maxMessageLength: 4000,
  maxHistoryMessages: 20,
} as const
