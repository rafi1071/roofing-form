

import React, { useRef, useState } from 'react';
import './App.css';
import { supabase } from './supabaseClient';

// SVG icons for use inside inputs
const icons = {
  phone: (
    <svg className="input-icon" viewBox="0 0 24 24" fill="none"><path d="M4 4h5l2 5-3 2a16 16 0 007 7l2-3 5 2v5a2 2 0 01-2 2A17 17 0 013 6a2 2 0 012-2z" stroke="#b0b4bb" strokeWidth="2"/></svg>
  ),
  home: (
    <svg className="input-icon" viewBox="0 0 24 24" fill="none"><path d="M3 10l9-7 9 7v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8z" stroke="#b0b4bb" strokeWidth="2"/><path d="M9 22V12h6v10" stroke="#b0b4bb" strokeWidth="2"/></svg>
  ),
  location: (
    <svg className="input-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="10" r="3" stroke="#b0b4bb" strokeWidth="2"/><path d="M12 2C7 2 3 6.5 3 11.5c0 5.5 7.5 10.5 9 10.5s9-5 9-10.5C21 6.5 17 2 12 2z" stroke="#b0b4bb" strokeWidth="2"/></svg>
  ),
  zip: (
    <svg className="input-icon" viewBox="0 0 24 24" fill="none"><rect x="3" y="7" width="18" height="13" rx="2" stroke="#b0b4bb" strokeWidth="2"/><path d="M16 3v4M8 3v4" stroke="#b0b4bb" strokeWidth="2"/></svg>
  ),
  email: (
    <svg className="input-icon" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2" stroke="#b0b4bb" strokeWidth="2"/><path d="M3 7l9 6 9-6" stroke="#b0b4bb" strokeWidth="2"/></svg>
  ),
};

const initialState = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  zip: '',
  propertyType: '',
  issues: [],
  roofType: '',
  roofAge: '',
  urgency: '',
  insurance: '',
  contactTime: '',
  notes: '',
  consent: false,
};

const propertyTypes = [
  'Residential – Single Family',
  'Residential – Multi Family',
  'Commercial',
];
const issueTypes = [
  'Roof Leak',
  'Missing / Damaged Shingles',
  'Storm / Hail Damage',
  'Roof Aging / Wear & Tear',
  'Full Roof Replacement',
  'Emergency Roofing',
  'Insurance Claim Assistance',
  'Unsure / Need Inspection',
];
const roofTypes = [
  'Asphalt Shingles',
  'Metal',
  'Tile',
  'Flat Roof',
  'Slate',
  'Unsure',
];
const roofAges = [
  'Less than 5 years',
  '5–10 years',
  '10–20 years',
  '20+ years',
  'Not sure',
];
const urgencyLevels = [
  'Emergency (ASAP)',
  'Within 24–48 hours',
  'Within a week',
  'Just exploring options',
];
const insuranceOptions = ['Yes', 'No', 'Not sure'];
const contactTimes = ['Morning', 'Afternoon', 'Evening', 'Anytime'];

