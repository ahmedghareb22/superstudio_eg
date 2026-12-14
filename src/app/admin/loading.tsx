import { InkLoadingView } from "@/components/shared/InkLoadingView";

export default function AdminLoadingPage() {
  return (
    <InkLoadingView
      variant="transition"
      label="جاري تحميل لوحة الإدارة"
      ariaLabel="جاري تحميل لوحة الإدارة"
      isRouteFallback
    />
  );
}
