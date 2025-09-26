import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PaymentModal } from '@/components/admin/payment-modal';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar, CheckCircle, Clock, DollarSign, LogOut } from 'lucide-react';

interface EmployeeAuthContextType {
  employee: any;
  logout: () => void;
}

interface Appointment {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  serviceType: string;
  appointmentDate: string;
  appointmentTime: string;
  notes?: string;
  status: string;
  amountPaid?: number;
  paymentCurrency?: string;
  createdAt: string;
}

export default function EmployeeDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [paymentModal, setPaymentModal] = useState<{
    isOpen: boolean;
    appointmentId: string;
    customerName: string;
    serviceType: string;
  }>({
    isOpen: false,
    appointmentId: '',
    customerName: '',
    serviceType: ''
  });

  // Mock employee auth - replace with actual auth context
  const employee = JSON.parse(localStorage.getItem('employee_user') || '{}');
  const token = localStorage.getItem('employee_token');

  const { data: appointments, isLoading } = useQuery<Appointment[]>({
    queryKey: ['/api/employee/appointments'],
    queryFn: async () => {
      const response = await fetch('/api/employee/appointments', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Failed to fetch appointments');
      return response.json();
    },
    enabled: !!token
  });

  const { data: stats } = useQuery({
    queryKey: ['/api/employee/stats'],
    queryFn: async () => {
      const response = await fetch('/api/employee/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Failed to fetch stats');
      return response.json();
    },
    enabled: !!token
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, amountPaid, paymentCurrency }: { 
      id: string; 
      status: string; 
      amountPaid?: number; 
      paymentCurrency?: string;
    }) => {
      const response = await fetch(`/api/employee/appointments/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status, amountPaid, paymentCurrency }),
      });
      if (!response.ok) throw new Error('Error updating status');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/employee/appointments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/employee/stats'] });
      toast({ title: 'Estado actualizado correctamente' });
    },
    onError: () => {
      toast({ title: 'Error al actualizar el estado', variant: 'destructive' });
    },
  });

  const handlePaymentConfirm = async (amount: number, currency: string) => {
    try {
      await updateStatusMutation.mutateAsync({
        id: paymentModal.appointmentId,
        status: 'completed',
        amountPaid: amount,
        paymentCurrency: currency
      });
      setPaymentModal({ isOpen: false, appointmentId: '', customerName: '', serviceType: '' });
    } catch (error) {
      console.error('Error confirming payment:', error);
    }
  };

  const openPaymentModal = (appointmentId: string, customerName: string, serviceType: string) => {
    setPaymentModal({
      isOpen: true,
      appointmentId,
      customerName,
      serviceType
    });
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/employee/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('employee_token');
      localStorage.removeItem('employee_user');
      window.location.href = '/admin/login';
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'secondary',
      confirmed: 'default',
      completed: 'default',
      cancelled: 'destructive',
    } as const;

    const labels = {
      pending: 'Pendiente',
      confirmed: 'Confirmada',
      completed: 'Completada',
      cancelled: 'Cancelada',
    };

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
        {labels[status as keyof typeof labels] || status}
      </Badge>
    );
  };

  if (!token) {
    window.location.href = '/admin/login';
    return null;
  }

  if (isLoading) {
    return <div className="text-center py-8">Cargando citas...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Panel de Empleado</h1>
            <p className="text-purple-200">Bienvenido, {employee.username}</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Cerrar Sesión
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-blue-400" />
              <div className="ml-4">
                <p className="text-sm font-medium text-purple-200">Total Citas</p>
                <p className="text-2xl font-bold text-white">{stats?.totalAppointments || 0}</p>
              </div>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-400" />
              <div className="ml-4">
                <p className="text-sm font-medium text-purple-200">Completadas</p>
                <p className="text-2xl font-bold text-white">{stats?.completedAppointments || 0}</p>
              </div>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-yellow-400" />
              <div className="ml-4">
                <p className="text-sm font-medium text-purple-200">Ingresos</p>
                <p className="text-2xl font-bold text-white">${stats?.totalRevenue || '0.00'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Appointments Table */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg border border-white/20 overflow-hidden">
          <div className="p-6 border-b border-white/20">
            <h3 className="text-lg font-semibold text-white">Mis Citas</h3>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/20">
                  <TableHead className="text-purple-200">Cliente</TableHead>
                  <TableHead className="text-purple-200">Contacto</TableHead>
                  <TableHead className="text-purple-200">Servicio</TableHead>
                  <TableHead className="text-purple-200">Fecha</TableHead>
                  <TableHead className="text-purple-200">Hora</TableHead>
                  <TableHead className="text-purple-200">Estado</TableHead>
                  <TableHead className="text-purple-200">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments?.map((appointment) => (
                  <TableRow key={appointment.id} className="border-white/20">
                    <TableCell className="font-medium text-white">
                      {appointment.customerName}
                    </TableCell>
                    <TableCell className="text-purple-200">
                      <div className="text-sm">
                        <div>{appointment.customerPhone}</div>
                        {appointment.customerEmail && (
                          <div className="text-purple-300">{appointment.customerEmail}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-white">{appointment.serviceType}</TableCell>
                    <TableCell className="text-white">
                      {format(new Date(appointment.appointmentDate), 'dd/MM/yyyy', { locale: es })}
                    </TableCell>
                    <TableCell className="text-white">{appointment.appointmentTime}</TableCell>
                    <TableCell>{getStatusBadge(appointment.status)}</TableCell>
                    <TableCell>
                      <Select
                        value={appointment.status}
                        onValueChange={(status) => {
                          if (status === 'completed') {
                            openPaymentModal(appointment.id, appointment.customerName, appointment.serviceType);
                          } else {
                            updateStatusMutation.mutate({ id: appointment.id, status });
                          }
                        }}
                      >
                        <SelectTrigger className="w-32 bg-slate-700 border-slate-600 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-700 border-slate-600">
                          <SelectItem value="pending" className="text-white">Pendiente</SelectItem>
                          <SelectItem value="confirmed" className="text-white">Confirmada</SelectItem>
                          <SelectItem value="completed" className="text-white">Completada</SelectItem>
                          <SelectItem value="cancelled" className="text-white">Cancelada</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <PaymentModal
          isOpen={paymentModal.isOpen}
          onClose={() => setPaymentModal({ isOpen: false, appointmentId: '', customerName: '', serviceType: '' })}
          onConfirm={handlePaymentConfirm}
          customerName={paymentModal.customerName}
          serviceType={paymentModal.serviceType}
          isEmployeeView={true}
          currentEmployeeId={employee.id}
        />
      </div>
    </div>
  );
}