"use client"

import Logo from '@/components/logo';
import { HugeiconsIcon } from '@hugeicons/react';
import { Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar, CreditCard, Lightbulb, Plus, Settings } from 'lucide-react';
import { usePathname } from 'next/navigation';
import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ChannelType } from '@/types/channel.type';
import { Skeleton } from '@/components/ui/skeleton';
import { getChannelIcon } from '@/constants/channels';
import { PlusSignIcon } from '@hugeicons/core-free-icons';

const mainNav = [
    { name: "Ideas", href: "/ideas", icon: Lightbulb },
    { name: "Schedule", href: "/schedule", icon: Calendar },
    { name: "Billing", href: "/billing", icon: CreditCard },
    { name: "Settings", href: "/settings", icon: Settings },
];

const AppSidebar = () => {
    const pathname = usePathname();
    const { state } = useSidebar();
    const isCollapsed = state == "collapsed";

    const {data:channelsData, isPending} = useQuery({
        queryKey: ["channels"],
        queryFn: async () => {
            const res = await fetch("/api/channel");
            const data = await res.json();
            return data;
        }
    })

    const channels = (channelsData?.channels || []) as ChannelType[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const unconnectedChannels = channels.filter((channel: any) => !channel.connected);

    const connectedCounts = channelsData?.connectedCount || 0;
    const totalChannels = channelsData?.totalChannels || 0;
    const limitedChannels = unconnectedChannels.slice(0,4);


    return (
       <Sidebar collapsible="icon">
            <SidebarHeader className={cn("p-4", isCollapsed && "p-2")}>
                <div className='flex item-center justify-between'>
                    <Logo hideName={isCollapsed} />
                    <SidebarTrigger className='hidden md:flex -mx-8 mb-0' />
                </div>
                <Button className="mt-4 w-full" size={isCollapsed ? "icon": "lg"}>
                    <Plus className='size-4' />
                    {!isCollapsed && <span>New Post</span>}
                </Button>
            </SidebarHeader>
            <SidebarContent className={cn(!isCollapsed && "px-2")}>
                <SidebarGroup>
                    <SidebarMenu>
                        {mainNav.map((item) => (
                            <SidebarMenuItem key={item.name}>
                                <SidebarMenuButton asChild
                                    isActive={pathname === item.href}
                                    tooltip={item.name}
                                >
                                    <Link href={item.href}>
                                        <item.icon className='size-4' />
                                        <span className='text=[14.5px]'>{item.name}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>

                <SidebarGroup className={cn(isCollapsed && "px-1")}>
                    <SidebarMenu>
                        {isPending ? (
                            <div className='flex flex-col gap-2'>
                                <Skeleton className='h-8 w-full bg-secondary' />
                                <Skeleton className='h-8 w-full bg-secondary' />
                                <Skeleton className='h-8 w-full bg-secondary' />
                                <Skeleton className='h-8 w-full bg-secondary' />
                            </div>
                        ) : (
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        limitedChannels.map((channel: any) => {
                            const icon = getChannelIcon(channel.type);

                            return (
                                <SidebarMenuItem key={channel.id}>
                                    <SidebarMenuButton asChild
                                        tooltip={`Connect ${channel.name}`}
                                    >
                                        <button
                                        className='w-full flex items-center gap-2'
                                        >
                                            <span>
                                                <div className='relative'>
                                                    {icon ? (
                                                        <HugeiconsIcon icon={icon} color='currentColor'
                                                            className='text-white! size-6! rounded-sm'
                                                            style={{ background: channel.color }}
                                                        />
                                                    ): null }

                                                    <div className={`absolute -right-1 bottom -0 p-0.5 bg-white dark:bg-background rounded-xs`}>
                                                        <HugeiconsIcon icon={PlusSignIcon} className='size-2!' />
                                                    </div>
                                                </div>
                                            </span>
                                        </button>
                                        <Link href={`/channels/${channel.id}`}>
                                            <span>{channel.name}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            )
                        }))}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>
       </Sidebar>
    )
}

export default AppSidebar;