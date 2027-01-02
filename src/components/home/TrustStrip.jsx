"use client";

import { MessageCircle, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: "Hand-Crocheted",
    subtitle: "Slow-made in small batches",
  },
  {
    icon: Truck,
    title: "Careful Packaging",
    subtitle: "Complimentary over ₹1,999",
  },
  {
    icon: ShieldCheck,
    title: "Razorpay Checkout",
    subtitle: "UPI, Cards & Netbanking",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp Studio",
    subtitle: "Direct custom shade help",
  },
];

export default function TrustStrip() {
  return (
    <section className="border-y border-line bg-surface/70 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <StaggerGroup
          stagger={0.07}
          className="grid grid-cols-2 gap-6 md:grid-cols-4"
        >
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title}>
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-cream text-terracotta-dark">
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-[14px] font-medium text-espresso">
                      {item.title}
                    </p>
                    <p className="text-[12px] text-muted">{item.subtitle}</p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
