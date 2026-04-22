'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Target, Eye, History, Users, Award, TrendingUp, Star } from 'lucide-react'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

interface TeamMember {
  id: string
  photo?: string
  email?: string
  translations: { locale: string; name: string; position?: string; bio?: string }[]
}

const achievements = [
  { icon: Users, value: '1250+', labelKey: 'stats.members' },
  { icon: Award, value: '48', labelKey: 'stats.events' },
  { icon: TrendingUp, value: '12', labelKey: 'stats.projects' },
  { icon: Star, value: '35', labelKey: 'stats.partners' },
]

export function AboutPage() {
  const { t, locale } = useTranslation()
  const [team, setTeam] = useState<TeamMember[]>([])

  useEffect(() => {
    fetch('/api/stats?type=all')
      .then((r) => r.json())
      .then(() => {})
      .catch(() => {})
  }, [])

  const getTeamName = (member: TeamMember) => {
    const tr = member.translations.find((t) => t.locale === locale)
    return tr?.name || member.translations[0]?.name || ''
  }

  const getTeamPosition = (member: TeamMember) => {
    const tr = member.translations.find((t) => t.locale === locale)
    return tr?.position || member.translations[0]?.position || ''
  }

  const getTeamBio = (member: TeamMember) => {
    const tr = member.translations.find((t) => t.locale === locale)
    return tr?.bio || member.translations[0]?.bio || ''
  }

  // Static team data for display
  const teamData: TeamMember[] = [
    {
      id: '1',
      translations: [
        { locale: 'ru', name: 'Магомед Расулов', position: 'Директор центра', bio: 'Руководитель с 10-летним опытом работы с молодёжью' },
        { locale: 'en', name: 'Magomed Rasulov', position: 'Center Director', bio: 'Leader with 10 years of youth work experience' },
      ],
    },
    {
      id: '2',
      translations: [
        { locale: 'ru', name: 'Амина Магомедова', position: 'Координатор программ', bio: 'Координирует образовательные и творческие программы' },
        { locale: 'en', name: 'Amina Magomedova', position: 'Programs Coordinator', bio: 'Coordinates educational and creative programs' },
      ],
    },
    {
      id: '3',
      translations: [
        { locale: 'ru', name: 'Артём Ким', position: 'Руководитель IT-направления', bio: 'Full-stack разработчик и ментор' },
        { locale: 'en', name: 'Artem Kim', position: 'IT Director', bio: 'Full-stack developer and mentor' },
      ],
    },
    {
      id: '4',
      translations: [
        { locale: 'ru', name: 'Елена Воронцова', position: 'Координатор волонтёров', bio: 'Организует волонтёрские проекты и социальные инициативы' },
        { locale: 'en', name: 'Elena Vorontsova', position: 'Volunteer Coordinator', bio: 'Organizes volunteer projects and social initiatives' },
      ],
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold gradient-text mb-4">{t.about.title}</h1>
        </motion.div>

        {/* Mission, Vision, History */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {[
            { icon: Target, title: t.about.mission, text: t.about.missionText, color: 'from-youth to-violet-500' },
            { icon: Eye, title: t.about.vision, text: t.about.visionText, color: 'from-emerald-500 to-teal-500' },
            { icon: History, title: t.about.history, text: t.about.historyText, color: 'from-amber-500 to-orange-500' },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
            >
              <Card className="h-full hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 border-youth/5">
                <CardContent className="p-6 sm:p-8">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-5 shadow-lg`}>
                    <item.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.text}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Achievements */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-20"
        >
          <motion.h2
            variants={itemVariants}
            className="text-3xl font-bold text-center gradient-text mb-10"
          >
            {t.about.achievements}
          </motion.h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {achievements.map((ach, i) => (
              <motion.div key={ach.labelKey} variants={itemVariants}>
                <Card className="text-center hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 border-youth/5">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-youth/10 flex items-center justify-center">
                      <ach.icon className="w-6 h-6 text-youth" />
                    </div>
                    <div className="text-3xl font-extrabold gradient-text mb-1">{ach.value}</div>
                    <div className="text-sm text-muted-foreground">
                      {t.stats[ach.labelKey.split('.')[1] as keyof typeof t.stats]}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Team */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2
            variants={itemVariants}
            className="text-3xl font-bold text-center gradient-text mb-10"
          >
            {t.about.team}
          </motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {teamData.map((member) => (
              <motion.div key={member.id} variants={itemVariants}>
                <Card className="text-center hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 border-youth/5">
                  <CardContent className="p-6">
                    <Avatar className="w-20 h-20 mx-auto mb-4">
                      <AvatarFallback className="bg-gradient-to-br from-youth to-youth-accent text-white text-xl font-bold">
                        {getTeamName(member).split(' ').map((n) => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-bold text-lg mb-1">{getTeamName(member)}</h3>
                    <Badge variant="outline" className="text-xs border-youth/20 text-youth mb-3">
                      {getTeamPosition(member)}
                    </Badge>
                    <p className="text-sm text-muted-foreground">{getTeamBio(member)}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
