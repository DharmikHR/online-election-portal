// src/HowToVote/HowToVote.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './HowToVote.css';

// NOTE: Do NOT import Footer here.
// If your app needs a header in this page and your layout doesn't render it,
// import the real Header component (not Footer) like:
// import Header from '../Homepage/Header';

export default function HowToVote() {
  const navigate = useNavigate();

  const steps = [
    { title: 'Sign in / Register',
      desc: 'Use your registered credentials to log in, or create a new account from the registration page.' },
    { title: 'Open Upcoming Elections',
      desc: 'From the homepage, go to the Upcoming Elections section to see active or scheduled elections.' },
    { title: 'Select an Election',
      desc: 'Click an election card to view its title, positions, dates and candidates.' },
    { title: 'Review Candidates',
      desc: 'Open candidate profiles to review information before you decide.' },
    { title: 'Cast Your Vote',
      desc: 'Click the Vote button for your chosen candidate. Follow any on-screen prompts.' },
    { title: 'Confirm Submission',
      desc: 'Confirm your selection. You’ll see a success message/acknowledgement once your vote is recorded.' },
  ];

  return (
    // Keep all original class names so your CSS continues to work
    <main className="htv">
      <div className="htv__container">
        <div className="htv__topbar">
          <button type="button" className="htv__back" onClick={() => navigate(-1)}>
            ← Back
          </button>
          <h1 className="htv__title">How to Vote</h1>
        </div>

        <p className="htv__intro">
          Follow these steps to cast your vote securely in the system.
        </p>

        <ol className="htv__steps">
          {steps.map((s, i) => (
            <li className="htv-step" key={i}>
              <div className="htv-step__num">{i + 1}</div>
              <div className="htv-step__body">
                <h3 className="htv-step__title">{s.title}</h3>
                <p className="htv-step__desc">{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="htv__actions">
          <Link to="/register" className="htv-btn htv-btn--primary">Go to Registration</Link>
          <Link to="/" className="htv-btn">Back to Home</Link>
        </div>
      </div>
    </main>
  );
}
