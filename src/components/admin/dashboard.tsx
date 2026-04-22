'use client'

import { motion } from 'framer-motion'
import { useAppStore } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Eye,
  UserPlus,
  ClipboardList,
  Target,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Calendar,
  Bot,
  Newspaper,
  UserCheck,
  MessageSquare,
  FileText,
  Zap,
  Clock,
  Activity,
  BarChart3,
  LineChart as LineChartIcon,
  Brain,
  Timer,
  CheckCircle2,
  AlertCircle,
  Plus,
} from 'lucide-react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

// ============================================
// MOCK DATA
// ============================================

const monthlyVisitorsData = [
  { name: 'Янв', visitors: 1650, nameEn: 'Jan' },
  { name: 'Фев', visitors: 2100, nameEn: 'Feb' },
  { name: 'Мар', visitors: 1900, nameEn: 'Mar' },
  { name: 'Апр', visitors: 2450, nameEn: 'Apr' },
  { name: 'Май', visitors: 2200, nameEn: 'May' },
  { name: 'Июн', visitors: 2680, nameEn: 'Jun' },
  { name: 'Июл', visitors: 2450, nameEn: 'Jul' },
  { name: 'Авг', visitors: 2890, nameEn: 'Aug' },
  { name: 'Сен', visitors: 3100, nameEn: 'Sep' },
  { name: 'Окт', visitors: 2750, nameEn: 'Oct' },
  { name: 'Ноя', visitors: 3200, nameEn: 'Nov' },
  { name: 'Дек', visitors: 3450, nameEn: 'Dec' },
]

const eventRegistrationData = [
  { name: 'IT-хакатон', registrations: 45, nameEn: 'IT Hackathon' },
  { name: 'Робототехника', registrations: 28, nameEn: 'Robotics' },
  { name: 'Спорт', registrations: 64, nameEn: 'Sports' },
  { name: 'Арт-вечер', registrations: 18, nameEn: 'Art Night' },
  { name: 'Бизнес', registrations: 35, nameEn: 'Business' },
  { name: 'Волонтёрство', registrations: 22, nameEn: 'Volunteering' },
]

const recentActivities = [
  {
    id: 1,
    icon: UserPlus,
    iconColor: 'text-green-500',
    iconBg: 'bg-green-500/10',
    textRu: 'Новый участник: Ахмед М.',
    textEn: 'New member: Akhmed M.',
    timeRu: '5 мин назад',
    timeEn: '5 min ago',
  },
  {
    id: 2,
    icon: ClipboardList,
    iconColor: 'text-orange-500',
    iconBg: 'bg-orange-500/10',
    textRu: 'Заявка на "Грант Росмолодёжи"',
    textEn: 'Application for "Rosmolodezh Grant"',
    timeRu: '12 мин назад',
    timeEn: '12 min ago',
  },
  {
    id: 3,
    icon: Calendar,
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-500/10',
    textRu: 'Регистрация на IT-хакатон +8',
    textEn: 'IT Hackathon registration +8',
    timeRu: '25 мин назад',
    timeEn: '25 min ago',
  },
  {
    id: 4,
    icon: Target,
    iconColor: 'text-purple-500',
    iconBg: 'bg-purple-500/10',
    textRu: 'Новый лид из Telegram',
    textEn: 'New lead from Telegram',
    timeRu: '1 ч назад',
    timeEn: '1 hr ago',
  },
  {
    id: 5,
    icon: Newspaper,
    iconColor: 'text-youth',
    iconBg: 'bg-youth/10',
    textRu: 'Опубликована новость о фестивале',
    textEn: 'Festival news published',
    timeRu: '2 ч назад',
    timeEn: '2 hrs ago',
  },
]

const pipelineStages = [
  { stageRu: 'Новые', stageEn: 'New Leads', count: 24, color: 'bg-blue-500', percentage: 100 },
  { stageRu: 'Контакты', stageEn: 'Contacted', count: 18, color: 'bg-cyan-500', percentage: 75 },
  { stageRu: 'Квалификация', stageEn: 'Qualified', count: 12, color: 'bg-yellow-500', percentage: 50 },
  { stageRu: 'Предложение', stageEn: 'Proposal', count: 8, color: 'bg-orange-500', percentage: 33 },
  { stageRu: 'Конверсия', stageEn: 'Converted', count: 5, color: 'bg-green-500', percentage: 21 },
]

