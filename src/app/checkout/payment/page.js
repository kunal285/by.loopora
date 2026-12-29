import nextDynamic from "next/dynamic";
import { SectionBlockSkeleton } from "@/components/ui/Skeleton";
import { getSiteSettings } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

const PaymentClient = nextDynamic(
  () => import("@/components/shop/PaymentClient"),
  { loading: () => <SectionBlockSkeleton heightClass="h-96" /> }
);

export const metadata = {
  title: "Payment",
  description: "Complete payment for your by.loopora handmade order.",
};

export default async function CheckoutPaymentPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="mb-10 space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
          Step 2 · Payment
        </p>
        <h1 className="font-serif text-[34px] font-normal leading-[1.1] text-espresso md:text-[42px]">
          Complete your <em className="italic text-terracotta-dark">payment</em>
        </h1>
      </div>

      <PaymentClient settings={settings} />
    </div>
  );
}
