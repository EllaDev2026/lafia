import { useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import logo from '../assets/logo.png';
import StethoscopePodium from '../components/common/StethoscopePodium.jsx';
import BrandName from '../components/layout/BrandName.jsx';
import { useSession } from '../hooks/useSession.jsx';

function validate({ email, phone }) {
  const errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) errors.email = 'Saisissez un e-mail valide, par exemple nom@hopital.ci.';
  if (!/^\+?\d{8,15}$/.test(phone.replace(/[\s.-]/g, ''))) errors.phone = 'Saisissez un numéro de 8 à 15 chiffres.';
  return errors;
}

export default function Login() {
  const { connected, login } = useSession();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: '', phone: '' });
  const [errors, setErrors] = useState({});
  const form = useRef(null);

  if (connected) return <Navigate to="/" replace />;

  const submit = (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    const [firstError] = Object.keys(found);
    if (firstError) { form.current.elements[firstError].focus(); return; }
    login(); // Démonstration : rien n'est envoyé ni enregistré, sauf « connecté ».
    navigate('/', { replace: true });
  };

  const field = (name, label, props) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} className="input" value={values[name]} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined}
        onChange={(event) => { setValues({ ...values, [name]: event.target.value }); setErrors({ ...errors, [name]: undefined }); }} {...props} />
      {errors[name] && <span id={`${name}-error`} className="field-error">{errors[name]}</span>}
    </div>
  );

  return (
    <main className="login">
      <section className="login-side">
        <span className="brand-logo"><img src={logo} alt="" width="40" height="40" /></span>
        <p className="login-hook">Vos données soignent aussi.</p>
        <StethoscopePodium className="is-large" />
      </section>
      <section className="login-main">
        <form ref={form} noValidate onSubmit={submit}>
          <BrandName />
          <h1>Connexion</h1>
          {field('email', 'E-mail', { type: 'email', autoComplete: 'email' })}
          {field('phone', 'Numéro de téléphone', { type: 'tel', autoComplete: 'tel' })}
          <button type="submit" className="btn btn-primary">Se connecter</button>
          <p className="muted small">Version de démonstration : vos informations ne sont ni vérifiées ni enregistrées.</p>
        </form>
      </section>
    </main>
  );
}
