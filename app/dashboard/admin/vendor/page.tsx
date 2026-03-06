// app/dashboard/admin/vendor/page.tsx

'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Building2, Utensils, BusFront, Car, Landmark } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeMenu, setActiveMenu] = React.useState('vendor');
  const [selectedLocation, setSelectedLocation] = React.useState('Semua Lokasi');
  const [locations, setLocations] = React.useState<string[]>([]);

  React.useEffect(() => {
    async function loadLocations() {
      const res = await fetch('/api/locations');
      const data = await res.json();
      const list = ['Semua Lokasi', ...data.map((loc: any) => loc.name)];
      setLocations(list);
    }
    loadLocations();
  }, []);

  const menuItems = [
    { name: 'Hotel', icon: Building2, route: 'hotel' },
    { name: 'Restoran', icon: Utensils, route: 'resto' },
    { name: 'Bus', icon: BusFront, route: 'bus' },
    { name: 'Rental Car', icon: Car, route: 'rentalcar' },
    { name: 'Tempat Wisata', icon: Landmark, route: 'touristspot' },
  ];

  return (
    <div className="w-full min-h-screen flex bg-neutral-50">
      {/* CONTENT */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        {/* HEADER FILTER */}
        {activeMenu === 'vendor' && (
          <div className="px-6 pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-neutral-600 font-medium">Filter Lokasi</span>

              <select
                className="
                  border border-neutral-300 bg-white rounded-lg px-3 py-2 
                  text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none
                "
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* CONTENT SCROLL */}
        <ScrollArea className="flex-1 px-6 py-4">
          {activeMenu === 'vendor' && (
            <div
              className="
                grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
                gap-6 pb-16 pt-4
              "
            >
              {menuItems.map((item) => (
                <motion.div
                  key={item.name}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  onClick={() =>
                    router.push(`/dashboard/admin/vendor/${item.route}?loc=${selectedLocation}`)
                  }
                  className="cursor-pointer"
                >
                  <Card
                    className="
                      rounded-2xl border border-neutral-200 shadow-sm 
                      hover:shadow-md bg-white transition-all
                    "
                  >
                    <CardHeader
                      className="
                        flex flex-row items-center gap-3 p-5 
                        border-b border-neutral-100
                      "
                    >
                      <item.icon className="w-8 h-8 text-blue-600" />
                      <CardTitle className="text-base font-semibold text-neutral-800">
                        {item.name}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="p-5 text-sm text-neutral-600 leading-relaxed">
                      Kelola data {item.name.toLowerCase()} di sini.
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}
