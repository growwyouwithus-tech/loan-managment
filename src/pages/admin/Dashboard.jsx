import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { 
  DollarSign, TrendingUp, FileText, 
  Users, Clock, XCircle, Bell
} from 'lucide-react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import StatCard from '../../components/common/StatCard'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import notificationStore from '../../store/notificationStore'
import loanStore from '../../store/loanStore'
import { useEffect, useState } from 'react'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { notifications, getRecentNotifications, markAsRead, updateNotifications } = notificationStore()
  const { 
    loans, 
    pendingLoans, 
    verifiedLoans, 
    approvedLoans, 
    activeLoans, 
    completedLoans 
  } = loanStore()
  
  // Calculate actual stats from loan store
  const stats = {
    totalLoans: loans.length,
    activeLoans: activeLoans.length,
    overdueAmount: activeLoans
      .filter(loan => loan.status === 'Overdue')
      .reduce((sum, loan) => sum + (loan.loanAmount || 0), 0),
    npaPercentage: activeLoans.length > 0 
      ? ((activeLoans.filter(loan => loan.status === 'Overdue').length / activeLoans.length) * 100).toFixed(1)
      : 0,
    totalDisbursed: approvedLoans.reduce((sum, loan) => sum + (loan.loanAmount || 0), 0),
    totalCollected: completedLoans.reduce((sum, loan) => sum + (loan.loanAmount || 0), 0),
    pendingApprovals: verifiedLoans.length,
    kycPending: pendingLoans.filter(loan => loan.kycStatus !== 'verified').length
  }
  
  // Calculate chart data from actual loans
  const getDisbursementData = () => {
    const last7Days = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      
      const dayLoans = approvedLoans.filter(loan => {
        const loanDate = new Date(loan.approvedDate || loan.createdAt)
        return loanDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) === dateStr
      })
      
      last7Days.push({
        date: dateStr,
        amount: dayLoans.reduce((sum, loan) => sum + (loan.loanAmount || 0), 0)
      })
    }
    return last7Days
  }
  
  const getCollectionData = () => {
    const last7Days = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      
      const dayCollections = completedLoans.filter(loan => {
        const loanDate = new Date(loan.completedDate || loan.updatedAt)
        return loanDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) === dateStr
      })
      
      last7Days.push({
        date: dateStr,
        amount: dayCollections.reduce((sum, loan) => sum + (loan.loanAmount || 0), 0)
      })
    }
    return last7Days
  }
  
  const getLoansByStatusData = () => {
    return [
      { name: 'Pending', value: pendingLoans.length, color: '#f59e0b' },
      { name: 'Verified', value: verifiedLoans.length, color: '#3b82f6' },
      { name: 'Approved', value: approvedLoans.length, color: '#10b981' },
      { name: 'Active', value: activeLoans.length, color: '#8b5cf6' },
      { name: 'Completed', value: completedLoans.length, color: '#6b7280' }
    ]
  }
  
  useEffect(() => {
    updateNotifications(loans, activeLoans)
  }, [loans, activeLoans, updateNotifications])
  
  const recentNotifications = getRecentNotifications(5)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your loan management system</p>
        </div>
        <div className="flex gap-2">
          <Button variant="success" onClick={() => navigate('/admin/verified-loans')}>
            Approve Loan
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Loans"
          value={stats.totalLoans}
          icon={FileText}
          color="blue"
        />
        <StatCard
          title="Active Loans"
          value={stats.activeLoans}
          icon={Clock}
          color="green"
        />
        <StatCard
          title="Overdue Amount"
          value={`₹${stats.overdueAmount.toLocaleString()}`}
          icon={XCircle}
          color="red"
        />
        <StatCard
          title="NPA Percentage"
          value={`${stats.npaPercentage}%`}
          icon={TrendingUp}
          color="yellow"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Disbursed"
          value={`₹${stats.totalDisbursed.toLocaleString()}`}
          icon={DollarSign}
          color="purple"
        />
        <StatCard
          title="Total Collected"
          value={`₹${stats.totalCollected.toLocaleString()}`}
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="Pending Approvals"
          value={stats.pendingApprovals}
          icon={Clock}
          color="orange"
        />
        <StatCard
          title="KYC Pending"
          value={stats.kycPending}
          icon={Users}
          color="blue"
        />
      </div>

      {/* Recent Notifications */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Recent Notifications
              </CardTitle>
              <CardDescription>Latest loan activities and alerts</CardDescription>
            </div>
            {recentNotifications.length > 0 && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/admin/notifications')}
              >
                View All
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {recentNotifications.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No recent notifications</p>
            ) : (
              <div className="space-y-3">
                {recentNotifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      !notif.read ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => !notif.read && markAsRead(notif.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-sm">{notif.title}</p>
                          {!notif.read && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{notif.message}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(notif.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <Badge 
                        variant={
                          notif.severity === 'high' ? 'destructive' : 
                          notif.severity === 'medium' ? 'warning' : 
                          notif.type === 'success' ? 'success' : 'default'
                        }
                        className="text-xs"
                      >
                        {notif.type}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Disbursements Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Disbursements (Last 7 Days)</CardTitle>
              <CardDescription>Daily loan disbursement trends</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={getDisbursementData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Collections Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Collections (Last 7 Days)</CardTitle>
              <CardDescription>Daily collection trends</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={getCollectionData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="amount" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Loans by Status & Recent Loans */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Loans by Status Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Loans by Status</CardTitle>
              <CardDescription>Distribution of loan statuses</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={getLoansByStatusData()}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {getLoansByStatusData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Loans */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader>
              <CardTitle>Recent Loans</CardTitle>
              <CardDescription>Latest loan applications and updates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {loans.slice(0, 5).map((loan) => (
                  <div
                    key={loan.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{loan.id}</p>
                        <Badge
                          variant={
                            loan.status === 'Active'
                              ? 'success'
                              : loan.status === 'Overdue'
                              ? 'destructive'
                              : loan.status === 'Pending'
                              ? 'warning'
                              : 'default'
                          }
                        >
                          {loan.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {loan.clientName || 'Unknown'} • {loan.shopkeeperName || 'Unknown'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">₹{(loan.loanAmount || 0).toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">
                        {loan.tenure || 12} months @ {loan.interestRate || 10}%
                      </p>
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
