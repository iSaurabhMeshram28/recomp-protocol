import { useState } from 'react';
import { C, F } from './theme';
import { inputStyle, btnStyle } from './AuthScreen';

export default function Onboarding({ onComplete, onLogout }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    name: '', age: '', height: '',
    startWeight: '', targetWeight: '',
    calories: '', protein: '', carbs: '', fats: '',
  });
  const [error, setError] = useState('');
  const uf = (k, v) => { setData((p) => ({ ...p, [k]: v })); setError(''); };

  const labelStyle = {
    display: 'block', fontSize: 8, fontWeight: 700,
    textTransform: 'uppercase', letterSpacing: 1.2,
    color: C.textDim, marginBottom: 4,
  };

  const steps = [
    {
      title: 'About You',
      subtitle: "Let's start with the basics",
      fields: (
        <>
          <div style={{ marginBottom: 12 }}>
            <label style={labelStyle}>Name</label>
            <input value={data.name} onChange={(e) => uf('name', e.target.value)} placeholder="Your name" style={inputStyle} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Age</label>
              <input type="number" value={data.age} onChange={(e) => uf('age', e.target.value)} placeholder="26" style={inputStyle} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Height (cm)</label>
              <input type="number" value={data.height} onChange={(e) => uf('height', e.target.value)} placeholder="168" style={inputStyle} />
            </div>
          </div>
        </>
      ),
      validate: () => {
        if (!data.name.trim()) return 'Name is required';
        if (!data.age || Number(data.age) < 10 || Number(data.age) > 100) return 'Enter a valid age';
        if (!data.height || Number(data.height) < 100 || Number(data.height) > 250) return 'Enter a valid height in cm';
        return null;
      },
    },
    {
      title: 'Weight Goals',
      subtitle: 'Where are you and where do you want to be?',
      fields: (
        <>
          <div style={{ marginBottom: 12 }}>
            <label style={labelStyle}>Current Weight (kg)</label>
            <input type="number" step="0.1" value={data.startWeight} onChange={(e) => uf('startWeight', e.target.value)} placeholder="79.7" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Target Weight (kg)</label>
            <input type="number" step="0.1" value={data.targetWeight} onChange={(e) => uf('targetWeight', e.target.value)} placeholder="69" style={inputStyle} />
          </div>
        </>
      ),
      validate: () => {
        if (!data.startWeight || Number(data.startWeight) < 30 || Number(data.startWeight) > 300) return 'Enter a valid current weight';
        if (!data.targetWeight || Number(data.targetWeight) < 30 || Number(data.targetWeight) > 300) return 'Enter a valid target weight';
        return null;
      },
    },
    {
      title: 'Daily Nutrition',
      subtitle: 'Set your macro targets',
      fields: (
        <>
          <div style={{ marginBottom: 12 }}>
            <label style={labelStyle}>Calories</label>
            <input type="number" value={data.calories} onChange={(e) => uf('calories', e.target.value)} placeholder="1850" style={inputStyle} />
          </div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Protein (g)</label>
              <input type="number" value={data.protein} onChange={(e) => uf('protein', e.target.value)} placeholder="155" style={inputStyle} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Carbs (g)</label>
              <input type="number" value={data.carbs} onChange={(e) => uf('carbs', e.target.value)} placeholder="170" style={inputStyle} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Fats (g)</label>
            <input type="number" value={data.fats} onChange={(e) => uf('fats', e.target.value)} placeholder="55" style={inputStyle} />
          </div>
        </>
      ),
      validate: () => {
        if (!data.calories || Number(data.calories) < 800 || Number(data.calories) > 10000) return 'Enter a valid calorie target';
        if (!data.protein || Number(data.protein) < 20) return 'Enter a valid protein target';
        if (!data.carbs || Number(data.carbs) < 0) return 'Enter a valid carbs target';
        if (!data.fats || Number(data.fats) < 0) return 'Enter a valid fats target';
        return null;
      },
    },
  ];

  const next = () => {
    const err = steps[step].validate();
    if (err) { setError(err); return; }
    if (step < steps.length - 1) { setStep(step + 1); setError(''); }
    else {
      onComplete({
        name: data.name.trim(),
        age: Number(data.age),
        height: Number(data.height),
        startWeight: Number(data.startWeight),
        targetWeight: Number(data.targetWeight),
        calories: Number(data.calories),
        protein: Number(data.protein),
        carbs: Number(data.carbs),
        fats: Number(data.fats),
      });
    }
  };

  const curr = steps[step];

  return (
    <div
      style={{
        fontFamily: F,
        background: C.bg,
        color: C.text,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div style={{ maxWidth: 400, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div
            style={{
              fontSize: 24,
              fontWeight: 800,
              background: `linear-gradient(135deg, ${C.text}, ${C.accent})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            SETUP YOUR PROTOCOL
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 14 }}>
            {steps.map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === step ? 28 : 10,
                  height: 4,
                  borderRadius: 2,
                  background: i <= step ? C.accent : C.borderHi,
                  transition: 'all .3s',
                }}
              />
            ))}
          </div>
        </div>

        <div
          style={{
            background: C.surface,
            borderRadius: 12,
            padding: 24,
            border: `1px solid ${C.border}`,
            animation: 'slideUp .25s ease',
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 4 }}>
            {curr.title}
          </div>
          <div style={{ fontSize: 10, color: C.textDim, marginBottom: 20 }}>
            {curr.subtitle}
          </div>

          {curr.fields}

          {error && (
            <div style={{ fontSize: 10, color: C.red, marginTop: 8 }}>{error}</div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            {step > 0 && (
              <button
                onClick={() => { setStep(step - 1); setError(''); }}
                style={{
                  flex: 1, padding: 13, background: 'transparent',
                  color: C.textDim, border: `1px solid ${C.borderHi}`,
                  borderRadius: 8, fontSize: 12, fontWeight: 700,
                  fontFamily: F, cursor: 'pointer', textTransform: 'uppercase',
                }}
              >
                Back
              </button>
            )}
            <button onClick={next} style={btnStyle}>
              {step === steps.length - 1 ? 'Start Training' : 'Next'}
            </button>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <button
            onClick={onLogout}
            style={{
              background: 'none',
              border: 'none',
              color: C.textDim,
              fontFamily: F,
              fontSize: 9,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
