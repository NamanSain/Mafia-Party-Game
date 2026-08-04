import React from 'react';
import { Link } from 'react-router-dom';
import '../style.css';

function Feedback() {
  return (
    <div className="app-container">
      <h1 className="title animate-fade-in">Feedback & Suggestions</h1>
      
      <div className="setup-screen glass-panel animate-fade-in" style={{ padding: '2rem' }}>
        <p style={{ marginBottom: '1rem', color: 'var(--text)' }}>
          Have an idea to improve the game or found a bug? Let us know!
        </p>
        
        <form 
          action="https://formsubmit.co/jarviscode44@gmail.com" 
          method="POST"
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          {/* FormSubmit Configuration */}
          <input type="hidden" name="_subject" value="New Mafia Game Suggestion/Feedback!" />
          {/* We can disable the captcha or set a redirect url here if needed */}
          <input type="hidden" name="_captcha" value="false" />
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'left' }}>
            <label htmlFor="name" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Your Name (optional)</label>
            <input 
              type="text" 
              name="name" 
              id="name" 
              placeholder="John Doe"
              style={{
                padding: '0.8rem',
                borderRadius: '8px',
                border: 'none',
                background: 'rgba(255,255,255,0.1)',
                color: 'white'
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'left' }}>
            <label htmlFor="feedback" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Your Suggestion / Feedback *</label>
            <textarea 
              name="feedback" 
              id="feedback" 
              rows="5" 
              required
              placeholder="I think it would be cool if..."
              style={{
                padding: '0.8rem',
                borderRadius: '8px',
                border: 'none',
                background: 'rgba(255,255,255,0.1)',
                color: 'white',
                fontFamily: 'inherit',
                resize: 'vertical'
              }}
            ></textarea>
          </div>

          <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>
            Send Feedback
          </button>
        </form>
        
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <Link to="/" style={{ color: 'var(--text)', textDecoration: 'underline', fontSize: '0.9rem' }}>
            &larr; Back to Game
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Feedback;
