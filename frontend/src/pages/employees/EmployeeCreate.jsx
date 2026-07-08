import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { employeeService } from '../../services';
import toast from 'react-hot-toast';
import { UserPlus, ArrowLeft, Edit2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { format } from 'date-fns';

const DEPARTMENTS = ['Engineering', 'Human Resources', 'Finance', 'Marketing', 'Sales', 'Operations', 'Legal', 'Design', 'Product', 'Customer Support', 'Administration', 'IT'];

const schema = z.object({
  firstName: z.string().min(1, 'Required').max(50),
  lastName: z.string().min(1, 'Required').max(50),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  department: z.enum(DEPARTMENTS, { errorMap: () => ({ message: 'Select a department' }) }),
  designation: z.string().min(1, 'Required'),
  employmentType: z.enum(['Full-Time', 'Part-Time', 'Contract', 'Intern']),
  joiningDate: z.string().min(1, 'Required'),
  salary: z.string().optional(),
  address: z.object({
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  emergencyContact: z.object({
    name: z.string().optional(),
    relationship: z.string().optional(),
    phone: z.string().optional(),
  }).optional(),
});

const Field = ({ label, error, children }) => (
  <div>
    <label className="form-label">{label}</label>
    {children}
    {error && <p className="form-error">{error}</p>}
  </div>
);

export default function EmployeeCreate() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [isLoadingEmployee, setIsLoadingEmployee] = useState(isEditMode);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { employmentType: 'Full-Time' },
  });

  // Load employee data in edit mode
  useEffect(() => {
    if (!isEditMode) return;
    const fetchEmployee = async () => {
      try {
        const res = await employeeService.getById(id);
        const emp = res.data.data;
        reset({
          firstName: emp.firstName || '',
          lastName: emp.lastName || '',
          email: emp.email || '',
          phone: emp.phone || '',
          department: emp.department || '',
          designation: emp.designation || '',
          employmentType: emp.employmentType || 'Full-Time',
          joiningDate: emp.joiningDate
            ? format(new Date(emp.joiningDate), 'yyyy-MM-dd')
            : '',
          salary: emp.salary ? String(emp.salary) : '',
          address: {
            city: emp.address?.city || '',
            state: emp.address?.state || '',
            country: emp.address?.country || '',
          },
          emergencyContact: {
            name: emp.emergencyContact?.name || '',
            relationship: emp.emergencyContact?.relationship || '',
            phone: emp.emergencyContact?.phone || '',
          },
        });
      } catch (err) {
        toast.error('Failed to load employee data');
        navigate('/employees');
      } finally {
        setIsLoadingEmployee(false);
      }
    };
    fetchEmployee();
  }, [id, isEditMode, reset, navigate]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        salary: data.salary ? parseFloat(data.salary) : undefined,
      };

      if (isEditMode) {
        const res = await employeeService.update(id, payload);
        toast.success(`Employee ${res.data.data.firstName} ${res.data.data.lastName} updated!`);
        navigate(`/employees/${id}`);
      } else {
        const res = await employeeService.create(payload);
        toast.success(`Employee ${res.data.data.fullName} created!`);
        navigate(`/employees/${res.data.data._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || (isEditMode ? 'Failed to update employee' : 'Failed to create employee'));
    }
  };

  if (isLoadingEmployee) return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="skeleton h-8 w-64" />
      <div className="card p-6 space-y-4">
        <div className="skeleton h-6 w-48 mb-4" />
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-10 rounded-xl" />)}
        </div>
      </div>
      <div className="card p-6 space-y-4">
        <div className="skeleton h-6 w-48 mb-4" />
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-10 rounded-xl" />)}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="btn-ghost p-2">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="page-title">{isEditMode ? 'Edit Employee' : 'Add New Employee'}</h1>
          <p className="page-subtitle">
            {isEditMode ? 'Update employee information' : 'Fill in employee details to create a new record'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Personal Info */}
        <div className="card p-6">
          <h2 className="font-bold text-dark-800 dark:text-dark-100 mb-5 pb-3 border-b border-dark-100 dark:border-dark-700">
            Personal Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="First Name *" error={errors.firstName?.message}>
              <input {...register('firstName')} className="form-input" placeholder="John" />
            </Field>
            <Field label="Last Name *" error={errors.lastName?.message}>
              <input {...register('lastName')} className="form-input" placeholder="Doe" />
            </Field>
            <Field label="Email Address *" error={errors.email?.message}>
              <input
                {...register('email')}
                type="email"
                className="form-input"
                placeholder="john@company.com"
                disabled={isEditMode}
                title={isEditMode ? 'Email cannot be changed after creation' : undefined}
              />
            </Field>
            <Field label="Phone Number" error={errors.phone?.message}>
              <input {...register('phone')} className="form-input" placeholder="+1 234 567 8900" />
            </Field>
          </div>
        </div>

        {/* Job Info */}
        <div className="card p-6">
          <h2 className="font-bold text-dark-800 dark:text-dark-100 mb-5 pb-3 border-b border-dark-100 dark:border-dark-700">
            Job Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Department *" error={errors.department?.message}>
              <select {...register('department')} className="form-input">
                <option value="">Select department</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </Field>
            <Field label="Designation *" error={errors.designation?.message}>
              <input {...register('designation')} className="form-input" placeholder="Software Engineer" />
            </Field>
            <Field label="Employment Type" error={errors.employmentType?.message}>
              <select {...register('employmentType')} className="form-input">
                {['Full-Time', 'Part-Time', 'Contract', 'Intern'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Joining Date *" error={errors.joiningDate?.message}>
              <input {...register('joiningDate')} type="date" className="form-input" />
            </Field>
            <Field label="Salary (Annual)" error={errors.salary?.message}>
              <input {...register('salary')} type="number" className="form-input" placeholder="75000" />
            </Field>
          </div>
        </div>

        {/* Address */}
        <div className="card p-6">
          <h2 className="font-bold text-dark-800 dark:text-dark-100 mb-5 pb-3 border-b border-dark-100 dark:border-dark-700">
            Address (Optional)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="City"><input {...register('address.city')} className="form-input" placeholder="New York" /></Field>
            <Field label="State"><input {...register('address.state')} className="form-input" placeholder="NY" /></Field>
            <Field label="Country"><input {...register('address.country')} className="form-input" placeholder="USA" /></Field>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="card p-6">
          <h2 className="font-bold text-dark-800 dark:text-dark-100 mb-5 pb-3 border-b border-dark-100 dark:border-dark-700">
            Emergency Contact (Optional)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Name"><input {...register('emergencyContact.name')} className="form-input" /></Field>
            <Field label="Relationship"><input {...register('emergencyContact.relationship')} className="form-input" /></Field>
            <Field label="Phone"><input {...register('emergencyContact.phone')} className="form-input" /></Field>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-4 justify-end">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : isEditMode ? (
              <><Edit2 className="w-4 h-4" /> Save Changes</>
            ) : (
              <><UserPlus className="w-4 h-4" /> Create Employee</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