// ============================================
// ANIMATION VARIANTS
// ============================================

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } },
}

// ============================================
// DASHBOARD PAGE
// ============================================

export function DashboardPage() {
  const { locale } = useTranslation()
  const { setCurrentAdminPage } = useAppStore()
  const isRu = locale === 'ru'

  const stats = [
    {
      title: isRu ? 'Посетители' : 'Visitors',
      value: '2,450',
      change: '+12%',
      trend: 'up' as const,
      icon: Eye,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      title: isRu ? 'Регистрации' : 'Registrations',
      value: '184',
      change: '+8%',
      trend: 'up' as const,
      icon: UserPlus,
      color: 'text-green-500',
      bg: 'bg-green-500/10',
    },
    {
      title: isRu ? 'Заявки' : 'Applications',
      value: '56',
      change: '+24%',
      trend: 'up' as const,
      icon: ClipboardList,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
    },
    {
      title: isRu ? 'Лиды' : 'Leads',
      value: '32',
      change: '-3%',
      trend: 'down' as const,
      icon: Target,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
    },
  ]

  const quickActions = [
    {
      label: isRu ? 'Добавить мероприятие' : 'Add Event',
      icon: Calendar,
      page: 'cms-events' as const,
      color: 'text-blue-500',
    },
    {
      label: isRu ? 'Создать новость' : 'Create News',
      icon: Newspaper,
      page: 'cms-news' as const,
      color: 'text-green-500',
    },
    {
      label: isRu ? 'Новый лид' : 'New Lead',
      icon: Target,
      page: 'crm-leads' as const,
      color: 'text-purple-500',
    },
    {
      label: isRu ? 'Просмотр заявок' : 'View Applications',
      icon: ClipboardList,
      page: 'crm-applications' as const,
      color: 'text-orange-500',
    },
  ]

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      {/* ===== STAT CARDS ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <motion.div key={stat.title} variants={item}>
              <Card className="hover:shadow-md transition-shadow duration-200 overflow-hidden">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground font-medium">{stat.title}</p>
                      <p className="text-2xl font-bold mt-1 tracking-tight">{stat.value}</p>
                    </div>
                    <div className={cn('p-2.5 rounded-xl', stat.bg)}>
                      <Icon className={cn('w-5 h-5', stat.color)} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 mt-3">
                    {stat.trend === 'up' ? (
                      <TrendingUp className="w-3.5 h-3.5 text-green-500" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 text-red-500" />
                    )}
                    <span
                      className={cn(
                        'text-xs font-semibold',
                        stat.trend === 'up' ? 'text-green-500' : 'text-red-500'
                      )}
                    >
                      {stat.change}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {isRu ? 'за месяц' : 'this month'}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* ===== CHARTS ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Monthly Visitors Line Chart */}
        <motion.div variants={item}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <LineChartIcon className="w-4 h-4 text-youth" />
                <CardTitle className="text-base">
                  {isRu ? 'Посетители по месяцам' : 'Monthly Visitors'}
                </CardTitle>
              </div>
              <CardDescription className="text-xs">
                {isRu ? 'Динамика посещаемости за год' : 'Traffic dynamics over the year'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyVisitorsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey={isRu ? 'name' : 'nameEn'}
                      tick={{ fontSize: 11 }}
                      stroke="var(--muted-foreground)"
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      stroke="var(--muted-foreground)"
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--popover)',
                        border: '1px solid var(--border)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="visitors"
                      name={isRu ? 'Посетители' : 'Visitors'}
                      stroke="oklch(0.55 0.2 270)"
                      strokeWidth={2.5}
                      dot={{ fill: 'oklch(0.55 0.2 270)', r: 4, strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Event Registrations Bar Chart */}
        <motion.div variants={item}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-youth" />
                <CardTitle className="text-base">
                  {isRu ? 'Регистрации на мероприятия' : 'Event Registrations'}
                </CardTitle>
              </div>
              <CardDescription className="text-xs">
                {isRu ? 'Количество регистраций по мероприятиям' : 'Registration count by event'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={eventRegistrationData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey={isRu ? 'name' : 'nameEn'}
                      tick={{ fontSize: 10 }}
                      stroke="var(--muted-foreground)"
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      angle={-20}
                      textAnchor="end"
                      height={50}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      stroke="var(--muted-foreground)"
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--popover)',
                        border: '1px solid var(--border)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      }}
                    />
                    <Bar
                      dataKey="registrations"
                      name={isRu ? 'Регистрации' : 'Registrations'}
                      fill="oklch(0.55 0.2 270)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ===== ACTIVITY + QUICK ACTIONS + PIPELINE ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Activity Feed */}
        <motion.div variants={item}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-youth" />
                  <CardTitle className="text-base">
                    {isRu ? 'Последняя активность' : 'Recent Activity'}
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {recentActivities.map((activity) => {
                  const Icon = activity.icon
                  return (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className={cn('p-1.5 rounded-lg shrink-0', activity.iconBg)}>
                        <Icon className={cn('w-3.5 h-3.5', activity.iconColor)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm leading-snug">
                          {isRu ? activity.textRu : activity.textEn}
                        </p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <p className="text-xs text-muted-foreground">
                            {isRu ? activity.timeRu : activity.timeEn}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={item}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-youth" />
                <CardTitle className="text-base">
                  {isRu ? 'Быстрые действия' : 'Quick Actions'}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {quickActions.map((action) => {
                const Icon = action.icon
                return (
                  <Button
                    key={action.label}
                    variant="outline"
                    className="w-full justify-start gap-3 h-11 text-sm hover:bg-youth/5 hover:border-youth/20 hover:text-youth transition-colors"
                    onClick={() => setCurrentAdminPage(action.page)}
                  >
                    <Icon className={cn('w-4 h-4', action.color)} />
                    {action.label}
                    <ArrowRight className="w-3 h-3 ml-auto opacity-40" />
                  </Button>
                )
              })}
            </CardContent>
          </Card>
        </motion.div>

        {/* CRM Pipeline Mini-Summary */}
        <motion.div variants={item}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-youth" />
                  <CardTitle className="text-base">
                    {isRu ? 'Воронка CRM' : 'CRM Pipeline'}
                  </CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs gap-1 text-muted-foreground hover:text-youth"
                  onClick={() => setCurrentAdminPage('crm-pipeline')}
                >
                  {isRu ? 'Подробнее' : 'Details'}
                  <ArrowRight className="w-3 h-3" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3.5">
                {pipelineStages.map((stage) => (
                  <div key={isRu ? stage.stageRu : stage.stageEn} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={cn('w-2 h-2 rounded-full shrink-0', stage.color)} />
                        <span className="text-sm">
                          {isRu ? stage.stageRu : stage.stageEn}
                        </span>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">{stage.count}</span>
                    </div>
                    <Progress
                      value={stage.percentage}
                      className="h-1.5"
                    />
                  </div>
                ))}
                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{isRu ? 'Всего в воронке' : 'Total in pipeline'}</span>
                    <span className="font-semibold text-foreground">67</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ===== AI STATS CARD ===== */}
      <motion.div variants={item}>
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="grid grid-cols-1 md:grid-cols-4">
              {/* AI main info */}
              <div className="p-5 md:col-span-2 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-youth/10 shrink-0">
                  <Brain className="w-8 h-8 text-youth" />
                </div>
                <div>
                  <h3 className="font-semibold text-base flex items-center gap-2">
                    {isRu ? 'Статистика ИИ' : 'AI Stats'}
                    <Badge variant="outline" className="text-[10px] font-normal gap-1 border-green-200 text-green-600 bg-green-500/5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      {isRu ? 'Активен' : 'Active'}
                    </Badge>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {isRu ? 'OpenAI GPT-4o — все системы работают' : 'OpenAI GPT-4o — all systems operational'}
                  </p>
                </div>
              </div>

              {/* Queries today */}
              <div className="p-5 border-t md:border-t-0 md:border-l border-border">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span className="text-xs">{isRu ? 'Запросов сегодня' : 'Queries today'}</span>
                </div>
                <p className="text-2xl font-bold tracking-tight">147</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3 text-green-500" />
                  <span className="text-xs text-green-500 font-medium">+18%</span>
                </div>
              </div>

              {/* Avg response time */}
              <div className="p-5 border-t md:border-t-0 md:border-l border-border">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Timer className="w-3.5 h-3.5" />
                  <span className="text-xs">{isRu ? 'Среднее время ответа' : 'Avg response time'}</span>
                </div>
                <p className="text-2xl font-bold tracking-tight">1.2<span className="text-sm font-normal text-muted-foreground ml-1">s</span></p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingDown className="w-3 h-3 text-green-500" />
                  <span className="text-xs text-green-500 font-medium">-0.3s</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
