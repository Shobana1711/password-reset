import { useState } from 'react';

// Password field with a show / hide eye button
export default function PasswordInput({ value, onChange, placeholder, name, minLength }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="input-group">
      <input
        type={visible ? 'text' : 'password'}
        className="form-control"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        minLength={minLength}
        required
      />
      <button type="button" className="btn btn-eye" onClick={() => setVisible(!visible)}
        aria-label="Toggle password visibility">
        <i className={`bi ${visible ? 'bi-eye-slash' : 'bi-eye'}`}></i>
      </button>
    </div>
  );
}
