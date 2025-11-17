import { useState, useEffect } from 'react'
import Table from '../../components/ui/Table'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Textarea from '../../components/ui/Textarea'
import { Plus } from 'lucide-react'
import { ticketService } from '../../api/services'
import { toast } from 'react-toastify'
import { useForm } from 'react-hook-form'

export default function SupportTickets() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    fetchTickets()
  }, [])

  const fetchTickets = async () => {
    setLoading(true)
    try {
      const data = await ticketService.getTickets()
      setTickets(data)
    } catch (error) {
      toast.error('Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data) => {
    try {
      await ticketService.createTicket({
        ...data,
        status: 'open',
        createdAt: new Date().toISOString(),
      })
      toast.success('Ticket created successfully')
      setIsModalOpen(false)
      reset()
      fetchTickets()
    } catch (error) {
      toast.error('Failed to create ticket')
    }
  }

  const columns = [
    { accessorKey: 'id', header: 'Ticket ID' },
    { accessorKey: 'title', header: 'Title' },
    { accessorKey: 'customer', header: 'Customer' },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const colors = { open: 'destructive', in_progress: 'warning', closed: 'success' }
        return <Badge variant={colors[row.original.status]}>{row.original.status}</Badge>
      },
    },
    {
      accessorKey: 'priority',
      header: 'Priority',
      cell: ({ row }) => {
        const colors = { high: 'destructive', medium: 'warning', low: 'default' }
        return <Badge variant={colors[row.original.priority]}>{row.original.priority}</Badge>
      },
    },
    { accessorKey: 'assignedTo', header: 'Assigned To' },
    {
      id: 'actions',
      header: 'Actions',
      cell: () => <Button size="sm">View</Button>,
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Support Tickets</h1>
          <p className="text-muted-foreground">Manage customer support requests</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Ticket
        </Button>
      </div>
      <Table columns={columns} data={tickets} />

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          reset()
        }}
        title="Create New Ticket"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit(onSubmit)}>
              Create Ticket
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <div>
            <label className="text-sm font-medium">Title <span className="text-red-500">*</span></label>
            <Input {...register('title', { required: 'Title is required' })} placeholder="Enter ticket title" />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">Customer Name <span className="text-red-500">*</span></label>
            <Input {...register('customer', { required: 'Customer name is required' })} placeholder="Enter customer name" />
            {errors.customer && <p className="text-red-500 text-xs mt-1">{errors.customer.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">Priority <span className="text-red-500">*</span></label>
            <Select {...register('priority', { required: 'Priority is required' })}>
              <option value="">Select priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
            {errors.priority && <p className="text-red-500 text-xs mt-1">{errors.priority.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">Assigned To</label>
            <Input {...register('assignedTo')} placeholder="Assign to team member" />
          </div>
          <div>
            <label className="text-sm font-medium">Description <span className="text-red-500">*</span></label>
            <Textarea {...register('description', { required: 'Description is required' })} placeholder="Describe the issue" rows={4} />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>
        </form>
      </Modal>
    </div>
  )
}
