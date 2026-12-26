"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";
import { useToast } from "@/contexts/ToastContext";
import { storefrontService } from "@/services/storefront.service";

const contactSchema = z.object({
  name: z.string().min(2, "Name required"),
  email: z.string().email("Valid email required"),
  subject: z.string().min(3, "Subject required"),
  orderNumber: z.string().optional(),
  message: z.string().min(10, "Please share at least 10 characters"),
});

type ContactValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const { notify } = useToast();
  const [ticketId, setTicketId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({ resolver: zodResolver(contactSchema) });

  const onSubmit = async (values: ContactValues) => {
    const res = await storefrontService.submitContact(values);
    setTicketId(res.data.ticketId);
    reset();
    notify("Inquiry received by WE FIVE Client Care.", "success");
  };

  return (
    <div className="wf-container py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <p className="wf-kicker text-[#6b6862]">Client Care</p>
          <Headline
            as="h1"
            text="Contact Us"
            className="text-3xl sm:text-5xl font-medium tracking-tight mt-2"
          />
          <p className="text-sm text-[#6b6862] mt-3 leading-relaxed">
            Our studio specialists respond to sizing questions, order inquiries, and private appointments within one business day.
          </p>
        </div>

        <div className="space-y-4 pt-4 text-xs text-[#4a4844]">
          <div className="flex items-start gap-3">
            <Mail className="w-4 h-4 mt-0.5 text-[#111111]" />
            <div>
              <p className="font-semibold text-[#111111]">Email</p>
              <p>care@wefivesportswear.com</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-4 h-4 mt-0.5 text-[#111111]" />
            <div>
              <p className="font-semibold text-[#111111]">Phone / WhatsApp</p>
              <p>+91 22 4890 5510 (Mon–Sat, 10 AM – 7 PM IST)</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 mt-0.5 text-[#111111]" />
            <div>
              <p className="font-semibold text-[#111111]">Flagship Studio</p>
              <p>Pali Hill, Bandra West, Mumbai 400050</p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        {ticketId ? (
          <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#3f5f46] text-white mx-auto flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-medium">Message Received</h2>
            <p className="text-xs text-[#4a4844]">
              Ticket Reference: <code className="font-mono font-semibold">{ticketId}</code>
            </p>
            <Button variant="outline" onClick={() => setTicketId(null)}>
              Send Another Message
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="border border-[#e5e2dc] p-7 sm:p-9 space-y-4 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
                  Name
                </label>
                <input {...register("name")} className="w-full h-11 px-3 border border-[#e5e2dc]" />
                {errors.name && <p className="text-[#8f3932] mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
                  Email
                </label>
                <input type="email" {...register("email")} className="w-full h-11 px-3 border border-[#e5e2dc]" />
                {errors.email && <p className="text-[#8f3932] mt-1">{errors.email.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
                  Subject
                </label>
                <input {...register("subject")} className="w-full h-11 px-3 border border-[#e5e2dc]" />
                {errors.subject && <p className="text-[#8f3932] mt-1">{errors.subject.message}</p>}
              </div>
              <div>
                <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
                  Order Number (Optional)
                </label>
                <input {...register("orderNumber")} className="w-full h-11 px-3 border border-[#e5e2dc]" />
              </div>
            </div>
            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
                Message
              </label>
              <textarea rows={5} {...register("message")} className="w-full p-3 border border-[#e5e2dc]" />
              {errors.message && <p className="text-[#8f3932] mt-1">{errors.message.message}</p>}
            </div>
            <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
              Send Message
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
