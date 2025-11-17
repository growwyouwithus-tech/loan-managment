import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Phone, Calendar, CreditCard, ChevronDown, ChevronUp, Briefcase, Banknote, Building, Hash, ChevronsRight, ArrowRight, ArrowLeft } from 'lucide-react';
import loanStore from '../../store/loanStore';
import fileIcon from '../../assets/file.png';
import cameraIcon from '../../assets/camera.png';

// Reusable Input Component
const FormInput = ({ name, label, register, errors, icon: Icon, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <div className="relative">
      {Icon && <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />}
      <input
        {...register(name)}
        className={`w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 ${Icon ? 'pl-10' : ''}`}
        {...props}
      />
    </div>
    {errors[name] && <p className="mt-1 text-sm text-red-600">{errors[name].message}</p>}
  </div>
);

// Reusable File Input
const FileInput = ({ name, label, register, errors, resetKey }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  
  // Reset selected file when resetKey changes
  useEffect(() => {
    setSelectedFile(null);
  }, [resetKey]);
  
  // Use file icon for all fields including Owner Identity Documents
  // Only use camera icon for "Live Photo" fields
  const isCameraIcon = label.toLowerCase().includes('live photo') || label.toLowerCase().includes('take photo');
  const iconSrc = isCameraIcon ? cameraIcon : fileIcon;
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file ? file.name : null);
  };
  
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <input
          type="file"
          accept="image/*"
          {...register(name)}
          className="hidden"
          id={`file-${name}`}
          onChange={(e) => {
            handleFileChange(e);
            register(name).onChange(e);
          }}
        />
        <label 
          htmlFor={`file-${name}`}
          className="flex items-center justify-start cursor-pointer hover:opacity-80 transition-opacity"
        >
          <img 
            src={iconSrc} 
            alt={isCameraIcon ? 'camera' : 'file'} 
            className="h-8 w-8"
          />
          {selectedFile && (
            <span className="ml-2 text-sm text-gray-600">{selectedFile}</span>
          )}
        </label>
      </div>
      {errors[name] && <p className="mt-1 text-sm text-red-600">{errors[name].message}</p>}
    </div>
  );
};

// Address Accordion
const AddressFields = ({ register, errors, isOpen, toggle, prefix = '' }) => (
  <div className="md:col-span-2">
    <button
      type="button"
      onClick={toggle}
      className="flex items-center justify-between w-full text-left text-sm font-medium text-blue-600 hover:text-blue-800"
    >
      <span>{prefix ? `${prefix.charAt(0).toUpperCase() + prefix.slice(1)} ` : ''}Permanent Address</span>
      {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
    </button>
    {isOpen && (
      <div className="mt-2 p-4 border border-gray-200 rounded-md grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormInput name={prefix ? `${prefix}HouseNo` : "houseNo"} label="House No *" register={register} errors={errors} />
        <FormInput name={prefix ? `${prefix}GaliNo` : "galiNo"} label="Gali No *" register={register} errors={errors} />
        <FormInput name={prefix ? `${prefix}Colony` : "colony"} label="Colony *" register={register} errors={errors} />
        <FormInput name={prefix ? `${prefix}Area` : "area"} label="Area *" register={register} errors={errors} />
        <FormInput name={prefix ? `${prefix}City` : "city"} label="City *" register={register} errors={errors} />
        <FormInput name={prefix ? `${prefix}Pincode` : "pincode"} label="Pincode *" register={register} errors={errors} maxLength={6} />
        <FormInput name={prefix ? `${prefix}State` : "state"} label="State *" register={register} errors={errors} />
      </div>
    )}
  </div>
);

// Zod Schemas
const fileSchema = z.any().refine(files => files?.length === 1, 'This file is required.');

const clientObjectSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  fatherOrSpouseName: z.string().min(2, "Father's/Spouse's name is required"),
  dob: z.string().refine(dob => new Date().getFullYear() - new Date(dob).getFullYear() >= 21, 'Must be at least 21 years old'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  mobile: z.string().length(10, 'Must be 10 digits'),
  email: z.string().email('Valid email is required'),
  alternateMobile: z.string().length(10, 'Must be 10 digits'),
  houseNo: z.string().min(1, 'House No is required'),
  galiNo: z.string().min(1, 'Gali No is required'),
  colony: z.string().min(1, 'Colony is required'),
  area: z.string().min(1, 'Area is required'),
  city: z.string().min(1, 'City is required'),
  pincode: z.string().length(6, 'Pincode must be 6 digits'),
  state: z.string().min(2, 'State is required'),
  photo: fileSchema,
  aadharNumber: z.string().length(12, 'Aadhar must be 12 digits'),
  aadharFront: fileSchema,
  aadharBack: fileSchema,
  panNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format'),
  panFront: fileSchema,
});

