import { useState, useEffect } from 'react';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  terms: boolean;
  age: string;
  address: string;
  country: string;
  state: string;
  city: string;
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  [key: string]: string;
}

interface CountryData {
  [key: string]: {
    [key: string]: string[];
  };
}

const disposableDomains = [
  'tempmail.com',
  'throwaway.email',
  'guerrillamail.com',
  '10minutemail.com',
  'mailinator.com',
  'trashmail.com',
  'temp-mail.org',
];

const countryPhoneCodes: { [key: string]: string } = {
  USA: '+1',
  Canada: '+1',
  UK: '+44',
  India: '+91',
  Australia: '+61',
};

const countryStateCity: CountryData = {
  USA: {
    California: ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento'],
    Texas: ['Houston', 'Dallas', 'Austin', 'San Antonio'],
    'New York': ['New York City', 'Buffalo', 'Albany', 'Rochester'],
    Florida: ['Miami', 'Orlando', 'Tampa', 'Jacksonville'],
  },
  Canada: {
    Ontario: ['Toronto', 'Ottawa', 'Mississauga', 'Hamilton'],
    Quebec: ['Montreal', 'Quebec City', 'Laval', 'Gatineau'],
    'British Columbia': ['Vancouver', 'Victoria', 'Surrey', 'Burnaby'],
  },
  UK: {
    England: ['London', 'Manchester', 'Birmingham', 'Liverpool'],
    Scotland: ['Edinburgh', 'Glasgow', 'Aberdeen', 'Dundee'],
    Wales: ['Cardiff', 'Swansea', 'Newport', 'Wrexham'],
  },
  India: {
    Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
    Karnataka: ['Bangalore', 'Mysore', 'Mangalore', 'Hubli'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli'],
  },
  Australia: {
    'New South Wales': ['Sydney', 'Newcastle', 'Wollongong', 'Coffs Harbour'],
    Victoria: ['Melbourne', 'Geelong', 'Ballarat', 'Bendigo'],
    Queensland: ['Brisbane', 'Gold Coast', 'Cairns', 'Townsville'],
  },
};

export default function RegistrationForm() {
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: '',
    terms: false,
    age: '',
    address: '',
    country: '',
    state: '',
    city: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});
  const [passwordStrength, setPasswordStrength] = useState<string>('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [availableStates, setAvailableStates] = useState<string[]>([]);
  const [availableCities, setAvailableCities] = useState<string[]>([]);

  useEffect(() => {
    if (formData.country) {
      const states = Object.keys(countryStateCity[formData.country] || {});
      setAvailableStates(states);
      setFormData((prev) => ({ ...prev, state: '', city: '' }));
      setAvailableCities([]);
    }
  }, [formData.country]);

  useEffect(() => {
    if (formData.country && formData.state) {
      const cities = countryStateCity[formData.country]?.[formData.state] || [];
      setAvailableCities(cities);
      setFormData((prev) => ({ ...prev, city: '' }));
    }
  }, [formData.state, formData.country]);

  useEffect(() => {
    if (formData.password) {
      calculatePasswordStrength(formData.password);
    } else {
      setPasswordStrength('');
    }
  }, [formData.password]);

  const calculatePasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;

    if (strength <= 2) setPasswordStrength('Weak');
    else if (strength <= 4) setPasswordStrength('Medium');
    else setPasswordStrength('Strong');
  };

  const validateField = (name: string, value: string | boolean): string => {
    switch (name) {
      case 'firstName':
      case 'lastName':
        return typeof value === 'string' && value.trim().length < 2
          ? 'Must be at least 2 characters'
          : '';

      case 'email': {
        if (typeof value !== 'string') return '';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return 'Invalid email format';
        const domain = value.split('@')[1]?.toLowerCase();
        if (disposableDomains.includes(domain))
          return 'Disposable email domains are not allowed';
        return '';
      }

      case 'phone': {
        if (typeof value !== 'string') return '';
        const phoneRegex = /^\+?[\d\s\-()]{10,}$/;
        if (!phoneRegex.test(value)) return 'Invalid phone number format';
        if (formData.country && countryPhoneCodes[formData.country]) {
          const code = countryPhoneCodes[formData.country];
          if (!value.startsWith(code))
            return `Phone must start with ${code} for ${formData.country}`;
        }
        return '';
      }

      case 'gender':
        return typeof value === 'string' && !value ? 'Please select a gender' : '';

      case 'terms':
        return value !== true ? 'You must accept terms and conditions' : '';

      case 'age':
        if (typeof value === 'string' && value) {
          const age = parseInt(value);
          if (isNaN(age) || age < 1 || age > 120)
            return 'Age must be between 1 and 120';
        }
        return '';

      case 'password':
        if (typeof value === 'string' && value && value.length < 8)
          return 'Password must be at least 8 characters';
        return '';

      case 'confirmPassword':
        if (typeof value === 'string' && value !== formData.password)
          return 'Passwords do not match';
        return '';

      default:
        return '';
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    const newValue = type === 'checkbox' ? checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));

    if (touched[name]) {
      const error = validateField(name, newValue);
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setTouched((prev) => ({ ...prev, [name]: true }));

    const fieldValue = type === 'checkbox' ? checked : value;
    const error = validateField(name, fieldValue);
    setErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  const isFormValid = (): boolean => {
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'gender', 'terms'];

    for (const field of requiredFields) {
      const value = formData[field as keyof FormData];
      if (!value) return false;
      const error = validateField(field, value);
      if (error) return false;
    }

    if (formData.age) {
      const ageError = validateField('age', formData.age);
      if (ageError) return false;
    }

    if (formData.password) {
      const passwordError = validateField('password', formData.password);
      if (passwordError) return false;

      if (formData.confirmPassword !== formData.password) return false;
    }

    if (formData.phone) {
      const phoneError = validateField('phone', formData.phone);
      if (phoneError) return false;
    }

    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: FormErrors = {};
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'gender', 'terms'];

    requiredFields.forEach((field) => {
      const value = formData[field as keyof FormData];
      const error = validateField(field, value);
      if (error) newErrors[field] = error;
    });

    Object.keys(formData).forEach((field) => {
      const value = formData[field as keyof FormData];
      if (value && field !== 'terms') {
        const error = validateField(field, value);
        if (error) newErrors[field] = error;
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          gender: '',
          terms: false,
          age: '',
          address: '',
          country: '',
          state: '',
          city: '',
          password: '',
          confirmPassword: '',
        });
        setTouched({});
        setErrors({});
        setPasswordStrength('');
      }, 3000);
    }
  };

  const getFieldClass = (fieldName: string): string => {
    if (!touched[fieldName]) return '';
    if (errors[fieldName]) return 'invalid';
    if (formData[fieldName as keyof FormData]) return 'valid';
    return '';
  };

  const hasGeneralErrors = Object.keys(errors).length > 0 && Object.values(touched).some(t => t);

  return (
    <div className="registration-container">
      <div className="registration-card">
        <h1 className="form-title">Create Your Account</h1>
        <p className="form-subtitle">Fill in your details to get started</p>

        {hasGeneralErrors && (
          <div className="error-summary">
            <strong>Please fix the following errors:</strong>
            <ul>
              {Object.entries(errors).map(([field, error]) =>
                error ? <li key={field}>{error}</li> : null
              )}
            </ul>
          </div>
        )}

        {showSuccess && (
          <div className="success-popup">
            <div className="success-content">
              <div className="success-icon">✓</div>
              <h2>Registration Successful!</h2>
              <p>Your account has been created successfully.</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">
                First Name <span className="required">*</span>
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldClass('firstName')}
                required
              />
              {errors.firstName && touched.firstName && (
                <span className="error-message">{errors.firstName}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="lastName">
                Last Name <span className="required">*</span>
              </label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldClass('lastName')}
                required
              />
              {errors.lastName && touched.lastName && (
                <span className="error-message">{errors.lastName}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">
              Email <span className="required">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={getFieldClass('email')}
              required
            />
            {errors.email && touched.email && (
              <span className="error-message">{errors.email}</span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="phone">
                Phone Number <span className="required">*</span>
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldClass('phone')}
                placeholder="+1 234 567 8900"
                required
              />
              {errors.phone && touched.phone && (
                <span className="error-message">{errors.phone}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="age">Age</label>
              <input
                type="number"
                id="age"
                name="age"
                value={formData.age}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldClass('age')}
                min="1"
                max="120"
              />
              {errors.age && touched.age && (
                <span className="error-message">{errors.age}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>
              Gender <span className="required">*</span>
            </label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="Male"
                  checked={formData.gender === 'Male'}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                <span>Male</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="Female"
                  checked={formData.gender === 'Female'}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                <span>Female</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="Other"
                  checked={formData.gender === 'Other'}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                <span>Other</span>
              </label>
            </div>
            {errors.gender && touched.gender && (
              <span className="error-message">{errors.gender}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              onBlur={handleBlur}
              className={getFieldClass('address')}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="country">Country</label>
              <select
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldClass('country')}
              >
                <option value="">Select Country</option>
                {Object.keys(countryStateCity).map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="state">State</label>
              <select
                id="state"
                name="state"
                value={formData.state}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldClass('state')}
                disabled={!formData.country}
              >
                <option value="">Select State</option>
                {availableStates.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="city">City</label>
            <select
              id="city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              onBlur={handleBlur}
              className={getFieldClass('city')}
              disabled={!formData.state}
            >
              <option value="">Select City</option>
              {availableCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldClass('password')}
              />
              {errors.password && touched.password && (
                <span className="error-message">{errors.password}</span>
              )}
              {formData.password && (
                <div className="password-strength">
                  <div className="strength-bar">
                    <div
                      className={`strength-fill strength-${passwordStrength.toLowerCase()}`}
                    ></div>
                  </div>
                  <span className={`strength-text strength-${passwordStrength.toLowerCase()}`}>
                    {passwordStrength}
                  </span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldClass('confirmPassword')}
              />
              {errors.confirmPassword && touched.confirmPassword && (
                <span className="error-message">{errors.confirmPassword}</span>
              )}
            </div>
          </div>

          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="terms"
                checked={formData.terms}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              <span>
                I agree to the <a href="#terms">Terms & Conditions</a>{' '}
                <span className="required">*</span>
              </span>
            </label>
            {errors.terms && touched.terms && (
              <span className="error-message">{errors.terms}</span>
            )}
          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={!isFormValid()}
          >
            Register
          </button>
        </form>
      </div>
    </div>
  );
}
