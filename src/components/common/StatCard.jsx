import { motion } from 'framer-motion'
import { Card, CardContent } from '../ui/Card'

export default function StatCard({ title, value, icon: Icon, color = 'blue' }) {
  const colors = {
    blue: { bg: 'bg-gradient-to-br from-blue-500 to-blue-600', shadow: 'shadow-blue-500/30' },
    green: { bg: 'bg-gradient-to-br from-green-500 to-green-600', shadow: 'shadow-green-500/30' },
    red: { bg: 'bg-gradient-to-br from-red-500 to-red-600', shadow: 'shadow-red-500/30' },
    yellow: { bg: 'bg-gradient-to-br from-yellow-500 to-yellow-600', shadow: 'shadow-yellow-500/30' },
    purple: { bg: 'bg-gradient-to-br from-purple-500 to-purple-600', shadow: 'shadow-purple-500/30' },
    orange: { bg: 'bg-gradient-to-br from-orange-500 to-orange-600', shadow: 'shadow-orange-500/30' },
    indigo: { bg: 'bg-gradient-to-br from-indigo-500 to-indigo-600', shadow: 'shadow-indigo-500/30' },
    emerald: { bg: 'bg-gradient-to-br from-emerald-500 to-emerald-600', shadow: 'shadow-emerald-500/30' },
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03, y: -5, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="h-full"
    >
      <Card className="border-0 shadow-xl hover:shadow-2xl transition-all duration-300 h-full transform hover:-translate-y-1">
        <CardContent className="p-4 md:p-6 h-full flex flex-col">
          <div className="flex-1">
            <p className="text-xs md:text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              {title}
            </p>
            <h3 className="text-2xl md:text-3xl font-bold mt-2 md:mt-3 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text">
              {value}
            </h3>
          </div>
          <div className="mt-4 flex justify-end">
            <motion.div 
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.6, type: 'spring', stiffness: 300 }}
              className={`p-3 md:p-4 rounded-2xl ${colors[color].bg} ${colors[color].shadow} shadow-lg hover:shadow-xl`}
            >
              <Icon className="h-5 w-5 md:h-6 md:w-6 text-white" />
            </motion.div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
