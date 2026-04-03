"use client"

import { Toaster } from "sonner"
import { CrmDataProvider } from "@/contexts/crm-data-context"
import { PipelineProvider } from "@/contexts/pipeline-context"
import { SidebarProvider } from "@/contexts/sidebar-context"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <CrmDataProvider>
        <PipelineProvider>
          {children}
        <Toaster
          theme="dark"
          position="top-right"
          toastOptions={{
            classNames: {
              toast:
                "!bg-[#0F1623] !border !border-[#1A2640] !text-white !shadow-lg",
              description: "!text-[#8A99B3]",
              success: "!border-l-4 !border-l-[#1B4FD8]",
            },
          }}
        />
        </PipelineProvider>
      </CrmDataProvider>
    </SidebarProvider>
  )
}
