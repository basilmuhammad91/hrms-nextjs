"use client";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar
} from "@/components/ui/sidebar";
import SettingsModal from "../Others/settingModal";

export function NavUser({ user, name = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const onClose = () => setIsOpen(false);

    const { isMobile } = useSidebar()


  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
                  <DropdownMenu>
                              <DropdownMenuTrigger asChild>


          <div className="relative w-full">
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground w-full"
            >
              <Avatar className="h-8 w-8 rounded-lg bg-sidebar-primary-foreground">
                <AvatarImage src={user.avatar?.src} alt={user.name} />
                <AvatarFallback className="rounded-lg">
                  {user.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">
                  {name !== "" ? name.name : user.name}
                </span>
                <span className="truncate text-xs">
                {name !== "" ? name.email : ""}
                  </span>
              </div>
            </SidebarMenuButton>
            
            
          </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg bg-sidebar-primary-foreground">
                <AvatarImage src={user.avatar?.src} alt={user.name} />
                <AvatarFallback className="rounded-lg">
                  {user.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">
                  {name !== "" ? name.name : user.name}
                </span>
                <span className="truncate text-xs">
                {name !== "" ? name.email : ""}
                  </span>
              </div>
              </div>
            </DropdownMenuLabel>
          
            <DropdownMenuItem
            className="cursor-pointer flex items-center gap-2 px-1 text-left text-sm"
            onClick={(e) => {
                e.stopPropagation();
                signOut({ callbackUrl: "/login" });
              }}
            >
            
              <LogOut className="size-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      {isOpen && <SettingsModal isOpenSetting={isOpen} onClose={onClose} />}
    </>
  );
}