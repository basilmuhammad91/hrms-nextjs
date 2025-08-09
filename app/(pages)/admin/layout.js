
import { AppSidebar } from "@/components/Sidebar/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { SidebarInset } from "@/components/ui/sidebar";




export const metadata = {
    title: "Dumo - Admin",
    description: "Admin Dashboard for Dumo",
    
  };
  
  export default function MainLayout({ children }) {

    return (
      
    
          <SidebarProvider>
            <AppSidebar userType="client"/>
            <SidebarInset>
            {children}
            </SidebarInset>

          </SidebarProvider>
      
    );
  }
  