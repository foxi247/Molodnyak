'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, Video, Eye } from 'lucide-react'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent } from '@/components/ui/dialog'

// Static gallery data with placeholder colors
const galleryItems = [
  { id: '1', type: 'image', color: 'from-youth/20 to-violet-500/20', label: 'Хакатон 2025 / Hackathon 2025' },
  { id: '2', type: 'image', color: 'from-emerald-500/20 to-teal-500/20', label: 'Волонтёрский лагерь / Volunteer Camp' },
  { id: '3', type: 'video', color: 'from-rose-500/20 to-pink-500/20', label: 'Питчинг стартапов / Startup Pitch' },
  { id: '4', type: 'image', color: 'from-amber-500/20 to-orange-500/20', label: 'Спортивный турнир / Sports Tournament' },
  { id: '5', type: 'image', color: 'from-blue-500/20 to-indigo-500/20', label: 'Мастер-класс по ИИ / AI Workshop' },
  { id: '6', type: 'image', color: 'from-fuchsia-500/20 to-pink-500/20', label: 'Выставка искусств / Art Exhibition' },
  { id: '7', type: 'video', color: 'from-cyan-500/20 to-blue-500/20', label: 'IT-конференция / IT Conference' },
  { id: '8', type: 'image', color: 'from-youth-accent/20 to-rose-500/20', label: 'Летний лагерь / Summer Camp' },
  { id: '9', type: 'image', color: 'from-teal-500/20 to-emerald-500/20', label: 'Обучение лидерству / Leadership Training' },
  { id: '10', type: 'image', color: 'from-violet-500/20 to-youth/20', label: 'Открытие центра / Center Opening' },
  { id: '11', type: 'video', color: 'from-orange-500/20 to-amber-500/20', label: 'Медиа-продакшн / Media Production' },
  { id: '12', type: 'image', color: 'from-pink-500/20 to-fuchsia-500/20', label: 'Творческая мастерская / Creative Workshop' },
]

export function GalleryPage() {
  const { t, locale } = useTranslation()
  const [filter, setFilter] = useState('all')
  const [selectedItem, setSelectedItem] = useState<string | null>(null)

  const filtered = filter === 'all'
    ? galleryItems
    : galleryItems.filter((item) => item.type === filter)

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold gradient-text mb-4">{t.gallery.title}</h1>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mb-10"
        >
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList className="bg-white/80 dark:bg-youth-dark/50 border border-youth/10">
              <TabsTrigger value="all" className="text-sm">{t.gallery.all}</TabsTrigger>
              <TabsTrigger value="image" className="text-sm flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5" />
                {t.gallery.photos}
              </TabsTrigger>
              <TabsTrigger value="video" className="text-sm flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5" />
                {t.gallery.videos}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              layout
            >
              <Card
                className="group cursor-pointer hover:-translate-y-1 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 border-youth/5 overflow-hidden"
                onClick={() => setSelectedItem(item.id)}
              >
                <CardContent className="p-0">
                  <div className={`relative aspect-square bg-gradient-to-br ${item.color} flex items-center justify-center`}>
                    {item.type === 'video' ? (
                      <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Video className="w-7 h-7 text-white" />
                      </div>
                    ) : (
                      <Camera className="w-10 h-10 text-white/40 group-hover:text-white/60 transition-colors" />
                    )}

                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>

                    {/* Type badge */}
                    <div className="absolute top-2 right-2">
                      <div className="w-7 h-7 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center">
                        {item.type === 'video' ? (
                          <Video className="w-3.5 h-3.5 text-white" />
                        ) : (
                          <Camera className="w-3.5 h-3.5 text-white" />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-3">
                    <p className="text-xs text-muted-foreground truncate">{item.label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Lightbox dialog */}
        <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
          <DialogContent className="sm:max-w-2xl p-0 overflow-hidden">
            {selectedItem && (
              <div className={`aspect-video bg-gradient-to-br ${galleryItems.find((i) => i.id === selectedItem)?.color} flex items-center justify-center`}>
                <div className="text-center">
                  {galleryItems.find((i) => i.id === selectedItem)?.type === 'video' ? (
                    <Video className="w-16 h-16 text-white/60 mx-auto mb-3" />
                  ) : (
                    <Camera className="w-16 h-16 text-white/60 mx-auto mb-3" />
                  )}
                  <p className="text-white/80 font-medium">
                    {galleryItems.find((i) => i.id === selectedItem)?.label}
                  </p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
