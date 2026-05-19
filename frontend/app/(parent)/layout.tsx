import { ParentBottomNav } from "@/components/parent/bottom-nav";

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-md mx-auto">
      <main className="flex-1 pb-20">{children}</main>
      <ParentBottomNav />
    </div>
  );
}
