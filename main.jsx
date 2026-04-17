import { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { SK } from './src/constants';
import App from './src/App';

const DEFAULT_PROFILE = {
  name: 'User', age: 25, height: 170,
  startWeight: 80, targetWeight: 70,
  calories: 2000, protein: 150, carbs: 200, fats: 60,
};

function Root() {
  const [profile, setProfile] = useState(() => {
    try {
      const raw = localStorage.getItem(SK.profile);
      return raw ? JSON.parse(raw) : DEFAULT_PROFILE;
    } catch { return DEFAULT_PROFILE; }
  });

  return <App profile={profile} setProfile={setProfile} />;
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);
