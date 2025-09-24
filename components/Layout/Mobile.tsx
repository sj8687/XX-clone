'use client';

import { useEffect, useState } from 'react';
import { Home, Search, Bell, X } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { CgProfile } from 'react-icons/cg';

const mobileNavItems = [
  { icon: Home, label: 'Home', active: true },
  { icon: Search, label: 'Search', active: false },
  { icon: Bell, label: 'Notifications', active: false },
];

export default function MobileNav() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession()

  useEffect(() => {
    if (isPending) return;
    if (!session || !session.user) {
      router.push("/signin");
    }
  }, [session, isPending, router]);

  function handleRoute() {
    router.push("/profile")
  }

  return (
    <>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
        <div className="flex justify-around py-2">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={`flex flex-col items-center py-4 px-4 transition-colors ${item.active ? 'text-blue-500' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'
                  }`}
              >
                <Icon className="w-6 h-6" />
              </button>
            );
          })}

          <div className="flex items-center justify-between px-0  py-0">
            <button
              onClick={() => handleRoute()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              {
                session?.user.image ? (
                  <Image
                    src={session?.user.image as string}
                    alt={session?.user.name.slice(0, 1) as string}
                    width={32}
                    height={32}
                    className="rounded-full"
                  />
                ) : (
                  <div className='text-3xl'><CgProfile /></div>
                )
              }

            </button>
          </div>
        </div>
      </nav>


     
    </>
  );
}