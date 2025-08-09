"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import Link from "next/link";
import SettingsModal from "@/components/Others/settingModal";

export function NavMain({ items }) {
  const [isOpen, setIsOpen] = useState(false); // Manage modal state
  // const onClose = () => {
  //   console.log("onClose");
  //   setIsOpen(false)}

  const handleSettingModal = () => {
    setIsOpen(true);
  };

  return (
    <>
      <SidebarGroup>
        <SidebarGroupLabel></SidebarGroupLabel>
        <SidebarMenu>
         {items.map((item) => (
  <Collapsible key={item.title} defaultOpen={item.isActive}>
    <SidebarMenuItem>
      <CollapsibleTrigger asChild>
        <SidebarMenuButton asChild tooltip={item.title}>
          {item.onClick ? (
            <button onClick={handleSettingModal} className="flex items-center gap-2 w-full">
              {/* {item.icon && <item.icon className="w-4 h-4" />} */}
              <span>{item.title}</span>
            </button>
          ) : item.items?.length ? (
            <button className="flex items-center gap-2 w-full">
              {/* {item.icon && <item.icon className="w-4 h-4" />} */}
              <span>{item.title}</span>
            </button>
          ) : (
            <Link href={item.url} className="flex items-center gap-2 w-full">
              {/* {item.icon && <item.icon className="w-4 h-4" />} */}
              <span>{item.title}</span>
            </Link>
          )}
        </SidebarMenuButton>
      </CollapsibleTrigger>
    </SidebarMenuItem>

    {item.items?.length > 0 && (
      <CollapsibleContent>
        <SidebarMenuSub>
          {item.items.map((subItem) => (
            <SidebarMenuSubItem key={subItem.title}>
              <SidebarMenuSubButton asChild>
                <Link href={subItem.url} className="flex items-center gap-2">
                  {/* {subItem.icon && <subItem.icon className="w-3 h-3" />} */}
                  <span>{subItem.title}</span>
                </Link>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    )}
  </Collapsible>
))}

        </SidebarMenu>
      </SidebarGroup>

      {/* Render the SettingsModal if isOpen is true */}
      {isOpen && <SettingsModal isOpen={isOpen} setIsOpen={setIsOpen}/>}
    </>
  );
}