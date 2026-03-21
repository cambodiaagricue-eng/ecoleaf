"use client";

import { motion } from "framer-motion";
import type { FocusEvent, FormEvent } from "react";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import ScrollReveal from "@/components/ScrollReveal";

type InputFieldProps = {
  id: string;
  label: string;
  type?: string;
  textarea?: boolean;
  focused: string | null;
  setFocused: (value: string | null) => void;
  value: string;
  onChange: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
};

function InputField({
  id,
  label,
  type = "text",
  textarea = false,
  focused,
  setFocused,
  value,
  onChange,
}: InputFieldProps) {
  const commonProps = {
    id,
    value,
    onChange,
    className:
      "w-full border-b border-border bg-transparent pb-2 pt-6 font-body text-sm text-foreground focus:outline-none",
    onFocus: () => setFocused(id),
    onBlur: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (!event.target.value) {
        setFocused(null);
      }
    },
  };

  return (
    <div className="input-focus-line relative">
      <motion.label
        htmlFor={id}
        className="pointer-events-none absolute left-0 font-body text-sm text-muted-foreground"
        animate={{
          y: focused === id || value ? -24 : 8,
          fontSize: focused === id || value ? "0.75rem" : "0.875rem",
          color: focused === id ? "hsl(43 80% 50%)" : undefined,
        }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      >
        {label}
      </motion.label>
      {textarea ? (
        <textarea
          {...commonProps}
          rows={4}
          className={`${commonProps.className} resize-none`}
        />
      ) : (
        <input {...commonProps} type={type} />
      )}
    </div>
  );
}

const initialForm = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

export default function ContactSection() {
  const { t } = useLanguage();
  const [focused, setFocused] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(initialForm);

  const updateField =
    (key: keyof typeof initialForm) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((current) => ({
        ...current,
        [key]: event.target.value,
      }));
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          source: "website-contact",
        }),
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error || "Unable to send enquiry.");
        return;
      }

      setSubmitted(true);
      setForm(initialForm);
      setFocused(null);
    } catch {
      setError("Unable to send enquiry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="bg-card py-24">
      <div className="container mx-auto max-w-2xl px-6">
        <ScrollReveal>
          <p className="mb-3 text-center font-body text-sm uppercase tracking-[0.3em] text-gold">
            {t("Get in Touch")}
          </p>
          <h2 className="mb-4 text-center font-display text-3xl text-foreground md:text-5xl">
            {t("Private Inquiry")}
          </h2>
          <p className="mb-16 text-center font-body text-muted-foreground">
            {t("Contact us to learn more about Eco Leaf or schedule a site visit.")}
          </p>
        </ScrollReveal>

        <ScrollReveal>
          {submitted ? (
            <motion.div
              className="py-16 text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-eco-green/10">
                <span className="text-2xl text-eco-green">✓</span>
              </div>
              <h3 className="mb-2 font-display text-2xl text-foreground">
                {t("Thank You")}
              </h3>
              <p className="font-body text-muted-foreground">
                {t(
                  "Your enquiry has been saved. Our team will contact you within 24 hours.",
                )}
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              <InputField
                id="name"
                label={t("Full Name")}
                focused={focused}
                setFocused={setFocused}
                value={form.name}
                onChange={updateField("name")}
              />
              <InputField
                id="email"
                label={t("Email Address")}
                type="email"
                focused={focused}
                setFocused={setFocused}
                value={form.email}
                onChange={updateField("email")}
              />
              <InputField
                id="phone"
                label={t("Phone Number")}
                type="tel"
                focused={focused}
                setFocused={setFocused}
                value={form.phone}
                onChange={updateField("phone")}
              />
              <InputField
                id="message"
                label={t("Your Message")}
                textarea
                focused={focused}
                setFocused={setFocused}
                value={form.message}
                onChange={updateField("message")}
              />

              {error ? (
                <p className="rounded-[1.2rem] border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-600">
                  {t(error)}
                </p>
              ) : null}

              <motion.button
                type="submit"
                disabled={loading}
                className="relative w-full overflow-hidden rounded-sm bg-eco-green py-4 font-body text-sm uppercase tracking-wider text-primary-foreground"
                whileHover={{
                  scale: 1.02,
                  boxShadow: "0 0 30px hsl(43 80% 50% / 0.3)",
                }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                {loading ? (
                  <motion.div
                    className="flex items-center justify-center gap-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <motion.div
                      className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground"
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                    {t("Sending...")}
                  </motion.div>
                ) : (
                  t("Send Inquiry")
                )}
              </motion.button>
            </form>
          )}
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <div className="mt-16 grid gap-8 text-center md:grid-cols-3">
            <div>
              <p className="mb-2 font-body text-xs uppercase tracking-[0.2em] text-gold">
                {t("Phone")}
              </p>
              <a
                href="tel:+85523888862"
                className="underline-anim font-body text-sm text-foreground"
              >
                (855) 23 888 862
              </a>
            </div>
            <div>
              <p className="mb-2 font-body text-xs uppercase tracking-[0.2em] text-gold">
                {t("Email")}
              </p>
              <a
                href="mailto:info@bygcam.com"
                className="underline-anim font-body text-sm text-foreground"
              >
                info@bygcam.com
              </a>
            </div>
            <div>
              <p className="mb-2 font-body text-xs uppercase tracking-[0.2em] text-gold">
                {t("Website")}
              </p>
              <a
                href="https://www.bygcam.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline-anim font-body text-sm text-foreground"
              >
                www.bygcam.com
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