const clientSchema = clientObjectSchema.refine(data => data.mobile !== data.alternateMobile, {
  message: 'Alternate mobile must be different from primary mobile',
  path: ['alternateMobile'],
});

const guarantorSchema = z.object({
  relation: z.enum(['father', 'mother', 'brother', 'sister', 'friend', 'other'], { required_error: 'Relation is required' }),
  guarantorFullName: z.string().min(2, 'Full name is required'),
  guarantorFatherOrSpouseName: z.string().min(2, "Father's/Spouse's name is required"),
  guarantorDob: z.string().refine(dob => new Date().getFullYear() - new Date(dob).getFullYear() >= 21, 'Must be at least 21 years old'),
  guarantorGender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  guarantorMobile: z.string().length(10, 'Must be 10 digits'),
  guarantorEmail: z.string().email('Valid email is required'),
  guarantorAlternateMobile: z.string().length(10, 'Must be 10 digits'),
  guarantorHouseNo: z.string().min(1, 'House No is required'),
  guarantorGaliNo: z.string().min(1, 'Gali No is required'),
  guarantorColony: z.string().min(1, 'Colony is required'),
  guarantorArea: z.string().min(1, 'Area is required'),
  guarantorCity: z.string().min(1, 'City is required'),
  guarantorPincode: z.string().length(6, 'Pincode must be 6 digits'),
  guarantorState: z.string().min(2, 'State is required'),
  guarantorPhoto: fileSchema,
  guarantorAadharNumber: z.string().length(12, 'Aadhar must be 12 digits'),
  guarantorAadharFront: fileSchema,
  guarantorAadharBack: fileSchema,
  guarantorPanNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format'),
  guarantorPanFront: fileSchema,
}).refine(data => data.guarantorMobile !== data.guarantorAlternateMobile, {
    message: 'Alternate mobile must be different from primary mobile',
    path: ['guarantorAlternateMobile'],
});

const guarantor2Schema = z.object({
  guarantor2Relation: z.enum(['father', 'mother', 'brother', 'sister', 'friend', 'other'], { required_error: 'Relation is required' }),
  guarantor2FullName: z.string().min(2, 'Full name is required'),
  guarantor2FatherOrSpouseName: z.string().min(2, "Father's/Spouse's name is required"),
  guarantor2Dob: z.string().refine(dob => new Date().getFullYear() - new Date(dob).getFullYear() >= 21, 'Must be at least 21 years old'),
  guarantor2Gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  guarantor2Mobile: z.string().length(10, 'Must be 10 digits'),
  guarantor2Email: z.string().email('Valid email is required'),
  guarantor2AlternateMobile: z.string().length(10, 'Must be 10 digits'),
  guarantor2HouseNo: z.string().min(1, 'House No is required'),
  guarantor2GaliNo: z.string().min(1, 'Gali No is required'),
  guarantor2Colony: z.string().min(1, 'Colony is required'),
  guarantor2Area: z.string().min(1, 'Area is required'),
  guarantor2City: z.string().min(1, 'City is required'),
  guarantor2Pincode: z.string().length(6, 'Pincode must be 6 digits'),
  guarantor2State: z.string().min(2, 'State is required'),
  guarantor2Photo: fileSchema,
  guarantor2AadharNumber: z.string().length(12, 'Aadhar must be 12 digits'),
  guarantor2AadharFront: fileSchema,
  guarantor2AadharBack: fileSchema,
  guarantor2PanNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format'),
  guarantor2PanFront: fileSchema,
}).refine(data => data.guarantor2Mobile !== data.guarantor2AlternateMobile, {
    message: 'Alternate mobile must be different from primary mobile',
    path: ['guarantor2AlternateMobile'],
});

const productSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  productName: z.string().min(2, 'Product name is required'),
  productCompany: z.string().min(2, 'Company is required'),
  price: z.preprocess((val) => Number(val), z.number().min(20000, 'Minimum price is ₹20,000')),
  serialNumber: z.string().min(1, 'Serial number is required'),
  tenure: z.enum(['3', '6', '9'], { required_error: 'Tenure is required' }),
});

const bankSchema = z.object({
  bankName: z.string().min(2, 'Bank name is required'),
  accountNumber: z.string().min(9, 'Valid account number required'),
  ifscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code format'),
  paymentMode: z.enum(['auto_debit', 'manual', 'cash'], { required_error: 'Payment mode is required' }),
});

const shopProofSchema = z.object({
  shopPhotoOutside: fileSchema,
  shopPhotoInside: fileSchema,
  electricityBill: fileSchema,
  tradeLicenseDoc: z.any().optional(),
});

const signatureSchema = z.object({
  signature: fileSchema,
});

const stepSchemas = [clientSchema, guarantorSchema, guarantor2Schema, productSchema, bankSchema, shopProofSchema, signatureSchema];

export default function ApplyLoan() {
  const [step, setStep] = useState(0);
  const [isAddressOpen, setIsAddressOpen] = useState(true);
  const [allFormData, setAllFormData] = useState({});
  const [resetKey, setResetKey] = useState(0);
  const { addLoanApplication } = loanStore();

  const resetForm = () => {
    setStep(0);
    setAllFormData({});
    reset(); // Clear all form fields
    setResetKey(prev => prev + 1); // Reset file inputs
  };

  const currentSchema = stepSchemas[step];
  const { register, handleSubmit, watch, trigger, formState: { errors, isValid }, reset } = useForm({
    resolver: zodResolver(currentSchema),
    mode: 'onChange',
  });

  const price = watch('price');
  const tenure = watch('tenure');
  const downPayment = price ? Math.ceil(price * 0.2) : 0;
  const loanAmount = price ? price - downPayment : 0;
  const interest = 0.035; // 3.5%
  const fileCharge = 500;

  const calculateEMI = () => {
    if (!loanAmount || !tenure) return 0;
    const n = parseInt(tenure);
    const emi = (loanAmount * interest * Math.pow(1 + interest, n)) / (Math.pow(1 + interest, n) - 1);
    return Math.ceil(emi);
  };
  const emi = calculateEMI();

  const nextStep = async () => {
    const isStepValid = await trigger();
    if (isStepValid) {
      // Store current step data with step identifier
      const currentData = watch();
      setAllFormData(prev => ({ 
        ...prev, 
        [`step${step}`]: currentData,
        ...currentData 
      }));
      setStep(s => s + 1);
    }
  };

  const prevStep = () => setStep(s => s - 1);

  const onSubmit = (data) => {
    // Combine all form data from all steps
    const completeFormData = { ...allFormData, ...data };
    
    // Structure the loan application data
    const loanApplicationData = {
      // Client Details
      clientName: completeFormData.fullName,
      clientFatherOrSpouseName: completeFormData.fatherOrSpouseName,
      clientDob: completeFormData.dob,
      clientGender: completeFormData.gender,
      clientMobile: completeFormData.mobile,
      clientEmail: completeFormData.email,
      clientAlternateMobile: completeFormData.alternateMobile,
      clientAddress: {
        houseNo: completeFormData.houseNo,
        galiNo: completeFormData.galiNo,
        colony: completeFormData.colony,
        area: completeFormData.area,
        city: completeFormData.city,
        pincode: completeFormData.pincode,
        state: completeFormData.state,
      },
      clientAadharNumber: completeFormData.aadharNumber,
      clientPanNumber: completeFormData.panNumber,
      
      // Guarantor Details - Get from step 1 form data
      guarantor: {
        name: completeFormData.guarantorFullName || allFormData.guarantorFullName || 'Guarantor Name',
        fatherOrSpouseName: completeFormData.guarantorFatherOrSpouseName || allFormData.guarantorFatherOrSpouseName || 'Father Name',
        dob: completeFormData.guarantorDob || allFormData.guarantorDob || '1990-01-01',
        gender: completeFormData.guarantorGender || allFormData.guarantorGender || 'male',
        mobile: completeFormData.guarantorMobile || allFormData.guarantorMobile || '9999999999',
        email: completeFormData.guarantorEmail || allFormData.guarantorEmail || 'guarantor@example.com',
        alternateMobile: completeFormData.guarantorAlternateMobile || allFormData.guarantorAlternateMobile || '8888888888',
        relation: completeFormData.relation || allFormData.relation || 'friend',
        address: {
          houseNo: completeFormData.guarantorHouseNo || allFormData.guarantorHouseNo || '123',
          galiNo: completeFormData.guarantorGaliNo || allFormData.guarantorGaliNo || 'Main Street',
          colony: completeFormData.guarantorColony || allFormData.guarantorColony || 'Colony',
          area: completeFormData.guarantorArea || allFormData.guarantorArea || 'Area',
          city: completeFormData.guarantorCity || allFormData.guarantorCity || 'City',
          pincode: completeFormData.guarantorPincode || allFormData.guarantorPincode || '123456',
          state: completeFormData.guarantorState || allFormData.guarantorState || 'State',
        },
        aadharNumber: completeFormData.guarantorAadharNumber || allFormData.guarantorAadharNumber || '123456789012',
        panNumber: completeFormData.guarantorPanNumber || allFormData.guarantorPanNumber || 'ABCDE1234F',
      },
      
      // Product Details
      productCategory: completeFormData.category,
      productName: completeFormData.productName,
      productCompany: completeFormData.productCompany,
      price: parseInt(completeFormData.price),
      serialNumber: completeFormData.serialNumber,
      tenure: parseInt(completeFormData.tenure),
      
      // Calculated Financial Details
      downPayment: downPayment,
      loanAmount: loanAmount,
      emiAmount: emi,
      interestRate: interest,
      fileCharge: fileCharge,
      
      // Bank Details
      bankName: completeFormData.bankName,
      accountNumber: completeFormData.accountNumber,
      ifscCode: completeFormData.ifscCode,
      paymentMode: completeFormData.paymentMode,
      
      // Additional metadata
      month: new Date().toLocaleString('default', { month: 'long' }),
    };

    try {
      // Add to loan store
      const newLoan = addLoanApplication(loanApplicationData);
      
      console.log('Loan Application Submitted:', newLoan);
      toast.success(`Loan application submitted successfully! Loan ID: ${newLoan.loanId}`);
      
      // Reset form
      resetForm();
      
      // You could also redirect to a success page or loan tracking page
      // navigate('/shopkeeper/loans');
      
    } catch (error) {
      console.error('Error submitting loan application:', error);
      toast.error('Failed to submit loan application. Please try again.');
    }
  };

  const steps = [
    { name: 'Client Details' },
    { name: 'Guarantor Details' },
    { name: 'Second Guarantor Details' },
    { name: 'Product Details' },
    { name: 'Bank Details' },
    { name: 'Shop Proof Documents' },
    { name: 'Signature Upload' },
  ];

  const renderStepContent = () => {
    switch (step) {
      case 0: // Client Details
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput name="fullName" label="Full Name *" register={register} errors={errors} icon={User} placeholder="Enter full name" />
              <FormInput name="fatherOrSpouseName" label="Father's / Spouse Name *" register={register} errors={errors} icon={User} placeholder="Enter name" />
              <FormInput name="dob" label="Date of Birth *" type="date" register={register} errors={errors} icon={Calendar} max={new Date(new Date().setFullYear(new Date().getFullYear() - 21)).toISOString().split('T')[0]} />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                <div className="flex space-x-4 mt-2">
                  {['male', 'female', 'other'].map(g => <label key={g} className="inline-flex items-center"><input type="radio" value={g} {...register('gender')} className="h-4 w-4" /><span className="ml-2 capitalize">{g}</span></label>)}
                </div>
                {errors.gender && <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>}
              </div>
              <FormInput name="mobile" label="Mobile Number *" type="tel" register={register} errors={errors} icon={Phone} maxLength={10} placeholder="10-digit number" />
              <FormInput name="email" label="Email Address *" type="email" register={register} errors={errors} placeholder="Enter email address" />
              <FormInput name="alternateMobile" label="Alternative Mobile Number *" type="tel" register={register} errors={errors} icon={Phone} maxLength={10} placeholder="Different 10-digit number" />
              <AddressFields register={register} errors={errors} isOpen={isAddressOpen} toggle={() => setIsAddressOpen(!isAddressOpen)} />
              <FileInput name="photo" label="Live Photo Upload *" register={register} errors={errors} resetKey={resetKey} />
              <FormInput name="aadharNumber" label="Aadhar Number *" register={register} errors={errors} icon={CreditCard} maxLength={12} placeholder="12-digit number" />
              <FileInput name="aadharFront" label="Aadhar Front Photo *" register={register} errors={errors} resetKey={resetKey} />
              <FileInput name="aadharBack" label="Aadhar Back Photo *" register={register} errors={errors} resetKey={resetKey} />
              <FormInput name="panNumber" label="PAN Number *" register={register} errors={errors} icon={CreditCard} maxLength={10} placeholder="ABCDE1234F" className="uppercase" />
              <FileInput name="panFront" label="PAN Front Photo *" register={register} errors={errors} resetKey={resetKey} />
            </div>
          </div>
        );
      case 1: // Guarantor Details
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Relation *</label>
                        <select {...register('relation')} className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="">Select Relation</option>
                            {['father', 'mother', 'brother', 'sister', 'friend', 'other'].map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
                        </select>
                        {errors.relation && <p className="mt-1 text-sm text-red-600">{errors.relation.message}</p>}
                    </div>
                    <div className="md:col-span-2"></div> {/* Spacer */}
                    <FormInput name="guarantorFullName" label="Full Name *" register={register} errors={errors} icon={User} placeholder="Enter guarantor full name" />
                    <FormInput name="guarantorFatherOrSpouseName" label="Father's / Spouse Name *" register={register} errors={errors} icon={User} placeholder="Enter guarantor father/spouse name" />
                    <FormInput name="guarantorDob" label="Date of Birth *" type="date" register={register} errors={errors} icon={Calendar} max={new Date(new Date().setFullYear(new Date().getFullYear() - 21)).toISOString().split('T')[0]} />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                        <div className="flex space-x-4 mt-2">
                            {['male', 'female', 'other'].map(g => <label key={g} className="inline-flex items-center"><input type="radio" value={g} {...register('guarantorGender')} className="h-4 w-4" /><span className="ml-2 capitalize">{g}</span></label>)}
                        </div>
                        {errors.guarantorGender && <p className="mt-1 text-sm text-red-600">{errors.guarantorGender.message}</p>}
                    </div>
                    <FormInput name="guarantorMobile" label="Mobile Number *" type="tel" register={register} errors={errors} icon={Phone} maxLength={10} placeholder="10-digit number" />
                    <FormInput name="guarantorEmail" label="Email Address *" type="email" register={register} errors={errors} placeholder="Enter email address" />
                    <FormInput name="guarantorAlternateMobile" label="Alternative Mobile Number *" type="tel" register={register} errors={errors} icon={Phone} maxLength={10} placeholder="Different 10-digit number" />
                    <AddressFields register={register} errors={errors} isOpen={isAddressOpen} toggle={() => setIsAddressOpen(!isAddressOpen)} prefix="guarantor" />
                    <FileInput name="guarantorPhoto" label="Live Photo Upload *" register={register} errors={errors} resetKey={resetKey} />
                    <FormInput name="guarantorAadharNumber" label="Aadhar Number *" register={register} errors={errors} icon={CreditCard} maxLength={12} placeholder="12-digit number" />
                    <FileInput name="guarantorAadharFront" label="Aadhar Front Photo *" register={register} errors={errors} resetKey={resetKey} />
                    <FileInput name="guarantorAadharBack" label="Aadhar Back Photo *" register={register} errors={errors} resetKey={resetKey} />
                    <FormInput name="guarantorPanNumber" label="PAN Number *" register={register} errors={errors} icon={CreditCard} maxLength={10} placeholder="ABCDE1234F" className="uppercase" />
                    <FileInput name="guarantorPanFront" label="PAN Front Photo *" register={register} errors={errors} resetKey={resetKey} />
                </div>
            </div>
        );
      case 2: // Second Guarantor Details
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Relation *</label>
                        <select {...register('guarantor2Relation')} className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="">Select Relation</option>
                            {['father', 'mother', 'brother', 'sister', 'friend', 'other'].map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
                        </select>
                        {errors.guarantor2Relation && <p className="mt-1 text-sm text-red-600">{errors.guarantor2Relation.message}</p>}
                    </div>
                    <div className="md:col-span-2"></div> {/* Spacer */}
                    <FormInput name="guarantor2FullName" label="Full Name *" register={register} errors={errors} icon={User} placeholder="Enter second guarantor full name" />
                    <FormInput name="guarantor2FatherOrSpouseName" label="Father's / Spouse Name *" register={register} errors={errors} icon={User} placeholder="Enter second guarantor father/spouse name" />
                    <FormInput name="guarantor2Dob" label="Date of Birth *" type="date" register={register} errors={errors} icon={Calendar} max={new Date(new Date().setFullYear(new Date().getFullYear() - 21)).toISOString().split('T')[0]} />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                        <div className="flex space-x-4 mt-2">
                            {['male', 'female', 'other'].map(g => <label key={g} className="inline-flex items-center"><input type="radio" value={g} {...register('guarantor2Gender')} className="h-4 w-4" /><span className="ml-2 capitalize">{g}</span></label>)}
                        </div>
                        {errors.guarantor2Gender && <p className="mt-1 text-sm text-red-600">{errors.guarantor2Gender.message}</p>}
                    </div>
                    <FormInput name="guarantor2Mobile" label="Mobile Number *" type="tel" register={register} errors={errors} icon={Phone} maxLength={10} placeholder="10-digit number" />
                    <FormInput name="guarantor2Email" label="Email Address *" type="email" register={register} errors={errors} placeholder="Enter email address" />
                    <FormInput name="guarantor2AlternateMobile" label="Alternative Mobile Number *" type="tel" register={register} errors={errors} icon={Phone} maxLength={10} placeholder="Different 10-digit number" />
                    <AddressFields register={register} errors={errors} isOpen={isAddressOpen} toggle={() => setIsAddressOpen(!isAddressOpen)} prefix="guarantor2" />
                    <FileInput name="guarantor2Photo" label="Live Photo Upload *" register={register} errors={errors} resetKey={resetKey} />
                    <FormInput name="guarantor2AadharNumber" label="Aadhar Number *" register={register} errors={errors} icon={CreditCard} maxLength={12} placeholder="12-digit number" />
                    <FileInput name="guarantor2AadharFront" label="Aadhar Front Photo *" register={register} errors={errors} resetKey={resetKey} />
                    <FileInput name="guarantor2AadharBack" label="Aadhar Back Photo *" register={register} errors={errors} resetKey={resetKey} />
                    <FormInput name="guarantor2PanNumber" label="PAN Number *" register={register} errors={errors} icon={CreditCard} maxLength={10} placeholder="ABCDE1234F" className="uppercase" />
                    <FileInput name="guarantor2PanFront" label="PAN Front Photo *" register={register} errors={errors} resetKey={resetKey} />
                </div>
            </div>
        );
      case 3: // Product Details
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                <select {...register('category')} className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select Category</option>
                  <option value="electronics">Electronics</option>
                  <option value="furniture">Furniture</option>
                  <option value="appliances">Home Appliances</option>
                </select>
                {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>}
              </div>
              <FormInput name="productName" label="Product Name *" register={register} errors={errors} icon={Briefcase} />
              <FormInput name="productCompany" label="Product Company *" register={register} errors={errors} icon={Building} />
              <FormInput name="price" label="Price *" type="number" register={register} errors={errors} icon={Banknote} min={20000} />
              <FormInput name="serialNumber" label="Serial Number *" register={register} errors={errors} icon={Hash} />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tenure *</label>
                <div className="flex space-x-4 mt-2">
                  {['3', '6', '9'].map(t => <label key={t} className="inline-flex items-center"><input type="radio" value={t} {...register('tenure')} className="h-4 w-4" /><span className="ml-2">{t} months</span></label>)}
                </div>
                {errors.tenure && <p className="mt-1 text-sm text-red-600">{errors.tenure.message}</p>}
              </div>
            </div>
            {price >= 20000 && (
              <div className="md:col-span-2 mt-6 p-4 bg-gray-50 rounded-md border border-gray-200">
                <h3 className="text-lg font-medium mb-3">EMI Schedule Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-600">Product Price:</span><span>₹{price.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Down Payment (20%):</span><span>- ₹{downPayment.toLocaleString()}</span></div>
                  <div className="flex justify-between font-semibold border-t pt-2"><span className="text-gray-800">Loan Amount:</span><span>₹{loanAmount.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Monthly EMI ({tenure} months @ 3.5%):</span><span>₹{emi.toLocaleString()}</span></div>
                  <div className="flex justify-between text-red-600"><span className="text-gray-600">File Charge (1st EMI):</span><span>+ ₹{fileCharge.toLocaleString()}</span></div>
                  <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2"><span className="text-gray-800">First EMI Total:</span><span>₹{(emi + fileCharge).toLocaleString()}</span></div>
                </div>
              </div>
            )}
          </div>
        );
      case 4: // Bank Details
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput name="bankName" label="Bank Name *" register={register} errors={errors} icon={Building} />
              <FormInput name="accountNumber" label="Account Number *" register={register} errors={errors} icon={Hash} />
              <FormInput name="ifscCode" label="IFSC Code *" register={register} errors={errors} icon={Hash} maxLength={11} className="uppercase" />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode *</label>
                <div className="flex space-x-4 mt-2">
                  {['auto_debit', 'manual', 'cash'].map(m => <label key={m} className="inline-flex items-center"><input type="radio" value={m} {...register('paymentMode')} className="h-4 w-4" /><span className="ml-2 capitalize">{m.replace('_', ' ')}</span></label>)}
                </div>
                {errors.paymentMode && <p className="mt-1 text-sm text-red-600">{errors.paymentMode.message}</p>}
              </div>
            </div>
          </div>
        );
      case 5: // Shop Proof Documents
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">Shop Proof Documents</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FileInput name="shopPhotoOutside" label="Shop Photo (Outside View) *" register={register} errors={errors} resetKey={resetKey} />
              <FileInput name="shopPhotoInside" label="Shop Inside Photo *" register={register} errors={errors} resetKey={resetKey} />
              <FileInput name="electricityBill" label="Electricity Bill / Rent Agreement *" register={register} errors={errors} resetKey={resetKey} />
              <FileInput name="tradeLicenseDoc" label="Trade License / GST Certificate" register={register} errors={errors} resetKey={resetKey} />
            </div>
          </div>
        );
      case 6: // Signature Upload
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">Signature Upload</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FileInput name="signature" label="Signature Upload *" register={register} errors={errors} resetKey={resetKey} />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-2 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">New Loan Application</h1>
        
        {/* Stepper */}
        <div className="flex items-center mb-8">
          {steps.map((item, index) => (
            <>
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= index ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                  {index + 1}
                </div>
                <p className={`text-xs mt-1 ${step >= index ? 'text-blue-600' : 'text-gray-500'}`}>{item.name}</p>
              </div>
              {index < steps.length - 1 && <div className={`flex-1 h-1 ${step > index ? 'bg-blue-600' : 'bg-gray-200'}`}></div>}
            </>
          ))}
        </div>

        <div className="bg-white shadow-lg rounded-lg p-6">
          <form onSubmit={handleSubmit(onSubmit)}>
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-xl font-semibold mb-6 text-gray-800">{steps[step].name}</h2>
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex justify-between">
              <button
                type="button"
                onClick={prevStep}
                disabled={step === 0}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </button>

              {step < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  disabled={!isValid}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed"
                >
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!isValid}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white !bg-green-500 !hover:bg-green-600 disabled:!bg-green-300 disabled:cursor-not-allowed"
                >
                  Submit Application
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
