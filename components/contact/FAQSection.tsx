import { ChevronDown } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { routes } from "@/constants/navigation"

const questions = [
  {
    question: "How can I book a catering package?",
    answer:
      "Explore the available packages, choose one that suits your event, and submit your event details as a booking request. The catering manager reviews the request and confirms availability.",
  },
  {
    question: "Can I customize my catering requirements?",
    answer:
      "Add your preferences and questions to the special instructions when you submit a booking request. Any changes depend on the catering manager's confirmation.",
  },
  {
    question: "How can I contact a catering manager?",
    answer:
      "CaterPro does not currently provide direct messaging. For a question about an existing booking, use the contact form and include your booking number and package details. The inquiry is saved in CaterPro; email delivery is not configured.",
  },
  {
    question: "When do I need to make payment?",
    answer:
      "CaterPro's booking workflow does not require advance or partial payment. Payment becomes available after the event is marked Completed, following successful service delivery.",
  },
  {
    question: "How can I get help with my booking?",
    answer:
      "Send a message using the contact form and include your booking number and the email address used for the request. Your inquiry is recorded, but no email is sent automatically.",
  },
]

export function FAQSection() {
  return (
    <section
      aria-labelledby="contact-faq-heading"
      className="border-y border-brand-border/70 bg-white py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="reveal-on-scroll">
          <SectionHeading
            id="contact-faq-heading"
            title="Frequently asked questions"
            description="Quick answers about booking, event details, and payment."
          />
        </div>

        <div className="mx-auto mt-8 max-w-3xl space-y-3 sm:mt-10">
          {questions.map(({ question, answer }) => (
            <details
              key={question}
              className="group reveal-on-scroll rounded-2xl border border-brand-border/80 bg-brand-cream/35 px-5 py-4 transition-colors open:bg-white sm:px-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm font-semibold text-brand-ink outline-none marker:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-green [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 shrink-0 text-brand-green transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="mt-3 max-w-2xl pr-2 text-sm leading-relaxed text-brand-muted">
                {answer}
                {question === "How can I get help with my booking?" && (
                  <>
                    {" "}
                    <a
                      href={`${routes.contact}#contact-form`}
                      className="font-semibold text-brand-green underline decoration-brand-green/30 underline-offset-4 hover:text-brand-terracotta-dark"
                    >
                      Go to the contact form
                    </a>
                    .
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  )
}
