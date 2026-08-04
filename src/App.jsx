import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Game from './Game';
import Feedback from './Feedback';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Game />} />
      <Route path="/feedback" element={<Feedback />} />
    </Routes>
  );
}

export default App;
