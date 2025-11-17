import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { DollarSign, FileText, Users, TrendingUp, Clock, CheckCircle, CalendarCheck, Clock3, CheckCircle2 } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import StatCard from '../../components/common/StatCard'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'

const mockData = {
  totalLoans: 25,
  activeLoans: 8,
  todayCollections: 45000,
  availableCredit: 320000,
  commission: 12500,
  customers: 42,
  monthlyEmiCollection: 125,
  pendingEmis: 28,
  collectedEmis: 97,
}

const collectionData = [
  { date: '01', amount: 35000 },
  { date: '02', amount: 42000 },
  { date: '03', amount: 38000 },
  { date: '04', amount: 45000 },
  { date: '05', amount: 41000 },
  { date: '06', amount: 48000 },
  { date: '07', amount: 45000 },
]

const recentLoans = [
  { id: 'LN001', customer: 'Priya Patel', amount: 50000, status: 'active', dueDate: '2024-02-15' },
  { id: 'LN002', customer: 'Vikram Singh', amount: 100000, status: 'overdue', dueDate: '2024-01-01' },
  { id: 'LN003', customer: 'Amit Kumar', amount: 30000, status: 'pending', dueDate: null },
]

export default function ShopkeeperDashboard() {
  const navigate = useNavigate()
  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header - Mobile Optimized */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#25D366]">
          Dashboard
        </h1>
        <p className="text-sm md:text-base text-muted-foreground mt-1">Welcome back! Here's your overview</p>
      </div>

      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Loans"
          value={mockData.totalLoans}
          icon={FileText}
          color="blue"
        />
        <StatCard
          title="Active Loans"
          value={mockData.activeLoans}
          icon={CheckCircle}
          color="green"
        />
        <StatCard
          title="Today's Collections"
          value={mockData.todayCollections.toLocaleString()}
          icon={DollarSign}
          color="purple"
        />
        <StatCard
          title="Available Credit"
          value={mockData.availableCredit.toLocaleString()}
          icon={TrendingUp}
          color="orange"
        />
        <StatCard
          title="Commission Earned"
          value={mockData.commission.toLocaleString()}
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="Total Customers"
          value={mockData.customers}
          icon={Users}
          color="blue"
        />
      </div>

      {/* EMI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Monthly EMI Collection"
          value={mockData.monthlyEmiCollection.toLocaleString()}
          icon={CalendarCheck}
          color="indigo"
        />
        <StatCard
          title="Pending EMIs"
          value={mockData.pendingEmis}
          icon={Clock3}
          color="red"
        />
        <StatCard
          title="Collected EMIs"
          value={mockData.collectedEmis}
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Collections Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Collections (Last 7 Days)</CardTitle>
              <CardDescription>Daily collection trends</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={collectionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Loans */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Recent Loans</CardTitle>
              <CardDescription>Latest loan applications</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentLoans.map((loan) => (
                  <div
                    key={loan.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{loan.id}</p>
                        <Badge
                          variant={
                            loan.status === 'active'
                              ? 'success'
                              : loan.status === 'overdue'
                              ? 'destructive'
                              : 'warning'
                          }
                        >
                          {loan.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{loan.customer}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">₹{loan.amount.toLocaleString()}</p>
                      {loan.dueDate && (
                        <p className="text-sm text-muted-foreground">Due: {loan.dueDate}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
