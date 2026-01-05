import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { ArrowLeft, Send, AlertCircle, CheckCircle, HelpCircle } from 'lucide-react';
import { toast } from 'sonner';
import { complaintAPI } from '../utils/api';

// Helper function to convert date to datetime-local format
const formatDateForInput = (value, fieldType) => {
  if (!value) return '';
  
  // If it's a datetime-local field and value is just a date (YYYY-MM-DD)
  if (fieldType === 'datetime-local') {
    // Check if it's already in the correct format (has T and time)
    if (typeof value === 'string' && value.includes('T')) {
      // Ensure it has time component, if not add default time
      const parts = value.split('T');
      if (parts.length === 2) {
        // Check if time part is valid (HH:MM or HH:MM:SS)
        const timePart = parts[1];
        if (/^\d{2}:\d{2}(:\d{2})?$/.test(timePart)) {
          // Extract just HH:MM for datetime-local
          const timeOnly = timePart.substring(0, 5);
          return `${parts[0]}T${timeOnly}`;
        } else if (timePart.length < 5) {
          // Time is incomplete, add default
          return `${parts[0]}T00:00`;
        }
        return value.substring(0, 16); // Ensure format is YYYY-MM-DDTHH:MM
      }
      return value;
    }
    
    // If it's just a date (YYYY-MM-DD), add default time
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return `${value}T00:00`;
    }
    
    // If it's a Date object, convert to datetime-local format
    if (value instanceof Date) {
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, '0');
      const day = String(value.getDate()).padStart(2, '0');
      const hours = String(value.getHours()).padStart(2, '0');
      const minutes = String(value.getMinutes()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    }
  }
  
  return value;
};

const CategoryForm = ({ category, initialData, onBack }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    // Initialize form with extracted data
    const initial = {};
    category.fields.forEach(field => {
      const value = initialData[field.name] || '';
      // Format date values for datetime-local inputs
      initial[field.name] = formatDateForInput(value, field.type);
    });
    setFormData(initial);
  }, [category, initialData]);

  const validateField = (field, value) => {
    if (field.required && !value) {
      return `${field.label} is required`;
    }

    if (value) {
      if (field.pattern) {
        const regex = new RegExp(field.pattern);
        if (!regex.test(value)) {
          if (field.type === 'tel') return 'Enter a valid 10-digit mobile number';
          if (field.name === 'ifscCode') return 'Enter valid IFSC code (e.g., SBIN0001234)';
          if (field.name === 'upiId') return 'Enter valid UPI ID (e.g., name@bank)';
          return `Invalid ${field.label.toLowerCase()}`;
        }
      }

      if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          return 'Enter a valid email address';
        }
      }

      if (field.type === 'url' && value) {
        try {
          new URL(value);
        } catch {
          return 'Enter a valid URL';
        }
      }

      if (field.type === 'number' && field.min !== undefined) {
        if (parseFloat(value) < field.min) {
          return `Amount must be greater than ${field.min}`;
        }
      }

      if (field.type === 'datetime-local' && value) {
        const selectedDate = new Date(value);
        const now = new Date();
        if (selectedDate > now) {
          return 'Date cannot be in the future';
        }
      }
    }

    return null;
  };

  const handleChange = (fieldName, value) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
    
    // Clear error when user starts typing
    if (errors[fieldName]) {
      setErrors(prev => ({ ...prev, [fieldName]: null }));
    }
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field.name]: true }));
    const error = validateField(field, formData[field.name]);
    if (error) {
      setErrors(prev => ({ ...prev, [field.name]: error }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    category.fields.forEach(field => {
      const error = validateField(field, formData[field.name]);
      if (error) {
        newErrors[field.name] = error;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    // Mark all fields as touched
    const allTouched = {};
    category.fields.forEach(field => {
      allTouched[field.name] = true;
    });
    setTouched(allTouched);

    if (!validateForm()) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    try {
      // Submit complaint to backend
      const result = await complaintAPI.createComplaint(
        initialData.description || '',
        category.name,
        formData
      );

      if (result.success && result.data) {
        toast.success('Complaint submitted successfully!');
        // Navigate to complaint details
        navigate(`/complaint/${result.data.id}`);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to submit complaint');
    }
  };

  const renderField = (field) => {
    const hasError = touched[field.name] && errors[field.name];
    const isAutoFilled = initialData[field.name] && initialData[field.name] === formData[field.name];

    return (
      <div key={field.name} className="space-y-2">
        <Label htmlFor={field.name} className="flex items-center gap-2">
          {field.label}
          {field.required && <span className="text-red-500">*</span>}
          {isAutoFilled && (
            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
              Auto-filled
            </span>
          )}
        </Label>

        {field.type === 'select' ? (
          <select
            id={field.name}
            value={formData[field.name] || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field)}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              hasError ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select {field.label}</option>
            {field.options.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        ) : field.type === 'textarea' ? (
          <Textarea
            id={field.name}
            value={formData[field.name] || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field)}
            placeholder={`Enter ${field.label.toLowerCase()}`}
            className={`min-h-[120px] ${
              hasError ? 'border-red-500' : ''
            }`}
          />
        ) : (
          <Input
            id={field.name}
            type={field.type}
            value={formData[field.name] || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field)}
            placeholder={`Enter ${field.label.toLowerCase()}`}
            maxLength={field.type === 'tel' ? 10 : undefined}
            min={field.min}
            className={hasError ? 'border-red-500' : ''}
          />
        )}

        {hasError && (
          <div className="flex items-center gap-2 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4" />
            {errors[field.name]}
          </div>
        )}

        {!hasError && touched[field.name] && formData[field.name] && (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle className="w-4 h-4" />
            Valid
          </div>
        )}
      </div>
    );
  };

  const isFormValid = () => {
    return category.fields.every(field => {
      if (field.required) {
        return formData[field.name] && !errors[field.name];
      }
      return !errors[field.name];
    });
  };

  return (
    <div className="fade-in space-y-6">
      <Card className="border-blue-100 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">{category.name} - Details</CardTitle>
          <CardDescription>
            Please fill in the required details. Fields marked with * are mandatory.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-900">
              <p className="font-medium mb-1">Need help filling the form?</p>
              <p>Visit the Support section for guidance on each field.</p>
            </div>
          </div>

          {initialData.description && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Original Description:</p>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{initialData.description}</p>
            </div>
          )}

          <div className="grid gap-6">
            {category.fields.map(renderField)}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={onBack}
              className="flex-1"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!isFormValid()}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 mr-2" />
              Submit Complaint
            </Button>
          </div>

          <p className="text-xs text-gray-500 text-center">
            By submitting, you confirm that the information provided is accurate to the best of your knowledge.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default CategoryForm;