function App() {
  const [form, setForm] = useState(initialState);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const phoneRef = useRef(null);

  // Auto-focus phone number on mount
  React.useEffect(() => {
    if (phoneRef.current) phoneRef.current.focus();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox' && name === 'issues') {
      setForm((prev) => ({
        ...prev,
        issues: checked
          ? [...prev.issues, value]
          : prev.issues.filter((v) => v !== value),
      }));
    } else if (type === 'checkbox' && name === 'consent') {
      setForm((prev) => ({ ...prev, consent: checked }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.fullName.trim()) newErrors.fullName = 'Full Name is required';
    if (!form.phone.trim()) newErrors.phone = 'Phone Number is required';
    if (!form.address.trim()) newErrors.address = 'Property Address is required';
    if (!form.zip.trim()) newErrors.zip = 'Zip Code is required';
    if (!form.propertyType) newErrors.propertyType = 'Property Type is required';
    if (!form.roofType) newErrors.roofType = 'Roof Type is required';
    if (!form.roofAge) newErrors.roofAge = 'Roof Age is required';
    if (!form.urgency) newErrors.urgency = 'Urgency is required';
    if (!form.insurance) newErrors.insurance = 'Please select insurance info';
    if (!form.contactTime) newErrors.contactTime = 'Preferred contact time required';
    if (!form.consent) newErrors.consent = 'Consent is required';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      // Prepare data for Supabase
      const payload = {
        name: form.fullName,
        phone: form.phone,
        email: form.email,
        address: form.address,
        city: form.city,
        zip: form.zip,
        property_type: form.propertyType,
        roof_type: form.roofType,
        roof_age: form.roofAge,
        issues: Array.isArray(form.issues) ? form.issues.join(', ') : form.issues,
        urgency: form.urgency,
        insurance: form.insurance,
        contact_time: form.contactTime,
        notes: form.notes,
        consent: form.consent,
      };
      try {
        const { error } = await supabase.from('table').insert([payload]);
        if (error) {
          setErrors({ submit: 'Submission failed. Please try again.' });
        } else {
          setSubmitted(true);
        }
      } catch (err) {
        setErrors({ submit: 'Submission failed. Please try again.' });
      }
    }
  };

  if (submitted) {
    return (
      <div className="form-success">
        <h2>Thank you!</h2>
        <p>Your request has been received. We will contact you soon.</p>
      </div>
    );
  }

  return (
    <div className="roofing-form-container">
      <form className="roofing-form" onSubmit={handleSubmit} autoComplete="on">
        <h1>Get Your Free Roof Inspection</h1>

        <div className="form-section">
          <label>
            Full Name*<br />
            <span className="input-wrapper">
              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
                autoComplete="name"
                className={errors.fullName ? 'error' : ''}
                style={{ paddingLeft: '2.5em' }}
              />
              {icons.home}
            </span>
            {errors.fullName && <span className="error-msg">{errors.fullName}</span>}
          </label>
          <label>
            Phone Number*<br />
            <span className="input-wrapper">
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
                ref={phoneRef}
                autoComplete="tel"
                className={errors.phone ? 'error' : ''}
                inputMode="tel"
                style={{ paddingLeft: '2.5em' }}
              />
              {icons.phone}
            </span>
            {errors.phone && <span className="error-msg">{errors.phone}</span>}
          </label>
          <label>
            Email Address<br />
            <span className="input-wrapper">
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                style={{ paddingLeft: '2.5em' }}
              />
              {icons.email}
            </span>
          </label>
        </div>

        <div className="form-section">
          <label>
            Property Address*<br />
            <span className="input-wrapper">
              <input
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                required
                autoComplete="street-address"
                className={errors.address ? 'error' : ''}
                style={{ paddingLeft: '2.5em' }}
              />
              {icons.location}
            </span>
            {errors.address && <span className="error-msg">{errors.address}</span>}
          </label>
          <label>
            City<br />
            <span className="input-wrapper">
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                autoComplete="address-level2"
                style={{ paddingLeft: '2.5em' }}
              />
              {icons.home}
            </span>
          </label>
          <label>
            Zip Code*<br />
            <span className="input-wrapper">
              <input
                type="text"
                name="zip"
                value={form.zip}
                onChange={handleChange}
                required
                autoComplete="postal-code"
                className={errors.zip ? 'error' : ''}
                inputMode="numeric"
                style={{ paddingLeft: '2.5em' }}
              />
              {icons.zip}
            </span>
            {errors.zip && <span className="error-msg">{errors.zip}</span>}
          </label>
          <label>
            Property Type*<br />
            <select
              name="propertyType"
              value={form.propertyType}
              onChange={handleChange}
              required
              className={errors.propertyType ? 'error' : ''}
            >
              <option value="">Select...</option>
              {propertyTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            {errors.propertyType && <span className="error-msg">{errors.propertyType}</span>}
          </label>
        </div>

        <div className="form-section">
          <div className="checkbox-group">
            <span>Roofing Issue Type:</span>
            {issueTypes.map((issue) => (
              <label key={issue} className="checkbox-label">
                <input
                  type="checkbox"
                  name="issues"
                  value={issue}
                  checked={form.issues.includes(issue)}
                  onChange={handleChange}
                />
                {issue}
              </label>
            ))}
          </div>
        </div>

        <div className="form-section">
          <label>
            Roof Type*<br />
            <select
              name="roofType"
              value={form.roofType}
              onChange={handleChange}
              required
              className={errors.roofType ? 'error' : ''}
            >
              <option value="">Select...</option>
              {roofTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            {errors.roofType && <span className="error-msg">{errors.roofType}</span>}
          </label>
          <label>
            Approximate Roof Age*<br />
            <select
              name="roofAge"
              value={form.roofAge}
              onChange={handleChange}
              required
              className={errors.roofAge ? 'error' : ''}
            >
              <option value="">Select...</option>
              {roofAges.map((age) => (
                <option key={age} value={age}>{age}</option>
              ))}
            </select>
            {errors.roofAge && <span className="error-msg">{errors.roofAge}</span>}
          </label>
        </div>

        <div className="form-section">
          <div className="radio-group">
            <span>How soon do you need service?*</span>
            {urgencyLevels.map((level) => (
              <label key={level} className="radio-label">
                <input
                  type="radio"
                  name="urgency"
                  value={level}
                  checked={form.urgency === level}
                  onChange={handleChange}
                  required
                />
                {level}
              </label>
            ))}
            {errors.urgency && <span className="error-msg">{errors.urgency}</span>}
          </div>
        </div>

        <div className="form-section">
          <div className="radio-group">
            <span>Is this an insurance-related claim?*</span>
            {insuranceOptions.map((option) => (
              <label key={option} className="radio-label">
                <input
                  type="radio"
                  name="insurance"
                  value={option}
                  checked={form.insurance === option}
                  onChange={handleChange}
                  required
                />
                {option}
              </label>
            ))}
            {errors.insurance && <span className="error-msg">{errors.insurance}</span>}
          </div>
        </div>

        <div className="form-section">
          <label>
            Preferred Contact Time*<br />
            <select
              name="contactTime"
              value={form.contactTime}
              onChange={handleChange}
              required
              className={errors.contactTime ? 'error' : ''}
            >
              <option value="">Select...</option>
              {contactTimes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {errors.contactTime && <span className="error-msg">{errors.contactTime}</span>}
          </label>
        </div>

        <div className="form-section">
          <label>
            Additional Notes<br />
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Describe the issue or add special instructions"
            />
          </label>
        </div>

        <div className="form-section consent-section">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="consent"
              checked={form.consent}
              onChange={handleChange}
              required
            />
            I agree to be contacted by phone, text, or email regarding my request.*
          </label>
          {errors.consent && <span className="error-msg">{errors.consent}</span>}
        </div>

        <button className="cta-btn" type="submit">
          Schedule My Free Roof Inspection
        </button>
        {errors.submit && <div className="error-msg" style={{textAlign:'center',marginBottom:'0.5em'}}>{errors.submit}</div>}
        <div className="trust-text">
          <div className="trust-icons">
            <svg><use href="/trust-icons.svg#icon-shield" /></svg>
            <svg><use href="/trust-icons.svg#icon-star" /></svg>
            <svg><use href="/trust-icons.svg#icon-lock" /></svg>
          </div>
          <div>100% Free • No Obligation</div>
          <div>Licensed & Insured Roofing Experts</div>
          <div className="google-badge">
            <img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" alt="Google" />
            <span>4.9/5.0 (120+ reviews)</span>
          </div>
        </div>
      </form>
    </div>
  );
}

export default App;
