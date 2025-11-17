import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import Table from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Spinner from '../../components/ui/Spinner'
import { useForm } from 'react-hook-form'
import { userService } from '../../api/services'

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm()

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const data = await userService.getUsers()
      setUsers(data)
    } catch (error) {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    {
      accessorKey: 'userId',
      header: 'User ID',
      cell: ({ row }) => row.original.userId || row.original.id || 'N/A',
    },
    {
      accessorKey: 'name',
      header: 'Name',
    },
    {
      accessorKey: 'email',
      header: 'Email',
    },
    {
      accessorKey: 'role',
      header: 'Role',
      cell: ({ row }) => (
        <Badge variant="outline" className="capitalize">
          {row.original.role.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={row.original.status === 'active' ? 'success' : 'destructive'}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleEdit(row.original)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleDelete(row.original.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const handleEdit = (user) => {
    setEditingUser(user)
    setValue('name', user.name)
    setValue('email', user.email)
    setValue('role', user.role)
    setValue('status', user.status)
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this user?')) {
      try {
        await userService.deleteUser(id)
        setUsers(users.filter((u) => u.id !== id || u._id !== id))
        toast.success('User deleted successfully')
      } catch (error) {
        toast.error('Failed to delete user')
      }
    }
  }

  const handleSendInvite = (user) => {
    toast.success(`Invite sent to ${user.email}`)
  }

  const onSubmit = async (data) => {
    try {
      if (editingUser) {
        const updated = await userService.updateUser(editingUser.id || editingUser._id, data)
        setUsers(users.map((u) => ((u.id === editingUser.id || u._id === editingUser._id) ? { ...u, ...updated } : u)))
        toast.success('User updated successfully')
      } else {
        const newUser = await userService.createUser(data)
        setUsers([...users, newUser])
        toast.success('User created successfully')
      }
      setIsModalOpen(false)
      setEditingUser(null)
      reset()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save user')
    }
  }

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
          <h1 className="text-3xl font-bold">User Management</h1>
          <p className="text-muted-foreground">Manage system users and their roles</p>
        </div>
        <button
          onClick={() => {
            setEditingUser(null)
            reset()
            setIsModalOpen(true)
          }}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
        >
          <Plus className="h-5 w-5" />
          Add New User
        </button>
      </div>

      <Table columns={columns} data={users} searchPlaceholder="Search users..." />

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingUser(null)
          reset()
        }}
        title={editingUser ? 'Edit User' : 'Add New User'}
        footer={
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false)
                setEditingUser(null)
                reset()
              }}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit(onSubmit)}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              {editingUser ? 'Update User' : 'Create User'}
            </button>
          </div>
        }
      >
        <form className="space-y-4">
          <div>
            <label className="text-sm font-medium">Name <span className="text-red-500">*</span></label>
            <Input {...register('name', { required: 'Name is required' })} placeholder="Enter name" />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">Email <span className="text-red-500">*</span></label>
            <Input {...register('email', { 
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address'
              }
            })} type="email" placeholder="Enter email" />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>
          {!editingUser && (
            <div>
              <label className="text-sm font-medium">Password <span className="text-red-500">*</span></label>
              <Input {...register('password', { 
                required: !editingUser ? 'Password is required' : false,
                minLength: { value: 6, message: 'Password must be at least 6 characters' }
              })} type="password" placeholder="Enter password" />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>
          )}
          <div>
            <label className="text-sm font-medium">Role <span className="text-red-500">*</span></label>
            <Select {...register('role', { required: 'Role is required' })}>
              <option value="">Select role</option>
              <option value="admin">Admin</option>
              <option value="credit_manager">Credit Manager</option>
              <option value="collections">Collections</option>
              <option value="support">Support</option>
              <option value="verifier">Verifier</option>
              <option value="shopkeeper">Shopkeeper</option>
            </Select>
            {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">Status</label>
            <Select {...register('status')}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
        </form>
      </Modal>
    </div>
  )
}
